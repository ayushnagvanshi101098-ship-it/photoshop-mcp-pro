/**
 * PhotoshopConnection — high-level connection manager.
 * Handles detection, executor creation, script wrapping, and auto-reconnect.
 */
import type { PhotoshopInfo, ExecuteResult } from './types.js';
export declare class PhotoshopConnection {
    private info;
    private executor;
    private connected;
    constructor(info?: PhotoshopInfo);
    /**
     * Detect Photoshop, create the platform-appropriate executor, and ensure PS is running.
     */
    connect(): Promise<void>;
    /**
     * Execute a script in Photoshop with error handling wrapper.
     * Includes auto-reconnect logic on failure.
     */
    executeScript(script: string, timeout?: number): Promise<ExecuteResult>;
    /**
     * Wrap a user script in error handling with JSON polyfill.
     * Scripts are typically self-contained IIFEs that return their own results.
     * The last evaluated expression becomes the script result via `do javascript`.
     */
    private wrapScript;
    /**
     * Create the platform-appropriate executor.
     */
    private createExecutor;
    /**
     * Whether we have a confirmed connection to Photoshop.
     */
    isConnected(): boolean;
    /**
     * Get the detected PhotoshopInfo, or null if not yet detected.
     */
    getInfo(): PhotoshopInfo | null;
    /**
     * Disconnect from Photoshop and clean up resources.
     */
    disconnect(): Promise<void>;
}
//# sourceMappingURL=connection.d.ts.map