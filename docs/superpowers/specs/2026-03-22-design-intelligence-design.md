# Design Intelligence for Photoshop MCP Pro — Spec

**Date:** 2026-03-22
**Status:** Approved
**Scope:** Phase A (Generative Intelligence) + Phase B (Analysis Layer)

---

## Overview

Add design intelligence to Photoshop MCP Pro: 3 new tools, 3 new resources, and an upgrade to the existing `ps_review` tool. The goal is to make the MCP actively help with design decisions (palette, typography, effects) and automatically critique work in progress (color harmony, contrast, hierarchy, composition).

**Tool count change:** 29 → 32
**Resource count change:** 6 → 9

---

## Architecture Decision

**Approach 3: 3 Tools by Domain + Resources.**
- Each tool has a clear domain (color, type, effects)
- Resources provide the curated knowledge databases
- Analysis baked into existing `ps_review` (no new tool needed)
- 32 tools is within the 20-35 LLM sweet spot

**Unifying concept: Mood.** The same mood vocabulary (`professional`, `elegant`, `cyberpunk`, `vintage`, `bold`, `minimal`, `playful`, `luxury`, `natural`, `energetic`, `warm`, `cool`) is used across palettes, fonts, and recipes. Everything speaks the same language.

---

## New Tool 1: `ps_palette`

**File:** `src/tools/palette.ts`
**Script:** `src/scripts/palette.ts` (for `from-image` action only)
**Logic:** `src/utils/color-math.ts` (HSL manipulation, harmony detection)

### Registration

```typescript
server.registerTool('ps_palette', {
  title: 'Color Palette Intelligence',
  description: 'Generate, suggest, and analyze color palettes. Use before starting any design to establish the color system. Supports algorithmic generation from a base color, curated palettes by mood, sampling from images, and brand palette lookup.',
  inputSchema: {
    action: z.enum(['generate', 'from-mood', 'from-image', 'from-brand']),
    // For 'generate':
    baseColor: z.string().optional().describe('Hex color like #542864'),
    harmony: z.enum(['complementary', 'analogous', 'triadic', 'split-complementary', 'monochromatic']).optional(),
    // For 'from-mood':
    mood: z.string().optional().describe('Mood: professional, elegant, cyberpunk, vintage, bold, minimal, playful, luxury, natural, energetic, warm, cool'),
    variant: z.number().optional().describe('Palette variant index (0-2). Omit for random.'),
    // For 'from-image':
    layerName: z.string().optional().describe('Layer to sample from. Omit for active document.'),
    // For 'from-brand':
    brand: z.string().optional().describe('Brand name: jaipuria, rentdraft, or custom'),
  },
  annotations: { readOnlyHint: false, destructiveHint: false }
  // Note: `from-image` action transiently modifies Photoshop state (color samplers).
  // Other actions are pure Node.js computation.
})
```

### Actions

#### `generate` — Algorithmic palette from base color

Input: `baseColor` (hex) + optional `harmony` type.
Process (all Node.js, no Photoshop needed):
1. Parse hex → HSL
2. Generate harmony colors by rotating hue:
   - Complementary: +180°
   - Analogous: -30°, +30°
   - Triadic: +120°, +240°
   - Split-complementary: +150°, +210°
   - Monochromatic: same hue, vary saturation/lightness
3. Assign roles: brightest = accent, darkest = background, highest contrast with bg = text, base = primary, harmony = secondary, desaturated = muted
4. Calculate contrast ratios between text and each background candidate

If no harmony specified, return all 5 variations and let AI pick.

#### `from-mood` — Curated palette lookup

Input: `mood` string + optional `variant` index.
Process:
1. Look up mood in curated palette database (loaded from `ps://design/palettes` data)
2. Return the variant (or random if not specified)
3. Include contrast ratios in output

#### `from-image` — Sample dominant colors from document

