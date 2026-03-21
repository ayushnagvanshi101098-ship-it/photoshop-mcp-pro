/**
 * Curated color palette resources for Photoshop MCP Pro.
 * 36 hand-picked palettes across 12 design moods (3 variants each).
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
export interface Palette {
    name: string;
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
    muted: string;
}
export declare const CURATED_PALETTES: Record<string, Palette[]>;
export declare function registerPaletteResources(server: McpServer): void;
//# sourceMappingURL=palettes.d.ts.map