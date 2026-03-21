/**
 * Text layer script generators.
 * Each function returns ExtendScript for creating or modifying text layers.
 * Uses DOM API for reliable cross-version compatibility.
 */
export declare function createPointTextScript(text: string, x: number, y: number, fontSize: number, fontName: string, r: number, g: number, b: number, alignment?: string): string;
export declare function createAreaTextScript(text: string, x: number, y: number, width: number, height: number, fontSize: number, fontName: string, r: number, g: number, b: number, alignment?: string, leading?: number): string;
export declare function setTextPropertiesScript(tracking?: number, leading?: number, useAutoLeading?: boolean, capitalization?: string, antiAlias?: string): string;
export declare function setTextWarpScript(warpStyle: string, bend: number, hDistortion: number, vDistortion: number): string;
export declare function updateTextContentScript(text: string): string;
export declare function setTextFontScript(fontName: string, fontSize?: number): string;
export declare function setTextColorScript(r: number, g: number, b: number): string;
export declare function setTextAlignmentScript(alignment: string): string;
//# sourceMappingURL=text.d.ts.map