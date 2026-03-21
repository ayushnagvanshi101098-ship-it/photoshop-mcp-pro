# Design Intelligence Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add 3 intelligence tools (palette, typography, recipes), 3 curated resources, and upgrade `ps_review` with automatic design analysis scoring.

**Architecture:** Utility modules (`color-math.ts`, `font-manager.ts`, `design-analyzer.ts`) handle all computation in Node.js. ExtendScript only used for `from-image` pixel sampling and `ps_review` data gathering. Tools delegate to utilities; resources are static curated JSON. Unified mood vocabulary across all tools.

**Tech Stack:** TypeScript, @modelcontextprotocol/sdk v1.x, Zod, ExtendScript (JSX), child_process.execFile for font installation.

**Spec:** `docs/superpowers/specs/2026-03-22-design-intelligence-design.md`

---

## File Map

### New Files (12)

| File | Responsibility |
|---|---|
| `src/utils/color-math.ts` | Hex/RGB/HSL conversions, harmony generation, contrast ratios, k-means clustering, clash detection |
| `src/utils/font-manager.ts` | Font install (Google Fonts download), installed font check, platform-aware paths |
| `src/utils/design-analyzer.ts` | Scoring: color harmony, contrast/WCAG, typography hierarchy, composition/whitespace |
| `src/scripts/palette.ts` | ExtendScript for 5x5 pixel grid sampling via colorSamplers |
| `src/scripts/recipes.ts` | ExtendScript generators for all 12 effect recipes |
| `src/scripts/analysis.ts` | ExtendScript to gather all layer data (bounds, colors, text properties) for analysis |
| `src/tools/palette.ts` | `ps_palette` tool registration (4 actions) |
| `src/tools/typography.ts` | `ps_typography` tool registration (3 actions) |
| `src/tools/recipe.ts` | `ps_apply_recipe` tool registration (12 recipes + mood mapping) |
| `src/resources/palettes.ts` | 36 curated palettes (12 moods × 3 variants) |
| `src/resources/fonts.ts` | 24 font pairings (12 moods × 2 pairings) + avoid lists |
| `src/resources/recipes.ts` | Markdown reference documenting all 12 recipes |

### Modified Files (4)

| File | Change |
|---|---|
| `src/index.ts` | Add imports + registration calls for 3 tools + 3 resources |
| `src/tools/workflow.ts` | Upgrade `ps_review` handler to run analysis after screenshot; import colorSchema from types.ts |
| `src/tools/types.ts` | Add shared `colorSchema`, `RgbColor`, `HslColor`, `Palette`, `Mood` exports |
| `src/resources/design-knowledge.ts` | Replace font pairing section with pointer to ps://design/fonts |

---

## Task 1: Shared Color Schema + Types

**Files:**
- Modify: `src/tools/types.ts`

- [ ] **Step 1: Add shared colorSchema to types.ts**

```typescript
// Add at the top of src/tools/types.ts, after existing imports:
import { z } from 'zod';

// Add after PhotoshopConnection interface:
export const colorSchema = z.object({
  r: z.number().min(0).max(255).describe('Red 0-255'),
  g: z.number().min(0).max(255).describe('Green 0-255'),
  b: z.number().min(0).max(255).describe('Blue 0-255'),
});

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface HslColor {
  h: number; // 0-360
  s: number; // 0-100
  l: number; // 0-100
}

export interface Palette {
  primary: { hex: string } & RgbColor;
  secondary: { hex: string } & RgbColor;
  accent: { hex: string } & RgbColor;
  background: { hex: string } & RgbColor;
  text: { hex: string } & RgbColor;
  muted: { hex: string } & RgbColor;
}

export const MOODS = [
  'professional', 'elegant', 'cyberpunk', 'vintage', 'bold', 'minimal',
  'playful', 'luxury', 'natural', 'energetic', 'warm', 'cool'
] as const;

export type Mood = typeof MOODS[number];
```

- [ ] **Step 2: Remove duplicate colorSchema from existing files**

In `src/tools/style.ts`, `src/tools/workflow.ts`, and `src/tools/color.ts`:
- Add `import { colorSchema } from './types.js';` at the top
- Remove the local `const colorSchema = z.object({...})` definition

Files to edit:
- `src/tools/style.ts` — remove lines defining local colorSchema, add import
- `src/tools/workflow.ts` — remove lines defining local colorSchema, add import
- `src/tools/color.ts` — remove lines defining local colorSchema, add import

