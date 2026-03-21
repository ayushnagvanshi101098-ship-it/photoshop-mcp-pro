/**
 * Selection and mask script generators (unified interface).
 * Wraps the low-level selection/mask operations from selections.ts
 * into the consolidated API expected by the tools.
 */
interface SelectOptions {
    type: 'all' | 'none' | 'inverse' | 'rectangle' | 'ellipse' | 'color-range';
    params?: {
        left?: number;
        top?: number;
        right?: number;
        bottom?: number;
        r?: number;
        g?: number;
        b?: number;
        fuzziness?: number;
    };
}
interface MaskOptions {
    action: 'create' | 'apply' | 'delete' | 'create-from-selection';
}
export declare function selectScript(opts: SelectOptions): string;
export declare function maskScript(opts: MaskOptions): string;
export {};
//# sourceMappingURL=selection.d.ts.map