/**
 * design-analyzer.ts
 * Analyzes design data gathered from Photoshop and produces scores across
 * four dimensions: color harmony, contrast/accessibility, typography, and composition.
 */

import {
  contrastRatio,
  detectHarmony,
  findClashingPairs,
  suggestFixForContrast,
  rgbToHsl,
  rgbToHex,
} from '../utils/color-math.js';
import type { RgbColor } from '../tools/types.js';

// ─────────────────────────────────────────────────────────────────────────────
// INTERFACES
// ─────────────────────────────────────────────────────────────────────────────

export interface DesignData {
  document: { width: number; height: number; resolution: number; colorMode: string };
  layers: LayerData[];
  colorSamples: Array<{ x: number; y: number; r: number; g: number; b: number }>;
}

export interface LayerData {
  name: string;
  kind: string;
  bounds: { left: number; top: number; right: number; bottom: number };
  opacity: number;
  textProperties?: {
    font: string;
    size: number;
    color: RgbColor;
    tracking: number;
    leading: number | string;
    alignment: string;
  };
  fillColor?: RgbColor;
}

export interface DesignAnalysis {
  overallScore: number;
  color: { score: number; harmony: string; issues: string[]; palette: string[] };
  contrast: { score: number; wcagAA: boolean; issues: string[] };
  typography: { score: number; fontCount: number; hierarchy: string[]; issues: string[] };
  composition: { score: number; fillRatio: number; balance: string; issues: string[] };
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN ENTRY
// ─────────────────────────────────────────────────────────────────────────────

export function analyzeDesign(data: DesignData): DesignAnalysis {
  const colorResult = analyzeColorHarmony(data.layers, data.colorSamples);
  const contrastResult = analyzeContrast(data.layers, data.colorSamples);
  const typographyResult = analyzeTypography(data.layers);
  const compositionResult = analyzeComposition(data.layers, data.document);

  const overallScore = Math.round(
    (colorResult.score + contrastResult.score + typographyResult.score + compositionResult.score) / 4 * 10,
  );

  return {
    overallScore,
    color: colorResult,
    contrast: contrastResult,
    typography: typographyResult,
    composition: compositionResult,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Euclidean distance in RGB space. */
function rgbDistance(a: RgbColor, b: RgbColor): number {
  return Math.sqrt(
    Math.pow(a.r - b.r, 2) + Math.pow(a.g - b.g, 2) + Math.pow(a.b - b.b, 2),
  );
}

/** Remove near-duplicate colors (distance < threshold). */
function deduplicateColors(colors: RgbColor[], threshold: number = 20): RgbColor[] {
  const unique: RgbColor[] = [];
  for (const c of colors) {
    const isDuplicate = unique.some(u => rgbDistance(u, c) < threshold);
    if (!isDuplicate) {
      unique.push(c);
    }
  }
  return unique;
}

/** Extract all colors from layers (fillColor + textProperties.color). */
function extractLayerColors(layers: LayerData[]): RgbColor[] {
  const colors: RgbColor[] = [];
  for (const layer of layers) {
    if (layer.fillColor) {
      colors.push(layer.fillColor);
    }
    if (layer.textProperties?.color) {
      colors.push(layer.textProperties.color);
    }
  }
  return colors;
}

/** Check if two bounding boxes overlap. */
function boundsOverlap(
  a: { left: number; top: number; right: number; bottom: number },
  b: { left: number; top: number; right: number; bottom: number },
): boolean {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

/** Find the most common color in colorSamples. */
function mostCommonSampleColor(samples: Array<{ r: number; g: number; b: number }>): RgbColor {
  if (samples.length === 0) return { r: 255, g: 255, b: 255 };

  // Cluster into buckets of distance < 30, pick the largest bucket
  const buckets: Array<{ center: RgbColor; count: number }> = [];
  for (const s of samples) {
    const rgb: RgbColor = { r: s.r, g: s.g, b: s.b };
    let matched = false;
    for (const bucket of buckets) {
      if (rgbDistance(bucket.center, rgb) < 30) {
        bucket.count++;
        matched = true;
        break;
      }
    }
    if (!matched) {
      buckets.push({ center: rgb, count: 1 });
    }
  }

  buckets.sort((a, b) => b.count - a.count);
  return buckets[0].center;
}

// ─────────────────────────────────────────────────────────────────────────────
// COLOR HARMONY ANALYZER
// ─────────────────────────────────────────────────────────────────────────────

function analyzeColorHarmony(
  layers: LayerData[],
  colorSamples: Array<{ x: number; y: number; r: number; g: number; b: number }>,
): { score: number; harmony: string; issues: string[]; palette: string[] } {
  const issues: string[] = [];

  // Extract all colors from layers and samples
  const layerColors = extractLayerColors(layers);
  const sampleColors: RgbColor[] = colorSamples.map(s => ({ r: s.r, g: s.g, b: s.b }));
  const allColors = [...layerColors, ...sampleColors];

  // Deduplicate
  const unique = deduplicateColors(allColors);

  if (unique.length === 0) {
    return { score: 5, harmony: 'none', issues: ['No colors detected'], palette: [] };
  }

  // Build palette hex list
  const palette = unique.slice(0, 10).map(c => rgbToHex(c.r, c.g, c.b));

  // Detect harmony
  const harmony = detectHarmony(unique);

  // Find clashing pairs
  const clashes = findClashingPairs(unique);

  // Score
  let score = harmony.confidence > 0.7 ? 10 : Math.round(5 + harmony.confidence * 5);

  for (const clash of clashes) {
    issues.push(`Clashing hues: ${clash.color1} and ${clash.color2} (${clash.hueDiff}\u00B0 apart)`);
    score -= 2;
  }

  score = clamp(score, 1, 10);

  if (harmony.confidence < 0.5) {
    issues.push(`Weak color harmony (${harmony.type}, confidence: ${harmony.confidence})`);
  }

  return { score, harmony: harmony.type, issues, palette };
}

// ─────────────────────────────────────────────────────────────────────────────
// CONTRAST ANALYZER
// ─────────────────────────────────────────────────────────────────────────────

function analyzeContrast(
  layers: LayerData[],
  colorSamples: Array<{ x: number; y: number; r: number; g: number; b: number }>,
): { score: number; wcagAA: boolean; issues: string[] } {
  const issues: string[] = [];
  let score = 10;
  let allPassAA = true;

  const textLayers = layers.filter(l => l.textProperties);
  const nonTextLayers = layers.filter(l => !l.textProperties);

  if (textLayers.length === 0) {
    return { score: 10, wcagAA: true, issues: ['No text layers to check'] };
  }

  const fallbackBg = mostCommonSampleColor(colorSamples);

  for (const textLayer of textLayers) {
    if (!textLayer.textProperties?.color) continue;

    const textColor = textLayer.textProperties.color;
    const fontSize = textLayer.textProperties.size;
    const isLargeText = fontSize >= 24;
    const requiredRatio = isLargeText ? 3 : 4.5;

    // Find first non-text layer behind it (lower z-index = behind) with overlapping bounds
    let bgColor: RgbColor = fallbackBg;
    for (let i = nonTextLayers.length - 1; i >= 0; i--) {
      const candidate = nonTextLayers[i];
      if (candidate.fillColor && boundsOverlap(textLayer.bounds, candidate.bounds)) {
        bgColor = candidate.fillColor;
        break;
      }
    }

    const ratio = contrastRatio(textColor, bgColor);

    if (ratio < requiredRatio) {
      allPassAA = false;
      score -= 2;

      const fix = suggestFixForContrast(textColor, bgColor, requiredRatio);
      issues.push(
        `"${textLayer.name}": contrast ${ratio.toFixed(1)}:1 (needs ${requiredRatio}:1 for ${isLargeText ? 'large' : 'body'} text). Suggested fix: ${fix}`,
      );
    }
  }

  score = clamp(score, 1, 10);

  return { score, wcagAA: allPassAA, issues };
}

// ─────────────────────────────────────────────────────────────────────────────
// TYPOGRAPHY ANALYZER
// ─────────────────────────────────────────────────────────────────────────────

function analyzeTypography(
  layers: LayerData[],
): { score: number; fontCount: number; hierarchy: string[]; issues: string[] } {
  const issues: string[] = [];
  let score = 10;

  const textLayers = layers.filter(l => l.textProperties);

  if (textLayers.length === 0) {
    return { score: 10, fontCount: 0, hierarchy: [], issues: ['No text layers found'] };
  }

  // Collect unique fonts
  const fonts = new Set<string>();
  const sizes: number[] = [];
  const trackingValues: number[] = [];

  for (const layer of textLayers) {
    if (layer.textProperties) {
      fonts.add(layer.textProperties.font);
      sizes.push(layer.textProperties.size);
      trackingValues.push(layer.textProperties.tracking);
    }
  }

  const fontCount = fonts.size;

  // Flag if > 3 fonts
  if (fontCount > 3) {
    issues.push(`Too many fonts (${fontCount}). Aim for 2-3 max.`);
    score -= 2;
  }

  // Sort sizes descending for hierarchy check
  const sortedSizes = [...new Set(sizes)].sort((a, b) => b - a);
  const hierarchy = sortedSizes.map(s => `${s}pt`);

  // Check ratio between adjacent sizes (ideal >= 1.3x)
  for (let i = 0; i < sortedSizes.length - 1; i++) {
    const ratio = sortedSizes[i] / sortedSizes[i + 1];
    if (ratio < 1.3) {
      issues.push(
        `Weak hierarchy gap: ${sortedSizes[i]}pt / ${sortedSizes[i + 1]}pt = ${ratio.toFixed(2)}x (ideal \u2265 1.3x)`,
      );
      score -= 1;
    }
  }

  // Check tracking consistency
  const uniqueTracking = [...new Set(trackingValues)];
  if (uniqueTracking.length > 2) {
    issues.push(`Inconsistent tracking: ${uniqueTracking.length} different values used`);
    score -= 1;
  }

  score = clamp(score, 1, 10);

  return { score, fontCount, hierarchy, issues };
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPOSITION ANALYZER
// ─────────────────────────────────────────────────────────────────────────────

function analyzeComposition(
  layers: LayerData[],
  document: { width: number; height: number },
): { score: number; fillRatio: number; balance: string; issues: string[] } {
  const issues: string[] = [];
  let score = 10;

  const docArea = document.width * document.height;

  if (layers.length === 0 || docArea === 0) {
    return { score: 5, fillRatio: 0, balance: 'empty', issues: ['No layers to analyze'] };
  }

  // Sum layer areas (capped at document area)
  let totalArea = 0;
  let weightedCx = 0;
  let weightedCy = 0;
  let totalWeight = 0;

  for (const layer of layers) {
    const b = layer.bounds;
    const w = Math.max(0, b.right - b.left);
    const h = Math.max(0, b.bottom - b.top);
    const area = Math.min(w * h, docArea);
    totalArea += area;

    const cx = (b.left + b.right) / 2;
    const cy = (b.top + b.bottom) / 2;
    const weight = area * (layer.opacity / 100);

    weightedCx += cx * weight;
    weightedCy += cy * weight;
    totalWeight += weight;
  }

  // Fill ratio
  const fillRatio = Math.round(Math.min(totalArea / docArea, 1) * 100) / 100;

  if (fillRatio < 0.3 || fillRatio > 0.8) {
    issues.push(
      `Fill ratio ${(fillRatio * 100).toFixed(0)}% is outside ideal range (30%-80%)`,
    );
    score -= 2;
  }

  // Visual center of mass
  let balance = 'balanced';
  if (totalWeight > 0) {
    const comX = weightedCx / totalWeight;
    const comY = weightedCy / totalWeight;

    const docCenterX = document.width / 2;
    const docCenterY = document.height / 2;

    // Normalize offset as percentage of document dimensions
    const offsetX = Math.abs(comX - docCenterX) / document.width;
    const offsetY = Math.abs(comY - docCenterY) / document.height;
    const offset = Math.sqrt(offsetX * offsetX + offsetY * offsetY) * 100;

    if (offset > 20) {
      balance = 'unbalanced';
      issues.push(`Visual weight is off-center by ${offset.toFixed(0)}%`);
      score -= 2;
    } else if (offset > 10) {
      balance = 'slightly off';
      issues.push(`Visual weight is slightly off-center (${offset.toFixed(0)}%)`);
    }
  }

  // Edge proximity check: flag layers with any bound within 5% of document edge
  const edgeThresholdX = document.width * 0.05;
  const edgeThresholdY = document.height * 0.05;

  for (const layer of layers) {
    const b = layer.bounds;
    const tooClose: string[] = [];

    if (b.left < edgeThresholdX && b.left > 0) tooClose.push('left');
    if (b.top < edgeThresholdY && b.top > 0) tooClose.push('top');
    if (b.right > document.width - edgeThresholdX && b.right < document.width) tooClose.push('right');
    if (b.bottom > document.height - edgeThresholdY && b.bottom < document.height) tooClose.push('bottom');

    if (tooClose.length > 0) {
      issues.push(`"${layer.name}" is close to ${tooClose.join(', ')} edge`);
      score -= 1;
    }
  }

  score = clamp(score, 1, 10);

  return { score, fillRatio, balance, issues };
}
