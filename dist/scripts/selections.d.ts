/**
 * Selection and mask script generators.
 * Each function returns ExtendScript for selection/mask operations.
 */
export declare function selectRectangleScript(left: number, top: number, right: number, bottom: number): string;
export declare function selectEllipseScript(left: number, top: number, right: number, bottom: number): string;
export declare function selectAllScript(): string;
export declare function deselectScript(): string;
export declare function invertSelectionScript(): string;
export declare function selectColorRangeScript(r: number, g: number, b: number, fuzziness: number): string;
export declare function createLayerMaskScript(): string;
export declare function applyLayerMaskScript(): string;
export declare function deleteLayerMaskScript(): string;
//# sourceMappingURL=selections.d.ts.map