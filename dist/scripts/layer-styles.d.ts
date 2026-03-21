/**
 * Layer styles script generators.
 * Each function returns ExtendScript that applies a layer effect via Action Descriptors.
 */
export declare function addDropShadowScript(opacity: number, angle: number, distance: number, spread: number, size: number, r: number, g: number, b: number, blendMode?: string): string;
export declare function addInnerShadowScript(opacity: number, angle: number, distance: number, choke: number, size: number, r: number, g: number, b: number, blendMode?: string): string;
export declare function addOuterGlowScript(opacity: number, spread: number, size: number, r: number, g: number, b: number, technique?: string, blendMode?: string): string;
export declare function addInnerGlowScript(opacity: number, spread: number, size: number, r: number, g: number, b: number, technique?: string, source?: string, blendMode?: string): string;
export declare function addBevelEmbossScript(style: string, technique: string, depth: number, direction: string, size: number, soften: number, highlightOpacity: number, shadowOpacity: number, angle?: number, altitude?: number): string;
export declare function addGradientOverlayScript(angle: number, scale: number, blendMode: string, opacity: number, color1: {
    r: number;
    g: number;
    b: number;
}, color2: {
    r: number;
    g: number;
    b: number;
}, gradientType?: string): string;
export declare function addPatternOverlayScript(patternName: string, scale: number, blendMode: string, opacity: number): string;
export declare function addSatinScript(blendMode: string, r: number, g: number, b: number, opacity: number, angle: number, distance: number, size: number): string;
export declare function addColorOverlayScript(r: number, g: number, b: number, blendMode: string, opacity: number): string;
export declare function addStrokeScript(size: number, position: string, blendMode: string, opacity: number, r: number, g: number, b: number): string;
export declare function clearLayerStylesScript(): string;
interface StylesConfig {
    dropShadow?: {
        opacity: number;
        angle: number;
        distance: number;
        spread: number;
        size: number;
        r: number;
        g: number;
        b: number;
        blendMode?: string;
    };
    innerShadow?: {
        opacity: number;
        angle: number;
        distance: number;
        choke: number;
        size: number;
        r: number;
        g: number;
        b: number;
        blendMode?: string;
    };
    outerGlow?: {
        opacity: number;
        spread: number;
        size: number;
        r: number;
        g: number;
        b: number;
        technique?: string;
        blendMode?: string;
    };
    innerGlow?: {
        opacity: number;
        spread: number;
        size: number;
        r: number;
        g: number;
        b: number;
        technique?: string;
        source?: string;
        blendMode?: string;
    };
    bevelEmboss?: {
        style: string;
        technique: string;
        depth: number;
        direction: string;
        size: number;
        soften: number;
        highlightOpacity: number;
        shadowOpacity: number;
        angle?: number;
        altitude?: number;
    };
    colorOverlay?: {
        r: number;
        g: number;
        b: number;
        blendMode: string;
        opacity: number;
    };
    gradientOverlay?: {
        angle: number;
        scale: number;
        blendMode: string;
        opacity: number;
        color1: {
            r: number;
            g: number;
            b: number;
        };
        color2: {
            r: number;
            g: number;
            b: number;
        };
        gradientType?: string;
    };
    patternOverlay?: {
        patternName: string;
        scale: number;
        blendMode: string;
        opacity: number;
    };
    satin?: {
        blendMode: string;
        r: number;
        g: number;
        b: number;
        opacity: number;
        angle: number;
        distance: number;
        size: number;
    };
    stroke?: {
        size: number;
        position: string;
        blendMode: string;
        opacity: number;
        r: number;
        g: number;
        b: number;
    };
}
export declare function setMultipleStylesScript(styles: StylesConfig): string;
export {};
//# sourceMappingURL=layer-styles.d.ts.map