Input: optional `layerName`.
Process:
1. Generate ExtendScript that samples pixels at a 5x5 grid (25 sample points) across the layer/document. Use `colorSamplers.add()` per point, read color, then `colorSamplers.removeAll()` after. 25 points keeps sampling under 3 seconds.
2. Return RGB values for all 25 points
3. In Node.js, cluster into 5-6 dominant colors using simple k-means with Euclidean distance in RGB space (10 iterations, random initialization, convergence when centroids shift < 1 unit). RGB distance is simpler than LAB and sufficient for 25 samples.
4. Assign roles based on area dominance and lightness

#### `from-brand` — Brand palette lookup

Input: `brand` string.
Process: Look up from hardcoded brand map. Ships with:
- `jaipuria`: #542864, #EF7F1A, #FFFFFF, #1A1A2E, #F5F5F5, #8B7A94
- `rentdraft`: #2563EB, #F59E0B, #FFFFFF, #0F172A, #F8FAFC, #64748B

### Output Format (all actions)

```json
{
  "palette": {
    "primary": {"hex": "#542864", "r": 84, "g": 40, "b": 100},
    "secondary": {"hex": "#EF7F1A", "r": 239, "g": 127, "b": 26},
    "accent": {"hex": "#FFD700", "r": 255, "g": 215, "b": 0},
    "background": {"hex": "#1A1A2E", "r": 26, "g": 26, "b": 46},
    "text": {"hex": "#FFFFFF", "r": 255, "g": 255, "b": 255},
    "muted": {"hex": "#8B7A94", "r": 139, "g": 122, "b": 148}
  },
  "harmony": "complementary",
  "mood": "elegant",
  "contrastRatios": {
    "text-on-background": 15.2,
    "text-on-primary": 8.4,
    "accent-on-background": 9.1
  }
}
```

---

## New Tool 2: `ps_typography`

**File:** `src/tools/typography.ts`
**Logic:** `src/utils/font-manager.ts` (install logic, size calculations)
**Data:** Font catalog embedded in resource `ps://design/fonts`

### Registration

```typescript
server.registerTool('ps_typography', {
  title: 'Typography Intelligence',
  description: 'Suggest font pairings by mood, auto-install fonts from Google Fonts, and calculate optimal text sizes for a document. Use before creating text layers.',
  inputSchema: {
    action: z.enum(['suggest', 'install', 'auto-size']),
    // For 'suggest':
    mood: z.string().optional().describe('Same mood vocabulary as ps_palette'),
    purpose: z.enum(['social-post', 'poster', 'presentation', 'business-card', 'general']).optional(),
    // For 'install':
    fontName: z.string().optional().describe('Google Fonts name, e.g. "Montserrat"'),
    // For 'auto-size':
    role: z.enum(['display', 'heading', 'body', 'caption']).optional(),
    documentWidth: z.number().optional().describe('Omit to read from active document'),
    documentHeight: z.number().optional().describe('Omit to read from active document'),
  },
  annotations: { readOnlyHint: true, destructiveHint: false }
})
```

### Actions

#### `suggest` — Font pairing recommendation

Input: `mood` + optional `purpose`.
Process:
1. Look up mood in font catalog
2. Select a pairing (randomize between available options)
3. Calculate sizes based on purpose:
   - `social-post` (1080px): display 64pt, heading 32pt, body 18pt, caption 12pt
   - `poster` (5400px+): display 120pt, heading 60pt, body 24pt, caption 16pt
   - `presentation` (1920px): display 72pt, heading 36pt, body 20pt, caption 14pt
   - `business-card` (1050px): display 24pt, heading 14pt, body 10pt, caption 8pt
   - `general`: calculate from active document dimensions (see auto-size logic)
4. Include tracking recommendations: display -20 to -50, heading 0, body +50, caption +100

Output:
```json
{
  "display": {"font": "Orbitron", "weight": "Bold", "size": 64, "tracking": -30, "source": "google-fonts"},
  "heading": {"font": "Orbitron", "weight": "SemiBold", "size": 32, "tracking": 0, "source": "google-fonts"},
  "body": {"font": "Exo 2", "weight": "Regular", "size": 18, "tracking": 50, "source": "google-fonts"},
  "caption": {"font": "Exo 2", "weight": "Light", "size": 12, "tracking": 100, "source": "google-fonts"},
  "mood": "cyberpunk",
  "vibe": "Geometric, techy, futuristic"
}
```

