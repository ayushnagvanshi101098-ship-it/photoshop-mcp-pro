/**
 * Transform script generators.
 * Returns ExtendScript for moving, scaling, rotating, flipping, fitting, and aligning layers.
 */
interface TransformLayerOptions {
    action: 'move' | 'scale' | 'rotate' | 'flip-horizontal' | 'flip-vertical' | 'fit-to-document';
    layerName?: string;
    x?: number;
    y?: number;
    angle?: number;
    scalePercent?: number;
    anchorPosition?: string;
}
interface AlignLayerOptions {
    alignment: 'center-horizontal' | 'center-vertical' | 'center-both' | 'left' | 'right' | 'top' | 'bottom';
    layerName?: string;
}
export declare function transformLayerScript(opts: TransformLayerOptions): string;
export declare function alignLayerScript(opts: AlignLayerOptions): string;
export {};
//# sourceMappingURL=transform.d.ts.map