/**
 * Script tool — raw ExtendScript execution escape hatch.
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { PhotoshopConnection } from './types.js';
import { z } from 'zod';


export function registerScriptTools(server: McpServer, connection: PhotoshopConnection): void {

  server.registerTool(
    'ps_execute_script',
    {
      title: 'Execute ExtendScript',
      description:
        'Runs arbitrary ExtendScript code directly in Photoshop. This is the escape hatch for anything the other tools cannot do. The script string is passed to Photoshop as-is. Use with care — there are no guardrails. Returns whatever the script evaluates to.',
      inputSchema: {
        script: z.string().describe('Raw ExtendScript code to execute in Photoshop'),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        openWorldHint: true,
      },
    },
    async (args) => {
      try {
        const execResult = await connection.executeScript(args.script);
        if (!execResult.success) { return { isError: true, content: [{ type: 'text', text: execResult.result }] }; }
        return { content: [{ type: 'text', text: execResult.result }] };
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        return { isError: true, content: [{ type: 'text', text: `Script execution failed: ${msg}` }] };
      }
    },
  );
}
