/**
 * color-math.ts
 * Pure color math utilities — no side effects, no I/O, no dependencies except types.
 * Covers: conversions, WCAG contrast, harmony generation, role assignment,
 * harmony detection, clash detection, and k-means clustering.
 */
import type { RgbColor, HslColor, Palette } from '../tools/types.js';
/**
 * Parse a "#RRGGBB" hex string into an RgbColor.
 * Accepts with or without leading "#".
 */
export declare function hexToRgb(hex: string): RgbColor;
/**
 * Convert r, g, b (0-255 each) to an uppercase "#RRGGBB" hex string.
 */
export declare function rgbToHex(r: number, g: number, b: number): string;
/**
 * Convert r, g, b (0-255) to HSL.
 * Returns h: 0-360, s: 0-100, l: 0-100.
 */
export declare function rgbToHsl(r: number, g: number, b: number): HslColor;
/**
 * Convert HSL (h: 0-360, s: 0-100, l: 0-100) to RGB (0-255 each).
 */
export declare function hslToRgb(h: number, s: number, l: number): RgbColor;
/**
 * WCAG 2.1 relative luminance of an sRGB color (0–1).
 * https://www.w3.org/TR/WCAG21/#dfn-relative-luminance
 */
export declare function relativeLuminance(r: number, g: number, b: number): number;
/**
 * WCAG 2.1 contrast ratio between two colors (1:1 to 21:1).
 */
export declare function contrastRatio(c1: RgbColor, c2: RgbColor): number;
/**
 * Suggest a hex color for textColor that achieves at least targetRatio against bgColor.
 * Strategy: lighten or darken the text color in HSL space until the ratio is met.
 * Returns the adjusted hex string (uppercase #RRGGBB).
 */
export declare function suggestFixForContrast(textColor: RgbColor, bgColor: RgbColor, targetRatio: number): string;
/**
 * Generate a color harmony from a base HSL color.
 *
 * Supported types:
 *  - "complementary"       → base + base+180°
 *  - "analogous"           → base-30°, base, base+30°
 *  - "triadic"             → base, base+120°, base+240°
 *  - "split-complementary" → base, base+150°, base+210°
 *  - "monochromatic"       → base with varied S/L (5 steps)
 *
 * Returns array of HslColor objects (including the original base).
 */
export declare function generateHarmony(base: HslColor, type: string): HslColor[];
/**
 * Assign semantic roles to an array of RGB colors by sorting on lightness.
 *
 * Roles:
 *  - background → darkest (best for dark-theme backgrounds)
 *  - text       → lightest
 *  - primary    → median
 *  - secondary  → second-darkest (or next below median)
 *  - accent     → most-saturated among remaining
 *  - muted      → least-saturated among remaining
 *
 * Requires at least 2 colors; fills missing roles by duplicating neighbors.
 */
export declare function assignRoles(colors: RgbColor[]): Palette;
/**
 * Detect which color harmony a set of colors most closely forms.
 * Returns the harmony type name and a confidence score 0-1.
 */
export declare function detectHarmony(colors: RgbColor[]): {
    type: string;
    confidence: number;
};
/**
 * Find pairs of colors whose hue distance falls in the "clash zone" (30–60°).
 * These hues are far enough apart to fight each other but not harmonically related.
 *
 * Returns an array of clashing pairs with color hexes and the hue difference.
 */
export declare function findClashingPairs(colors: RgbColor[]): Array<{
    color1: string;
    color2: string;
    hueDiff: number;
}>;
/**
 * Simple k-means clustering on RGB colors using Euclidean distance.
 * Returns k centroid colors (as RgbColor).
 *
 * @param colors     - Input color array
 * @param k          - Number of clusters
 * @param iterations - Max iterations (default: 10). Converges early when centroids shift < 1.
 */
export declare function kMeansClustering(colors: RgbColor[], k: number, iterations?: number): RgbColor[];
//# sourceMappingURL=color-math.d.ts.map