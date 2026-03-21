/**
 * Shape tool — draw rectangles, ellipses, lines, polygons, stars, and custom paths.
 */
import { z } from 'zod';
import { drawShapeScript } from '../scripts/shape.js';
const colorSchema = z.object({
    r: z.number().min(0).max(255).describe('Red 0-255'),
    g: z.number().min(0).max(255).describe('Green 0-255'),
    b: z.number().min(0).max(255).describe('Blue 0-255'),
});
const strokeOptionSchema = z.object({
    r: z.number().min(0).max(255).describe('Stroke red 0-255'),
    g: z.number().min(0).max(255).describe('Stroke green 0-255'),
    b: z.number().min(0).max(255).describe('Stroke blue 0-255'),
    width: z.number().min(1).describe('Stroke width in pixels'),
});
const pathPointSchema = z.object({
    anchor: z.object({
        x: z.number().describe('Anchor X'),
        y: z.number().describe('Anchor Y'),
    }).describe('Anchor point coordinates'),
    leftDir: z.object({
        x: z.number().describe('Left direction X'),
        y: z.number().describe('Left direction Y'),
    }).optional().describe('Left direction handle — omit for a corner point'),
    rightDir: z.object({
        x: z.number().describe('Right direction X'),
        y: z.number().describe('Right direction Y'),
    }).optional().describe('Right direction handle — omit for a corner point'),
});
export function registerShapeTools(server, connection) {
    server.registerTool('ps_draw_shape', {
        title: 'Draw Shape',
        description: 'Draws a vector shape on a new shape layer. Supports rectangle, rounded-rectangle, ellipse, line, polygon, star, and custom-path. Supply the type and its specific params.',
        inputSchema: {
            type: z.enum([
                'rectangle',
                'rounded-rectangle',
                'ellipse',
                'line',
                'polygon',
                'star',
                'custom-path',
            ]).describe('Shape type to draw'),
            params: z.object({
                // rectangle / rounded-rectangle
                x: z.number().optional().describe('Top-left X (rectangle, rounded-rectangle)'),
                y: z.number().optional().describe('Top-left Y (rectangle, rounded-rectangle)'),
                width: z.number().optional().describe('Width in pixels (rectangle, rounded-rectangle, line)'),
                height: z.number().optional().describe('Height in pixels (rectangle, rounded-rectangle)'),
                cornerRadius: z.number().optional().describe('Corner radius in pixels (rounded-rectangle)'),
                // ellipse
                centerX: z.number().optional().describe('Center X (ellipse, polygon, star)'),
                centerY: z.number().optional().describe('Center Y (ellipse, polygon, star)'),
                radiusX: z.number().optional().describe('Horizontal radius (ellipse)'),
                radiusY: z.number().optional().describe('Vertical radius (ellipse)'),
                // line
                x1: z.number().optional().describe('Line start X (line)'),
                y1: z.number().optional().describe('Line start Y (line)'),
                x2: z.number().optional().describe('Line end X (line)'),
                y2: z.number().optional().describe('Line end Y (line)'),
                // polygon / star
                radius: z.number().optional().describe('Outer radius (polygon, star)'),
                sides: z.number().min(3).optional().describe('Number of sides (polygon)'),
                outerRadius: z.number().optional().describe('Outer radius (star)'),
                innerRadius: z.number().optional().describe('Inner radius (star)'),
                points: z.union([
                    z.number().min(3),
                    z.array(pathPointSchema),
                ]).optional().describe('Number of star points (star) or array of path points (custom-path)'),
                // custom-path
                closed: z.boolean().optional().describe('Whether the path is closed (custom-path)'),
                // common
                fill: colorSchema.optional().describe('Fill color {r,g,b}'),
                color: colorSchema.optional().describe('Color for line strokes {r,g,b}'),
                stroke: strokeOptionSchema.optional().describe('Optional stroke {r,g,b,width}'),
            }).describe('Shape-specific parameters'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
        },
    }, async (args) => {
        try {
            const script = drawShapeScript({
                type: args.type,
                params: args.params,
            });
            const execResult = await connection.executeScript(script);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Failed to draw shape: ${msg}` }] };
        }
    });
}
//# sourceMappingURL=shape.js.map