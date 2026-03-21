/**
 * Image script generators.
 * Returns ExtendScript for placing images and resizing canvas/image.
 */
interface PlaceImageOptions {
    filePath: string;
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    asSmartObject: boolean;
}
interface ResizeOptions {
    action: 'canvas' | 'image';
    width: number;
    height: number;
    resampleMethod?: string;
}
export declare function placeImageScript(opts: PlaceImageOptions): string;
export declare function resizeScript(opts: ResizeOptions): string;
export {};
//# sourceMappingURL=image.d.ts.map