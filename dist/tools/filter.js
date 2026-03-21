/**
 * Filter tool — apply Photoshop filters (blur, sharpen, noise, radial-blur).
 */
import { z } from 'zod';
import { applyFilterScript } from '../scripts/filter.js';
export function registerFilterTools(server, connection) {
    server.registerTool('ps_apply_filter', {
        title: 'Apply Filter',
        description: 'Applies a destructive filter to the active layer. Supported: gaussian-blur, motion-blur, sharpen (unsharp mask), noise (add noise), radial-blur. Supply the filter type and its specific params object.',
        inputSchema: {
            type: z.enum([
                'gaussian-blur',
                'motion-blur',
                'sharpen',
                'noise',
                'radial-blur',
            ]).describe('Filter type to apply'),
            params: z.object({
                radius: z.number().min(0.1).max(250).optional().describe('Blur radius in pixels (gaussian-blur, sharpen)'),
                angle: z.number().min(-360).max(360).optional().describe('Motion blur angle in degrees (motion-blur)'),
                distance: z.number().min(1).max(2000).optional().describe('Motion blur distance in pixels (motion-blur)'),
                amount: z.number().optional().describe('Effect amount — 1-500 for sharpen, 0.1-400 for noise, 1-100 for radial-blur'),
                threshold: z.number().min(0).max(255).optional().describe('Unsharp mask threshold 0-255 (sharpen)'),
                distribution: z.enum(['uniform', 'gaussian']).optional().describe('Noise distribution (noise)'),
                monochromatic: z.boolean().optional().describe('Monochromatic noise (noise)'),
                method: z.enum(['spin', 'zoom']).optional().describe('Radial blur method (radial-blur)'),
                quality: z.enum(['draft', 'good', 'best']).optional().describe('Radial blur quality (radial-blur)'),
            }).describe('Filter-specific parameters — see each filter type for which fields apply'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: true,
        },
    }, async (args) => {
        try {
            const script = applyFilterScript({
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
            return { isError: true, content: [{ type: 'text', text: `Failed to apply filter: ${msg}` }] };
        }
    });
}
//# sourceMappingURL=filter.js.map