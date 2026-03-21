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

export const CURATED_PALETTES: Record<string, Palette[]> = {
  professional: [
    {
      name: 'Corporate Slate',
      primary: '#1E3A5F',
      secondary: '#2E6DA4',
      accent: '#E8A020',
      background: '#F4F6F8',
      text: '#1A1A2E',
      muted: '#8A9BB0',
    },
    {
      name: 'Executive Navy',
      primary: '#0A2342',
      secondary: '#126BA5',
      accent: '#C0392B',
      background: '#FFFFFF',
      text: '#0D1B2A',
      muted: '#7F8C8D',
    },
    {
      name: 'Boardroom Gray',
      primary: '#2C3E50',
      secondary: '#34495E',
      accent: '#27AE60',
      background: '#ECF0F1',
      text: '#1C2833',
      muted: '#95A5A6',
    },
  ],

  energetic: [
    {
      name: 'Electric Surge',
      primary: '#FF4500',
      secondary: '#FF8C00',
      accent: '#FFD700',
      background: '#0A0A0A',
      text: '#FFFFFF',
      muted: '#444444',
    },
    {
      name: 'Ignite',
      primary: '#E91E63',
      secondary: '#FF5722',
      accent: '#FFC107',
      background: '#F5F5F5',
      text: '#212121',
      muted: '#9E9E9E',
    },
    {
      name: 'Voltage',
      primary: '#00E5FF',
      secondary: '#FF1744',
      accent: '#76FF03',
      background: '#121212',
      text: '#E0E0E0',
      muted: '#424242',
    },
  ],

  elegant: [
    {
      name: 'Ivory & Charcoal',
      primary: '#2D2D2D',
      secondary: '#5A5A5A',
      accent: '#C9A96E',
      background: '#FAF8F3',
      text: '#1A1A1A',
      muted: '#A89F94',
    },
    {
      name: 'Rose Quartz',
      primary: '#9B5E6A',
      secondary: '#C48B95',
      accent: '#D4AF9A',
      background: '#FDF6F0',
      text: '#2D1B20',
      muted: '#C4A9AD',
    },
    {
      name: 'Midnight Velvet',
      primary: '#1A0533',
      secondary: '#3D1A5E',
      accent: '#C084FC',
      background: '#0D0118',
      text: '#EDE9F6',
      muted: '#5B4670',
    },
  ],

  minimal: [
    {
      name: 'Pure White',
      primary: '#111111',
      secondary: '#444444',
      accent: '#0070F3',
      background: '#FFFFFF',
      text: '#000000',
      muted: '#CCCCCC',
    },
    {
      name: 'Off-White Warm',
      primary: '#1A1A1A',
      secondary: '#555555',
      accent: '#D97706',
      background: '#FAFAF8',
      text: '#111111',
      muted: '#DDDBD6',
    },
    {
      name: 'Stone',
      primary: '#292524',
      secondary: '#57534E',
      accent: '#0EA5E9',
      background: '#F5F4F0',
      text: '#1C1917',
      muted: '#D6D3D1',
    },
  ],

  cyberpunk: [
    {
      name: 'Neon District',
      primary: '#FF006E',
      secondary: '#00F5D4',
      accent: '#9B5DE5',
      background: '#0D0221',
      text: '#FFFFFF',
      muted: '#3A0CA3',
    },
    {
      name: 'Blade Runner',
      primary: '#F72585',
      secondary: '#4CC9F0',
      accent: '#FFFF00',
      background: '#03001C',
      text: '#E0E0FF',
      muted: '#240046',
    },
    {
      name: 'Ghost Protocol',
      primary: '#00FFAA',
      secondary: '#FF6B35',
      accent: '#BF5AF2',
      background: '#0A0A1A',
      text: '#D0FFE8',
      muted: '#1A1A3A',
    },
  ],

  vintage: [
    {
      name: 'Faded Film',
      primary: '#8B4513',
      secondary: '#C8860A',
      accent: '#E07B39',
      background: '#F2E4C8',
      text: '#3D1C02',
      muted: '#B8A08A',
    },
    {
      name: 'Sepia Days',
      primary: '#5C3317',
      secondary: '#9B6A2F',
      accent: '#D4A96A',
      background: '#FFF8E7',
      text: '#2C1810',
      muted: '#C2A882',
    },
    {
      name: 'Dusty Rose',
      primary: '#7D4E4E',
      secondary: '#A67C7C',
      accent: '#D4B483',
      background: '#F5EEDF',
      text: '#3D2020',
      muted: '#C4ABAB',
    },
  ],

  bold: [
    {
      name: 'Primary Impact',
      primary: '#E63946',
      secondary: '#1D3557',
      accent: '#F4A261',
      background: '#F1FAEE',
      text: '#1D1D1D',
      muted: '#A8DADC',
    },
    {
      name: 'Ultra Bold',
      primary: '#FF0000',
      secondary: '#0000FF',
      accent: '#FFFF00',
      background: '#FFFFFF',
      text: '#000000',
      muted: '#888888',
    },
    {
      name: 'Graffiti',
      primary: '#FF3C38',
      secondary: '#FF8C42',
      accent: '#1B998B',
      background: '#0D0D0D',
      text: '#FFFBFE',
      muted: '#333333',
    },
  ],

  natural: [
    {
      name: 'Forest Floor',
      primary: '#2D5A27',
      secondary: '#588157',
      accent: '#A7C957',
      background: '#F0F4E8',
      text: '#1B2E19',
      muted: '#ADC4A7',
    },
    {
      name: 'Desert Sand',
      primary: '#7B5E3A',
      secondary: '#B8860B',
      accent: '#8FBC8F',
      background: '#FDF6EC',
      text: '#3A2A18',
      muted: '#C9B89A',
    },
    {
      name: 'Ocean Clay',
      primary: '#1B6CA8',
      secondary: '#57A0CF',
      accent: '#E8B86D',
      background: '#EFF6FB',
      text: '#0D2B3E',
      muted: '#9DC5DD',
    },
  ],

  playful: [
    {
      name: 'Candy Pop',
      primary: '#FF6B9D',
      secondary: '#C77DFF',
      accent: '#FFE66D',
      background: '#FFF0F6',
      text: '#2D0030',
      muted: '#FFB3D1',
    },
    {
      name: 'Rainbow Burst',
      primary: '#FF4081',
      secondary: '#7C4DFF',
      accent: '#64FFDA',
      background: '#F8F0FF',
      text: '#1A0036',
      muted: '#CE93D8',
    },
    {
      name: 'Bubblegum',
      primary: '#FF69B4',
      secondary: '#87CEEB',
      accent: '#98FB98',
      background: '#FFF5FA',
      text: '#4A0030',
      muted: '#FFB6C1',
    },
  ],

  luxury: [
    {
      name: 'Black Gold',
      primary: '#C9A96E',
      secondary: '#A67C52',
      accent: '#FFD700',
      background: '#0A0A0A',
      text: '#F5F0E8',
      muted: '#3A3228',
    },
    {
      name: 'Champagne & Onyx',
      primary: '#1A1A1A',
      secondary: '#333333',
      accent: '#D4B896',
      background: '#F9F3EC',
      text: '#0D0D0D',
      muted: '#B8A99A',
    },
    {
      name: 'Royal Amethyst',
      primary: '#4A0E8F',
      secondary: '#7B2FBE',
      accent: '#E8C547',
      background: '#0C0018',
      text: '#F0E6FF',
      muted: '#6B3FA0',
    },
  ],

  warm: [
    {
      name: 'Golden Hour',
      primary: '#D97706',
      secondary: '#F59E0B',
      accent: '#EF4444',
      background: '#FFFBEB',
      text: '#1C0A00',
      muted: '#FCD34D',
    },
    {
      name: 'Terracotta',
      primary: '#C1440E',
      secondary: '#E07B39',
      accent: '#F4C17A',
      background: '#FFF3EB',
      text: '#2D0A00',
      muted: '#E8B99A',
    },
    {
      name: 'Autumn Ember',
      primary: '#B7410E',
      secondary: '#D4622A',
      accent: '#E8A537',
      background: '#FCF0E0',
      text: '#2A0D00',
      muted: '#D9A98C',
    },
  ],

  cool: [
    {
      name: 'Arctic Blue',
      primary: '#0077B6',
      secondary: '#00B4D8',
      accent: '#90E0EF',
      background: '#EEF9FF',
      text: '#023E8A',
      muted: '#ADE8F4',
    },
    {
      name: 'Steel & Ice',
      primary: '#1E3A5F',
      secondary: '#4A90D9',
      accent: '#74C0FC',
      background: '#F0F4FF',
      text: '#0B1F3A',
      muted: '#A9C4E8',
    },
    {
      name: 'Nordic Frost',
      primary: '#2E4057',
      secondary: '#3D7DB3',
      accent: '#4ECDC4',
      background: '#F2F8FF',
      text: '#0E1E2E',
      muted: '#A8C5D8',
    },
  ],
};

const paletteResourceContent = JSON.stringify(CURATED_PALETTES, null, 2);

export function registerPaletteResources(server: McpServer): void {
  server.resource(
    'design-palettes',
    'ps://design/palettes',
    {
      description:
        '36 curated color palettes across 12 design moods (professional, energetic, elegant, minimal, cyberpunk, vintage, bold, natural, playful, luxury, warm, cool). 3 variants per mood. Each palette provides primary, secondary, accent, background, text, and muted hex values.',
    },
    async (uri): Promise<{ contents: { uri: string; mimeType: string; text: string }[] }> => {
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'application/json',
            text: paletteResourceContent,
          },
        ],
      };
    }
  );
}
