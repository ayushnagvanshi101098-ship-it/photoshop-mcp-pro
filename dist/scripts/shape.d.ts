/**
 * Shape script generators.
 * Returns ExtendScript for drawing vector shapes on new shape layers.
 */
interface PathPoint {
    anchor: {
        x: number;
        y: number;
    };
    leftDir?: {
        x: number;
        y: number;
    };
    rightDir?: {
        x: number;
        y: number;
    };
}
interface ShapeParams {
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    cornerRadius?: number;
    centerX?: number;
    centerY?: number;
    radiusX?: number;
    radiusY?: number;
    x1?: number;
    y1?: number;
    x2?: number;
    y2?: number;
    radius?: number;
    sides?: number;
    outerRadius?: number;
    innerRadius?: number;
    points?: number | PathPoint[];
    closed?: boolean;
    fill?: {
        r: number;
        g: number;
        b: number;
    };
    color?: {
        r: number;
        g: number;
        b: number;
    };
    stroke?: {
        r: number;
        g: number;
        b: number;
        width: number;
    };
}
interface DrawShapeOptions {
    type: 'rectangle' | 'rounded-rectangle' | 'ellipse' | 'line' | 'polygon' | 'star' | 'custom-path';
    params: ShapeParams;
}
export declare function drawShapeScript(opts: DrawShapeOptions): string;
export {};
//# sourceMappingURL=shape.d.ts.map