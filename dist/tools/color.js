/**
 * Color tool — foreground/background color management and pixel sampling.
 */
import { z } from 'zod';
import { colorActionScript } from '../scripts/color.js';
const colorSchema = z.object({
    r: z.number().min(0).max(255).describe('Red 0-255'),
    g: z.number().min(0).max(255).describe('Green 0-255'),
    b: z.number().min(0).max(255).describe('Blue 0-255'),
});
export function registerColorTools(server, connection) {
    server.registerTool('ps_color', {
        title: 'Color',
        description: 'Manages foreground and background colors. "set-foreground" / "set-background" set the app color (provide color). "swap" swaps foreground and background. "sample-pixel" reads the color at the given x,y coordinate.',
        inputSchema: {
            action: z.enum([
                'set-foreground',
                'set-background',
                'swap',
                'sample-pixel',
            ]).describe('Color action'),
            color: colorSchema.optional().describe('Color value for set-foreground / set-background'),
            x: z.number().optional().describe('X pixel coordinate for sample-pixel'),
            y: z.number().optional().describe('Y pixel coordinate for sample-pixel'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
        },
    }, async (args) => {
        try {
            const script = colorActionScript({
                action: args.action,
                color: args.color,
                x: args.x,
                y: args.y,
            });
            const execResult = await connection.executeScript(script);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Color action failed: ${msg}` }] };
        }
    });
}
//# sourceMappingURL=color.js.map