- [ ] **Step 3: Build and verify**

Run: `cd /Users/ayush.nagvanshi/photoshop-mcp-pro && npx tsc --noEmit`
Expected: No new errors (existing code still compiles).

- [ ] **Step 4: Commit**

```bash
git add src/tools/types.ts src/tools/style.ts src/tools/workflow.ts src/tools/color.ts
git commit -m "feat: add shared colorSchema + palette types; deduplicate across tools"
```

---

## Task 2: Color Math Utility

**Files:**
- Create: `src/utils/color-math.ts`

- [ ] **Step 1: Create color-math.ts with all pure functions**

```typescript
// src/utils/color-math.ts
// All color conversion, harmony generation, contrast, and clustering logic.
// Pure functions, no side effects, no dependencies.

import type { RgbColor, HslColor, Palette } from '../tools/types.js';
// Note: types.ts is in tools/ to match existing codebase conventions.
// Dependency direction: utils/ imports types from tools/types.ts. This is acceptable
// because types.ts is a pure type file with no runtime logic or tool dependencies.

// --- Conversions ---

export function hexToRgb(hex: string): RgbColor {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.substring(0, 2), 16),
    g: parseInt(h.substring(2, 4), 16),
    b: parseInt(h.substring(4, 6), 16),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(c => Math.round(c).toString(16).padStart(2, '0')).join('').toUpperCase();
}

export function rgbToHsl(r: number, g: number, b: number): HslColor {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: l * 100 };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return { h: h * 360, s: s * 100, l: l * 100 };
}

export function hslToRgb(h: number, s: number, l: number): RgbColor {
  h /= 360; s /= 100; l /= 100;
  if (s === 0) { const v = Math.round(l * 255); return { r: v, g: v, b: v }; }
  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1; if (t > 1) t -= 1;
    if (t < 1/6) return p + (q - p) * 6 * t;
    if (t < 1/2) return q;
    if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return {
    r: Math.round(hue2rgb(p, q, h + 1/3) * 255),
    g: Math.round(hue2rgb(p, q, h) * 255),
    b: Math.round(hue2rgb(p, q, h - 1/3) * 255),
  };
}

// --- Contrast / Luminance ---

export function relativeLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map(c => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function contrastRatio(c1: RgbColor, c2: RgbColor): number {
  const l1 = relativeLuminance(c1.r, c1.g, c1.b);
  const l2 = relativeLuminance(c2.r, c2.g, c2.b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function suggestFixForContrast(textColor: RgbColor, bgColor: RgbColor, targetRatio: number): string {
  // Binary search: try lightening or darkening the text color
  const bgLum = relativeLuminance(bgColor.r, bgColor.g, bgColor.b);
  const hsl = rgbToHsl(textColor.r, textColor.g, textColor.b);

  // Try going toward white
  for (let l = hsl.l; l <= 100; l += 1) {
    const rgb = hslToRgb(hsl.h, hsl.s, l);
    if (contrastRatio(rgb, bgColor) >= targetRatio) return rgbToHex(rgb.r, rgb.g, rgb.b);
  }
  // Try going toward black
  for (let l = hsl.l; l >= 0; l -= 1) {
    const rgb = hslToRgb(hsl.h, hsl.s, l);
    if (contrastRatio(rgb, bgColor) >= targetRatio) return rgbToHex(rgb.r, rgb.g, rgb.b);
  }
  // Fallback: white or black
  return bgLum > 0.5 ? '#000000' : '#FFFFFF';
}

// --- Harmony Generation ---

function rotateHue(h: number, degrees: number): number {
  return ((h + degrees) % 360 + 360) % 360;
}

export function generateHarmony(base: HslColor, type: string): HslColor[] {
  switch (type) {
    case 'complementary':
      return [base, { ...base, h: rotateHue(base.h, 180) }];
    case 'analogous':
      return [
        { ...base, h: rotateHue(base.h, -30) },
        base,
        { ...base, h: rotateHue(base.h, 30) },
      ];
    case 'triadic':
      return [base, { ...base, h: rotateHue(base.h, 120) }, { ...base, h: rotateHue(base.h, 240) }];
    case 'split-complementary':
      return [base, { ...base, h: rotateHue(base.h, 150) }, { ...base, h: rotateHue(base.h, 210) }];
    case 'monochromatic':
      return [
        { h: base.h, s: base.s, l: Math.max(base.l - 30, 5) },
        { h: base.h, s: base.s, l: Math.max(base.l - 15, 10) },
        base,
        { h: base.h, s: Math.max(base.s - 20, 10), l: Math.min(base.l + 15, 90) },
        { h: base.h, s: Math.max(base.s - 30, 5), l: Math.min(base.l + 30, 95) },
      ];
    default:
      return [base];
  }
}

export function assignRoles(colors: RgbColor[]): Palette {
  // Sort by lightness
  const withL = colors.map(c => ({ ...c, l: rgbToHsl(c.r, c.g, c.b).l }));
  withL.sort((a, b) => a.l - b.l);

  const darkest = withL[0];
  const lightest = withL[withL.length - 1];
  const mid = withL[Math.floor(withL.length / 2)];
  const accent = withL.length > 2 ? withL[Math.floor(withL.length * 0.7)] : mid;
  const muted = withL.length > 3 ? withL[1] : darkest;

  const make = (c: RgbColor & { l: number }) => ({
    hex: rgbToHex(c.r, c.g, c.b), r: c.r, g: c.g, b: c.b,
  });

  return {
    primary: make(mid),
    secondary: make(withL.length > 3 ? withL[Math.floor(withL.length * 0.4)] : mid),
    accent: make(accent),
    background: make(darkest),
    text: make(lightest),
    muted: make(muted),
  };
}

// --- Harmony Detection ---

export function detectHarmony(colors: RgbColor[]): { type: string; confidence: number } {
  if (colors.length < 2) return { type: 'none', confidence: 0 };
  const hues = colors.map(c => rgbToHsl(c.r, c.g, c.b).h);

  // Check monochromatic: all hues within 10°
  const hueRange = Math.max(...hues) - Math.min(...hues);
  if (hueRange < 10 || hueRange > 350) return { type: 'monochromatic', confidence: 0.9 };

  // Check complementary: two hues ~180° apart
  if (hues.length === 2) {
    const diff = Math.abs(hues[0] - hues[1]);
    const dist = Math.min(diff, 360 - diff);
    if (Math.abs(dist - 180) < 20) return { type: 'complementary', confidence: 0.8 };
  }

  // Check analogous: all within 60°
  if (hueRange < 60) return { type: 'analogous', confidence: 0.8 };

  // Check triadic: three hues ~120° apart
  if (hues.length >= 3) {
    const sorted = [...hues].sort((a, b) => a - b);
    const d1 = sorted[1] - sorted[0];
    const d2 = sorted[2] - sorted[1];
    const d3 = 360 - sorted[2] + sorted[0];
    if (Math.abs(d1 - 120) < 20 && Math.abs(d2 - 120) < 20 && Math.abs(d3 - 120) < 20) {
      return { type: 'triadic', confidence: 0.7 };
    }
  }

  return { type: 'mixed', confidence: 0.3 };
}

export function findClashingPairs(colors: RgbColor[]): Array<{ color1: string; color2: string; hueDiff: number }> {
  const clashes: Array<{ color1: string; color2: string; hueDiff: number }> = [];
  for (let i = 0; i < colors.length; i++) {
    for (let j = i + 1; j < colors.length; j++) {
      const h1 = rgbToHsl(colors[i].r, colors[i].g, colors[i].b).h;
      const h2 = rgbToHsl(colors[j].r, colors[j].g, colors[j].b).h;
      const diff = Math.abs(h1 - h2);
      const dist = Math.min(diff, 360 - diff);
      if (dist > 30 && dist < 60) {
        clashes.push({
          color1: rgbToHex(colors[i].r, colors[i].g, colors[i].b),
          color2: rgbToHex(colors[j].r, colors[j].g, colors[j].b),
          hueDiff: dist,
        });
      }
    }
  }
  return clashes;
}

// --- K-Means Clustering ---

export function kMeansClustering(colors: RgbColor[], k: number, iterations: number = 10): RgbColor[] {
  if (colors.length <= k) return colors;

  // Random initialization
  const centroids = colors.slice(0, k).map(c => ({ ...c }));

  for (let iter = 0; iter < iterations; iter++) {
    // Assign each color to nearest centroid
    const clusters: RgbColor[][] = centroids.map(() => []);
    for (const color of colors) {
      let minDist = Infinity;
      let nearest = 0;
      for (let i = 0; i < centroids.length; i++) {
        const d = Math.sqrt(
          (color.r - centroids[i].r) ** 2 +
          (color.g - centroids[i].g) ** 2 +
          (color.b - centroids[i].b) ** 2
        );
        if (d < minDist) { minDist = d; nearest = i; }
      }
      clusters[nearest].push(color);
    }

    // Update centroids
    let converged = true;
    for (let i = 0; i < k; i++) {
      if (clusters[i].length === 0) continue;
      const avg = {
        r: Math.round(clusters[i].reduce((s, c) => s + c.r, 0) / clusters[i].length),
        g: Math.round(clusters[i].reduce((s, c) => s + c.g, 0) / clusters[i].length),
        b: Math.round(clusters[i].reduce((s, c) => s + c.b, 0) / clusters[i].length),
      };
      const shift = Math.sqrt(
        (avg.r - centroids[i].r) ** 2 +
        (avg.g - centroids[i].g) ** 2 +
        (avg.b - centroids[i].b) ** 2
      );
      if (shift > 1) converged = false;
      centroids[i] = avg;
    }
    if (converged) break;
  }

  return centroids;
}
```

