/**
 * macOS Photoshop detector.
 * Strategy: env var → Spotlight (mdfind) → common paths scan → version extraction via PlistBuddy.
 */
import type { PhotoshopInfo } from './types.js';
/**
 * Detect Photoshop on macOS using multiple strategies in priority order.
 */
export declare function detectPhotoshopMacOS(): PhotoshopInfo | null;
//# sourceMappingURL=macos-detector.d.ts.map