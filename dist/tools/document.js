/**
 * Document management tools — create, inspect, and save Photoshop documents.
 */
import { z } from 'zod';
import { createDocumentScript, getDocumentInfoScript, saveDocumentScript, } from '../scripts/document.js';
// Social-media and print preset definitions
const PRESETS = {
    'instagram-post': { width: 1080, height: 1080, resolution: 72 },
    'instagram-story': { width: 1080, height: 1920, resolution: 72 },
    'linkedin-post': { width: 1200, height: 627, resolution: 72 },
    'linkedin-banner': { width: 1584, height: 396, resolution: 72 },
    'youtube-thumbnail': { width: 1280, height: 720, resolution: 72 },
    'twitter-post': { width: 1200, height: 675, resolution: 72 },
    'facebook-cover': { width: 820, height: 312, resolution: 72 },
    'a4-print': { width: 2480, height: 3508, resolution: 300 },
    'a4-landscape': { width: 3508, height: 2480, resolution: 300 },
    'poster-18x24': { width: 5400, height: 7200, resolution: 300 },
    'business-card': { width: 1050, height: 600, resolution: 300 },
};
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
const guidesPresetEnum = z.enum(['rule-of-thirds', 'center', 'golden-ratio']);
const colorSchema = z.object({
    r: z.number().min(0).max(255).describe('Red channel 0-255'),
    g: z.number().min(0).max(255).describe('Green channel 0-255'),
    b: z.number().min(0).max(255).describe('Blue channel 0-255'),
});
export function registerDocumentTools(server, connection) {
    // ── ps_create_document ──────────────────────────────────────────────
    server.registerTool('ps_create_document', {
        title: 'Create Document',
        description: 'Creates a new Photoshop document. Use a preset for common social-media / print sizes, or supply custom dimensions. Optionally fill a background color and add guide presets.',
        inputSchema: {
            width: z.number().optional().describe('Document width in pixels (ignored if preset is set)'),
            height: z.number().optional().describe('Document height in pixels (ignored if preset is set)'),
            resolution: z.number().optional().default(72).describe('Pixels per inch — default 72'),
            colorMode: z.enum(['RGB', 'CMYK', 'Grayscale']).optional().default('RGB').describe('Color mode — default RGB'),
            name: z.string().optional().describe('Document name'),
            preset: presetEnum.optional().describe('Social-media / print preset — overrides width, height, and resolution'),
            backgroundColor: colorSchema.optional().describe('Optional background fill color {r,g,b}'),
            guides: guidesPresetEnum.optional().describe('Add a guide preset: rule-of-thirds, center, or golden-ratio'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
        },
    }, async (args) => {
        try {
            let width = args.width ?? 1920;
            let height = args.height ?? 1080;
            let resolution = args.resolution ?? 72;
            const colorMode = args.colorMode ?? 'RGB';
            const name = args.name ?? 'Untitled';
            // Apply preset overrides
            if (args.preset) {
                const p = PRESETS[args.preset];
                width = p.width;
                height = p.height;
                resolution = p.resolution;
            }
            const script = createDocumentScript({
                width,
                height,
                resolution,
                colorMode,
                name,
                backgroundColor: args.backgroundColor,
                guides: args.guides,
            });
            const execResult = await connection.executeScript(script);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Failed to create document: ${msg}` }] };
        }
    });
    // ── ps_get_document_info ────────────────────────────────────────────
    server.registerTool('ps_get_document_info', {
        title: 'Get Document Info',
        description: 'Returns the full state of the active document — dimensions, resolution, color mode, layer count, active layer, and selection status. Use this to orient yourself before making changes.',
        inputSchema: {},
        annotations: {
            readOnlyHint: true,
            destructiveHint: false,
        },
    }, async () => {
        try {
            const script = getDocumentInfoScript();
            const execResult = await connection.executeScript(script);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Failed to get document info: ${msg}` }] };
        }
    });
    // ── ps_save_document ────────────────────────────────────────────────
    server.registerTool('ps_save_document', {
        title: 'Save Document',
        description: 'Saves the active document to disk. Supports PSD, JPEG, and PNG formats. For JPEG, quality ranges from 1 (lowest) to 12 (highest).',
        inputSchema: {
            path: z.string().describe('Absolute file path to save to'),
            format: z.enum(['PSD', 'JPEG', 'PNG']).describe('Output file format'),
            quality: z.number().min(1).max(12).optional().describe('JPEG quality 1-12 (only used for JPEG format)'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
        },
    }, async (args) => {
        try {
            const script = saveDocumentScript({
                path: args.path,
                format: args.format,
                quality: args.quality,
            });
            const execResult = await connection.executeScript(script);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Failed to save document: ${msg}` }] };
        }
    });
}
//# sourceMappingURL=document.js.map