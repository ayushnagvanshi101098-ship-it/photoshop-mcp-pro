/**
 * macOS ScriptExecutor implementation.
 * Executes ExtendScript in Photoshop via AppleScript (osascript).
 */
import type { ScriptExecutor } from './types.js';
export declare class MacOSExecutor implements ScriptExecutor {
    private appName;
    private isProcessing;
    private queue;
    constructor(appName?: string);
    execute(script: string, timeout?: number): Promise<string>;
    private processQueue;
    private executeScript;
    private parseResult;
    private cleanupTempFile;
    isPhotoshopRunning(): Promise<boolean>;
    launchPhotoshop(path: string): Promise<void>;
}
//# sourceMappingURL=macos-executor.d.ts.map