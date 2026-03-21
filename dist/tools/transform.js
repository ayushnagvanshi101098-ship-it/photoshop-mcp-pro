/**
 * Transform tools — move, scale, rotate, flip, fit, and align layers.
 */
import { z } from 'zod';
import { transformLayerScript, alignLayerScript } from '../scripts/transform.js';
export function registerTransformTools(server, connection) {
    // ── ps_transform ────────────────────────────────────────────────────
    server.registerTool('ps_transform', {
        title: 'Transform Layer',
        description: 'Applies a transform to the active (or named) layer. Supports move, scale, rotate, flip-horizontal, flip-vertical, and fit-to-document — all in one tool. Supply only the parameters relevant to your action.',
        inputSchema: {
            action: z.enum([
                'move',
                'scale',
                'rotate',
                'flip-horizontal',
                'flip-vertical',
                'fit-to-document',
            ]).describe('The transform to apply'),
            layerName: z.string().optional().describe('Target layer — defaults to active layer'),
            x: z.number().optional().describe('Horizontal delta in pixels (for move)'),
            y: z.number().optional().describe('Vertical delta in pixels (for move)'),
            angle: z.number().optional().describe('Rotation angle in degrees (for rotate)'),
            scalePercent: z.number().optional().describe('Scale percentage — 100 = no change (for scale)'),
            anchorPosition: z.enum([
                'center',
                'top-left',
                'top-right',
                'bottom-left',
                'bottom-right',
            ]).optional().describe('Anchor point for scale and rotate transforms'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
        },
    }, async (args) => {
        try {
            const script = transformLayerScript({
                action: args.action,
                layerName: args.layerName,
                x: args.x,
                y: args.y,
                angle: args.angle,
                scalePercent: args.scalePercent,
                anchorPosition: args.anchorPosition,
            });
            const execResult = await connection.executeScript(script);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Transform failed: ${msg}` }] };
        }
    });
    // ── ps_align ────────────────────────────────────────────────────────
    server.registerTool('ps_align', {
        title: 'Align Layer',
        description: 'Aligns a layer relative to the document bounds. Use center-both to perfectly center a layer, or pick an edge alignment.',
        inputSchema: {
            alignment: z.enum([
                'center-horizontal',
                'center-vertical',
                'center-both',
                'left',
                'right',
                'top',
                'bottom',
            ]).describe('Alignment direction relative to document bounds'),
            layerName: z.string().optional().describe('Target layer — defaults to active layer'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
        },
    }, async (args) => {
        try {
            const script = alignLayerScript({
                alignment: args.alignment,
                layerName: args.layerName,
            });
            const execResult = await connection.executeScript(script);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Align failed: ${msg}` }] };
        }
    });
}
//# sourceMappingURL=transform.js.map