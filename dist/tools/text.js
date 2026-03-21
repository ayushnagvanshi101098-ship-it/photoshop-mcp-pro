/**
 * Text tools — create and update text layers with full typographic control.
 */
import { z } from 'zod';
import { createPointTextScript, createAreaTextScript, setTextPropertiesScript, setTextWarpScript, updateTextContentScript, setTextFontScript, setTextColorScript, setTextAlignmentScript, } from '../scripts/text.js';
const colorSchema = z.object({
    r: z.number().min(0).max(255).describe('Red channel 0-255'),
    g: z.number().min(0).max(255).describe('Green channel 0-255'),
    b: z.number().min(0).max(255).describe('Blue channel 0-255'),
});
const warpSchema = z.object({
    style: z.string().describe('Warp style name e.g. "arc", "bulge", "flag", "wave", "fish"'),
    bend: z.number().describe('Bend amount -100 to 100'),
    hDistortion: z.number().optional().default(0).describe('Horizontal distortion -100 to 100'),
    vDistortion: z.number().optional().default(0).describe('Vertical distortion -100 to 100'),
});
export function registerTextTools(server, connection) {
    // ── ps_create_text ──────────────────────────────────────────────────
    server.registerTool('ps_create_text', {
        title: 'Create Text Layer',
        description: 'Creates a text layer with full typographic control in a single call — font, size, color, alignment, tracking, leading, and warp. Use type "point" for single-line text or "area" for a bounded text box.',
        inputSchema: {
            text: z.string().describe('The text content to display'),
            x: z.number().describe('X position in pixels'),
            y: z.number().describe('Y position in pixels'),
            type: z.enum(['point', 'area']).describe('"point" for single-line, "area" for a bounded text box'),
            width: z.number().optional().describe('Text box width in pixels (required for area type)'),
            height: z.number().optional().describe('Text box height in pixels (required for area type)'),
            fontSize: z.number().describe('Font size in points'),
            fontName: z.string().optional().default('ArialMT').describe('PostScript font name — default ArialMT'),
            color: colorSchema.describe('Text color {r,g,b}'),
            alignment: z.enum(['left', 'center', 'right', 'justified']).optional().describe('Text alignment'),
            tracking: z.number().optional().describe('Letter spacing in thousandths of an em'),
            leading: z.number().optional().describe('Line spacing in points — omit for auto leading'),
            warp: warpSchema.optional().describe('Text warp effect'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
        },
    }, async (args) => {
        try {
            const fontName = args.fontName ?? 'ArialMT';
            const { r, g, b } = args.color;
            // Create the text layer
            let script;
            if (args.type === 'area') {
                script = createAreaTextScript(args.text, args.x, args.y, args.width ?? 300, args.height ?? 200, args.fontSize, fontName, r, g, b);
            }
            else {
                script = createPointTextScript(args.text, args.x, args.y, args.fontSize, fontName, r, g, b);
            }
            // Apply optional properties (tracking, leading)
            if (args.tracking !== undefined || args.leading !== undefined) {
                script += '\n' + setTextPropertiesScript(args.tracking, args.leading);
            }
            // Apply alignment if specified (and not already handled by create)
            if (args.alignment) {
                const alignMap = {
                    left: 'LEFT', center: 'CENTER', right: 'RIGHT', justified: 'FULLYJUSTIFIED',
                };
                script += '\n' + setTextAlignmentScript(alignMap[args.alignment] ?? 'LEFT');
            }
            // Apply optional warp
            if (args.warp) {
                script += '\n' + setTextWarpScript(args.warp.style, args.warp.bend, args.warp.hDistortion ?? 0, args.warp.vDistortion ?? 0);
            }
            const execResult = await connection.executeScript(script);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Failed to create text: ${msg}` }] };
        }
    });
    // ── ps_update_text ──────────────────────────────────────────────────
    server.registerTool('ps_update_text', {
        title: 'Update Text Layer',
        description: 'Updates a single property on the active text layer — content, font, size, color, alignment, tracking, leading, or warp. Targets the currently active layer, so select the text layer first.',
        inputSchema: {
            property: z.enum([
                'content',
                'font',
                'size',
                'color',
                'alignment',
                'tracking',
                'leading',
                'warp',
            ]).describe('Which text property to change'),
            value: z.any().describe('New value — string for content/font/alignment, number for size/tracking/leading, {r,g,b} for color, {style,bend,hDistortion,vDistortion} for warp'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
        },
    }, async (args) => {
        try {
            let script;
            const val = args.value;
            switch (args.property) {
                case 'content':
                    script = updateTextContentScript(String(val));
                    break;
                case 'font':
                    script = setTextFontScript(String(val));
                    break;
                case 'size':
                    script = setTextFontScript('', Number(val));
                    break;
                case 'color':
                    script = setTextColorScript(val.r, val.g, val.b);
                    break;
                case 'alignment':
                    script = setTextAlignmentScript(String(val));
                    break;
                case 'tracking':
                    script = setTextPropertiesScript(Number(val), undefined);
                    break;
                case 'leading':
                    script = setTextPropertiesScript(undefined, Number(val));
                    break;
                case 'warp':
                    script = setTextWarpScript(val.style, val.bend, val.hDistortion ?? 0, val.vDistortion ?? 0);
                    break;
                default:
                    throw new Error(`Unknown text property: ${args.property}`);
            }
            const execResult = await connection.executeScript(script);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Failed to update text: ${msg}` }] };
        }
    });
}
//# sourceMappingURL=text.js.map