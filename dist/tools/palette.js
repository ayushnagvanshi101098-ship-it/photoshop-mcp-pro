/**
 * Palette tool — generate, analyze, and apply color palettes in Photoshop.
 */
import { z } from 'zod';
import { hexToRgb, rgbToHsl, rgbToHex, hslToRgb, generateHarmony, assignRoles, kMeansClustering, contrastRatio, } from '../utils/color-math.js';
import { CURATED_PALETTES } from '../resources/palettes.js';
import { samplePixelsScript } from '../scripts/palette.js';
// ─────────────────────────────────────────────────────────────────────────────
// Brand palette map (hardcoded for known brands)
// ─────────────────────────────────────────────────────────────────────────────
const BRAND_PALETTES = {
    jaipuria: {
        primary: '#542864',
        secondary: '#7B3F8C',
        accent: '#EF7F1A',
        background: '#1A0A20',
        text: '#F5F0F8',
        muted: '#8C6A9A',
    },
    rentdraft: {
        primary: '#1A3C5E',
        secondary: '#2D6EA8',
        accent: '#F59E0B',
        background: '#F0F4F8',
        text: '#0D1B2A',
        muted: '#7A9BB5',
    },
};
// ─────────────────────────────────────────────────────────────────────────────
// Helper: build a contrast ratios map for the palette roles
// ─────────────────────────────────────────────────────────────────────────────
function buildContrastRatios(palette) {
    const round2 = (n) => Math.round(n * 100) / 100;
    return {
        'text-on-background': round2(contrastRatio(palette.text, palette.background)),
        'primary-on-background': round2(contrastRatio(palette.primary, palette.background)),
        'accent-on-background': round2(contrastRatio(palette.accent, palette.background)),
        'text-on-primary': round2(contrastRatio(palette.text, palette.primary)),
        'text-on-accent': round2(contrastRatio(palette.text, palette.accent)),
    };
}
// ─────────────────────────────────────────────────────────────────────────────
// Helper: convert a palette hex-entry map to RgbColor array
// ─────────────────────────────────────────────────────────────────────────────
function paletteHexToRgbArray(p) {
    return [p.primary, p.secondary, p.accent, p.background, p.text, p.muted].map(hexToRgb);
}
// ─────────────────────────────────────────────────────────────────────────────
// Helper: build rich palette entries (hex + rgb) from a plain hex palette
// ─────────────────────────────────────────────────────────────────────────────
function enrichPalette(p) {
    const enrich = (hex) => {
        const { r, g, b } = hexToRgb(hex);
        return { hex: hex.toUpperCase(), r, g, b };
    };
    return {
        primary: enrich(p.primary),
        secondary: enrich(p.secondary),
        accent: enrich(p.accent),
        background: enrich(p.background),
        text: enrich(p.text),
        muted: enrich(p.muted),
    };
}
// ─────────────────────────────────────────────────────────────────────────────
// All 5 harmony types
// ─────────────────────────────────────────────────────────────────────────────
const HARMONY_TYPES = [
    'complementary',
    'analogous',
    'triadic',
    'split-complementary',
    'monochromatic',
];
export function registerPaletteTools(server, connection) {
    server.registerTool('ps_palette', {
        title: 'Palette',
        description: 'Generate and work with color palettes. Four actions: ' +
            '"generate" — create a harmony from a base hex color; ' +
            '"from-mood" — pick a curated palette for a design mood; ' +
            '"from-image" — extract dominant colors from the active document/layer; ' +
            '"from-brand" — return the official palette for a known brand (jaipuria, rentdraft).',
        inputSchema: {
            action: z.enum(['generate', 'from-mood', 'from-image', 'from-brand'])
                .describe('Palette action'),
            baseColor: z.string().optional()
                .describe('Hex color like #542864 — required for generate'),
            harmony: z.enum(['complementary', 'analogous', 'triadic', 'split-complementary', 'monochromatic']).optional()
                .describe('Harmony type for generate. Omit to return all 5 types.'),
            mood: z.string().optional()
                .describe('Mood for from-mood: professional, elegant, cyberpunk, vintage, bold, minimal, playful, luxury, natural, energetic, warm, cool'),
            variant: z.number().optional()
                .describe('Palette variant 0-2 for from-mood. Omit for random.'),
            layerName: z.string().optional()
                .describe('Layer name to sample from for from-image'),
            brand: z.string().optional()
                .describe('Brand name for from-brand: jaipuria, rentdraft'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
        },
    }, async (args) => {
        try {
            switch (args.action) {
                // ── GENERATE ─────────────────────────────────────────────────────
                case 'generate': {
                    if (!args.baseColor) {
                        return {
                            isError: true,
                            content: [{ type: 'text', text: 'generate requires baseColor (e.g. "#542864")' }],
                        };
                    }
                    let baseRgb;
                    try {
                        baseRgb = hexToRgb(args.baseColor);
                    }
                    catch {
                        return {
                            isError: true,
                            content: [{ type: 'text', text: `Invalid hex color: ${args.baseColor}` }],
                        };
                    }
                    const baseHsl = rgbToHsl(baseRgb.r, baseRgb.g, baseRgb.b);
                    if (args.harmony) {
                        // Single harmony requested
                        const harmonyHsl = generateHarmony(baseHsl, args.harmony);
                        const harmonyRgb = harmonyHsl.map(hsl => hslToRgb(hsl.h, hsl.s, hsl.l));
                        const palette = assignRoles(harmonyRgb);
                        const contrastRatios = buildContrastRatios(palette);
                        return {
                            content: [{
                                    type: 'text',
                                    text: JSON.stringify({
                                        harmony: args.harmony,
                                        baseColor: args.baseColor,
                                        palette,
                                        contrastRatios,
                                    }, null, 2),
                                }],
                        };
                    }
                    // No harmony specified — return all 5 types
                    const allHarmonies = {};
                    for (const harmonyType of HARMONY_TYPES) {
                        const harmonyHsl = generateHarmony(baseHsl, harmonyType);
                        const harmonyRgb = harmonyHsl.map(hsl => hslToRgb(hsl.h, hsl.s, hsl.l));
                        const palette = assignRoles(harmonyRgb);
                        allHarmonies[harmonyType] = {
                            palette,
                            contrastRatios: buildContrastRatios(palette),
                        };
                    }
                    return {
                        content: [{
                                type: 'text',
                                text: JSON.stringify({
                                    baseColor: args.baseColor,
                                    harmonies: allHarmonies,
                                }, null, 2),
                            }],
                    };
                }
                // ── FROM-MOOD ─────────────────────────────────────────────────────
                case 'from-mood': {
                    if (!args.mood) {
                        return {
                            isError: true,
                            content: [{ type: 'text', text: 'from-mood requires mood parameter' }],
                        };
                    }
                    const moodKey = args.mood.toLowerCase();
                    const variants = CURATED_PALETTES[moodKey];
                    if (!variants || variants.length === 0) {
                        const available = Object.keys(CURATED_PALETTES).join(', ');
                        return {
                            isError: true,
                            content: [{
                                    type: 'text',
                                    text: `Unknown mood "${args.mood}". Available: ${available}`,
                                }],
                        };
                    }
                    // Pick variant — random if not specified
                    let variantIndex;
                    if (args.variant !== undefined) {
                        variantIndex = Math.min(Math.max(Math.floor(args.variant), 0), variants.length - 1);
                    }
                    else {
                        variantIndex = Math.floor(Math.random() * variants.length);
                    }
                    const selected = variants[variantIndex];
                    const enriched = enrichPalette(selected);
                    const rgbArray = paletteHexToRgbArray(selected);
                    const roles = assignRoles(rgbArray);
                    const contrastRatios = buildContrastRatios(roles);
                    return {
                        content: [{
                                type: 'text',
                                text: JSON.stringify({
                                    mood: moodKey,
                                    variant: variantIndex,
                                    name: selected.name,
                                    palette: enriched,
                                    contrastRatios,
                                }, null, 2),
                            }],
                    };
                }
                // ── FROM-IMAGE ────────────────────────────────────────────────────
                case 'from-image': {
                    const script = samplePixelsScript(args.layerName);
                    const execResult = await connection.executeScript(script);
                    if (!execResult.success) {
                        return {
                            isError: true,
                            content: [{ type: 'text', text: `Pixel sampling failed: ${execResult.result}` }],
                        };
                    }
                    let sampledPixels;
                    try {
                        const parsed = JSON.parse(execResult.result);
                        if (parsed.error) {
                            return {
                                isError: true,
                                content: [{ type: 'text', text: `ExtendScript error: ${parsed.error}` }],
                            };
                        }
                        sampledPixels = parsed;
                    }
                    catch {
                        return {
                            isError: true,
                            content: [{
                                    type: 'text',
                                    text: `Could not parse pixel data: ${execResult.result}`,
                                }],
                        };
                    }
                    // Run k-means with k=6 to find dominant colors
                    const clusters = kMeansClustering(sampledPixels, 6);
                    const palette = assignRoles(clusters);
                    const contrastRatios = buildContrastRatios(palette);
                    return {
                        content: [{
                                type: 'text',
                                text: JSON.stringify({
                                    source: args.layerName ? `layer: ${args.layerName}` : 'active layer',
                                    sampledPoints: sampledPixels.length,
                                    dominantColors: clusters.map(c => ({
                                        hex: rgbToHex(c.r, c.g, c.b),
                                        r: c.r,
                                        g: c.g,
                                        b: c.b,
                                    })),
                                    palette,
                                    contrastRatios,
                                }, null, 2),
                            }],
                    };
                }
                // ── FROM-BRAND ────────────────────────────────────────────────────
                case 'from-brand': {
                    if (!args.brand) {
                        return {
                            isError: true,
                            content: [{ type: 'text', text: 'from-brand requires brand parameter' }],
                        };
                    }
                    const brandKey = args.brand.toLowerCase();
                    const brandPalette = BRAND_PALETTES[brandKey];
                    if (!brandPalette) {
                        const known = Object.keys(BRAND_PALETTES).join(', ');
                        return {
                            isError: true,
                            content: [{
                                    type: 'text',
                                    text: `Unknown brand "${args.brand}". Known brands: ${known}`,
                                }],
                        };
                    }
                    const enriched = enrichPalette(brandPalette);
                    const rgbArray = paletteHexToRgbArray(brandPalette);
                    const roles = assignRoles(rgbArray);
                    const contrastRatios = buildContrastRatios(roles);
                    return {
                        content: [{
                                type: 'text',
                                text: JSON.stringify({
                                    brand: brandKey,
                                    palette: enriched,
                                    roles,
                                    contrastRatios,
                                }, null, 2),
                            }],
                    };
                }
                default: {
                    return {
                        isError: true,
                        content: [{ type: 'text', text: `Unknown action: ${args.action}` }],
                    };
                }
            }
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Palette action failed: ${msg}` }] };
        }
    });
}
//# sourceMappingURL=palette.js.map