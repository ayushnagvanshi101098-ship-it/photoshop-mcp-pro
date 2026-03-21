#!/usr/bin/env node
/**
 * Photoshop MCP Pro - Main entry point.
 *
 * Connects to Photoshop, registers all tools/resources/prompts,
 * and serves over stdio transport.
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
// Platform
import { PhotoshopConnection } from './platform/connection.js';
// Tools
import { registerDocumentTools } from './tools/document.js';
import { registerLayerTools } from './tools/layer.js';
import { registerTransformTools } from './tools/transform.js';
import { registerTextTools } from './tools/text.js';
import { registerStyleTools } from './tools/style.js';
import { registerFilterTools } from './tools/filter.js';
import { registerAdjustmentTools } from './tools/adjustment.js';
import { registerShapeTools } from './tools/shape.js';
import { registerSelectionTools } from './tools/selection.js';
import { registerImageTools } from './tools/image.js';
import { registerColorTools } from './tools/color.js';
import { registerGuideTools } from './tools/guide.js';
import { registerExportTools } from './tools/export-tool.js';
import { registerHistoryTools } from './tools/history.js';
import { registerSmartObjectTools } from './tools/smart-object.js';
import { registerWorkflowTools } from './tools/workflow.js';
import { registerScriptTools } from './tools/script.js';
import { registerPaletteTools } from './tools/palette.js';
import { registerTypographyTools } from './tools/typography.js';
import { registerRecipeTools } from './tools/recipe.js';
// Resources
import { registerPresetResources } from './resources/presets.js';
import { registerDesignResources } from './resources/design-knowledge.js';
import { registerPaletteResources } from './resources/palettes.js';
import { registerFontResources } from './resources/fonts.js';
import { registerRecipeResources } from './resources/recipes.js';
// Prompts
import { registerDesignPrompts } from './prompts/create-design.js';
async function main() {
    const log = (msg) => process.stderr.write(`[photoshop-mcp-pro] ${msg}\n`);
    log('Starting Photoshop MCP Pro v1.0.0...');
    // --- 1. Connect to Photoshop ---
    const connection = new PhotoshopConnection();
    try {
        await connection.connect();
        log('Connected to Photoshop.');
    }
    catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        log(`WARNING: Could not connect to Photoshop: ${message}`);
        log('Server will start anyway. Tools will fail until Photoshop is available.');
    }
    // --- 2. Create MCP server ---
    const server = new McpServer({
        name: 'photoshop-mcp-pro',
        version: '1.0.0',
    });
    // --- 3. Register tools ---
    log('Registering tools...');
    registerDocumentTools(server, connection);
    registerLayerTools(server, connection);
    registerTransformTools(server, connection);
    registerTextTools(server, connection);
    registerStyleTools(server, connection);
    registerFilterTools(server, connection);
    registerAdjustmentTools(server, connection);
    registerShapeTools(server, connection);
    registerSelectionTools(server, connection);
    registerImageTools(server, connection);
    registerColorTools(server, connection);
    registerGuideTools(server, connection);
    registerExportTools(server, connection);
    registerHistoryTools(server, connection);
    registerSmartObjectTools(server, connection);
    registerWorkflowTools(server, connection);
    registerScriptTools(server, connection);
    registerPaletteTools(server, connection);
    registerTypographyTools(server, connection);
    registerRecipeTools(server, connection);
    log('All tools registered.');
    // --- 4. Register resources ---
    log('Registering resources...');
    registerPresetResources(server);
    registerDesignResources(server);
    registerPaletteResources(server);
    registerFontResources(server);
    registerRecipeResources(server);
    log('All resources registered.');
    // --- 5. Register prompts ---
    log('Registering prompts...');
    registerDesignPrompts(server);
    log('All prompts registered.');
    // --- 6. Connect via stdio transport ---
    const transport = new StdioServerTransport();
    await server.connect(transport);
    log('MCP server connected via stdio. Ready for requests.');
    // --- 7. Graceful shutdown ---
    const shutdown = async () => {
        log('Shutting down...');
        try {
            await connection.disconnect();
        }
        catch {
            // Ignore disconnect errors during shutdown
        }
        try {
            await server.close();
        }
        catch {
            // Ignore close errors during shutdown
        }
        log('Shutdown complete.');
        process.exit(0);
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
}
main().catch((err) => {
    process.stderr.write(`[photoshop-mcp-pro] Fatal error: ${err instanceof Error ? err.message : String(err)}\n`);
    process.exit(1);
});
//# sourceMappingURL=index.js.map