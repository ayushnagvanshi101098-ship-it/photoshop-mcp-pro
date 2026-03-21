/**
 * Adjustment tool — create non-destructive adjustment layers.
 */
import { z } from 'zod';
import { addCurvesLayerScript, addLevelsLayerScript, addHueSaturationLayerScript, addColorBalanceLayerScript, addGradientMapLayerScript, addSolidColorLayerScript, addPhotoFilterLayerScript, } from '../scripts/adjustments.js';
const colorSchema = z.object({
    r: z.number().min(0).max(255).describe('Red 0-255'),
    g: z.number().min(0).max(255).describe('Green 0-255'),
    b: z.number().min(0).max(255).describe('Blue 0-255'),
});
const colorBalanceChannelSchema = z.object({
    cyan_red: z.number().min(-100).max(100).optional().default(0).describe('Cyan-Red balance -100 to 100'),
    magenta_green: z.number().min(-100).max(100).optional().default(0).describe('Magenta-Green balance -100 to 100'),
    yellow_blue: z.number().min(-100).max(100).optional().default(0).describe('Yellow-Blue balance -100 to 100'),
});
export function registerAdjustmentTools(server, connection) {
    server.registerTool('ps_add_adjustment', {
        title: 'Add Adjustment Layer',
        description: 'Creates a NON-DESTRUCTIVE adjustment layer above the active layer. Supports curves, levels, hue-saturation, color-balance, gradient-map, solid-color, photo-filter, brightness-contrast, and invert. Supply the type and its specific params object.',
        inputSchema: {
            type: z.enum([
                'curves',
                'levels',
                'hue-saturation',
                'color-balance',
                'gradient-map',
                'solid-color',
                'photo-filter',
                'brightness-contrast',
                'invert',
            ]).describe('Adjustment layer type'),
            params: z.object({
                // curves
                points: z.array(z.object({
                    input: z.number().min(0).max(255).describe('Input value 0-255'),
                    output: z.number().min(0).max(255).describe('Output value 0-255'),
                })).optional().describe('Curve control points (curves)'),
                // levels
                inputShadows: z.number().min(0).max(255).optional().describe('Input shadows 0-255 (levels)'),
                inputHighlights: z.number().min(0).max(255).optional().describe('Input highlights 0-255 (levels)'),
                gamma: z.number().min(0.01).max(9.99).optional().describe('Gamma / midtone value (levels)'),
                outputShadows: z.number().min(0).max(255).optional().describe('Output shadows 0-255 (levels)'),
                outputHighlights: z.number().min(0).max(255).optional().describe('Output highlights 0-255 (levels)'),
                // hue-saturation
                hue: z.number().min(-180).max(180).optional().describe('Hue shift -180 to 180 (hue-saturation)'),
                saturation: z.number().min(-100).max(100).optional().describe('Saturation -100 to 100 (hue-saturation)'),
                lightness: z.number().min(-100).max(100).optional().describe('Lightness -100 to 100 (hue-saturation)'),
                colorize: z.boolean().optional().describe('Enable colorize mode (hue-saturation)'),
                // color-balance
                shadows: colorBalanceChannelSchema.optional().describe('Shadow color balance (color-balance)'),
                midtones: colorBalanceChannelSchema.optional().describe('Midtone color balance (color-balance)'),
                highlights: colorBalanceChannelSchema.optional().describe('Highlight color balance (color-balance)'),
                // gradient-map
                color1: colorSchema.optional().describe('Gradient start color (gradient-map)'),
                color2: colorSchema.optional().describe('Gradient end color (gradient-map)'),
                // solid-color
                r: z.number().min(0).max(255).optional().describe('Red value (solid-color)'),
                g: z.number().min(0).max(255).optional().describe('Green value (solid-color)'),
                b: z.number().min(0).max(255).optional().describe('Blue value (solid-color)'),
                // photo-filter
                color: colorSchema.optional().describe('Filter color (photo-filter)'),
                density: z.number().min(1).max(100).optional().describe('Filter density 1-100 (photo-filter)'),
                preserveLuminosity: z.boolean().optional().default(true).describe('Preserve luminosity (photo-filter)'),
                // brightness-contrast
                brightness: z.number().min(-150).max(150).optional().describe('Brightness -150 to 150 (brightness-contrast)'),
                contrast: z.number().min(-50).max(100).optional().describe('Contrast -50 to 100 (brightness-contrast)'),
            }).optional().default({}).describe('Type-specific parameters — see each adjustment type for which fields apply'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
        },
    }, async (args) => {
        try {
            const p = args.params ?? {};
            let script;
            switch (args.type) {
                case 'curves':
                    script = addCurvesLayerScript(p.points ?? [{ input: 0, output: 0 }, { input: 255, output: 255 }]);
                    break;
                case 'levels':
                    script = addLevelsLayerScript(p.inputShadows ?? 0, p.inputHighlights ?? 255, p.gamma ?? 1.0, p.outputShadows ?? 0, p.outputHighlights ?? 255);
                    break;
                case 'hue-saturation':
                    script = addHueSaturationLayerScript(p.hue ?? 0, p.saturation ?? 0, p.lightness ?? 0, p.colorize ?? false);
                    break;
                case 'color-balance': {
                    const defaultCB = { cyan_red: 0, magenta_green: 0, yellow_blue: 0 };
                    script = addColorBalanceLayerScript({ ...defaultCB, ...p.shadows }, { ...defaultCB, ...p.midtones }, { ...defaultCB, ...p.highlights });
                    break;
                }
                case 'gradient-map':
                    script = addGradientMapLayerScript(p.color1 ?? { r: 0, g: 0, b: 0 }, p.color2 ?? { r: 255, g: 255, b: 255 });
                    break;
                case 'solid-color':
                    script = addSolidColorLayerScript(p.r ?? 255, p.g ?? 0, p.b ?? 0);
                    break;
                case 'photo-filter':
                    script = addPhotoFilterLayerScript(p.color?.r ?? 236, p.color?.g ?? 138, p.color?.b ?? 0, p.density ?? 25, p.preserveLuminosity ?? true);
                    break;
                case 'brightness-contrast':
                    // No existing script — generate inline
                    script = `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putClass(stringIDToTypeID("adjustmentLayer"));
  desc.putReference(stringIDToTypeID("null"), ref);
  var adjDesc = new ActionDescriptor();
  var typeDesc = new ActionDescriptor();
  typeDesc.putInteger(stringIDToTypeID("brightness"), ${p.brightness ?? 0});
  typeDesc.putInteger(stringIDToTypeID("contrast"), ${p.contrast ?? 0});
  adjDesc.putObject(stringIDToTypeID("type"), stringIDToTypeID("brightnessEvent"), typeDesc);
  desc.putObject(stringIDToTypeID("using"), stringIDToTypeID("adjustmentLayer"), adjDesc);
  executeAction(stringIDToTypeID("make"), desc, DialogModes.NO);
  return "ok";
})();`;
                    break;
                case 'invert':
                    script = `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putClass(stringIDToTypeID("adjustmentLayer"));
  desc.putReference(stringIDToTypeID("null"), ref);
  var adjDesc = new ActionDescriptor();
  adjDesc.putObject(stringIDToTypeID("type"), stringIDToTypeID("invert"), new ActionDescriptor());
  desc.putObject(stringIDToTypeID("using"), stringIDToTypeID("adjustmentLayer"), adjDesc);
  executeAction(stringIDToTypeID("make"), desc, DialogModes.NO);
  return "ok";
})();`;
                    break;
                default:
                    throw new Error(`Unknown adjustment type: ${args.type}`);
            }
            const execResult = await connection.executeScript(script);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Failed to add adjustment: ${msg}` }] };
        }
    });
}
//# sourceMappingURL=adjustment.js.map