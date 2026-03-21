/**
 * History tool — undo, redo, and inspect history states.
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { PhotoshopConnection } from './types.js';
import { z } from 'zod';
import { historyActionScript } from '../scripts/history.js';


export function registerHistoryTools(server: McpServer, connection: PhotoshopConnection): void {

  server.registerTool(
    'ps_history',
    {
      title: 'History',
      description:
        'Manages document history. "undo" steps backward (default 1 step), "redo" steps forward, "get-states" returns the list of history states. Use undo to recover from mistakes.',
      inputSchema: {
        action: z.enum(['undo', 'redo', 'get-states']).describe('History action'),
        steps: z.number().min(1).optional().default(1).describe('Number of steps to undo or redo — default 1'),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
      },
    },
    async (args) => {
      try {
        const script = historyActionScript({
          action: args.action,
          steps: args.steps ?? 1,
        });
        const execResult = await connection.executeScript(script);
        if (!execResult.success) { return { isError: true, content: [{ type: 'text', text: execResult.result }] }; }
        return { content: [{ type: 'text', text: execResult.result }] };
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        return { isError: true, content: [{ type: 'text', text: `History action failed: ${msg}` }] };
      }
    },
  );
}
