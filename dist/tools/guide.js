/**
 * Guide tool — add, remove, and query guides and grids.
 */
import { z } from 'zod';
import { addGuideScript, addGridGuidesScript, removeAllGuidesScript, getGuidesScript, } from '../scripts/guides.js';
export function registerGuideTools(server, connection) {
    server.registerTool('ps_guide', {
        title: 'Guides',
        description: 'Manages document guides. "add" places a single guide at a position. "add-grid" creates an evenly-spaced grid of guides. "remove-all" clears all guides. "get" returns current guide positions.',
        inputSchema: {
            action: z.enum(['add', 'add-grid', 'remove-all', 'get']).describe('Guide action'),
            orientation: z.enum(['horizontal', 'vertical']).optional().describe('Guide orientation (for add)'),
            position: z.number().optional().describe('Guide position in pixels (for add)'),
            columns: z.number().min(1).optional().describe('Number of columns for grid (add-grid)'),
            rows: z.number().min(1).optional().describe('Number of rows for grid (add-grid)'),
            gutter: z.number().min(0).optional().describe('Gutter width in pixels between grid cells (add-grid)'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
        },
    }, async (args) => {
        try {
            let script;
            switch (args.action) {
                case 'add':
                    if (args.orientation === undefined || args.position === undefined) {
                        throw new Error('orientation and position are required for add');
                    }
                    script = addGuideScript(args.position, args.orientation);
                    break;
                case 'add-grid':
                    script = addGridGuidesScript(args.columns ?? 3, args.rows ?? 3, args.gutter ?? 0);
                    break;
                case 'remove-all':
                    script = removeAllGuidesScript();
                    break;
                case 'get':
                    script = getGuidesScript();
                    break;
                default:
                    throw new Error(`Unknown guide action: ${args.action}`);
            }
            const execResult = await connection.executeScript(script);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Guide action failed: ${msg}` }] };
        }
    });
}
//# sourceMappingURL=guide.js.map