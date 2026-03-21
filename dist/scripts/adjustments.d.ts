/**
 * Non-destructive adjustment layer script generators.
 * Each function returns ExtendScript that creates an adjustment layer via Action Descriptors.
 */
export declare function addCurvesLayerScript(points: {
    input: number;
    output: number;
}[]): string;
export declare function addLevelsLayerScript(inputShadows: number, inputHighlights: number, gamma: number, outputShadows: number, outputHighlights: number): string;
export declare function addHueSaturationLayerScript(hue: number, saturation: number, lightness: number, colorize?: boolean): string;
interface ColorBalanceRange {
    cyan_red: number;
    magenta_green: number;
    yellow_blue: number;
}
export declare function addColorBalanceLayerScript(shadows: ColorBalanceRange, midtones: ColorBalanceRange, highlights: ColorBalanceRange): string;
export declare function addGradientMapLayerScript(color1: {
    r: number;
    g: number;
    b: number;
}, color2: {
    r: number;
    g: number;
    b: number;
}): string;
export declare function addSolidColorLayerScript(r: number, g: number, b: number): string;
export declare function addPhotoFilterLayerScript(r: number, g: number, b: number, density: number, preserveLuminosity?: boolean): string;
export {};
//# sourceMappingURL=adjustments.d.ts.map