- [ ] **Step 2: Build and verify**

Run: `cd /Users/ayush.nagvanshi/photoshop-mcp-pro && npx tsc --noEmit`
Expected: Clean compile.

- [ ] **Step 3: Commit**

```bash
git add src/utils/color-math.ts
git commit -m "feat: add color-math utility — HSL, harmony, contrast, k-means"
```

---

## Task 3: Font Manager Utility

**Files:**
- Create: `src/utils/font-manager.ts`

- [ ] **Step 1: Create font-manager.ts**

```typescript
// src/utils/font-manager.ts
// Font installation and checking. Uses execFile (array args) for security.

import { execFileSync } from 'child_process';
import { existsSync, readdirSync, mkdirSync, copyFileSync, unlinkSync, rmSync } from 'fs';
import { join } from 'path';
import { tmpdir, homedir, platform } from 'os';

const FONT_NAME_REGEX = /^[a-zA-Z0-9\s]+$/;

function getFontDir(): string {
  if (platform() === 'win32') {
    return join(process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local'), 'Microsoft', 'Windows', 'Fonts');
  }
  return join(homedir(), 'Library', 'Fonts');
}

export function validateFontName(name: string): boolean {
  return FONT_NAME_REGEX.test(name);
}

export function checkFontInstalled(fontName: string): { installed: boolean; files: string[] } {
  const fontDir = getFontDir();
  if (!existsSync(fontDir)) return { installed: false, files: [] };

  const normalized = fontName.replace(/\s+/g, '').toLowerCase();
  const files = readdirSync(fontDir).filter(f => {
    const fn = f.replace(/[-\s]/g, '').toLowerCase();
    return fn.startsWith(normalized) && (fn.endsWith('.ttf') || fn.endsWith('.otf'));
  });

  return { installed: files.length > 0, files: files.map(f => join(fontDir, f)) };
}

export function installFont(fontName: string): { success: boolean; files: string[]; message: string } {
  if (!validateFontName(fontName)) {
    return { success: false, files: [], message: 'Font name can only contain letters, numbers, and spaces.' };
  }

  const existing = checkFontInstalled(fontName);
  if (existing.installed) {
    return { success: true, files: existing.files, message: `Already installed: ${existing.files.join(', ')}` };
  }

  const fontDir = getFontDir();
  if (!existsSync(fontDir)) mkdirSync(fontDir, { recursive: true });

  const tmpDir = join(tmpdir(), `font-install-${Date.now()}`);
  const zipPath = join(tmpDir, 'font.zip');
  mkdirSync(tmpDir, { recursive: true });

  try {
    // Download
    const url = `https://fonts.google.com/download?family=${encodeURIComponent(fontName)}`;
    execFileSync('curl', ['-sL', '-o', zipPath, url], { timeout: 30000 });

    // Unzip
    if (platform() === 'win32') {
      execFileSync('powershell', ['-Command', `Expand-Archive -Path '${zipPath}' -DestinationPath '${tmpDir}' -Force`], { timeout: 15000 });
    } else {
      execFileSync('unzip', ['-o', zipPath, '-d', tmpDir], { timeout: 15000 });
    }

    // Find TTF files recursively
    const installed: string[] = [];
    function findFonts(dir: string) {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) findFonts(full);
        else if (entry.name.endsWith('.ttf') || entry.name.endsWith('.otf')) {
          const dest = join(fontDir, entry.name);
          copyFileSync(full, dest);
          installed.push(dest);
        }
      }
    }
    findFonts(tmpDir);

    if (installed.length === 0) {
      return { success: false, files: [], message: `No font files found. Check that "${fontName}" exists on Google Fonts.` };
    }

    return { success: true, files: installed, message: `Installed ${installed.length} font files.` };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { success: false, files: [], message: `Install failed: ${msg}` };
  } finally {
    // Cleanup
    try { rmSync(tmpDir, { recursive: true, force: true }); } catch { /* ignore */ }
  }
}