#### `install` — Auto-install from Google Fonts

Input: `fontName`.

**Security:** Font name MUST be validated against `/^[a-zA-Z0-9\s]+$/` — reject anything with shell metacharacters. All shell commands use `child_process.execFile` (array-based args, no shell interpolation) to prevent command injection.

**Platform-aware font directories:**
- macOS: `~/Library/Fonts/`
- Windows: `%LOCALAPPDATA%\\Microsoft\\Windows\\Fonts\\`
- Detect via `process.platform`

Process:
1. Validate `fontName` against allowlist regex. If invalid → error: "Font name can only contain letters, numbers, and spaces"
2. Determine font directory from `process.platform`
3. Check if any file matching `{fontName}*.ttf` or `{fontName}*.otf` exists in font dir
4. If found, return "already installed" with file paths
5. If not found:
   a. Download zip using `execFile('curl', ['-sL', '-o', tmpPath, url])` — array args, no shell
   b. Unzip: macOS `execFile('unzip', [...])`, Windows `execFile('powershell', ['-Command', 'Expand-Archive ...'])`
   c. Copy all `.ttf` files to platform font directory
   d. Clean up temp files
6. Return list of installed file paths

Error cases:
- Font name fails validation → return error with regex explanation
- Font not found on Google Fonts (404) → return error with suggestion to check spelling
- Network failure → return error with suggestion to download manually
- Already installed → return success with "already available"

#### `auto-size` — Calculate optimal text size

Input: `role` + optional `documentWidth`/`documentHeight`.
Process:
1. If no dimensions provided, execute ExtendScript to read active document dimensions:
   ```javascript
   (function() { var d = app.activeDocument; return JSON.stringify({width: d.width.as('px'), height: d.height.as('px')}); })();
   ```
2. Calculate based on document height:
   - display: `Math.round(height * 0.065)` (6.5%)
   - heading: `Math.round(height * 0.035)` (3.5%)
   - body: `Math.round(height * 0.016)` (1.6%)
   - caption: `Math.round(height * 0.011)` (1.1%)
3. Clamp to reasonable ranges: display 36-200pt, heading 18-100pt, body 10-28pt, caption 8-16pt
4. For landscape docs (width > 1.5x height), reduce by 15% (text appears larger on wide formats)

Output:
```json
{
  "role": "display",
  "recommendedSize": 72,
  "document": {"width": 1080, "height": 1080},
  "range": {"min": 54, "max": 90}
}
```

---

## New Tool 3: `ps_apply_recipe`

**File:** `src/tools/recipe.ts`
**Script:** `src/scripts/recipes.ts` (ExtendScript generators for each recipe)
**Data:** Recipe specs also available as resource `ps://design/recipes`

### Registration

```typescript
server.registerTool('ps_apply_recipe', {
  title: 'Apply Effect Recipe',
  description: 'Apply professional effect combinations to the active layer. Recipes combine layer styles, adjustments, and blend modes into one call. Use by specific recipe name or by mood to get a recommended effect.',
  inputSchema: {
    recipe: z.enum([
      'neon-glow', 'metallic-text', 'glass-text', 'embossed', 'long-shadow',
      'duotone', 'vintage-photo', 'cinematic', 'frosted-glass', 'pop-art',
      'watercolor', 'gold-foil'
    ]).optional().describe('Specific recipe name'),
    mood: z.string().optional().describe('Get a recommended recipe for this mood'),
    intensity: z.number().min(0.5).max(1.5).optional().describe('Scale effect intensity. Default 1.0'),
    color: z.string().optional().describe('Override primary effect color (hex)'),
    angle: z.number().optional().describe('Override light/shadow angle in degrees'),
  },
  annotations: { readOnlyHint: false, destructiveHint: false }
})
```

### Recipe Implementations

Each recipe is a function in `src/scripts/recipes.ts` returning ExtendScript.

