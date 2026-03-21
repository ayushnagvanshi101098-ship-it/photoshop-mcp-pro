/**
 * macOS ScriptExecutor implementation.
 * Executes ExtendScript in Photoshop via AppleScript (osascript).
 */
import { execFile, execSync } from 'node:child_process';
import { writeFileSync, unlinkSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { logger } from '../utils/logger.js';
const DEFAULT_TIMEOUT = 30000;
export class MacOSExecutor {
    appName;
    isProcessing = false;
    queue = [];
    constructor(appName = 'Adobe Photoshop 2025') {
        this.appName = appName;
    }
    async execute(script, timeout = DEFAULT_TIMEOUT) {
        return new Promise((resolve, reject) => {
            this.queue.push({ script, timeout, resolve, reject });
            this.processQueue();
        });
    }
    async processQueue() {
        if (this.isProcessing)
            return;
        if (this.queue.length === 0)
            return;
        this.isProcessing = true;
        const item = this.queue.shift();
        try {
            const result = await this.executeScript(item.script, item.timeout);
            item.resolve(result);
        }
        catch (err) {
            item.reject(err instanceof Error ? err : new Error(String(err)));
        }
        finally {
            this.isProcessing = false;
            // Process next item in queue
            if (this.queue.length > 0) {
                this.processQueue();
            }
        }
    }
    async executeScript(script, timeout) {
        const timestamp = Date.now();
        const jsxPath = join(tmpdir(), `photoshop-script-${timestamp}.jsx`);
        try {
            // Write ExtendScript to temp file
            writeFileSync(jsxPath, script, 'utf-8');
            logger.debug(`Wrote script to ${jsxPath} (${script.length} chars)`);
            // Build AppleScript that tells Photoshop to execute the JSX file
            const appleScript = `tell application "${this.appName}" to do javascript file (POSIX file "${jsxPath}" as text)`;
            logger.debug(`Executing AppleScript: ${appleScript.substring(0, 120)}...`);
            // Execute via osascript
            const result = await new Promise((resolve, reject) => {
                const child = execFile('osascript', ['-e', appleScript], { timeout, encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 }, (error, stdout, stderr) => {
                    if (error) {
                        const msg = stderr?.trim() || error.message;
                        logger.error(`Script execution failed: ${msg}`);
                        reject(new Error(`Photoshop script execution failed: ${msg}`));
                        return;
                    }
                    resolve(stdout.trim());
                });
                // Safety: kill on timeout (execFile handles it, but belt-and-suspenders)
                child.on('error', (err) => {
                    reject(new Error(`Failed to spawn osascript: ${err.message}`));
                });
            });
            // Try to parse as JSON, otherwise return raw
            return this.parseResult(result);
        }
        finally {
            // Clean up temp file
            this.cleanupTempFile(jsxPath);
        }
    }
    parseResult(raw) {
        if (!raw)
            return '';
        // If it looks like JSON, validate it
        const trimmed = raw.trim();
        if ((trimmed.startsWith('{') && trimmed.endsWith('}')) ||
            (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
            try {
                JSON.parse(trimmed);
                return trimmed; // Valid JSON, return as-is
            }
            catch {
                // Not valid JSON, return raw
            }
        }
        return raw;
    }
    cleanupTempFile(filePath) {
        try {
            if (existsSync(filePath)) {
                unlinkSync(filePath);
                logger.debug(`Cleaned up temp file: ${filePath}`);
            }
        }
        catch (err) {
            logger.warn(`Failed to clean up temp file ${filePath}: ${err}`);
        }
    }
    async isPhotoshopRunning() {
        try {
            const output = execSync(`osascript -e 'tell application "System Events" to (name of processes) contains "${this.appName}"'`, { encoding: 'utf-8', timeout: 5000 }).trim();
            return output === 'true';
        }
        catch {
            return false;
        }
    }
    async launchPhotoshop(path) {
        logger.info(`Launching Photoshop from: ${path}`);
        try {
            execSync(`open -a "${path}"`, { timeout: 15000 });
            // Wait for Photoshop to be responsive (poll up to 30 seconds)
            const maxWait = 30000;
            const interval = 2000;
            let waited = 0;
            while (waited < maxWait) {
                await new Promise(r => setTimeout(r, interval));
                waited += interval;
                const running = await this.isPhotoshopRunning();
                if (running) {
                    logger.info('Photoshop is now running');
                    // Give it a moment to fully initialize
                    await new Promise(r => setTimeout(r, 3000));
                    return;
                }
                logger.debug(`Waiting for Photoshop to start... (${waited}ms)`);
            }
            throw new Error('Photoshop did not start within 30 seconds');
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            throw new Error(`Failed to launch Photoshop: ${msg}`);
        }
    }
}
//# sourceMappingURL=macos-executor.js.map