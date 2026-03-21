/**
 * Workflow script generators.
 * Returns ExtendScript for high-level design creation, batch operations, and visual review.
 */
interface BackgroundDef {
    type: 'solid' | 'gradient' | 'image';
    color?: {
        r: number;
        g: number;
        b: number;
    };
    gradient?: {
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
        angle?: number;
    };
    imagePath?: string;
}
interface TextLayerDef {
    type: 'text';
    text: string;
    x: number;
    y: number;
    fontSize: number;
    fontName?: string;
    color?: {
        r: number;
        g: number;
        b: number;
    };
    alignment?: 'left' | 'center' | 'right';
}
interface ImageLayerDef {
    type: 'image';
    filePath: string;
    x?: number;
    y?: number;
    width?: number;
    height?: number;
}
interface ShapeLayerDef {
    type: 'shape';
    shape: 'rectangle' | 'ellipse' | 'rounded-rectangle';
    x: number;
    y: number;
    width: number;
    height: number;
    fill?: {
        r: number;
        g: number;
        b: number;
    };
    cornerRadius?: number;
}
type LayerDef = TextLayerDef | ImageLayerDef | ShapeLayerDef;
interface CreateDesignOptions {
    preset: string;
    background: BackgroundDef;
    layers: LayerDef[];
    guides?: string;
}
interface BatchOperationsOptions {
    operations: Array<{
        tool: string;
        args: Record<string, unknown>;
    }>;
}
export declare function createDesignScript(opts: CreateDesignOptions): string;
export declare function batchOperationsScript(opts: BatchOperationsOptions): string;
export declare function reviewScript(): string;
export {};
//# sourceMappingURL=workflow.d.ts.map