#### `neon-glow`
```
Layer styles (single executeAction):
- outerGlow: blend=screen, opacity=80%, size=20px, color=provided or #FF006E
- innerGlow: blend=screen, opacity=50%, size=5px, same color
- solidFill (color overlay): white, 30% opacity
- dropShadow: glow color, opacity=50%, distance=0, blur=30px

All values multiplied by intensity param.
```

#### `metallic-text`
```
Layer styles:
- bevelEmboss: style=innerBevel, technique=slopeLimitMatte (chisel hard), depth=300%, size=3px, direction=stampIn
- gradientFill: #C0C0C0 → #404040, angle=90°, normal blend
- dropShadow: black, 60%, distance=3px, blur=5px
- chromeFX (satin): multiply, black, 30%, angle=19°, distance=11px, size=14px

Color param shifts gradient: silver(default), gold(#FFD700→#8B6914), copper(#B87333→#5C3317), bronze(#CD7F32→#4A2F0F)
```

#### `glass-text`
```
Layer styles:
- innerShadow: black, 50%, distance=2px, size=3px
- gradientFill: white→transparent, 20% opacity, angle=90°
- frameFX (stroke): 1px, white, 40% opacity, outsetFrame
- bevelEmboss: smooth, size=1px, highlightOpacity=50%, shadowOpacity=20%
```

#### `embossed`
```
Layer styles:
- bevelEmboss: style=emboss, technique=softMatte, depth=200%, direction=stampIn, size=3px
- innerShadow: multiply, 40%, distance=1px, size=2px
```

#### `long-shadow`
```
ExtendScript sequence (optimized — no layer duplication loop):
1. Read active layer bounds + fill color
2. Calculate shadow color (darken fill by 40% in HSL)
3. Create new layer below active, name it "{original}_shadow"
4. Select active layer's transparency (Cmd+Click equivalent via Action Descriptor)
5. For each pixel offset from 1 to distance (default ~40px based on layer size × intensity):
   - Nudge selection by (1,1) at specified angle
   - Fill selection on shadow layer with shadow color
   (This fills the selection repeatedly — fast because it's a single fill per iteration, not a layer duplication)
6. Deselect

Alternative faster approach: Draw the shadow as a polygon path (4 corners of text bounds + 4 offset corners) and fill once. This is O(1) instead of O(distance).

angle param controls direction. intensity param controls distance.
```

**Performance note:** All recipes wrap their operations in `app.activeDocument.suspendHistory('Apply Recipe', ...)` for single-undo support.

#### `duotone`
```
ExtendScript sequence (creates adjustment layers):
1. Add Hue/Saturation adjustment layer: saturation = -100 (desaturate)
2. Add Gradient Map adjustment layer: color1 (shadow color) → color2 (highlight color)
   - Default: dark teal #1A535C → warm sand #FFE66D
   - If mood provided, use mood's primary (shadows) and accent (highlights)
   - If color param provided, use as highlight, auto-generate dark complement for shadows

Applies to layer below (clips to it via clipping mask).
```

#### `vintage-photo`
```
ExtendScript sequence:
1. Curves adjustment layer: lift shadows (input=0, output=30), crush highlights (input=255, output=235), slight S-curve midtones
2. Hue/Saturation adjustment layer: saturation -30
3. Photo Filter adjustment layer: sepia (#704214), density 40%, preserve luminosity
4. New layer on top: fill with noise (amount=3%, gaussian, monochromatic), blend mode=overlay, opacity=30%
5. New layer on top: radial gradient (white center → black edges), blend mode=multiply, opacity=40% (vignette)
```

#### `cinematic`
```
ExtendScript sequence:
1. Color Balance adjustment layer: shadows (cyan_red=-15, yellow_blue=+20), highlights (cyan_red=+10, yellow_blue=-10)
2. Curves adjustment layer: slight S-curve for contrast, blue channel lift in shadows, red channel lift in highlights (teal+orange look)
3. Levels adjustment layer: input shadows=10, input highlights=245 (slight crush)
4. Optional letterbox: two black rectangles top and bottom, 10% height each
```

