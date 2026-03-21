/**
 * Shared types for tool registration modules.
 * Re-exports the PhotoshopConnection class type to avoid circular imports.
 */
import type { ExecuteResult } from '../platform/types.js';
export interface PhotoshopConnection {
    executeScript(script: string, timeout?: number): Promise<ExecuteResult>;
    isConnected(): boolean;
}
//# sourceMappingURL=types.d.ts.map