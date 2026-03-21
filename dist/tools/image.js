/**
 * Image tools — place external images and resize canvas/image.
 */
import { z } from 'zod';
import { placeImageScript, resizeScript } from '../scripts/image.js';
export function registerImageTools(server, connection) {
    // ── ps_place_image ──────────────────────────────────────────────────
    server.registerTool('ps_place_image', {
        title: 'Place Image',
        description: 'Places an external image file into the active document. By default it is placed as a Smart Object for non-destructive editing. Optionally set position and dimensions.',
        inputSchema: {
            filePath: z.string().describe('Absolute path to the image file on disk'),
            x: z.number().optional().describe('X position in pixels — defaults to 0'),
            y: z.number().optional().describe('Y position in pixels — defaults to 0'),
            width: z.number().optional().describe('Desired width in pixels — scales proportionally if only one dimension is given'),
            height: z.number().optional().describe('Desired height in pixels — scales proportionally if only one dimension is given'),
            asSmartObject: z.boolean().optional().default(true).describe('Place as Smart Object — default true'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
        },
    }, async (args) => {
        try {
            const script = placeImageScript({
                filePath: args.filePath,
                x: args.x,
                y: args.y,
                width: args.width,
                height: args.height,
                asSmartObject: args.asSmartObject ?? true,
            });
            const execResult = await connection.executeScript(script);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Failed to place image: ${msg}` }] };
        }
    });
    // ── ps_resize ───────────────────────────────────────────────────────
    server.registerTool('ps_resize', {
        title: 'Resize Canvas or Image',
        description: 'Resizes the canvas (adds/removes space around content) or the image (resamples all content). Use "canvas" to change document bounds without scaling, or "image" to scale everything.',
        inputSchema: {
            action: z.enum(['canvas', 'image']).describe('"canvas" changes bounds, "image" resamples content'),
            width: z.number().describe('New width in pixels'),
            height: z.number().describe('New height in pixels'),
            resampleMethod: z.enum([
                'bicubic',
                'bilinear',
                'nearest-neighbor',
            ]).optional().describe('Resampling method for image resize — default bicubic'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: true,
        },
    }, async (args) => {
        try {
            const script = resizeScript({
                action: args.action,
                width: args.width,
                height: args.height,
                resampleMethod: args.resampleMethod,
            });
            const execResult = await connection.executeScript(script);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Resize failed: ${msg}` }] };
        }
    });
}
//# sourceMappingURL=image.js.map