#### `frosted-glass`
```
ExtendScript sequence:
1. Duplicate background layer (or specified layer)
2. Apply Gaussian Blur: radius=15px
3. Create rectangle shape on new layer at desired bounds
4. Create clipping mask (blur clips to shape)
5. Set shape layer opacity to 85%
6. Add layer styles to shape: innerShadow (white, 30%, 1px), frameFX (white, 20%, 1px, insetFrame)
```

#### `pop-art`
```
ExtendScript sequence:
1. Duplicate layer
2. Posterize: levels=4
3. Hue/Saturation: saturation +60
4. Find Edges filter (via Action Descriptor)
5. Set blend mode to multiply on edges layer
6. Color Overlay on original: selected color, 50% opacity
```

#### `watercolor`
```
ExtendScript sequence:
1. Duplicate layer
2. Gaussian Blur: radius=3px
3. Add Noise: amount=5%, gaussian
4. Set opacity to 85%
5. Set blend mode to softLight
6. Add white solid color layer below, 50% opacity (paper effect)
```

#### `gold-foil`
```
Layer styles:
- gradientFill: #8B6914 → #FFD700 → #DAA520 → #8B6914, angle=135°, linear
- bevelEmboss: innerBevel, slopeLimitMatte (chisel soft), depth=200%, size=4px, highlightOpacity=90%, shadowOpacity=60%
- chromeFX (satin): multiply, dark brown #3E2723, 30%, angle=19°, distance=11px, size=14px
- dropShadow: black, 50%, distance=4px, blur=8px
```

### Mood → Recipe Mapping

```typescript
const MOOD_RECIPES: Record<string, string[]> = {
  'cyberpunk': ['neon-glow', 'cinematic', 'frosted-glass'],
  'elegant': ['gold-foil', 'glass-text', 'embossed'],
  'vintage': ['vintage-photo', 'duotone', 'watercolor'],
  'bold': ['long-shadow', 'pop-art', 'neon-glow'],
  'minimal': ['glass-text', 'embossed', 'frosted-glass'],
  'luxury': ['gold-foil', 'metallic-text', 'glass-text'],
  'professional': ['embossed', 'long-shadow', 'glass-text'],
  'playful': ['pop-art', 'duotone', 'neon-glow'],
  'natural': ['watercolor', 'vintage-photo', 'duotone'],
  'energetic': ['neon-glow', 'pop-art', 'cinematic'],
  'warm': ['vintage-photo', 'gold-foil', 'duotone'],
  'cool': ['frosted-glass', 'cinematic', 'glass-text'],
};
```

**Validation:** At least one of `recipe` or `mood` must be provided. If both are missing, return error: "Provide either a recipe name or a mood to get a recommendation."

When called with `mood` and no `recipe`, apply the first recommended recipe. Return the full recommendation list so the AI can try alternatives.

When called with both `recipe` and `mood`, use the explicit `recipe` (mood is ignored).

---

## Upgrade: `ps_review` with Design Analysis

**Modified file:** `src/tools/workflow.ts` (handler for `ps_review`)
**New file:** `src/scripts/analysis.ts` (ExtendScript for data gathering)
**New file:** `src/utils/design-analyzer.ts` (Node.js scoring logic)

### Data Gathering (ExtendScript in `analysis.ts`)

`gatherDesignDataScript()` returns JSON:

```json
{
  "document": {"width": 1080, "height": 1080, "resolution": 72, "colorMode": "RGB"},
  "layers": [
    {
      "name": "Title",
      "kind": "TEXT",
      "bounds": {"left": 100, "top": 200, "right": 900, "bottom": 300},
      "opacity": 100,
      "visible": true,
      "textProperties": {
        "font": "Bebas Neue",
        "size": 72,
        "color": {"r": 255, "g": 255, "b": 255},
        "tracking": -20,
        "leading": 86,
        "alignment": "CENTER"
      }
    },
    {
      "name": "Background",
      "kind": "NORMAL",
      "bounds": {"left": 0, "top": 0, "right": 1080, "bottom": 1080},
      "opacity": 100,
      "visible": true,
      "fillColor": {"r": 26, "g": 26, "b": 46}
    }
  ],
  "colorSamples": [
    {"x": 108, "y": 108, "r": 26, "g": 26, "b": 46},
    {"x": 216, "y": 108, "r": 84, "g": 40, "b": 100}
  ]
}
```

