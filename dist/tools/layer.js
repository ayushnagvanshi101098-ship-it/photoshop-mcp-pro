/**
 * Layer management tools — create, manage, inspect, and reorder layers.
 */
import { z } from 'zod';
import { createLayerScript, manageLayerScript, getLayersScript, reorderLayerScript, } from '../scripts/layer.js';
export function registerLayerTools(server, connection) {
    // ── ps_create_layer ─────────────────────────────────────────────────
    server.registerTool('ps_create_layer', {
        title: 'Create Layer',
        description: 'Creates a new layer or group in the active document. Optionally positions it below a named layer.',
        inputSchema: {
            name: z.string().optional().describe('Layer name — Photoshop generates one if omitted'),
            type: z.enum(['normal', 'group']).describe('Create a normal pixel layer or a layer group'),
            below: z.string().optional().describe('Name of an existing layer to insert below'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
        },
    }, async (args) => {
        try {
            const script = createLayerScript({
                name: args.name,
                type: args.type,
                below: args.below,
            });
            const execResult = await connection.executeScript(script);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Failed to create layer: ${msg}` }] };
        }
    });
    // ── ps_manage_layers ────────────────────────────────────────────────
    server.registerTool('ps_manage_layers', {
        title: 'Manage Layers',
        description: 'Performs a layer operation: delete, duplicate, merge-visible, flatten, rasterize, group, ungroup, lock, unlock, show, or hide. Targets the named layer or the active layer if none is specified. This single tool replaces 10+ individual layer-action tools.',
        inputSchema: {
            action: z.enum([
                'delete',
                'duplicate',
                'merge-visible',
                'flatten',
                'rasterize',
                'group',
                'ungroup',
                'lock',
                'unlock',
                'show',
                'hide',
            ]).describe('The layer action to perform'),
            layerName: z.string().optional().describe('Target layer name — defaults to the active layer'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: true,
        },
    }, async (args) => {
        try {
            const script = manageLayerScript({
                action: args.action,
                layerName: args.layerName,
            });
            const execResult = await connection.executeScript(script);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Failed to manage layer: ${msg}` }] };
        }
    });
    // ── ps_get_layers ───────────────────────────────────────────────────
    server.registerTool('ps_get_layers', {
        title: 'Get Layers',
        description: 'Returns the full layer tree of the active document as JSON, including names, types, visibility, opacity, blend modes, and bounds. Use this to understand the document structure before editing.',
        inputSchema: {},
        annotations: {
            readOnlyHint: true,
            destructiveHint: false,
        },
    }, async () => {
        try {
            const script = getLayersScript();
            const execResult = await connection.executeScript(script);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Failed to get layers: ${msg}` }] };
        }
    });
    // ── ps_reorder_layer ────────────────────────────────────────────────
    server.registerTool('ps_reorder_layer', {
        title: 'Reorder Layer',
        description: 'Moves a layer to a new position in the layer stack. Use "top"/"bottom" for absolute positioning, or "up"/"down" for relative moves. Optionally specify a targetLayer for relative placement.',
        inputSchema: {
            layerName: z.string().optional().describe('Layer to move — defaults to the active layer'),
            position: z.enum(['top', 'bottom', 'up', 'down']).describe('Where to move the layer in the stack'),
            targetLayer: z.string().optional().describe('Reference layer name for relative positioning'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
        },
    }, async (args) => {
        try {
            const script = reorderLayerScript({
                layerName: args.layerName,
                position: args.position,
                targetLayer: args.targetLayer,
            });
            const execResult = await connection.executeScript(script);
            if (!execResult.success) {
                return { isError: true, content: [{ type: 'text', text: execResult.result }] };
            }
            return { content: [{ type: 'text', text: execResult.result }] };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return { isError: true, content: [{ type: 'text', text: `Failed to reorder layer: ${msg}` }] };
        }
    });
}
//# sourceMappingURL=layer.js.map