export function listInstalledFonts(): string[] {
  const fontDir = getFontDir();
  if (!existsSync(fontDir)) return [];
  return readdirSync(fontDir).filter(f => f.endsWith('.ttf') || f.endsWith('.otf'));
}
```

- [ ] **Step 2: Build and verify**

Run: `npx tsc --noEmit`
Expected: Clean compile.

- [ ] **Step 3: Commit**

```bash
git add src/utils/font-manager.ts
git commit -m "feat: add font-manager utility — install from Google Fonts, platform-aware"
```

---

## Task 4: Curated Palettes Resource

**Files:**
- Create: `src/resources/palettes.ts`

- [ ] **Step 1: Create palettes.ts with 36 curated palettes**

The file exports `registerPaletteResources(server)` which registers static resource `ps://design/palettes`. Contains 12 moods × 3 variants. Each palette has: `name`, `primary`, `secondary`, `accent`, `background`, `text`, `muted` (all hex strings).

Include all 36 palettes from the spec:
- professional: "Corporate Blue", "Slate & Steel", "Navy Authority"
- energetic: "Electric Sunrise", "Citrus Burst", "Neon Pop"
- elegant: "Champagne & Gold", "Burgundy Velvet", "Ivory Tower"
- minimal: "Monochrome", "Whisper Gray", "Paper & Ink"
- cyberpunk: "Neon District", "Blade Runner", "Ghost in the Shell"
- vintage: "Faded Polaroid", "Dusty Rose", "Autumn Archive"
- bold: "Primary Clash", "High Voltage", "Signal Red"
- natural: "Forest Floor", "Ocean Breeze", "Desert Sand"
- playful: "Candy Shop", "Bubble Gum", "Rainbow Sherbet"
- luxury: "Black & Gold", "Emerald Noir", "Platinum Obsidian"
- warm: "Terracotta Sun", "Amber Glow", "Cinnamon Spice"
- cool: "Arctic Frost", "Midnight Ice", "Steel Rain"

