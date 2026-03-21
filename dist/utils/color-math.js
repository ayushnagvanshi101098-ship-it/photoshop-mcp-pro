/**
 * color-math.ts
 * Pure color math utilities — no side effects, no I/O, no dependencies except types.
 * Covers: conversions, WCAG contrast, harmony generation, role assignment,
 * harmony detection, clash detection, and k-means clustering.
 */
// ─────────────────────────────────────────────────────────────────────────────
// CONVERSIONS
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Parse a "#RRGGBB" hex string into an RgbColor.
 * Accepts with or without leading "#".
 */
export function hexToRgb(hex) {
    const clean = hex.replace(/^#/, '');
    if (clean.length !== 6) {
        throw new Error(`hexToRgb: expected 6-char hex, got "${hex}"`);
    }
    return {
        r: parseInt(clean.slice(0, 2), 16),
        g: parseInt(clean.slice(2, 4), 16),
        b: parseInt(clean.slice(4, 6), 16),
    };
}
/**
 * Convert r, g, b (0-255 each) to an uppercase "#RRGGBB" hex string.
 */
export function rgbToHex(r, g, b) {
    const toHex = (n) => Math.round(clamp(n, 0, 255)).toString(16).padStart(2, '0').toUpperCase();
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}
/**
 * Convert r, g, b (0-255) to HSL.
 * Returns h: 0-360, s: 0-100, l: 0-100.
 */
export function rgbToHsl(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const delta = max - min;
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;
    if (delta !== 0) {
        s = delta / (1 - Math.abs(2 * l - 1));
        if (max === rn) {
            h = ((gn - bn) / delta) % 6;
        }
        else if (max === gn) {
            h = (bn - rn) / delta + 2;
        }
        else {
            h = (rn - gn) / delta + 4;
        }
        h = h * 60;
        if (h < 0)
            h += 360;
    }
    return {
        h: Math.round(h * 10) / 10,
        s: Math.round(s * 1000) / 10,
        l: Math.round(l * 1000) / 10,
    };
}
/**
 * Convert HSL (h: 0-360, s: 0-100, l: 0-100) to RGB (0-255 each).
 */
export function hslToRgb(h, s, l) {
    const sn = s / 100;
    const ln = l / 100;
    const c = (1 - Math.abs(2 * ln - 1)) * sn;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = ln - c / 2;
    let rp = 0, gp = 0, bp = 0;
    if (h < 60) {
        rp = c;
        gp = x;
        bp = 0;
    }
    else if (h < 120) {
        rp = x;
        gp = c;
        bp = 0;
    }
    else if (h < 180) {
        rp = 0;
        gp = c;
        bp = x;
    }
    else if (h < 240) {
        rp = 0;
        gp = x;
        bp = c;
    }
    else if (h < 300) {
        rp = x;
        gp = 0;
        bp = c;
    }
    else {
        rp = c;
        gp = 0;
        bp = x;
    }
    return {
        r: Math.round((rp + m) * 255),
        g: Math.round((gp + m) * 255),
        b: Math.round((bp + m) * 255),
    };
}
// ─────────────────────────────────────────────────────────────────────────────
// CONTRAST / LUMINANCE
// ─────────────────────────────────────────────────────────────────────────────
/**
 * WCAG 2.1 relative luminance of an sRGB color (0–1).
 * https://www.w3.org/TR/WCAG21/#dfn-relative-luminance
 */
export function relativeLuminance(r, g, b) {
    const linearize = (v) => {
        const vn = v / 255;
        return vn <= 0.04045 ? vn / 12.92 : Math.pow((vn + 0.055) / 1.055, 2.4);
    };
    const R = linearize(r);
    const G = linearize(g);
    const B = linearize(b);
    return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}
/**
 * WCAG 2.1 contrast ratio between two colors (1:1 to 21:1).
 */
export function contrastRatio(c1, c2) {
    const l1 = relativeLuminance(c1.r, c1.g, c1.b);
    const l2 = relativeLuminance(c2.r, c2.g, c2.b);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
}
/**
 * Suggest a hex color for textColor that achieves at least targetRatio against bgColor.
 * Strategy: lighten or darken the text color in HSL space until the ratio is met.
 * Returns the adjusted hex string (uppercase #RRGGBB).
 */
export function suggestFixForContrast(textColor, bgColor, targetRatio) {
    const bgLum = relativeLuminance(bgColor.r, bgColor.g, bgColor.b);
    const hsl = rgbToHsl(textColor.r, textColor.g, textColor.b);
    // Decide direction: if background is light, darken text; otherwise lighten it.
    const shouldDarken = bgLum > 0.5;
    let lo = 0;
    let hi = 100;
    let bestHex = rgbToHex(textColor.r, textColor.g, textColor.b);
    // Binary search on lightness to find the minimum change that meets the ratio.
    for (let i = 0; i < 20; i++) {
        const mid = (lo + hi) / 2;
        const candidate = hslToRgb(hsl.h, hsl.s, mid);
        const ratio = contrastRatio(candidate, bgColor);
        if (ratio >= targetRatio) {
            bestHex = rgbToHex(candidate.r, candidate.g, candidate.b);
            if (shouldDarken) {
                lo = mid; // can try even closer to original (higher L when darkening is bad intuition — recalibrate)
            }
            else {
                hi = mid;
            }
        }
        else {
            if (shouldDarken) {
                hi = mid;
            }
            else {
                lo = mid;
            }
        }
    }
    // If binary search on the "towards-original" side didn't converge, sweep the full range.
    const rgb = hexToRgb(bestHex);
    if (contrastRatio(rgb, bgColor) < targetRatio) {
        // Force extreme: pure black or white
        const black = { r: 0, g: 0, b: 0 };
        const white = { r: 255, g: 255, b: 255 };
        const blackRatio = contrastRatio(black, bgColor);
        const whiteRatio = contrastRatio(white, bgColor);
        bestHex = whiteRatio >= blackRatio ? '#FFFFFF' : '#000000';
    }
    return bestHex;
}
// ─────────────────────────────────────────────────────────────────────────────
// HARMONY GENERATION
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Wrap a hue into the 0-360 range.
 */
function wrapHue(h) {
    return ((h % 360) + 360) % 360;
}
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
export function generateHarmony(base, type) {
    const { h, s, l } = base;
    switch (type.toLowerCase()) {
        case 'complementary':
            return [
                { h, s, l },
                { h: wrapHue(h + 180), s, l },
            ];
        case 'analogous':
            return [
                { h: wrapHue(h - 30), s, l },
                { h, s, l },
                { h: wrapHue(h + 30), s, l },
            ];
        case 'triadic':
            return [
                { h, s, l },
                { h: wrapHue(h + 120), s, l },
                { h: wrapHue(h + 240), s, l },
            ];
        case 'split-complementary':
            return [
                { h, s, l },
                { h: wrapHue(h + 150), s, l },
                { h: wrapHue(h + 210), s, l },
            ];
        case 'monochromatic': {
            // 5 stops: two darker, base, two lighter — keep hue, shift S and L
            return [
                { h, s: clamp(s - 20, 0, 100), l: clamp(l - 30, 0, 100) },
                { h, s: clamp(s - 10, 0, 100), l: clamp(l - 15, 0, 100) },
                { h, s, l },
                { h, s: clamp(s + 10, 0, 100), l: clamp(l + 15, 0, 100) },
                { h, s: clamp(s + 20, 0, 100), l: clamp(l + 30, 0, 100) },
            ];
        }
        default:
            throw new Error(`generateHarmony: unknown type "${type}". Use: complementary, analogous, triadic, split-complementary, monochromatic`);
    }
}
// ─────────────────────────────────────────────────────────────────────────────
// ROLE ASSIGNMENT
// ─────────────────────────────────────────────────────────────────────────────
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
export function assignRoles(colors) {
    if (colors.length === 0) {
        throw new Error('assignRoles: requires at least one color');
    }
    // Sort by lightness ascending (darkest first)
    const sorted = [...colors].sort((a, b) => {
        const la = rgbToHsl(a.r, a.g, a.b).l;
        const lb = rgbToHsl(b.r, b.g, b.b).l;
        return la - lb;
    });
    const n = sorted.length;
    const get = (i) => sorted[clamp(i, 0, n - 1)];
    const toEntry = (c) => ({
        ...c,
        hex: rgbToHex(c.r, c.g, c.b),
    });
    // Pick background (darkest), text (lightest), primary (middle)
    const background = get(0);
    const text = get(n - 1);
    const midIdx = Math.floor(n / 2);
    const primary = get(midIdx);
    const secondary = get(Math.max(0, midIdx - 1));
    // Remaining colors (exclude the four already assigned if possible)
    const usedIndices = new Set([0, n - 1, midIdx, Math.max(0, midIdx - 1)]);
    const remaining = sorted.filter((_, i) => !usedIndices.has(i));
    let accent;
    let muted;
    if (remaining.length >= 2) {
        // Most-saturated → accent, least-saturated → muted
        const bySaturation = [...remaining].sort((a, b) => {
            const sa = rgbToHsl(a.r, a.g, a.b).s;
            const sb = rgbToHsl(b.r, b.g, b.b).s;
            return sb - sa; // descending
        });
        accent = bySaturation[0];
        muted = bySaturation[bySaturation.length - 1];
    }
    else if (remaining.length === 1) {
        accent = remaining[0];
        muted = secondary; // fallback duplicate
    }
    else {
        // Not enough distinct colors — derive accent by boosting saturation, muted by reducing
        const hsl = rgbToHsl(primary.r, primary.g, primary.b);
        accent = hslToRgb(hsl.h, clamp(hsl.s + 30, 0, 100), hsl.l);
        muted = hslToRgb(hsl.h, clamp(hsl.s - 30, 0, 100), hsl.l);
    }
    return {
        background: toEntry(background),
        text: toEntry(text),
        primary: toEntry(primary),
        secondary: toEntry(secondary),
        accent: toEntry(accent),
        muted: toEntry(muted),
    };
}
// ─────────────────────────────────────────────────────────────────────────────
// HARMONY DETECTION
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Detect which color harmony a set of colors most closely forms.
 * Returns the harmony type name and a confidence score 0-1.
 */
export function detectHarmony(colors) {
    if (colors.length < 2) {
        return { type: 'monochromatic', confidence: 1 };
    }
    const hues = colors.map(c => rgbToHsl(c.r, c.g, c.b).h);
    // Check monochromatic: all hues within 15° of each other
    const hueRange = maxHueDiff(hues);
    if (hueRange < 15) {
        return { type: 'monochromatic', confidence: 1 - hueRange / 15 };
    }
    const scores = [];
    if (colors.length === 2) {
        // Complementary: hues ~180° apart
        const diff = hueDifference(hues[0], hues[1]);
        scores.push({ type: 'complementary', score: 1 - Math.abs(diff - 180) / 180 });
        // Analogous: hues within 30°
        scores.push({ type: 'analogous', score: diff < 30 ? 1 - diff / 30 : 0 });
    }
    if (colors.length === 3) {
        const sorted = [...hues].sort((a, b) => a - b);
        // Triadic: all ~120° apart
        const triadicScore = scoreTriadic(sorted);
        scores.push({ type: 'triadic', score: triadicScore });
        // Split-complementary: one anchor, two ~150° and ~210° away
        const splitScore = scoreSplitComplementary(sorted);
        scores.push({ type: 'split-complementary', score: splitScore });
        // Analogous: all within 60° band
        scores.push({ type: 'analogous', score: hueRange < 60 ? 1 - hueRange / 60 : 0 });
    }
    if (colors.length >= 4) {
        // Tetradic / square: four hues ~90° apart — use as "complementary" fallback
        const squareScore = scoreSquare(hues);
        scores.push({ type: 'complementary', score: squareScore });
        scores.push({ type: 'analogous', score: hueRange < 90 ? 1 - hueRange / 90 : 0 });
    }
    // Always include monochromatic as a fallback
    scores.push({ type: 'monochromatic', confidence: 0 });
    if (scores.length === 0) {
        return { type: 'analogous', confidence: 0.5 };
    }
    const best = scores.reduce((a, b) => (a.score > b.score ? a : b));
    return { type: best.type, confidence: Math.round(clamp(best.score, 0, 1) * 100) / 100 };
}
// ─────────────────────────────────────────────────────────────────────────────
// CLASH DETECTION
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Find pairs of colors whose hue distance falls in the "clash zone" (30–60°).
 * These hues are far enough apart to fight each other but not harmonically related.
 *
 * Returns an array of clashing pairs with color hexes and the hue difference.
 */
export function findClashingPairs(colors) {
    const result = [];
    for (let i = 0; i < colors.length; i++) {
        for (let j = i + 1; j < colors.length; j++) {
            const h1 = rgbToHsl(colors[i].r, colors[i].g, colors[i].b).h;
            const h2 = rgbToHsl(colors[j].r, colors[j].g, colors[j].b).h;
            const diff = hueDifference(h1, h2);
            if (diff >= 30 && diff <= 60) {
                result.push({
                    color1: rgbToHex(colors[i].r, colors[i].g, colors[i].b),
                    color2: rgbToHex(colors[j].r, colors[j].g, colors[j].b),
                    hueDiff: Math.round(diff * 10) / 10,
                });
            }
        }
    }
    return result;
}
// ─────────────────────────────────────────────────────────────────────────────
// K-MEANS CLUSTERING
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Simple k-means clustering on RGB colors using Euclidean distance.
 * Returns k centroid colors (as RgbColor).
 *
 * @param colors     - Input color array
 * @param k          - Number of clusters
 * @param iterations - Max iterations (default: 10). Converges early when centroids shift < 1.
 */
export function kMeansClustering(colors, k, iterations = 10) {
    if (colors.length === 0)
        return [];
    if (k >= colors.length)
        return colors.map(c => ({ ...c }));
    // Initialize centroids: evenly spaced picks from the input array
    let centroids = initCentroids(colors, k);
    for (let iter = 0; iter < iterations; iter++) {
        // Assign each color to the nearest centroid
        const clusters = Array.from({ length: k }, () => []);
        for (const color of colors) {
            const nearest = nearestCentroidIndex(color, centroids);
            clusters[nearest].push(color);
        }
        // Recompute centroids as the mean of each cluster
        const newCentroids = centroids.map((old, i) => {
            const cluster = clusters[i];
            if (cluster.length === 0)
                return old; // keep old if empty cluster
            return meanColor(cluster);
        });
        // Check for convergence: max centroid shift < 1
        const maxShift = Math.max(...newCentroids.map((nc, i) => euclideanDistance(nc, centroids[i])));
        centroids = newCentroids;
        if (maxShift < 1)
            break;
    }
    return centroids;
}
// ─────────────────────────────────────────────────────────────────────────────
// INTERNAL HELPERS
// ─────────────────────────────────────────────────────────────────────────────
function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}
/** Shortest angular distance between two hues (0-180). */
function hueDifference(h1, h2) {
    const diff = Math.abs(h1 - h2) % 360;
    return diff > 180 ? 360 - diff : diff;
}
/** Maximum pairwise hue difference within a set of hues. */
function maxHueDiff(hues) {
    let max = 0;
    for (let i = 0; i < hues.length; i++) {
        for (let j = i + 1; j < hues.length; j++) {
            max = Math.max(max, hueDifference(hues[i], hues[j]));
        }
    }
    return max;
}
/** Score how triadic a sorted hue triple is (ideal: 120° apart). */
function scoreTriadic(sorted) {
    if (sorted.length < 3)
        return 0;
    const gaps = [
        hueDifference(sorted[0], sorted[1]),
        hueDifference(sorted[1], sorted[2]),
        hueDifference(sorted[0], sorted[2]),
    ];
    // Best triadic: all gaps near 120°
    const deviations = gaps.map(g => Math.abs(g - 120));
    const avgDev = deviations.reduce((a, b) => a + b, 0) / deviations.length;
    return Math.max(0, 1 - avgDev / 120);
}
/** Score how split-complementary a sorted hue triple is. */
function scoreSplitComplementary(sorted) {
    if (sorted.length < 3)
        return 0;
    let bestScore = 0;
    // Try each hue as the anchor
    for (let anchor = 0; anchor < 3; anchor++) {
        const others = sorted.filter((_, i) => i !== anchor);
        const d1 = hueDifference(sorted[anchor], others[0]);
        const d2 = hueDifference(sorted[anchor], others[1]);
        // Ideal: d1≈150, d2≈210 or vice-versa
        const score1 = 1 - (Math.abs(d1 - 150) + Math.abs(d2 - 150)) / 300;
        bestScore = Math.max(bestScore, score1);
    }
    return clamp(bestScore, 0, 1);
}
/** Score a set of hues for square/tetradic harmony (ideally 90° apart). */
function scoreSquare(hues) {
    if (hues.length < 4)
        return 0;
    // Use the first four hues, sorted
    const sorted = [...hues].slice(0, 4).sort((a, b) => a - b);
    const gaps = [
        hueDifference(sorted[0], sorted[1]),
        hueDifference(sorted[1], sorted[2]),
        hueDifference(sorted[2], sorted[3]),
        hueDifference(sorted[3], sorted[0]),
    ];
    const avgDev = gaps.map(g => Math.abs(g - 90)).reduce((a, b) => a + b, 0) / 4;
    return Math.max(0, 1 - avgDev / 90);
}
/** Euclidean distance in RGB space. */
function euclideanDistance(a, b) {
    return Math.sqrt(Math.pow(a.r - b.r, 2) +
        Math.pow(a.g - b.g, 2) +
        Math.pow(a.b - b.b, 2));
}
/** Index of the nearest centroid to a given color. */
function nearestCentroidIndex(color, centroids) {
    let minDist = Infinity;
    let minIdx = 0;
    for (let i = 0; i < centroids.length; i++) {
        const dist = euclideanDistance(color, centroids[i]);
        if (dist < minDist) {
            minDist = dist;
            minIdx = i;
        }
    }
    return minIdx;
}
/** Compute the mean RgbColor of a cluster. */
function meanColor(cluster) {
    const sum = cluster.reduce((acc, c) => ({ r: acc.r + c.r, g: acc.g + c.g, b: acc.b + c.b }), { r: 0, g: 0, b: 0 });
    const n = cluster.length;
    return {
        r: Math.round(sum.r / n),
        g: Math.round(sum.g / n),
        b: Math.round(sum.b / n),
    };
}
/**
 * Initialize k centroids by evenly spacing indices across the input array.
 * This avoids random initialization non-determinism.
 */
function initCentroids(colors, k) {
    const step = colors.length / k;
    return Array.from({ length: k }, (_, i) => ({
        ...colors[Math.floor(i * step)],
    }));
}
//# sourceMappingURL=color-math.js.map