**Text layer data:** Read via `layer.textItem` — font, size, color, tracking, leading, alignment.
**Non-text layer colors:** Read `fillColor` where available, otherwise sample pixel at layer center.
**Color samples:** Sample at 8x8 grid (64 points) across the document for overall palette detection.

### Scoring Logic (Node.js in `design-analyzer.ts`)

#### `analyzeColorHarmony(layers, colorSamples) → {score, harmony, issues, palette}`

1. Extract unique colors from all layers + samples
2. Convert to HSL
3. Calculate hue distances between all pairs
4. Check against harmony templates:
   - Complementary: two hues ~180° apart (±15°)
   - Analogous: all hues within 60° range
   - Triadic: three hues ~120° apart (±15°)
   - Monochromatic: all same hue (±10°), varied S/L
   - Split-complementary: one hue + two hues ~150°/210° away
5. Score:
   - 10: Perfect recognized harmony
   - 7-9: Near-harmony (within tolerance)
   - 4-6: Mixed — some harmony, some clashing
   - 1-3: No recognizable harmony, multiple clashes
6. Flag clashing pairs (hues 30-60° apart — too close to be analogous, too far to be same)

#### `analyzeContrast(layers) → {score, wcagAA, issues}`

1. For each text layer, find the first visible non-text layer behind it (by z-order and bounds overlap)
2. Get text color and background color
3. Calculate relative luminance: `L = 0.2126*R + 0.7152*G + 0.0722*B` (with gamma)
4. Calculate contrast ratio: `(L1 + 0.05) / (L2 + 0.05)`
5. Check against WCAG:
   - AA body text: 4.5:1
   - AA large text (≥24pt or ≥18.66pt bold): 3:1
   - AAA body: 7:1, AAA large: 4.5:1
6. Score:
   - 10: All text passes AAA
   - 7-9: All text passes AA
   - 4-6: Some text fails AA
   - 1-3: Most text fails AA
7. Issues include specific fix suggestions with hex colors that would pass

#### `analyzeTypography(layers) → {score, fontCount, hierarchy, issues}`

