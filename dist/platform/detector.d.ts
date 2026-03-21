/**
 * Cross-platform Photoshop detector.
 * Delegates to platform-specific implementations based on process.platform.
 */
import type { PhotoshopInfo } from './types.js';
/**
 * Detect an installed Photoshop on the current platform.
 * Returns PhotoshopInfo if found, null otherwise.
 */
export declare function detectPhotoshop(): Promise<PhotoshopInfo | null>;
//# sourceMappingURL=detector.d.ts.map