/**
 * Effect recipe resources for Photoshop MCP Pro.
 * 12 reusable effect recipes with mood mapping.
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

export const MOOD_RECIPES: Record<string, string[]> = {
  cyberpunk: ['neon-glow', 'cinematic', 'frosted-glass'],
  elegant: ['gold-foil', 'glass-text', 'embossed'],
  vintage: ['vintage-photo', 'duotone', 'watercolor'],
  bold: ['long-shadow', 'pop-art', 'neon-glow'],
  minimal: ['glass-text', 'embossed', 'frosted-glass'],
  luxury: ['gold-foil', 'metallic-text', 'glass-text'],
  professional: ['embossed', 'long-shadow', 'glass-text'],
  playful: ['pop-art', 'duotone', 'neon-glow'],
  natural: ['watercolor', 'vintage-photo', 'duotone'],
  energetic: ['neon-glow', 'pop-art', 'cinematic'],
  warm: ['vintage-photo', 'gold-foil', 'duotone'],
  cool: ['frosted-glass', 'cinematic', 'glass-text'],
};

export const RECIPE_LIST: string[] = [
  'neon-glow',
  'metallic-text',
  'glass-text',
  'embossed',
  'long-shadow',
  'duotone',
  'vintage-photo',
  'cinematic',
  'frosted-glass',
  'pop-art',
  'watercolor',
  'gold-foil',
];

const recipesContent = `# Effect Recipes — Photoshop MCP Pro

A recipe is a named sequence of Photoshop layer styles and adjustments that produces a
recognizable visual effect. Each recipe lists the layer styles/adjustments applied,
the best contexts to use it in, compatible moods, and the parameters you can tweak.

---

## neon-glow

**What it applies:**
- Outer Glow layer style (Screen blend mode, high opacity, spread 0, large size)
- Inner Glow layer style (Screen blend mode, medium opacity, soft edge)
- Optional: duplicate layer set to Linear Dodge (Add) at 30-50% opacity beneath glow layer
- Background should be very dark (near-black) for maximum impact

**Best used on:** Text, icon outlines, shape borders, logo marks

**Compatible moods:** cyberpunk, bold, playful, energetic

**Customizable params:**
- \`glowColor\`: Hex color of the glow (default: #FF006E for pink, #00F5D4 for teal)
- \`outerGlowSize\`: px spread of outer glow (default: 20-40px)
- \`innerGlowSize\`: px spread of inner glow (default: 5-10px)
- \`glowOpacity\`: 0-100% (default: 80%)
- \`layerColor\`: Base layer fill color (often same hue as glow, slightly brighter)

---

## metallic-text

**What it applies:**
- Gradient Overlay (Linear, Angle 90°) with alternating light/dark bands simulating brushed metal
- Bevel & Emboss (Inner Bevel, Chisel Hard, Depth 200-400%, Highlight Screen + Shadow Multiply)
- Satin layer style (Multiply, Angle 19°, Distance 11px, Size 14px) for depth variation
- Optional: Drop Shadow (Multiply, low opacity) for lift off background

**Best used on:** Bold display text, logos, award titles, product names

**Compatible moods:** luxury, bold, professional

**Customizable params:**
- \`metalType\`: 'gold' | 'silver' | 'bronze' | 'chrome' (affects gradient stop colors)
- \`bevelDepth\`: 100-500% (higher = more dramatic ridges)
- \`gradientAngle\`: 0-360° (90° = vertical bands, 45° = diagonal)
- \`satinOpacity\`: 0-100% (default: 40%)
- \`shadowDistance\`: px drop shadow offset (default: 4px)

---

## glass-text

**What it applies:**
- Fill set to 0% (text shape visible only via layer styles)
- Bevel & Emboss (Inner Bevel, Smooth, Depth 100%, Highlight Screen white + Shadow Multiply dark)
- Stroke (Inside, 1-2px, gradient from white to transparent)
- Inner Glow (Screen, low opacity white) for refraction highlight
- Drop Shadow (very low opacity, short distance) for subtle lift

**Best used on:** Headlines over photo backgrounds, UI overlays, frosted button text

**Compatible moods:** elegant, minimal, luxury, cool, professional

**Customizable params:**
- \`bevelSize\`: px (default: 8-12px)
- \`bevelDepth\`: % (default: 100%)
- \`strokeWidth\`: 1-3px
- \`innerGlowOpacity\`: 0-50% (default: 20%)
- \`shadowOpacity\`: 0-30% (default: 15%)

---

## embossed

**What it applies:**
- Bevel & Emboss (Emboss style, Smooth technique, Depth 100%, Size 5-10px)
- Contour applied to bevel for edge sharpness
- Texture overlay (often paper or canvas) using Overlay blend mode at 30-50%
- Desaturate base layer slightly for a pressed/stamped appearance

**Best used on:** Letterheads, official documents, certificates, business cards, stationery

**Compatible moods:** professional, elegant, minimal, luxury

**Customizable params:**
- \`depth\`: 50-300% (default: 100%)
- \`size\`: 3-20px (default: 8px)
- \`textureOpacity\`: 0-60% (default: 35%)
- \`highlightMode\`: 'Screen' | 'Linear Dodge' (default: 'Screen')
- \`shadowMode\`: 'Multiply' | 'Linear Burn' (default: 'Multiply')

---

## long-shadow

**What it applies:**
- Duplicate layer ×30-50 times, each offset 1px diagonally (45° direction)
- All duplicates merged and placed below original layer
- Shadow fill color: dark version of background color or a complementary dark hue
- Original layer on top at full opacity

**Best used on:** Flat design icons, bold single-color text, app icons

**Compatible moods:** bold, professional, playful

**Customizable params:**
- \`shadowAngle\`: degrees (default: 135° = bottom-right)
- \`shadowLength\`: number of pixel steps (default: 40)
- \`shadowColor\`: hex (default: 30% darker than background)
- \`shadowOpacity\`: 0-100% (default: 100% for flat style, lower for soft)

---

## duotone

**What it applies:**
- Desaturate base photo layer (Image > Adjustments > Desaturate or Hue/Saturation -100)
- Gradient Map adjustment layer clipped to photo: shadow color → highlight color
- Optional: Overlay blend mode on gradient map for mixed color result

**Best used on:** Portraits, product shots, hero images, editorial photography

**Compatible moods:** vintage, playful, natural, warm

**Customizable params:**
- \`shadowColor\`: hex for dark tones (e.g., #2D1B69 deep purple, #8B4513 brown)
- \`highlightColor\`: hex for light tones (e.g., #FF6B6B coral, #FFD700 gold)
- \`contrast\`: -100 to +100 adjustment before gradient map
- \`blendMode\`: 'Normal' | 'Overlay' | 'Soft Light' (default: 'Normal')
- \`opacity\`: 0-100% (default: 100%)

---

## vintage-photo

**What it applies:**
- Reduce saturation by 30-50% (Hue/Saturation adjustment)
- Add warm color balance shift: Highlights +10 Yellow, Midtones +8 Red, Shadows -5 Cyan
- Curves: lift shadow point slightly (add fade), pull in highlights
- Add grain via Filter > Noise > Add Noise (3-6%, Gaussian, Monochromatic)
- Optional: vignette via radial gradient overlay (Multiply, black edges, center clear)

**Best used on:** Portrait photography, lifestyle shots, editorial images

**Compatible moods:** vintage, natural, warm

**Customizable params:**
- \`saturationReduction\`: 0-100 (default: 40)
- \`fadeAmount\`: shadow lift on curves (default: 20 out of 255)
- \`grainAmount\`: 0-25% (default: 4%)
- \`warmthShift\`: -100 to +100 color balance (default: +15 warm)
- \`vignetteOpacity\`: 0-80% (default: 35%)

---

## cinematic

**What it applies:**
- Crop/letterbox: add black bars top and bottom (2.39:1 aspect ratio guides)
- Curves S-curve with lifted shadows (cinematic fade) and pulled-in highlights
- Color grade: add teal to shadows (Color Balance), add warm orange to highlights
- Reduce overall saturation by 10-20% for filmic look
- Optional: add subtle lens blur at edges for shallow depth of field simulation

**Best used on:** Scene compositions, portraits, action shots, mood-heavy imagery

**Compatible moods:** cyberpunk, energetic, cool

**Customizable params:**
- \`aspectRatio\`: '2.39:1' | '2.35:1' | '1.85:1' (default: '2.39:1')
- \`shadowLift\`: 0-60 curve value (default: 25)
- \`tealShadowStrength\`: 0-100 (default: 30)
- \`orangeHighlightStrength\`: 0-100 (default: 25)
- \`vignetteOpacity\`: 0-70% (default: 40%)

---

## frosted-glass

**What it applies:**
- Rectangle/shape layer filled with white at 10-20% opacity
- Gaussian Blur applied via Smart Filter OR clipped blur layer beneath
- Inner Glow (white, Screen, low opacity) for edge highlight
- Stroke (1px, inside, white at 30-50% opacity) for border highlight
- Drop Shadow (very soft, low opacity) for surface separation

**Best used on:** UI card overlays, modal backgrounds, HUD elements, text containers over photos

**Compatible moods:** cyberpunk, minimal, cool

**Customizable params:**
- \`blurRadius\`: 10-40px (default: 20px)
- \`fillOpacity\`: 5-30% (default: 15%)
- \`tint\`: hex color to mix with white (default: pure white, or light blue for cool version)
- \`borderOpacity\`: 0-60% (default: 30%)
- \`shadowBlur\`: 0-20px (default: 8px)

---

## pop-art

**What it applies:**
- Posterize adjustment layer (4-6 levels) to reduce tonal range
- Threshold or high-contrast B&W conversion as base
- Solid color fill layers clipped with blend modes for flat color zones
- Halftone pattern filter (Filter > Sketch > Halftone Pattern) on dot layer
- Bold outline via Stroke layer style (outside, 3-6px)

**Best used on:** Portraits, icons, product illustrations, retro-themed designs

**Compatible moods:** bold, playful, energetic

**Customizable params:**
- \`posterizeLevels\`: 3-8 (default: 5)
- \`primaryColor\`: hex (default: #FF0000 red)
- \`secondaryColor\`: hex (default: #FFD700 yellow)
- \`halftoneSize\`: 2-10px dot size (default: 4px)
- \`outlineWidth\`: 1-8px (default: 4px)

---

## watercolor

**What it applies:**
- Apply Filter > Artistic > Watercolor (Brush Detail 14, Shadow Intensity 0, Texture 1)
- Reduce opacity of filtered layer to 60-80%, preserve original beneath
- Add Dry Brush filter on duplicate at low opacity for texture variation
- Optional: texture overlay of watercolor paper (Overlay, 30-50%)
- Soft, slightly desaturated color palette

**Best used on:** Illustrated backgrounds, nature imagery, lifestyle photography, digital art

**Compatible moods:** natural, vintage

**Customizable params:**
- \`brushDetail\`: 1-14 (default: 12)
- \`shadowIntensity\`: 0-10 (default: 0)
- \`textureStrength\`: 1-3 (default: 1)
- \`layerOpacity\`: 40-100% (default: 70%)
- \`paperTextureOpacity\`: 0-60% (default: 35%)

---

## gold-foil

**What it applies:**
- Gradient Overlay with metallic gold stops: #BF953F → #FCF6BA → #B38728 → #FBF5B7 → #AA771C
- Bevel & Emboss (Inner Bevel, Chisel Hard, Depth 300%, Size 3px) for foil pressed feel
- Satin layer style (Multiply, Angle 45°) for depth modulation
- Slight outer glow (gold color, Screen) for warm luminosity
- Background should be dark (black or deep navy) for maximum contrast

**Best used on:** Luxury brand text, award titles, event invitations, premium packaging copy

**Compatible moods:** luxury, elegant, warm

**Customizable params:**
- \`goldTone\`: 'yellow-gold' | 'rose-gold' | 'white-gold' (affects gradient stops)
- \`bevelDepth\`: 100-500% (default: 300%)
- \`satinOpacity\`: 0-60% (default: 35%)
- \`outerGlowSize\`: 0-20px (default: 6px)
- \`backgroundDarkness\`: hint for background layer — should be near black for best effect
`;

export function registerRecipeResources(server: McpServer): void {
  server.resource(
    'effect-recipes',
    'ps://design/recipes',
    {
      description:
        '12 named Photoshop effect recipes (neon-glow, metallic-text, glass-text, embossed, long-shadow, duotone, vintage-photo, cinematic, frosted-glass, pop-art, watercolor, gold-foil). Each recipe documents what layer styles/adjustments to apply, best use contexts, compatible moods, and customizable parameters. Includes mood-to-recipe mapping.',
    },
    async (uri): Promise<{ contents: { uri: string; mimeType: string; text: string }[] }> => {
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'text/plain',
            text: recipesContent,
          },
        ],
      };
    }
  );
}
