/**
 * Windows Photoshop detector.
 * Strategy: env var → registry scan → common paths scan.
 */
import type { PhotoshopInfo } from './types.js';
/**
 * Detect Photoshop on Windows using multiple strategies in priority order.
 */
export declare function detectPhotoshopWindows(): PhotoshopInfo | null;
//# sourceMappingURL=windows-detector.d.ts.map