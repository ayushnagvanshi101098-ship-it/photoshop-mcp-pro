/**
 * design-analyzer.ts
 * Analyzes design data gathered from Photoshop and produces scores across
 * four dimensions: color harmony, contrast/accessibility, typography, and composition.
 */
import type { RgbColor } from '../tools/types.js';
export interface DesignData {
    document: {
        width: number;
        height: number;
        resolution: number;
        colorMode: string;
    };
    layers: LayerData[];
    colorSamples: Array<{
        x: number;
        y: number;
        r: number;
        g: number;
        b: number;
    }>;
}
export interface LayerData {
    name: string;
    kind: string;
    bounds: {
        left: number;
        top: number;
        right: number;
        bottom: number;
    };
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
    color: {
        score: number;
        harmony: string;
        issues: string[];
        palette: string[];
    };
    contrast: {
        score: number;
        wcagAA: boolean;
        issues: string[];
    };
    typography: {
        score: number;
        fontCount: number;
        hierarchy: string[];
        issues: string[];
    };
    composition: {
        score: number;
        fillRatio: number;
        balance: string;
        issues: string[];
    };
}
export declare function analyzeDesign(data: DesignData): DesignAnalysis;
//# sourceMappingURL=design-analyzer.d.ts.map