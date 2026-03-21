/**
 * Smart Object tool — convert layers and place files as smart objects.
 */
import { z } from 'zod';
import { convertToSmartObjectScript, placeAsSmartObjectScript } from '../scripts/smart-objects.js';
export function registerSmartObjectTools(server, connection) {
    server.registerTool('ps_smart_object', {
        title: 'Smart Object',
        description: 'Manages Smart Objects. "convert" converts the active layer to a Smart Object for non-destructive editing. "place-file" embeds an external file as a new Smart Object layer.',
        inputSchema: {
            action: z.enum(['convert', 'place-file']).describe('"convert" active layer or "place-file" from disk'),
            filePath: z.string().optional().describe('Absolute file path to place (required for place-file)'),
            x: z.number().optional().describe('X position in pixels for placed file'),
            y: z.number().optional().describe('Y position in pixels for placed file'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
        },
    }, async (args) => {
        try {
            let script;
            if (args.action === 'convert') {
                script = convertToSmartObjectScript();
            }
            else {
                if (!args.filePath) {
                    throw new Error('filePath is required for place-file action');
                }
                script = placeAsSmartObjectScript(args.filePath, args.x, args.y);
            }
            const execResult = await connection.executeScript(script);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Smart object action failed: ${msg}` }] };
        }
    });
}
//# sourceMappingURL=smart-object.js.map