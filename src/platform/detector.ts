/**
 * Cross-platform Photoshop detector.
 * Delegates to platform-specific implementations based on process.platform.
 */

import type { PhotoshopInfo } from './types.js';
import { detectPhotoshopMacOS } from './macos-detector.js';
import { detectPhotoshopWindows } from './windows-detector.js';
import { logger } from '../utils/logger.js';

/**
 * Detect an installed Photoshop on the current platform.
 * Returns PhotoshopInfo if found, null otherwise.
 */
export async function detectPhotoshop(): Promise<PhotoshopInfo | null> {
  const platform = process.platform;
  logger.debug(`Detecting Photoshop on platform: ${platform}`);

  switch (platform) {
    case 'darwin':
      return detectPhotoshopMacOS();

    case 'win32':
      return detectPhotoshopWindows();

    default:
      logger.warn(`Unsupported platform for Photoshop detection: ${platform}`);
      return null;
  }
}
