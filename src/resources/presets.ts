/**
 * Document preset resources for Photoshop MCP Pro.
 * Provides ready-to-use document dimensions for social media and print.
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

const socialMediaPresets = {
  'instagram-post': { width: 1080, height: 1080, dpi: 72, colorMode: 'RGB' },
  'instagram-story': { width: 1080, height: 1920, dpi: 72, colorMode: 'RGB' },
  'instagram-reel-cover': { width: 1080, height: 1920, dpi: 72, colorMode: 'RGB' },
  'linkedin-post': { width: 1200, height: 627, dpi: 72, colorMode: 'RGB' },
  'linkedin-banner': { width: 1584, height: 396, dpi: 72, colorMode: 'RGB' },
  'linkedin-carousel': { width: 1080, height: 1080, dpi: 72, colorMode: 'RGB' },
  'youtube-thumbnail': { width: 1280, height: 720, dpi: 72, colorMode: 'RGB' },
  'twitter-post': { width: 1200, height: 675, dpi: 72, colorMode: 'RGB' },
  'facebook-cover': { width: 820, height: 312, dpi: 72, colorMode: 'RGB' },
  'facebook-post': { width: 1200, height: 630, dpi: 72, colorMode: 'RGB' },
  'pinterest-pin': { width: 1000, height: 1500, dpi: 72, colorMode: 'RGB' },
  'tiktok-cover': { width: 1080, height: 1920, dpi: 72, colorMode: 'RGB' },
};

const printPresets = {
  'a4-portrait': { width: 2480, height: 3508, dpi: 300, colorMode: 'CMYK' },
  'a4-landscape': { width: 3508, height: 2480, dpi: 300, colorMode: 'CMYK' },
  'a3-portrait': { width: 3508, height: 4961, dpi: 300, colorMode: 'CMYK' },
  'letter-portrait': { width: 2550, height: 3300, dpi: 300, colorMode: 'CMYK' },
  'poster-18x24': { width: 5400, height: 7200, dpi: 300, colorMode: 'CMYK' },
  'poster-24x36': { width: 7200, height: 10800, dpi: 300, colorMode: 'CMYK' },
  'business-card': { width: 1050, height: 600, dpi: 300, colorMode: 'CMYK' },
  'flyer-5x7': { width: 1500, height: 2100, dpi: 300, colorMode: 'CMYK' },
};

export function registerPresetResources(server: McpServer): void {
  server.resource(
    'social-media-presets',
    'ps://presets/social-media',
    {
      description: 'Document presets for all major social media platforms including Instagram, LinkedIn, YouTube, Twitter, Facebook, Pinterest, and TikTok.',
    },
    async (uri): Promise<{ contents: { uri: string; mimeType: string; text: string }[] }> => {
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'application/json',
            text: JSON.stringify(socialMediaPresets, null, 2),
          },
        ],
      };
    }
  );

  server.resource(
    'print-presets',
    'ps://presets/print',
    {
      description: 'Document presets for common print formats including A4, A3, Letter, posters, business cards, and flyers. All at 300 DPI in CMYK.',
    },
    async (uri): Promise<{ contents: { uri: string; mimeType: string; text: string }[] }> => {
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'application/json',
            text: JSON.stringify(printPresets, null, 2),
          },
        ],
      };
    }
  );
}
