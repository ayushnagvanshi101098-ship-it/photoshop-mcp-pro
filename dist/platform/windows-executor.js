/**
 * Windows ScriptExecutor implementation.
 * Executes ExtendScript in Photoshop via VBScript COM automation (cscript).
 */
import { execFile, execSync } from 'node:child_process';
import { writeFileSync, unlinkSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { logger } from '../utils/logger.js';
const DEFAULT_TIMEOUT = 30000;
export class WindowsExecutor {
    isProcessing = false;
    queue = [];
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
            if (this.queue.length > 0) {
                this.processQueue();
            }
        }
    }
    async executeScript(script, timeout) {
        const timestamp = Date.now();
        const jsxPath = join(tmpdir(), `photoshop-script-${timestamp}.jsx`);
        const vbsPath = join(tmpdir(), `photoshop-script-${timestamp}.vbs`);
        try {
            // Write ExtendScript to temp file
            writeFileSync(jsxPath, script, 'utf-8');
            logger.debug(`Wrote script to ${jsxPath} (${script.length} chars)`);
            // Build VBScript wrapper that uses COM to talk to Photoshop
            const vbScript = this.buildVBScript(jsxPath);
            writeFileSync(vbsPath, vbScript, 'utf-8');
            logger.debug(`Wrote VBScript wrapper to ${vbsPath}`);
            // Execute via cscript
            const result = await new Promise((resolve, reject) => {
                execFile('cscript', ['//nologo', vbsPath], { timeout, encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 }, (error, stdout, stderr) => {
                    if (error) {
                        const msg = stderr?.trim() || error.message;
                        logger.error(`Script execution failed: ${msg}`);
                        reject(new Error(`Photoshop script execution failed: ${msg}`));
                        return;
                    }
                    resolve(stdout.trim());
                });
            });
            return this.parseResult(result);
        }
        finally {
            this.cleanupTempFile(jsxPath);
            this.cleanupTempFile(vbsPath);
        }
    }
    /**
     * Build a VBScript that uses Photoshop COM automation to execute a JSX file.
     */
    buildVBScript(jsxPath) {
        // Escape backslashes for VBScript string
        const escapedPath = jsxPath.replace(/\\/g, '\\\\');
        return `On Error Resume Next
Dim psApp
Set psApp = CreateObject("Photoshop.Application")
If Err.Number <> 0 Then
    WScript.StdErr.Write "ERROR: Could not connect to Photoshop: " & Err.Description
    WScript.Quit 1
End If
Err.Clear

Dim fso
Set fso = CreateObject("Scripting.FileSystemObject")
Dim scriptFile
Set scriptFile = fso.OpenTextFile("${escapedPath}", 1, False)
Dim scriptContent
scriptContent = scriptFile.ReadAll
scriptFile.Close

Dim result
result = psApp.DoJavaScript(scriptContent, Array(), 1)
If Err.Number <> 0 Then
    WScript.StdErr.Write "ERROR: Script execution failed: " & Err.Description
    WScript.Quit 1
End If

WScript.StdOut.Write result
Set psApp = Nothing
Set fso = Nothing
`;
    }
    parseResult(raw) {
        if (!raw)
            return '';
        const trimmed = raw.trim();
        if ((trimmed.startsWith('{') && trimmed.endsWith('}')) ||
            (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
            try {
                JSON.parse(trimmed);
                return trimmed;
            }
            catch {
                // Not valid JSON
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
            const output = execSync('tasklist /FI "IMAGENAME eq Photoshop.exe" /NH', { encoding: 'utf-8', timeout: 5000 }).trim();
            return output.toLowerCase().includes('photoshop.exe');
        }
        catch {
            return false;
        }
    }
    async launchPhotoshop(path) {
        logger.info(`Launching Photoshop from: ${path}`);
        try {
            // Use start command to launch without blocking
            execSync(`start "" "${path}"`, { timeout: 15000, windowsHide: true });
            // Wait for Photoshop to be responsive
            const maxWait = 30000;
            const interval = 2000;
            let waited = 0;
            while (waited < maxWait) {
                await new Promise(r => setTimeout(r, interval));
                waited += interval;
                const running = await this.isPhotoshopRunning();
                if (running) {
                    logger.info('Photoshop is now running');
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
//# sourceMappingURL=windows-executor.js.map