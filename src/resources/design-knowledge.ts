/**
 * Design knowledge resources for Photoshop MCP Pro.
 * Provides reference guides on typography, color theory, layout, and blend modes.
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

const typographyGuide = `# Typography Guide for Design

## Hierarchy Rules
- Display/Hero: 48-120pt, bold weight, tight tracking (-20 to -50)
- Title: 32-48pt, bold or semi-bold
- Subtitle: 24-32pt, regular or medium
- Body: 14-18pt, regular weight, +50-100 tracking
- Caption: 10-12pt, regular, uppercase optional

## Font Pairing Rules
- Contrast principle: pair serif with sans-serif
- Never use more than 3 fonts in one design
- Common pairings:
  - Playfair Display + Source Sans Pro
  - Montserrat + Merriweather
  - Oswald + Lato
  - Raleway + Roboto
  - Poppins + Inter
  - Bebas Neue + Open Sans

## Spacing
- Line height: 1.2-1.5x font size for body text
- Letter spacing: tight for large display, loose for small text and uppercase
- Paragraph spacing: 0.5-1x font size between paragraphs

## Anti-Aliasing
- Use SMOOTH for body text
- Use CRISP for display text
- Use SHARP for very small text (under 12pt)`;

const colorTheoryGuide = `# Color Theory Guide for Design

## Color Harmony Rules
- **Complementary**: Colors opposite on the wheel (e.g., blue + orange). High contrast, energetic.
- **Analogous**: 2-3 adjacent colors (e.g., blue + blue-green + green). Harmonious, calming.
- **Triadic**: Three evenly spaced colors (e.g., red + yellow + blue). Vibrant, balanced.
- **Split-Complementary**: Base color + two adjacent to its complement. Versatile, less tension.
- **Tetradic (Double Complementary)**: Two complementary pairs. Rich, needs careful balancing.
- **Monochromatic**: One hue, varied lightness/saturation. Elegant, cohesive.

## Popular Palettes
- **Corporate Professional**: #1A1A2E, #16213E, #0F3460, #E94560
- **Fresh & Modern**: #2D3436, #00B894, #00CEC9, #FDCB6E
- **Warm Sunset**: #F38181, #FCE38A, #EAFFD0, #95E1D3
- **Dark Luxury**: #0D0D0D, #1A1A2E, #C9A96E, #F5F5F5
- **Pastel Dream**: #FFB5B5, #B5DEFF, #B5FFD9, #FFFFB5
- **Bold Neon**: #FF006E, #FB5607, #FFBE0B, #3A86FF
- **Earth Tones**: #5C4033, #8B6914, #D4A76A, #E8D5B7
- **Ocean Depth**: #0B1354, #1D2B64, #2193B0, #6DD5ED

## Contrast Ratios (WCAG Accessibility)
- **Normal text**: Minimum 4.5:1 contrast ratio (AA), 7:1 for AAA
- **Large text** (18pt+ or 14pt bold): Minimum 3:1 (AA), 4.5:1 (AAA)
- **UI components**: Minimum 3:1 against background
- Always test with a contrast checker before finalizing

## Color Psychology
- **Red**: Energy, urgency, passion, danger. Use for CTAs and warnings.
- **Blue**: Trust, calm, professionalism, stability. Most popular corporate color.
- **Green**: Growth, health, nature, success. Good for positive states.
- **Yellow**: Optimism, attention, warmth, caution. Use sparingly as primary.
- **Orange**: Creativity, enthusiasm, friendliness. Strong CTA color.
- **Purple**: Luxury, wisdom, creativity, royalty. Premium positioning.
- **Black**: Sophistication, power, elegance. High-end brands.
- **White**: Clean, minimal, spacious. Essential for breathing room.

## Practical Tips
- Use 60-30-10 rule: 60% dominant color, 30% secondary, 10% accent
- Limit palette to 3-5 colors maximum
- Always include a neutral (black, white, gray) for grounding
- Test colors at reduced opacity for subtle backgrounds
- Dark backgrounds: use slightly desaturated colors to reduce eye strain
- For text on images: add a semi-transparent overlay to ensure readability`;

const layoutGuide = `# Layout & Composition Guide for Design

## Rule of Thirds
- Divide canvas into a 3x3 grid
- Place key elements along gridlines or at intersection points
- Creates natural, balanced compositions
- Most effective for hero images and poster layouts

## Golden Ratio (1:1.618)
- Use for proportional spacing between elements
- Golden spiral guides eye movement through design
- Apply to font size scaling: 12pt body -> 19pt subtitle -> 31pt title
- Use for margin/padding ratios

## Grid Systems
- **12-Column Grid**: Standard for web/digital. Allows 1, 2, 3, 4, 6, 12 column layouts.
- **Modular Grid**: Rows + columns create modules. Best for data-heavy designs.
- **Baseline Grid**: Aligns all text to consistent horizontal lines. Use for multi-column text.
- **Hierarchical Grid**: Freeform but intentional. Best for editorial/creative layouts.
- Gutter width: 16-24px for digital, 3-5mm for print

## Alignment Principles
- Left-align body text (never center long paragraphs)
- Center-align headlines and short text blocks only
- Maintain consistent left edge across elements (creates visual anchor)
- Use optical alignment: visually center elements even if mathematically off
- Align baselines of adjacent text blocks

## Visual Hierarchy
1. Size: Bigger = more important
2. Weight: Bolder = more attention
3. Color: High contrast = draws eye first
4. Position: Top-left is read first (F-pattern for web, Z-pattern for print)
5. Space: More whitespace around element = more emphasis
6. Proximity: Group related items, separate unrelated ones

## Safe Zones for Social Media
- **Instagram Post (1080x1080)**: Keep text within 960x960 center area
- **Instagram Story (1080x1920)**: Top 200px and bottom 250px reserved for UI. Safe zone: 1080x1420 centered.
- **YouTube Thumbnail (1280x720)**: Bottom-right 200x100 blocked by timestamp. Right 120px may be obscured in playlists.
- **LinkedIn Post (1200x627)**: Bottom 50px may be cropped in feed. Keep key content above 577px.
- **Facebook Cover (820x312)**: Mobile crops to center 640x312. Keep critical content centered.
- **Twitter Post (1200x675)**: Full bleed safe, but keep text within 1080x575 center.

## Whitespace
- Micro whitespace: 4-8px between related elements
- Macro whitespace: 24-64px between sections
- Never fear empty space - it improves readability and perceived quality
- Minimum 10% of total area should be breathing room

## Practical Composition Tips
- Odd numbers of elements feel more natural than even
- Create depth with overlapping elements and drop shadows
- Use leading lines to guide viewer's eye to focal point
- Break the grid intentionally (1 element) to create focal point
- Repetition of shapes/colors creates rhythm and unity`;

const blendModesGuide = `# Photoshop Blend Modes - Complete Guide

## Normal Group

### Normal
Default mode. Top layer completely covers bottom layer based on opacity.
- Use: Base state, simple layering, opacity-based fading.

### Dissolve
Randomly replaces pixels based on opacity. Creates a stippled/dithered effect.
- Use: Textured dissolve effects, spray paint look, noisy transitions.
- Tip: Best at partial opacities (10-80%). At 100% looks identical to Normal.

## Darken Group
All modes in this group only affect pixels that are lighter than the blend color. Result is always darker or equal.

### Darken
Compares each channel, keeps the darker value.
- Use: Removing white backgrounds, combining dark elements from two layers.
- Tip: Great for placing dark logos/text shot on white paper onto a design.

### Multiply
Multiplies channel values. Always darkens (except white, which is transparent).
- Use: Shadows, darkening effects, overlaying textures, placing line art. The workhorse darken mode.
- Tip: Multiply with itself = quick contrast boost. White disappears completely.

### Color Burn
Darkens by increasing contrast. More intense than Multiply.
- Use: Deep, rich shadows. Dramatic darkening with saturated colors.
- Tip: Produces very dark results. Use at reduced opacity (20-50%).

### Linear Burn
Darkens by decreasing brightness. Similar to Multiply but more extreme.
- Use: Heavy shadow effects, combining dark images, grunge textures.
- Tip: Can clip to pure black quickly. Reduce opacity to control.

### Darker Color
Compares total channel values (not per-channel like Darken) and picks the darker pixel.
- Use: Similar to Darken but without per-channel color shifts. Cleaner results.

## Lighten Group
All modes only affect pixels darker than the blend color. Result is always lighter or equal.

### Lighten
Compares each channel, keeps the lighter value.
- Use: Removing black backgrounds, combining light elements from two layers.
- Tip: The inverse of Darken. Black disappears completely.

### Screen
Inverts, multiplies, inverts again. Always lightens (except black, which is transparent).
- Use: Light effects, glows, lens flares, lightening photos. The workhorse lighten mode.
- Tip: Screen with itself = quick brightness boost. Black disappears completely.

### Color Dodge
Lightens by decreasing contrast. Intense, blown-out highlights.
- Use: Bright glows, light leaks, specular highlights, fire effects.
- Tip: Very intense. Use at low opacity (10-30%) or on subtle layers.

### Linear Dodge (Add)
Lightens by increasing brightness. Adds channel values together.
- Use: Additive light effects, neon glows, sparkle effects.
- Tip: Pure addition. Clips to white fast. Best for light effects on dark backgrounds.

### Lighter Color
Compares total channel values and picks the lighter pixel.
- Use: Same as Lighten but without per-channel shifts. Cleaner results.

## Contrast Group
These modes darken darks and lighten lights. 50% gray is neutral (invisible).

### Overlay
Multiplies darks, Screens lights. Preserves highlights and shadows of base.
- Use: Texture overlays, adding contrast, color grading, enhancing detail. Most versatile contrast mode.
- Tip: Fill a layer with 50% gray, set to Overlay, then paint with black/white for non-destructive dodge & burn.

### Soft Light
Gentler version of Overlay. Subtle contrast and color boost.
- Use: Subtle color grading, gentle contrast, skin retouching, soft texture overlays.
- Tip: The "safe" contrast mode. Almost never looks bad. Great for color lookup layers.

### Hard Light
Multiplies darks, Screens lights - but based on blend layer (opposite of Overlay).
- Use: Dramatic lighting effects, hard texture overlays, high-contrast compositing.
- Tip: More aggressive than Overlay. Good for dramatic editorial looks.

### Vivid Light
Color Burns darks, Color Dodges lights. Extremely high contrast.
- Use: Dramatic texture effects, high-contrast artistic looks, frequency separation retouching.
- Tip: Very intense. Almost always needs reduced opacity.

### Linear Light
Linear Burns darks, Linear Dodges lights.
- Use: Sharpening (with High Pass filter), intense texture blending, frequency separation.
- Tip: Common in sharpening workflows: duplicate layer > High Pass > Linear Light.

### Pin Light
Replaces pixels based on whether blend is lighter or darker than 50% gray.
- Use: Complex texture effects, rarely used in general workflows.
- Tip: Niche mode. Experiment for abstract/glitch effects.

### Hard Mix
Pushes each channel to 0 or 255. Creates a posterized, flat-color look.
- Use: Bold graphic effects, posterization, threshold-like looks.
- Tip: Always use with reduced Fill (not Opacity) for usable results. Fill at 10-30% creates interesting tonal effects.

## Inversion Group
These modes compare layers and produce various difference-based results.

### Difference
Subtracts darker from lighter per channel. Identical pixels = black.
- Use: Aligning layers (perfectly aligned = all black), psychedelic effects, checking for differences between versions.
- Tip: Powerful alignment tool. Layer two similar images, set to Difference.

### Exclusion
Softer version of Difference. Similar but lower contrast results.
- Use: Muted inversion effects, subtle color shifts, artistic looks.
- Tip: More usable than Difference for design. Creates interesting muted tones.

### Subtract
Literally subtracts blend values from base. Often produces very dark results.
- Use: Removing color casts, channel math, technical compositing.
- Tip: Primarily for technical use, not creative design.

### Divide
Divides base by blend values. Often produces very bright results.
- Use: Removing color casts, lighting normalization, technical color correction.
- Tip: Divide a photo by its blurred copy to isolate fine detail/texture.

## Component Group
These modes use HSL components (hue, saturation, luminosity) from blend and base layers.

### Hue
Takes hue from blend layer, keeps saturation and luminosity from base.
- Use: Recoloring objects while preserving shading, shifting color tones.
- Tip: Paint on a Hue-mode layer to change object colors non-destructively.

### Saturation
Takes saturation from blend layer, keeps hue and luminosity from base.
- Use: Selectively boosting/reducing saturation in areas. Paint gray to desaturate.
- Tip: Paint with a saturated color to boost, gray to desaturate specific areas.

### Color
Takes hue and saturation from blend, keeps luminosity from base.
- Use: Colorizing black & white photos, color grading, tinting. Most useful component mode.
- Tip: The go-to mode for colorization. Preserves all detail and shading.

### Luminosity
Takes luminosity from blend, keeps hue and saturation from base.
- Use: Apply sharpening/contrast without color shifts, luminosity-only adjustments.
- Tip: Set adjustment layers (Curves, Levels) to Luminosity to prevent color shifts.

## Common Blend Mode Recipes
1. **Non-destructive dodge & burn**: New layer > fill 50% gray > Overlay or Soft Light > paint black/white
2. **Sharpen without halos**: Duplicate > High Pass (1-3px) > Linear Light or Overlay
3. **Remove white background**: Set layer to Multiply (white becomes transparent)
4. **Remove black background**: Set layer to Screen (black becomes transparent)
5. **Rich contrast boost**: Duplicate layer > Soft Light at 30-50% opacity
6. **Dreamy glow**: Duplicate > Gaussian Blur (10-20px) > Screen at 40-60% opacity
7. **Color grade**: Solid color fill layer > Color or Soft Light at 10-25% opacity
8. **Texture overlay**: Place texture > Overlay or Soft Light, adjust opacity
9. **Luminosity sharpening**: Sharpen layer > set to Luminosity mode
10. **Frequency separation**: Low (Gaussian Blur + Normal) + High (Linear Light + Apply Image)`;

export function registerDesignResources(server: McpServer): void {
  server.resource(
    'typography-guide',
    'ps://design/typography',
    {
      description: 'Comprehensive typography reference: hierarchy rules, font pairing, spacing, and anti-aliasing settings for Photoshop.',
    },
    async (uri): Promise<{ contents: { uri: string; mimeType: string; text: string }[] }> => {
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'text/plain',
            text: typographyGuide,
          },
        ],
      };
    }
  );

  server.resource(
    'color-theory-guide',
    'ps://design/color-theory',
    {
      description: 'Color theory reference: harmony rules, popular palettes, contrast ratios, accessibility guidelines, and color psychology.',
    },
    async (uri): Promise<{ contents: { uri: string; mimeType: string; text: string }[] }> => {
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'text/plain',
            text: colorTheoryGuide,
          },
        ],
      };
    }
  );

  server.resource(
    'layout-guide',
    'ps://design/layout',
    {
      description: 'Layout and composition reference: rule of thirds, golden ratio, grid systems, alignment principles, social media safe zones.',
    },
    async (uri): Promise<{ contents: { uri: string; mimeType: string; text: string }[] }> => {
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'text/plain',
            text: layoutGuide,
          },
        ],
      };
    }
  );

  server.resource(
    'blend-modes-guide',
    'ps://design/blend-modes',
    {
      description: 'Complete guide to all 28 Photoshop blend modes: Normal, Darken, Lighten, Contrast, Inversion, and Component groups with practical tips and recipes.',
    },
    async (uri): Promise<{ contents: { uri: string; mimeType: string; text: string }[] }> => {
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'text/plain',
            text: blendModesGuide,
          },
        ],
      };
    }
  );
}