1. Collect all text layers' font name, size, tracking
2. Count unique fonts — flag if >3
3. Sort sizes descending, check ratios between adjacent levels — ideal: ≥1.3x between each level
4. Check tracking: sizes ≥36pt should have tracking ≤0, sizes ≤14pt should have tracking ≥25
5. Check for orphan sizes (a single text layer at a unique size that doesn't fit the hierarchy)
6. Score:
   - 10: Clear hierarchy, ≤3 fonts, appropriate tracking
   - 7-9: Minor issues (one slightly off size, tracking could be tighter)
   - 4-6: No clear hierarchy or 4+ fonts
   - 1-3: Chaotic — many sizes, many fonts, no pattern

#### `analyzeComposition(layers, document) → {score, fillRatio, balance, issues}`

1. Calculate total area of all visible layers (approximate: sum of individual layer areas, capped at document area to handle overlaps — exact geometric union is overkill for a heuristic score)
2. Fill ratio = total area / document area. Sweet spot: 40-70%
3. Calculate visual center of mass: weighted average of layer centers (weight = area × opacity)
4. Balance = distance of visual center from document center, normalized. <10% = balanced, 10-20% = slightly off, >20% = unbalanced
5. Edge proximity: flag any layer with bounds within 5% of document edge (unless it's full-bleed)
6. Rule-of-thirds check: are any layer centers within 5% of a thirds intersection?
7. Score:
   - 10: Good fill ratio, balanced, elements on grid
   - 7-9: Minor balance issue or slightly sparse/crowded
   - 4-6: Noticeably off-balance or bad fill ratio
   - 1-3: Everything crammed in one corner or nearly empty

#### `calculateOverallScore(color, contrast, typography, composition) → number`

Weighted average:
- Color harmony: 25%
- Contrast/accessibility: 25%
- Typography hierarchy: 25%
- Composition/whitespace: 25%

Scale to 0-100.

### Modified `ps_review` Handler

```typescript
// Existing: screenshot + context
const screenshotResult = await connection.executeScript(reviewScript());
// New: gather design data
const analysisData = await connection.executeScript(gatherDesignDataScript());
// New: run analysis in Node.js
const analysis = analyzeDesign(JSON.parse(analysisData.result));

return {
  content: [
    { type: 'image', data: screenshot, mimeType: 'image/png' },
    { type: 'text', text: JSON.stringify({ documentState, analysis }, null, 2) }
  ]
};
```

---

## New Resource 1: `ps://design/palettes`

**File:** `src/resources/palettes.ts`
**Type:** Static resource

12 moods × 3 variants = 36 curated palettes. Each palette:

```typescript
interface CuratedPalette {
  name: string;           // e.g., "Neon District"
  primary: string;        // hex
  secondary: string;
  accent: string;
  background: string;
  text: string;
  muted: string;
}
```

Full palette data embedded in the resource file as a const object. Returned as JSON when the resource is read.

### Mood List with Palette Names

- **professional**: "Corporate Blue", "Slate & Steel", "Navy Authority"
- **energetic**: "Electric Sunrise", "Citrus Burst", "Neon Pop"
- **elegant**: "Champagne & Gold", "Burgundy Velvet", "Ivory Tower"
- **minimal**: "Monochrome", "Whisper Gray", "Paper & Ink"
- **cyberpunk**: "Neon District", "Blade Runner", "Ghost in the Shell"
- **vintage**: "Faded Polaroid", "Dusty Rose", "Autumn Archive"
- **bold**: "Primary Clash", "High Voltage", "Signal Red"
- **natural**: "Forest Floor", "Ocean Breeze", "Desert Sand"
- **playful**: "Candy Shop", "Bubble Gum", "Rainbow Sherbet"
- **luxury**: "Black & Gold", "Emerald Noir", "Platinum Obsidian"
- **warm**: "Terracotta Sun", "Amber Glow", "Cinnamon Spice"
- **cool**: "Arctic Frost", "Midnight Ice", "Steel Rain"

---

## New Resource 2: `ps://design/fonts`

**File:** `src/resources/fonts.ts`
**Type:** Static resource

12 moods × 2 pairings = 24 font pairing entries.

```typescript
interface FontPairing {
  display: { name: string; weight: string; source: string };
  body: { name: string; weight: string; source: string };
  vibe: string;
}

interface MoodFonts {
  pairings: FontPairing[];
  avoid: string[];
}
```

All fonts sourced from Google Fonts (free, downloadable). Include the font name exactly as it appears on Google Fonts for the install tool to work.

---

## New Resource 3: `ps://design/recipes`

**File:** `src/resources/recipes.ts`
**Type:** Static resource

Markdown-formatted reference documenting all 12 recipes. For each:
- Name and description
- What it applies (every layer style and adjustment with parameter values)
- Best used on (text, images, shapes)
- Compatible moods
- Customizable parameters

This resource serves dual purpose:
1. AI reads it to understand what recipes are available before choosing
2. AI reads it to manually customize a recipe by calling `ps_set_layer_style` with modified params

---

## Shared Types

Extract the common `colorSchema` (currently duplicated in workflow.ts, style.ts, color.ts) into `src/tools/types.ts`:

```typescript
export const colorSchema = z.object({
  r: z.number().min(0).max(255),
  g: z.number().min(0).max(255),
  b: z.number().min(0).max(255),
});
```

All existing and new tools import from `types.ts` instead of redefining.

## Resource Overlap Note

The existing `ps://design/typography` resource (in `design-knowledge.ts`) contains a "Font Pairing Rules" section with 6 hardcoded pairings. The new `ps://design/fonts` resource supersedes this. Update the typography resource to replace the pairing section with a reference: "For font pairings, see the `ps://design/fonts` resource."

---

## New Utility Modules

### `src/utils/color-math.ts`

Pure functions, no side effects:

- `hexToRgb(hex) → {r, g, b}`
- `rgbToHex(r, g, b) → string`
- `rgbToHsl(r, g, b) → {h, s, l}`
- `hslToRgb(h, s, l) → {r, g, b}`
- `generateHarmony(baseHsl, type) → Color[]`
- `assignRoles(colors) → Palette`
- `contrastRatio(color1, color2) → number`
- `relativeLuminance(r, g, b) → number`
- `suggestFixForContrast(textColor, bgColor, targetRatio) → string` — returns a hex that meets the target
- `detectHarmony(colors) → {type, confidence}`
- `findClashingPairs(colors) → {color1, color2, hueDiff}[]`

### `src/utils/font-manager.ts`

- `checkFontInstalled(fontName) → boolean`
- `installFont(fontName) → {success, files}` — downloads from Google Fonts, installs to ~/Library/Fonts/
- `listInstalledFonts() → string[]` — reads ~/Library/Fonts/

### `src/utils/design-analyzer.ts`

- `analyzeDesign(data) → DesignAnalysis` — orchestrates all 4 analyzers
- `analyzeColorHarmony(layers, samples) → ColorAnalysis`
- `analyzeContrast(layers) → ContrastAnalysis`
- `analyzeTypography(layers) → TypographyAnalysis`
- `analyzeComposition(layers, document) → CompositionAnalysis`
- `calculateOverallScore(analyses) → number`

---

## Files to Create/Modify

### New Files (12)

| File | Purpose |
|---|---|
| `src/tools/palette.ts` | ps_palette tool registration |
| `src/tools/typography.ts` | ps_typography tool registration |
| `src/tools/recipe.ts` | ps_apply_recipe tool registration |
| `src/scripts/palette.ts` | ExtendScript for image color sampling |
| `src/scripts/recipes.ts` | ExtendScript generators for all 12 recipes |
| `src/scripts/analysis.ts` | ExtendScript for gathering design data |
| `src/utils/color-math.ts` | HSL math, harmony detection, contrast |
| `src/utils/font-manager.ts` | Font install pipeline |
| `src/utils/design-analyzer.ts` | Scoring logic for all 4 analysis dimensions |
| `src/resources/palettes.ts` | Curated palette database resource |
| `src/resources/fonts.ts` | Font catalog resource |
| `src/resources/recipes.ts` | Effect recipe reference resource |

### Modified Files (2)

| File | Change |
|---|---|
| `src/index.ts` | Register 3 new tools + 3 new resources |
| `src/tools/workflow.ts` | Upgrade ps_review handler to include analysis |

---

## Dependencies

**No new npm dependencies required.** All algorithms (k-means, HSL math, contrast ratios) are simple enough to implement in ~50-100 lines each. Font installation uses system commands (`curl`, `unzip`) via `child_process.execFile`. The existing `@modelcontextprotocol/sdk`, `zod`, and `@types/node` cover everything.

## Recipe + Layer Style Interaction Note

Recipes generate their own ExtendScript that applies styles via `executeAction("set", ...)`. This REPLACES all layer effects on the target layer. If the AI applies a recipe and then calls `ps_set_layer_style` to tweak one effect, the style tool will also replace all effects. To modify a single effect after a recipe, the AI should read the recipe spec from `ps://design/recipes`, understand all the params, and call `ps_set_layer_style` with the full set (modified effect + all other effects from the recipe). Document this in the `ps_apply_recipe` tool description.

---

## Testing Strategy

1. **Color math:** Unit test harmony generation with known inputs (e.g., #FF0000 complementary → #00FFFF)
2. **Contrast ratios:** Unit test against known WCAG examples (white on black = 21:1, etc.)
3. **Font install:** Manual test — call install for "Montserrat", verify files appear in ~/Library/Fonts/
4. **Recipes:** Manual test — create a text layer, apply each recipe, screenshot to verify
5. **Analysis:** Manual test — create intentionally good and bad designs, verify scores make sense
6. **Integration:** End-to-end — create document, generate palette, suggest fonts, apply recipe, review with analysis
