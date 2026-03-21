/**
 * Windows ScriptExecutor implementation.
 * Executes ExtendScript in Photoshop via VBScript COM automation (cscript).
 */
import type { ScriptExecutor } from './types.js';
export declare class WindowsExecutor implements ScriptExecutor {
    private isProcessing;
    private queue;
    execute(script: string, timeout?: number): Promise<string>;
    private processQueue;
    private executeScript;
    /**
     * Build a VBScript that uses Photoshop COM automation to execute a JSX file.
     */
    private buildVBScript;
    private parseResult;
    private cleanupTempFile;
    isPhotoshopRunning(): Promise<boolean>;
    launchPhotoshop(path: string): Promise<void>;
}
//# sourceMappingURL=windows-executor.d.ts.map