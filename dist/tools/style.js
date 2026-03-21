/**
 * Style tools — layer effects (the POWER tool) and basic layer properties.
 */
import { z } from 'zod';
import { setMultipleStylesScript } from '../scripts/layer-styles.js';
import { setLayerPropertiesScript } from '../scripts/style.js';
const colorSchema = z.object({
    r: z.number().min(0).max(255).describe('Red 0-255'),
    g: z.number().min(0).max(255).describe('Green 0-255'),
    b: z.number().min(0).max(255).describe('Blue 0-255'),
});
const blendModeEnum = z.enum([
    'normal', 'dissolve',
    'darken', 'multiply', 'colorBurn', 'linearBurn', 'darkerColor',
    'lighten', 'screen', 'colorDodge', 'linearDodge', 'lighterColor',
    'overlay', 'softLight', 'hardLight', 'vividLight', 'linearLight', 'pinLight', 'hardMix',
    'difference', 'exclusion',
    'hue', 'saturation', 'color', 'luminosity',
    'subtract', 'divide',
    'passThrough',
]);
const dropShadowSchema = z.object({
    opacity: z.number().min(0).max(100).optional().default(75).describe('Shadow opacity 0-100'),
    angle: z.number().optional().default(120).describe('Light angle in degrees'),
    distance: z.number().optional().default(5).describe('Shadow distance in pixels'),
    spread: z.number().min(0).max(100).optional().default(0).describe('Shadow spread percentage'),
    size: z.number().optional().default(5).describe('Shadow blur size in pixels'),
    color: colorSchema.optional().describe('Shadow color — defaults to black'),
    blendMode: z.string().optional().describe('Blend mode for the shadow'),
}).describe('Drop shadow effect');
const innerShadowSchema = z.object({
    opacity: z.number().min(0).max(100).optional().default(75).describe('Shadow opacity 0-100'),
    angle: z.number().optional().default(120).describe('Light angle in degrees'),
    distance: z.number().optional().default(5).describe('Shadow distance in pixels'),
    choke: z.number().min(0).max(100).optional().default(0).describe('Choke percentage'),
    size: z.number().optional().default(5).describe('Shadow blur size in pixels'),
    color: colorSchema.optional().describe('Shadow color — defaults to black'),
    blendMode: z.string().optional().describe('Blend mode'),
}).describe('Inner shadow effect');
const outerGlowSchema = z.object({
    opacity: z.number().min(0).max(100).optional().default(75).describe('Glow opacity 0-100'),
    spread: z.number().min(0).max(100).optional().default(0).describe('Glow spread percentage'),
    size: z.number().optional().default(5).describe('Glow blur size in pixels'),
    color: colorSchema.optional().describe('Glow color — defaults to white'),
    technique: z.enum(['softer', 'precise']).optional().describe('Rendering technique'),
    blendMode: z.string().optional().describe('Blend mode'),
}).describe('Outer glow effect');
const innerGlowSchema = z.object({
    opacity: z.number().min(0).max(100).optional().default(75).describe('Glow opacity 0-100'),
    spread: z.number().min(0).max(100).optional().default(0).describe('Glow choke percentage'),
    size: z.number().optional().default(5).describe('Glow blur size in pixels'),
    color: colorSchema.optional().describe('Glow color — defaults to white'),
    technique: z.enum(['softer', 'precise']).optional().describe('Rendering technique'),
    source: z.enum(['center', 'edge']).optional().describe('Glow source'),
    blendMode: z.string().optional().describe('Blend mode'),
}).describe('Inner glow effect');
const bevelEmbossSchema = z.object({
    style: z.enum(['outerBevel', 'innerBevel', 'emboss', 'pillowEmboss', 'strokeEmboss']).describe('Bevel style'),
    technique: z.enum(['smooth', 'chiselHard', 'chiselSoft']).describe('Bevel technique'),
    depth: z.number().optional().default(100).describe('Effect depth percentage'),
    direction: z.enum(['up', 'down']).optional().default('up').describe('Bevel direction'),
    size: z.number().optional().default(5).describe('Bevel size in pixels'),
    soften: z.number().optional().default(0).describe('Soften amount in pixels'),
    highlightOpacity: z.number().min(0).max(100).optional().describe('Highlight opacity'),
    shadowOpacity: z.number().min(0).max(100).optional().describe('Shadow opacity'),
    angle: z.number().optional().describe('Light angle in degrees'),
    altitude: z.number().optional().describe('Light altitude in degrees'),
}).describe('Bevel and Emboss effect');
const gradientOverlaySchema = z.object({
    angle: z.number().describe('Gradient angle in degrees'),
    scale: z.number().optional().default(100).describe('Gradient scale percentage'),
    blendMode: z.string().optional().describe('Blend mode'),
    opacity: z.number().min(0).max(100).optional().default(100).describe('Overlay opacity'),
    color1: colorSchema.describe('Gradient start color'),
    color2: colorSchema.describe('Gradient end color'),
    type: z.enum(['linear', 'radial', 'angle', 'reflected', 'diamond']).optional().default('linear').describe('Gradient type'),
}).describe('Gradient overlay effect');
const patternOverlaySchema = z.object({
    patternName: z.string().describe('Name of a loaded pattern in Photoshop'),
    scale: z.number().optional().default(100).describe('Pattern scale percentage'),
    blendMode: z.string().optional().describe('Blend mode'),
    opacity: z.number().min(0).max(100).optional().default(100).describe('Overlay opacity'),
}).describe('Pattern overlay effect');
const satinSchema = z.object({
    blendMode: z.string().optional().describe('Blend mode'),
    color: colorSchema.describe('Satin color'),
    opacity: z.number().min(0).max(100).describe('Satin opacity 0-100'),
    angle: z.number().describe('Angle in degrees'),
    distance: z.number().describe('Distance in pixels'),
    size: z.number().describe('Size in pixels'),
}).describe('Satin effect');
const colorOverlaySchema = z.object({
    color: colorSchema.describe('Overlay color'),
    blendMode: z.string().optional().describe('Blend mode'),
    opacity: z.number().min(0).max(100).optional().default(100).describe('Overlay opacity'),
}).describe('Color overlay effect');
const strokeSchema = z.object({
    size: z.number().describe('Stroke width in pixels'),
    position: z.enum(['outside', 'inside', 'center']).optional().default('outside').describe('Stroke position'),
    blendMode: z.string().optional().describe('Blend mode'),
    opacity: z.number().min(0).max(100).optional().default(100).describe('Stroke opacity'),
    color: colorSchema.describe('Stroke color'),
}).describe('Stroke effect');
export function registerStyleTools(server, connection) {
    // ── ps_set_layer_style ──────────────────────────────────────────────
    server.registerTool('ps_set_layer_style', {
        title: 'Set Layer Style',
        description: 'The POWER tool for layer effects. Supply any combination of effects — dropShadow, innerShadow, outerGlow, innerGlow, bevelEmboss, gradientOverlay, patternOverlay, satin, colorOverlay, stroke — and they are all applied in a single call. Omitted effects are left unchanged. This replaces a dozen individual effect tools.',
        inputSchema: {
            dropShadow: dropShadowSchema.optional(),
            innerShadow: innerShadowSchema.optional(),
            outerGlow: outerGlowSchema.optional(),
            innerGlow: innerGlowSchema.optional(),
            bevelEmboss: bevelEmbossSchema.optional(),
            gradientOverlay: gradientOverlaySchema.optional(),
            patternOverlay: patternOverlaySchema.optional(),
            satin: satinSchema.optional(),
            colorOverlay: colorOverlaySchema.optional(),
            stroke: strokeSchema.optional(),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
        },
    }, async (args) => {
        try {
            // Transform nested color objects to flat r/g/b for StylesConfig compatibility
            const flattenColor = (obj, colorField = 'color') => {
                if (!obj)
                    return undefined;
                const c = obj[colorField];
                const { [colorField]: _, ...rest } = obj;
                return c ? { ...rest, r: c.r, g: c.g, b: c.b } : { ...rest, r: 0, g: 0, b: 0 };
            };
            const config = {};
            if (args.dropShadow)
                config.dropShadow = flattenColor(args.dropShadow);
            if (args.innerShadow)
                config.innerShadow = flattenColor(args.innerShadow);
            if (args.outerGlow)
                config.outerGlow = flattenColor(args.outerGlow);
            if (args.innerGlow)
                config.innerGlow = flattenColor(args.innerGlow);
            if (args.bevelEmboss)
                config.bevelEmboss = args.bevelEmboss;
            if (args.colorOverlay) {
                const co = args.colorOverlay;
                const c = co.color;
                config.colorOverlay = { r: c.r, g: c.g, b: c.b, blendMode: co.blendMode ?? 'normal', opacity: co.opacity ?? 100 };
            }
            if (args.gradientOverlay) {
                const go = args.gradientOverlay;
                config.gradientOverlay = {
                    angle: go.angle, scale: go.scale ?? 100,
                    blendMode: go.blendMode ?? 'normal', opacity: go.opacity ?? 100,
                    color1: go.color1, color2: go.color2,
                    gradientType: go.type ?? 'linear',
                };
            }
            if (args.patternOverlay) {
                const po = args.patternOverlay;
                config.patternOverlay = {
                    patternName: po.patternName, scale: po.scale ?? 100,
                    blendMode: po.blendMode ?? 'normal', opacity: po.opacity ?? 100,
                };
            }
            if (args.satin) {
                const s = args.satin;
                const c = s.color;
                config.satin = {
                    blendMode: s.blendMode ?? 'multiply', r: c.r, g: c.g, b: c.b,
                    opacity: s.opacity, angle: s.angle, distance: s.distance, size: s.size,
                };
            }
            if (args.stroke) {
                const st = args.stroke;
                const c = st.color;
                config.stroke = {
                    size: st.size, position: st.position ?? 'outside',
                    blendMode: st.blendMode ?? 'normal', opacity: st.opacity ?? 100,
                    r: c.r, g: c.g, b: c.b,
                };
            }
            const script = setMultipleStylesScript(config);
            const execResult = await connection.executeScript(script);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Failed to set layer style: ${msg}` }] };
        }
    });
    // ── ps_set_layer_properties ─────────────────────────────────────────
    server.registerTool('ps_set_layer_properties', {
        title: 'Set Layer Properties',
        description: 'Sets opacity, blend mode, and/or fill opacity on the active layer. Consolidates what was previously three separate tools.',
        inputSchema: {
            opacity: z.number().min(0).max(100).optional().describe('Layer opacity 0-100'),
            blendMode: blendModeEnum.optional().describe('Layer blend mode'),
            fillOpacity: z.number().min(0).max(100).optional().describe('Fill opacity 0-100 (affects content but not effects)'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
        },
    }, async (args) => {
        try {
            const script = setLayerPropertiesScript({
                opacity: args.opacity,
                blendMode: args.blendMode,
                fillOpacity: args.fillOpacity,
            });
            const execResult = await connection.executeScript(script);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Failed to set layer properties: ${msg}` }] };
        }
    });
}
//# sourceMappingURL=style.js.map