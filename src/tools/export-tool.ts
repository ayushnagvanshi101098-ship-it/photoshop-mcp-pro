/**
 * Export tool — export documents to various file formats.
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { PhotoshopConnection } from './types.js';
import { z } from 'zod';
import { exportDocumentScript } from '../scripts/export.js';


export function registerExportTools(server: McpServer, connection: PhotoshopConnection): void {

  server.registerTool(
    'ps_export',
    {
      title: 'Export Document',
      description:
        'Exports the active document to a file. Supports PNG (with optional scaling), JPEG (with quality), PSD, and TIFF. Provide an absolute file path.',
      inputSchema: {
        format: z.enum(['PNG', 'JPEG', 'PSD', 'TIFF']).describe('Output format'),
        path: z.string().describe('Absolute file path to export to'),
        quality: z.number().min(1).max(12).optional().describe('JPEG quality 1-12 (only for JPEG)'),
        scale: z.number().min(0.1).max(10).optional().describe('Export scale factor, e.g. 2 for 2x (only for PNG)'),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
      },
    },
    async (args) => {
      try {
        const script = exportDocumentScript({
          format: args.format,
          path: args.path,
          quality: args.quality,
          scale: args.scale,
        });
        const execResult = await connection.executeScript(script);
        if (!execResult.success) { return { isError: true, content: [{ type: 'text', text: execResult.result }] }; }
        return { content: [{ type: 'text', text: execResult.result }] };
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        return { isError: true, content: [{ type: 'text', text: `Export failed: ${msg}` }] };
      }
    },
  );
}