Hand-pick colors that actually look good. Do NOT generate algorithmically.

Also export the raw data as `CURATED_PALETTES` const so `ps_palette` tool can import it directly.

- [ ] **Step 2: Build and verify**

Run: `npx tsc --noEmit`

- [ ] **Step 3: Commit**

```bash
git add src/resources/palettes.ts
git commit -m "feat: add 36 curated color palettes resource (12 moods × 3 variants)"
```

---

## Task 5: Font Catalog Resource

**Files:**
- Create: `src/resources/fonts.ts`

- [ ] **Step 1: Create fonts.ts with 24 font pairings**

Export `registerFontResources(server)` registering `ps://design/fonts`. Contains 12 moods × 2 pairings. Each pairing: `display` (name, weight, source), `body` (name, weight, source), `vibe` description. Include `avoid` list per mood.

Also export raw data as `FONT_CATALOG` for `ps_typography` tool.

All fonts must be real Google Fonts names (exact spelling).

- [ ] **Step 2: Build and verify**

- [ ] **Step 3: Commit**

```bash
git add src/resources/fonts.ts
git commit -m "feat: add font catalog resource (24 pairings across 12 moods)"
```

---

## Task 6: Effect Recipes Resource

**Files:**
- Create: `src/resources/recipes.ts`

- [ ] **Step 1: Create recipes.ts**

Export `registerRecipeResources(server)` registering `ps://design/recipes`. Markdown-formatted reference documenting all 12 recipes: neon-glow, metallic-text, glass-text, embossed, long-shadow, duotone, vintage-photo, cinematic, frosted-glass, pop-art, watercolor, gold-foil.

For each recipe: what it applies, best used on, compatible moods, customizable parameters.

