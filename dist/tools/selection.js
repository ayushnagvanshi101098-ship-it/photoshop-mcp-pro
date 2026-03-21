/**
 * Selection and mask tools — create selections and manage layer masks.
 */
import { z } from 'zod';
import { selectScript, maskScript } from '../scripts/selection.js';
export function registerSelectionTools(server, connection) {
    // ── ps_select ───────────────────────────────────────────────────────
    server.registerTool('ps_select', {
        title: 'Select',
        description: 'Creates or modifies selections. Use "all" to select everything, "none" to deselect, "inverse" to invert, or create geometric / color-range selections. For rectangle/ellipse, provide bounds; for color-range, provide a sample color and fuzziness.',
        inputSchema: {
            type: z.enum([
                'all',
                'none',
                'inverse',
                'rectangle',
                'ellipse',
                'color-range',
            ]).describe('Selection type'),
            params: z.object({
                left: z.number().optional().describe('Selection left edge in pixels (rectangle, ellipse)'),
                top: z.number().optional().describe('Selection top edge in pixels (rectangle, ellipse)'),
                right: z.number().optional().describe('Selection right edge in pixels (rectangle, ellipse)'),
                bottom: z.number().optional().describe('Selection bottom edge in pixels (rectangle, ellipse)'),
                r: z.number().min(0).max(255).optional().describe('Sample red for color-range'),
                g: z.number().min(0).max(255).optional().describe('Sample green for color-range'),
                b: z.number().min(0).max(255).optional().describe('Sample blue for color-range'),
                fuzziness: z.number().min(0).max(200).optional().describe('Color range fuzziness 0-200'),
            }).optional().describe('Type-specific selection parameters'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
        },
    }, async (args) => {
        try {
            const script = selectScript({
                type: args.type,
                params: args.params,
            });
            const execResult = await connection.executeScript(script);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Selection failed: ${msg}` }] };
        }
    });
    // ── ps_mask ─────────────────────────────────────────────────────────
    server.registerTool('ps_mask', {
        title: 'Layer Mask',
        description: 'Creates or manages layer masks. "create" adds a reveal-all mask, "create-from-selection" adds a mask from the current selection, "apply" merges the mask into the layer, "delete" removes it.',
        inputSchema: {
            action: z.enum([
                'create',
                'apply',
                'delete',
                'create-from-selection',
            ]).describe('Mask action to perform'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: true,
        },
    }, async (args) => {
        try {
            const script = maskScript({ action: args.action });
            const execResult = await connection.executeScript(script);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Mask operation failed: ${msg}` }] };
        }
    });
}
//# sourceMappingURL=selection.js.map