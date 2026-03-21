/**
 * Workflow tools — high-level design creation, batch operations, and visual review.
 */
import { colorSchema } from './types.js';
import { z } from 'zod';
import { createDesignScript, batchOperationsScript, reviewScript, } from '../scripts/workflow.js';
import { gatherDesignDataScript } from '../scripts/analysis.js';
import { analyzeDesign } from '../utils/design-analyzer.js';
const presetEnum = z.enum([
    'instagram-post',
    'instagram-story',
    'linkedin-post',
    'linkedin-banner',
    'youtube-thumbnail',
    'twitter-post',
    'facebook-cover',
    'a4-print',
    'a4-landscape',
    'poster-18x24',
    'business-card',
]);
const backgroundSchema = z.object({
    type: z.enum(['solid', 'gradient', 'image']).describe('Background type'),
    color: colorSchema.optional().describe('Solid background color'),
    gradient: z.object({
        color1: colorSchema.describe('Gradient start color'),
        color2: colorSchema.describe('Gradient end color'),
        angle: z.number().optional().default(90).describe('Gradient angle in degrees'),
    }).optional().describe('Gradient background'),
    imagePath: z.string().optional().describe('Absolute path to background image'),
});
const textLayerDef = z.object({
    type: z.literal('text'),
    text: z.string().describe('Text content'),
    x: z.number().describe('X position'),
    y: z.number().describe('Y position'),
    fontSize: z.number().describe('Font size in points'),
    fontName: z.string().optional().describe('PostScript font name'),
    color: colorSchema.optional().describe('Text color'),
    alignment: z.enum(['left', 'center', 'right']).optional().describe('Text alignment'),
});
const imageLayerDef = z.object({
    type: z.literal('image'),
    filePath: z.string().describe('Absolute path to image file'),
    x: z.number().optional().describe('X position'),
    y: z.number().optional().describe('Y position'),
    width: z.number().optional().describe('Desired width'),
    height: z.number().optional().describe('Desired height'),
});
const shapeLayerDef = z.object({
    type: z.literal('shape'),
    shape: z.enum(['rectangle', 'ellipse', 'rounded-rectangle']).describe('Shape type'),
    x: z.number().describe('X position'),
    y: z.number().describe('Y position'),
    width: z.number().describe('Width'),
    height: z.number().describe('Height'),
    fill: colorSchema.optional().describe('Fill color'),
    cornerRadius: z.number().optional().describe('Corner radius for rounded-rectangle'),
});
const layerDef = z.discriminatedUnion('type', [textLayerDef, imageLayerDef, shapeLayerDef]);
const batchOperationSchema = z.object({
    tool: z.string().describe('Tool name to invoke, e.g. "ps_create_text"'),
    args: z.record(z.any()).describe('Arguments to pass to the tool'),
});
export function registerWorkflowTools(server, connection) {
    // ── ps_create_design ────────────────────────────────────────────────
    server.registerTool('ps_create_design', {
        title: 'Create Design',
        description: 'HIGH-LEVEL workflow tool that creates an entire design in a single call. Specify a document preset, background (solid/gradient/image), an array of layers (text, image, shape), and optional guides. Generates and executes ONE script for the whole composition. Perfect for quickly scaffolding social media posts, thumbnails, or print layouts.',
        inputSchema: {
            preset: presetEnum.describe('Document size preset'),
            background: backgroundSchema.describe('Background fill — solid color, gradient, or image'),
            layers: z.array(layerDef).describe('Array of layer definitions to create — text, image, or shape'),
            guides: z.enum(['rule-of-thirds', 'center', 'golden-ratio']).optional().describe('Optional guide preset'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
        },
    }, async (args) => {
        try {
            const script = createDesignScript({
                preset: args.preset,
                background: args.background,
                layers: args.layers,
                guides: args.guides,
            });
            const execResult = await connection.executeScript(script, 30000);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Failed to create design: ${msg}` }] };
        }
    });
    // ── ps_batch ────────────────────────────────────────────────────────
    server.registerTool('ps_batch', {
        title: 'Batch Operations',
        description: 'Executes multiple tool operations in sequence within a single call. Each operation specifies a tool name and its arguments. Results are returned as a combined array. Use this to chain several steps without round-trips.',
        inputSchema: {
            operations: z.array(batchOperationSchema).describe('Ordered list of {tool, args} operations to execute'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: true,
        },
    }, async (args) => {
        try {
            const script = batchOperationsScript({ operations: args.operations });
            const execResult = await connection.executeScript(script, 60000);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Batch execution failed: ${msg}` }] };
        }
    });
    // ── ps_review ───────────────────────────────────────────────────────
    server.registerTool('ps_review', {
        title: 'Review Design',
        description: 'Takes a screenshot of the current document via ExtendScript and returns it as base64-encoded image data alongside the full document state and a design analysis score (0-100) covering color harmony, contrast/WCAG, typography hierarchy, and composition balance. This is the visual feedback loop tool — use it after making changes to verify the result looks correct.',
        inputSchema: {},
        annotations: {
            readOnlyHint: true,
            destructiveHint: false,
        },
    }, async () => {
        try {
            const script = reviewScript();
            const execResult = await connection.executeScript(script, 15000);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            // The script returns JSON with {screenshot: base64, context: {...}}
            let parsed;
            try {
                parsed = JSON.parse(execResult.result);
            }
            catch {
                // If parsing fails, return raw text
                return { content: [{ type: 'text', text: execResult.result }] };
            }
            // Gather design data and run analysis
            let analysis = null;
            try {
                const dataResult = await connection.executeScript(gatherDesignDataScript(), 15000);
                if (dataResult.success) {
                    const designData = JSON.parse(dataResult.result);
                    if (!designData.error) {
                        analysis = analyzeDesign(designData);
                    }
                }
            }
            catch { /* analysis is optional — don't fail the review */ }
            const content = [];
            if (parsed.screenshot) {
                content.push({
                    type: 'image',
                    data: parsed.screenshot,
                    mimeType: 'image/png',
                });
            }
            content.push({
                type: 'text',
                text: JSON.stringify({ documentState: parsed.context ?? parsed, analysis }, null, 2),
            });
            return { content };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Review failed: ${msg}` }] };
        }
    });
}
//# sourceMappingURL=workflow.js.map