Also export `MOOD_RECIPES` mapping and `RECIPE_LIST` for the tool to import.

- [ ] **Step 2: Build and verify**

- [ ] **Step 3: Commit**

```bash
git add src/resources/recipes.ts
git commit -m "feat: add effect recipes resource (12 recipes with mood mapping)"
```

---

## Task 7: Pixel Sampling Script

**Files:**
- Create: `src/scripts/palette.ts`

- [ ] **Step 1: Create palette.ts ExtendScript generator**

Export `samplePixelsScript(layerName?: string)` that returns ExtendScript to:
1. If layerName provided, select that layer
2. Get document dimensions
3. Calculate 5×5 grid positions (25 points)
4. For each point: `doc.colorSamplers.add([x, y])`, read `.color.rgb.{red,green,blue}`, then `doc.colorSamplers.removeAll()`
5. Return JSON array of 25 `{r, g, b}` objects

Wrap in IIFE with try/catch. Use `colorSamplers.removeAll()` in a finally block to clean up.

- [ ] **Step 2: Build and verify**

- [ ] **Step 3: Commit**

```bash
git add src/scripts/palette.ts
git commit -m "feat: add pixel sampling ExtendScript for from-image palette extraction"
```

---

## Task 8: `ps_palette` Tool

**Files:**
- Create: `src/tools/palette.ts`

- [ ] **Step 1: Create palette.ts tool registration**

Export `registerPaletteTools(server, connection)`. Register `ps_palette` with 4 actions:
- `generate`: Use `hexToRgb`, `rgbToHsl`, `generateHarmony`, `assignRoles` from color-math. If no harmony specified, generate all 5 and return them all.
- `from-mood`: Import `CURATED_PALETTES` from resources/palettes.js. Look up by mood, pick variant (random if not specified). Calculate contrast ratios using `contrastRatio`.
- `from-image`: Execute `samplePixelsScript`, parse results, run `kMeansClustering` with k=6, then `assignRoles`.
- `from-brand`: Hardcoded lookup for jaipuria/rentdraft.

All actions return the same `Palette` + `contrastRatios` JSON format from the spec.

- [ ] **Step 2: Build and verify**

Run: `npx tsc --noEmit`

- [ ] **Step 3: Commit**

```bash
git add src/tools/palette.ts
git commit -m "feat: add ps_palette tool — generate, from-mood, from-image, from-brand"
```

---

## Task 9: `ps_typography` Tool

**Files:**
- Create: `src/tools/typography.ts`

- [ ] **Step 1: Create typography.ts tool registration**

Export `registerTypographyTools(server, connection)`. Register `ps_typography` with 3 actions.

**Annotations:** `readOnlyHint: false` (the `install` action writes font files to disk), `destructiveHint: false`.

Actions:
- `suggest`: Import `FONT_CATALOG` from resources/fonts.js. Look up by mood, select pairing. Calculate sizes based on `purpose` param using the size tables from spec.
- `install`: Use `installFont` from font-manager. Return result. Note: uses `execFileSync` which blocks — acceptable since font installation is infrequent and takes <5s.
- `auto-size`: If no document dimensions, execute simple ExtendScript to read `activeDocument.width/height`. Calculate size from height using percentages from spec (display 6.5%, heading 3.5%, body 1.6%, caption 1.1%). Clamp to ranges. Reduce 15% for landscape.

- [ ] **Step 2: Build and verify**

- [ ] **Step 3: Commit**

```bash
git add src/tools/typography.ts
git commit -m "feat: add ps_typography tool — suggest pairings, install fonts, auto-size"
```

---

## Task 10: Recipe ExtendScripts

**Files:**
- Create: `src/scripts/recipes.ts`

- [ ] **Step 1: Create recipes.ts with all 12 recipe generators**

Each function takes `(intensity?: number, color?: string, angle?: number)` and returns ExtendScript string. Every recipe wraps in `app.activeDocument.suspendHistory('Recipe: name', function() { ... })`.

