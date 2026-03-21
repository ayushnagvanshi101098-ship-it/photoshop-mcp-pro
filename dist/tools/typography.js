/**
 * Typography tool — font pairing suggestions, Google Fonts installation, and auto-sizing.
 */
import { z } from 'zod';
import { FONT_CATALOG } from '../resources/fonts.js';
import { installFont } from '../utils/font-manager.js';
const PURPOSE_SIZES = {
    'social-post': { display: 64, heading: 32, body: 18, caption: 12 },
    'poster': { display: 120, heading: 60, body: 24, caption: 16 },
    'presentation': { display: 72, heading: 36, body: 20, caption: 14 },
    'business-card': { display: 24, heading: 14, body: 10, caption: 8 },
};
// ─────────────────────────────────────────────────────────────────────────────
// Tracking values per role
// ─────────────────────────────────────────────────────────────────────────────
const TRACKING = { display: -30, heading: 0, body: 50, caption: 100 };
// ─────────────────────────────────────────────────────────────────────────────
// Auto-size: clamp ranges
// ─────────────────────────────────────────────────────────────────────────────
const CLAMP = {
    display: { min: 36, max: 200 },
    heading: { min: 18, max: 100 },
    body: { min: 10, max: 28 },
    caption: { min: 8, max: 16 },
};
function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}
// ─────────────────────────────────────────────────────────────────────────────
// Auto-size calculation
// ─────────────────────────────────────────────────────────────────────────────
function calculateAutoSizes(width, height) {
    // Calculate raw sizes as a percentage of document height
    let display = height * 0.065;
    let heading = height * 0.035;
    let body = height * 0.016;
    let caption = height * 0.011;
    // If landscape (width > 1.5 × height), reduce all sizes by 15%
    if (width > 1.5 * height) {
        const scale = 0.85;
        display *= scale;
        heading *= scale;
        body *= scale;
        caption *= scale;
    }
    return {
        display: Math.round(clamp(display, CLAMP.display.min, CLAMP.display.max)),
        heading: Math.round(clamp(heading, CLAMP.heading.min, CLAMP.heading.max)),
        body: Math.round(clamp(body, CLAMP.body.min, CLAMP.body.max)),
        caption: Math.round(clamp(caption, CLAMP.caption.min, CLAMP.caption.max)),
    };
}
// ─────────────────────────────────────────────────────────────────────────────
// Tool registration
// ─────────────────────────────────────────────────────────────────────────────
export function registerTypographyTools(server, connection) {
    server.registerTool('ps_typography', {
        title: 'Typography',
        description: 'Font pairing, installation, and size recommendations. Three actions: ' +
            '"suggest" — get a curated font pairing for a mood + purpose combination; ' +
            '"install" — download and install a Google Fonts family to the system; ' +
            '"auto-size" — calculate optimal font sizes for a document (reads dimensions if not provided).',
        inputSchema: {
            action: z.enum(['suggest', 'install', 'auto-size'])
                .describe('Typography action'),
            mood: z.string().optional()
                .describe('Design mood for suggest: professional, elegant, cyberpunk, vintage, bold, minimal, playful, luxury, natural, energetic, warm, cool'),
            purpose: z.enum(['social-post', 'poster', 'presentation', 'business-card', 'general']).optional()
                .describe('Design purpose affects size recommendations'),
            fontName: z.string().optional()
                .describe('Exact Google Fonts family name for install action (e.g. "Playfair Display")'),
            role: z.enum(['display', 'heading', 'body', 'caption']).optional()
                .describe('Font role for targeted size lookup'),
            documentWidth: z.number().optional()
                .describe('Document width in pixels — used by auto-size. If omitted, reads from active document.'),
            documentHeight: z.number().optional()
                .describe('Document height in pixels — used by auto-size. If omitted, reads from active document.'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
        },
    }, async (args) => {
        try {
            switch (args.action) {
                // ── SUGGEST ───────────────────────────────────────────────────────
                case 'suggest': {
                    // Default to 'professional' if no mood provided
                    const moodKey = (args.mood ?? 'professional').toLowerCase();
                    const moodEntry = FONT_CATALOG[moodKey];
                    if (!moodEntry || moodEntry.pairings.length === 0) {
                        const available = Object.keys(FONT_CATALOG).join(', ');
                        return {
                            isError: true,
                            content: [{
                                    type: 'text',
                                    text: `Unknown mood "${args.mood}". Available: ${available}`,
                                }],
                        };
                    }
                    // Pick a random pairing from the mood
                    const pairing = moodEntry.pairings[Math.floor(Math.random() * moodEntry.pairings.length)];
                    // Determine sizes
                    const purposeKey = args.purpose ?? 'general';
                    let sizes;
                    if (purposeKey === 'general') {
                        // Use auto-size defaults at a common 1080×1080 reference canvas
                        sizes = calculateAutoSizes(1080, 1080);
                    }
                    else {
                        sizes = PURPOSE_SIZES[purposeKey] ?? PURPOSE_SIZES['social-post'];
                    }
                    // If a specific role was requested, filter the output
                    const roleFilter = args.role;
                    const sizesOutput = {};
                    const roles = ['display', 'heading', 'body', 'caption'];
                    for (const role of roles) {
                        if (!roleFilter || roleFilter === role) {
                            sizesOutput[role] = {
                                size: sizes[role],
                                tracking: TRACKING[role],
                                unit: 'pt',
                            };
                        }
                    }
                    return {
                        content: [{
                                type: 'text',
                                text: JSON.stringify({
                                    mood: moodKey,
                                    purpose: purposeKey,
                                    pairing: {
                                        display: pairing.display,
                                        body: pairing.body,
                                        vibe: pairing.vibe,
                                    },
                                    sizes: sizesOutput,
                                    avoid: moodEntry.avoid,
                                }, null, 2),
                            }],
                    };
                }
                // ── INSTALL ───────────────────────────────────────────────────────
                case 'install': {
                    if (!args.fontName) {
                        return {
                            isError: true,
                            content: [{ type: 'text', text: 'install requires fontName parameter' }],
                        };
                    }
                    const result = installFont(args.fontName);
                    return {
                        content: [{
                                type: 'text',
                                text: JSON.stringify({
                                    fontName: args.fontName,
                                    success: result.success,
                                    message: result.message,
                                    installedFiles: result.files,
                                }, null, 2),
                            }],
                        isError: !result.success,
                    };
                }
                // ── AUTO-SIZE ─────────────────────────────────────────────────────
                case 'auto-size': {
                    let docWidth = args.documentWidth;
                    let docHeight = args.documentHeight;
                    // If dimensions not provided, read from active Photoshop document
                    if (docWidth === undefined || docHeight === undefined) {
                        const dimScript = `(function(){
  var d = app.activeDocument;
  return JSON.stringify({ width: d.width.as('px'), height: d.height.as('px') });
})();`;
                        const execResult = await connection.executeScript(dimScript);
                        if (!execResult.success) {
                            return {
                                isError: true,
                                content: [{
                                        type: 'text',
                                        text: `Could not read document dimensions: ${execResult.result}`,
                                    }],
                            };
                        }
                        try {
                            const dims = JSON.parse(execResult.result);
                            docWidth = dims.width;
                            docHeight = dims.height;
                        }
                        catch {
                            return {
                                isError: true,
                                content: [{
                                        type: 'text',
                                        text: `Could not parse document dimensions: ${execResult.result}`,
                                    }],
                            };
                        }
                    }
                    const sizes = calculateAutoSizes(docWidth, docHeight);
                    const isLandscape = docWidth > 1.5 * docHeight;
                    const sizeOutput = {};
                    const roles = ['display', 'heading', 'body', 'caption'];
                    for (const role of roles) {
                        sizeOutput[role] = {
                            size: sizes[role],
                            tracking: TRACKING[role],
                            unit: 'pt',
                            clampRange: CLAMP[role],
                        };
                    }
                    // If a specific role was requested, also call out its value directly
                    const roleResult = args.role ? {
                        requestedRole: args.role,
                        size: sizes[args.role],
                        tracking: TRACKING[args.role],
                        unit: 'pt',
                    } : undefined;
                    return {
                        content: [{
                                type: 'text',
                                text: JSON.stringify({
                                    documentWidth: docWidth,
                                    documentHeight: docHeight,
                                    isLandscape,
                                    landscapeReduction: isLandscape ? '15%' : 'none',
                                    sizes: sizeOutput,
                                    ...(roleResult ? { role: roleResult } : {}),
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
            return { isError: true, content: [{ type: 'text', text: `Typography action failed: ${msg}` }] };
        }
    });
}
//# sourceMappingURL=typography.js.map