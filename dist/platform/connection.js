/**
 * PhotoshopConnection — high-level connection manager.
 * Handles detection, executor creation, script wrapping, and auto-reconnect.
 */
import { detectPhotoshop } from './detector.js';
import { MacOSExecutor } from './macos-executor.js';
import { WindowsExecutor } from './windows-executor.js';
import { logger } from '../utils/logger.js';
const MAX_RECONNECT_ATTEMPTS = 3;
const RECONNECT_DELAY_MS = 1000;
/**
 * Minimal JSON polyfill for ExtendScript environments that lack native JSON.
 * Prepended to every script to ensure JSON.stringify/parse are always available.
 */
const JSON_POLYFILL = `if(typeof JSON==='undefined'){JSON={};JSON.stringify=function(o){if(o===null)return'null';if(typeof o==='undefined')return undefined;if(typeof o==='number'||typeof o==='boolean')return String(o);if(typeof o==='string')return'"'+o.replace(/\\\\/g,'\\\\\\\\').replace(/"/g,'\\\\"').replace(/\\n/g,'\\\\n').replace(/\\r/g,'\\\\r').replace(/\\t/g,'\\\\t')+'"';if(o instanceof Array){var a=[];for(var i=0;i<o.length;i++)a.push(JSON.stringify(o[i]));return'['+a.join(',')+']';}if(typeof o==='object'){var p=[];for(var k in o){if(o.hasOwnProperty(k)){var v=JSON.stringify(o[k]);if(typeof v!=='undefined')p.push(JSON.stringify(k)+':'+v);}}return'{'+p.join(',')+'}';}}; JSON.parse=function(s){return eval('('+s+')');};}`;
export class PhotoshopConnection {
    info;
    executor = null;
    connected = false;
    constructor(info) {
        this.info = info ?? null;
    }
    /**
     * Detect Photoshop, create the platform-appropriate executor, and ensure PS is running.
     */
    async connect() {
        logger.info('Connecting to Photoshop...');
        // Detect Photoshop if we don't already have info
        if (!this.info) {
            this.info = await detectPhotoshop();
            if (!this.info) {
                throw new Error('Photoshop not found. Install Adobe Photoshop or set PHOTOSHOP_PATH environment variable.');
            }
        }
        // Create platform-appropriate executor
        this.executor = this.createExecutor();
        // Launch Photoshop if not already running
        const running = await this.executor.isPhotoshopRunning();
        if (!running) {
            logger.info('Photoshop is not running, launching...');
            await this.executor.launchPhotoshop(this.info.path);
        }
        // Verify connectivity with a simple test script
        try {
            const testResult = await this.executeScript('app.name;');
            logger.info(`Connected to Photoshop: ${testResult.result}`);
            this.connected = true;
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            throw new Error(`Photoshop is running but not responding to scripts: ${msg}`);
        }
    }
    /**
     * Execute a script in Photoshop with error handling wrapper.
     * Includes auto-reconnect logic on failure.
     */
    async executeScript(script, timeout) {
        if (!this.executor) {
            throw new Error('Not connected to Photoshop. Call connect() first.');
        }
        const wrappedScript = this.wrapScript(script);
        let lastError = null;
        for (let attempt = 1; attempt <= MAX_RECONNECT_ATTEMPTS; attempt++) {
            try {
                const raw = await this.executor.execute(wrappedScript, timeout);
                // Check if the script itself returned an error
                if (raw.startsWith('ERROR: ')) {
                    return {
                        success: false,
                        result: raw.substring(7), // Strip "ERROR: " prefix
                    };
                }
                return {
                    success: true,
                    result: raw,
                };
            }
            catch (err) {
                lastError = err instanceof Error ? err : new Error(String(err));
                logger.warn(`Script execution attempt ${attempt}/${MAX_RECONNECT_ATTEMPTS} failed: ${lastError.message}`);
                if (attempt < MAX_RECONNECT_ATTEMPTS) {
                    // Wait before retrying
                    await new Promise(r => setTimeout(r, RECONNECT_DELAY_MS));
                    // Check if Photoshop is still running
                    const running = await this.executor.isPhotoshopRunning();
                    if (!running) {
                        logger.warn('Photoshop appears to have quit. Attempting relaunch...');
                        if (this.info) {
                            try {
                                await this.executor.launchPhotoshop(this.info.path);
                            }
                            catch (launchErr) {
                                logger.error(`Relaunch failed: ${launchErr}`);
                            }
                        }
                    }
                }
            }
        }
        this.connected = false;
        return {
            success: false,
            result: lastError?.message || 'Script execution failed after all retry attempts',
        };
    }
    /**
     * Wrap a user script in error handling with JSON polyfill.
     * Scripts are typically self-contained IIFEs that return their own results.
     * The last evaluated expression becomes the script result via `do javascript`.
     */
    wrapScript(script) {
        return `${JSON_POLYFILL}\ntry {\n${script}\n} catch(__err__) {\n'ERROR: ' + (__err__.message || String(__err__))\n}`;
    }
    /**
     * Create the platform-appropriate executor.
     */
    createExecutor() {
        const platform = process.platform;
        if (platform === 'darwin') {
            // Derive the app name from the PhotoshopInfo for AppleScript
            const appName = this.info?.name || 'Adobe Photoshop';
            return new MacOSExecutor(appName);
        }
        if (platform === 'win32') {
            return new WindowsExecutor();
        }
        throw new Error(`Unsupported platform: ${platform}`);
    }
    /**
     * Whether we have a confirmed connection to Photoshop.
     */
    isConnected() {
        return this.connected;
    }
    /**
     * Get the detected PhotoshopInfo, or null if not yet detected.
     */
    getInfo() {
        return this.info;
    }
    /**
     * Disconnect from Photoshop and clean up resources.
     */
    async disconnect() {
        logger.info('Disconnecting from Photoshop...');
        this.connected = false;
        this.executor = null;
    }
}
//# sourceMappingURL=connection.js.map