Implement all 12:
- `neonGlowScript`: outerGlow + innerGlow + solidFill (white 30%) + dropShadow (ambient)
- `metallicTextScript`: bevelEmboss (chisel hard) + gradientFill (silver) + dropShadow + chromeFX. Color param selects metal type.
- `glassTextScript`: innerShadow + gradientFill (white transparent) + frameFX (thin white) + bevelEmboss (subtle)
- `embossedScript`: bevelEmboss (emboss, 200% depth) + innerShadow
- `longShadowScript`: Select transparency → nudge + fill loop (optimized, not layer duplication)
- `duotoneScript`: Hue/Sat adj layer (desat) + Gradient Map adj layer (two colors)
- `vintagePhotoScript`: Curves (lifted blacks) + Hue/Sat (-30) + Photo Filter (sepia) + noise layer + vignette gradient
- `cinematicScript`: Color Balance (teal shadows, orange highlights) + Curves (S-curve) + Levels (slight crush)
- `frostedGlassScript`: Duplicate + blur + clip to shape + inner shadow/stroke
- `popArtScript`: Posterize + saturation boost + find edges
- `watercolorScript`: Blur + noise + soft light + paper layer
- `goldFoilScript`: gradientFill (gold stops) + bevelEmboss (chisel soft) + chromeFX (satin) + dropShadow

Use Action Descriptors (stringIDToTypeID) for layer styles. Use DOM for adjustment layers where possible. Intensity multiplies all pixel/percentage values.

- [ ] **Step 2: Build and verify**

- [ ] **Step 3: Commit**

```bash
git add src/scripts/recipes.ts
git commit -m "feat: add 12 effect recipe ExtendScript generators"
```

---

## Task 11: `ps_apply_recipe` Tool

**Files:**
- Create: `src/tools/recipe.ts`

- [ ] **Step 1: Create recipe.ts tool registration**

Export `registerRecipeTools(server, connection)`. Register `ps_apply_recipe`:
- Validate: at least one of `recipe` or `mood` must be provided
- If `mood` only: look up `MOOD_RECIPES[mood][0]` for default recipe, return full recommendation list
- If `recipe`: call the corresponding script generator from scripts/recipes.js
- Pass `intensity`, `color`, `angle` through to script generator
- Append `getContextInfoScript()` for feedback

- [ ] **Step 2: Build and verify**

- [ ] **Step 3: Commit**

```bash
git add src/tools/recipe.ts
git commit -m "feat: add ps_apply_recipe tool — 12 recipes + mood mapping"
```

---

## Task 12: Design Analysis Script

**Files:**
- Create: `src/scripts/analysis.ts`

- [ ] **Step 1: Create analysis.ts ExtendScript generator**

Export `gatherDesignDataScript()` that returns ExtendScript to collect:
- Document: width, height, resolution, colorMode
- For each visible layer: name, kind, bounds (left/top/right/bottom), opacity, visible
  - If TEXT layer: font, size (pt), color (rgb), tracking, leading, alignment
  - If non-text: attempt to read fill color via pixel sample at layer center
- 8×8 grid color samples (64 points) across document using colorSamplers

Return as JSON. Wrap in IIFE, `colorSamplers.removeAll()` in finally block.

- [ ] **Step 2: Build and verify**

- [ ] **Step 3: Commit**

```bash
git add src/scripts/analysis.ts
git commit -m "feat: add design data gathering ExtendScript for analysis"
```

---

## Task 13: Design Analyzer Utility

**Files:**
- Create: `src/utils/design-analyzer.ts`

- [ ] **Step 1: Create design-analyzer.ts**

Export `analyzeDesign(data)` orchestrator + 4 sub-analyzers:

`analyzeColorHarmony`: Extract unique colors → detect harmony type → find clashing pairs → score 1-10.

`analyzeContrast`: For each text layer, find background layer behind it → calculate contrast ratio → check WCAG AA/AAA → score 1-10. Include `suggestFixForContrast` in issues.

`analyzeTypography`: Collect text layers → count fonts → check size hierarchy (1.3x ratio between levels) → check tracking appropriateness → score 1-10.

`analyzeComposition`: Sum layer areas (capped at doc area) → calculate fill ratio → compute visual center of mass → check balance → check edge proximity (5% margin) → score 1-10.

`calculateOverallScore`: 25% each category → 0-100.

All functions import from `color-math.ts` for color operations.

- [ ] **Step 2: Build and verify**

- [ ] **Step 3: Commit**

```bash
git add src/utils/design-analyzer.ts
git commit -m "feat: add design analyzer — color, contrast, typography, composition scoring"
```

---

## Task 14: Upgrade `ps_review` with Analysis

**Files:**
- Modify: `src/tools/workflow.ts`

- [ ] **Step 1: Add imports to workflow.ts**

