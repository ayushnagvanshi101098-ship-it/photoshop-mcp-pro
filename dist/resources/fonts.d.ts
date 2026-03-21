/**
 * Font catalog resources for Photoshop MCP Pro.
 * 24 curated font pairings across 12 design moods (2 pairings per mood).
 * All font names are exact Google Fonts names.
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
export interface FontSpec {
    name: string;
    weight: string;
    source: 'google-fonts';
}
export interface FontPairing {
    display: FontSpec;
    body: FontSpec;
    vibe: string;
}
export interface FontMoodEntry {
    pairings: FontPairing[];
    avoid: string[];
}
export declare const FONT_CATALOG: Record<string, FontMoodEntry>;
export declare function registerFontResources(server: McpServer): void;
//# sourceMappingURL=fonts.d.ts.map