/**
 * Core platform interfaces for Photoshop MCP Pro.
 */
export interface ScriptExecutor {
    /** Execute an ExtendScript in Photoshop and return the result string. */
    execute(script: string, timeout?: number): Promise<string>;
    /** Check if Photoshop is currently running. */
    isPhotoshopRunning(): Promise<boolean>;
    /** Launch Photoshop from the given path. */
    launchPhotoshop(path: string): Promise<void>;
}
export interface PhotoshopInfo {
    /** Absolute path to the Photoshop application. */
    path: string;
    /** Version string (e.g. "25.3.1"). */
    version: string;
    /** Display name (e.g. "Adobe Photoshop 2026"). */
    name: string;
}
export interface ExecuteResult {
    /** Whether the script executed without errors. */
    success: boolean;
    /** The result string returned by the script, or the error message. */
    result: string;
}
//# sourceMappingURL=types.d.ts.map