Add at top:
```typescript
import { gatherDesignDataScript } from '../scripts/analysis.js';
import { analyzeDesign } from '../utils/design-analyzer.js';
```

- [ ] **Step 2: Modify ps_review handler**

After the existing screenshot execution, add a second script execution for `gatherDesignDataScript()`. Parse the result, pass to `analyzeDesign()`. Append the analysis object to the response content alongside screenshot and context.

Updated handler structure:
```typescript
async () => {
  // 1. Screenshot (existing)
  const screenshotResult = await connection.executeScript(reviewScript(), 15000);
  // ... parse screenshot ...

  // 2. Gather design data (new)
  let analysis = null;
  try {
    const dataResult = await connection.executeScript(gatherDesignDataScript(), 15000);
    if (dataResult.success) {
      const designData = JSON.parse(dataResult.result);
      analysis = analyzeDesign(designData);
    }
  } catch { /* analysis is optional — don't fail the review */ }

  // 3. Return screenshot + context + analysis
  const content = [];
  if (parsed.screenshot) content.push({ type: 'image', data: parsed.screenshot, mimeType: 'image/png' });
  content.push({ type: 'text', text: JSON.stringify({ documentState: parsed.context, analysis }, null, 2) });
  return { content };
}
```

Also update the tool description to mention the design score.

- [ ] **Step 3: Build and verify**

Run: `npx tsc --noEmit`

- [ ] **Step 4: Commit**

```bash
git add src/tools/workflow.ts
git commit -m "feat: upgrade ps_review with automatic design analysis scoring"
```

---

## Task 15: Wire Everything into index.ts

**Files:**
- Modify: `src/index.ts`

- [ ] **Step 1: Add imports**

```typescript
// New tools
import { registerPaletteTools } from './tools/palette.js';
import { registerTypographyTools } from './tools/typography.js';
import { registerRecipeTools } from './tools/recipe.js';

// New resources
import { registerPaletteResources } from './resources/palettes.js';
import { registerFontResources } from './resources/fonts.js';
import { registerRecipeResources } from './resources/recipes.js';
```

- [ ] **Step 2: Add registration calls**

After existing tool registrations:
```typescript
registerPaletteTools(server, connection);
registerTypographyTools(server, connection);
registerRecipeTools(server, connection);
```

After existing resource registrations:
```typescript
registerPaletteResources(server);
registerFontResources(server);
registerRecipeResources(server);
```

- [ ] **Step 3: Build full project**

Run: `npx tsc`
Expected: Clean compile, dist/ updated with all new files.

- [ ] **Step 4: Commit**

```bash
git add src/index.ts
git commit -m "feat: wire design intelligence tools + resources into server"
```

---

## Task 16: Update Typography Resource (Remove Overlap)

**Files:**
- Modify: `src/resources/design-knowledge.ts`

- [ ] **Step 1: Replace font pairing section**

In the `typographyGuide` const, replace the "Font Pairing Rules" subsection with:
```
## Font Pairing Rules
For comprehensive font pairings organized by mood, see the ps://design/fonts resource.
General principles:
- Contrast principle: pair serif with sans-serif
- Never use more than 3 fonts in one design
```

- [ ] **Step 2: Build and verify**

- [ ] **Step 3: Commit**

```bash
git add src/resources/design-knowledge.ts
git commit -m "refactor: point typography resource to new fonts resource for pairings"
```

---

## Task 17: Final Build + Verification

**Files:** None (verification only)

- [ ] **Step 1: Full clean build**

```bash
cd /Users/ayush.nagvanshi/photoshop-mcp-pro
rm -rf dist
npx tsc
```

Expected: Clean compile, no errors.

- [ ] **Step 2: Count tools and resources**

```bash
grep -roh "registerTool(" src/tools/ | wc -l
grep -roh "server.resource(" src/resources/ | wc -l
```

Expected: 32 tools, 9 resources.

- [ ] **Step 3: Verify server starts**

```bash
echo '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"capabilities":{},"clientInfo":{"name":"test"},"protocolVersion":"2024-11-05"}}' | timeout 5 node dist/index.js 2>/dev/null || true
```

Expected: JSON response with server capabilities (may fail if Photoshop not running — that's OK, check stderr for "Starting Photoshop MCP Pro").

- [ ] **Step 4: Final commit**

```bash
git add -A
git commit -m "feat: design intelligence complete — 3 tools, 3 resources, analysis in ps_review"
```
