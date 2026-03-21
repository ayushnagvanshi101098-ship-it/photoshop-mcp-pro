/**
 * macOS Photoshop detector.
 * Strategy: env var → Spotlight (mdfind) → common paths scan → version extraction via PlistBuddy.
 */
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { logger } from '../utils/logger.js';
const PLIST_BUDDY = '/usr/libexec/PlistBuddy';
/**
 * Extract the version string from a Photoshop app bundle's Info.plist.
 */
function extractVersion(appPath) {
    const plistPath = join(appPath, 'Contents', 'Info.plist');
    if (!existsSync(plistPath)) {
        logger.debug(`Info.plist not found at ${plistPath}`);
        return 'unknown';
    }
    try {
        const version = execSync(`${PLIST_BUDDY} -c "Print :CFBundleShortVersionString" "${plistPath}"`, { encoding: 'utf-8', timeout: 5000 }).trim();
        return version || 'unknown';
    }
    catch {
        logger.debug(`Failed to read version from ${plistPath}`);
        return 'unknown';
    }
}
/**
 * Extract the display name from a Photoshop app bundle's Info.plist.
 */
function extractName(appPath) {
    const plistPath = join(appPath, 'Contents', 'Info.plist');
    if (!existsSync(plistPath)) {
        return deriveNameFromPath(appPath);
    }
    try {
        const name = execSync(`${PLIST_BUDDY} -c "Print :CFBundleDisplayName" "${plistPath}"`, { encoding: 'utf-8', timeout: 5000 }).trim();
        return name || deriveNameFromPath(appPath);
    }
    catch {
        // CFBundleDisplayName may not exist, try CFBundleName
        try {
            const name = execSync(`${PLIST_BUDDY} -c "Print :CFBundleName" "${plistPath}"`, { encoding: 'utf-8', timeout: 5000 }).trim();
            return name || deriveNameFromPath(appPath);
        }
        catch {
            return deriveNameFromPath(appPath);
        }
    }
}
/**
 * Derive a name from the .app folder name.
 */
function deriveNameFromPath(appPath) {
    const basename = appPath.split('/').pop() || '';
    return basename.replace(/\.app$/, '') || 'Adobe Photoshop';
}
/**
 * Build PhotoshopInfo from a valid app path.
 */
function buildInfo(appPath) {
    const version = extractVersion(appPath);
    const name = extractName(appPath);
    logger.info(`Found Photoshop: ${name} v${version} at ${appPath}`);
    return { path: appPath, version, name };
}
/**
 * Check if a path is a valid Photoshop app bundle.
 */
function isValidPhotoshopApp(appPath) {
    // Must end with .app and contain the Photoshop executable
    if (!appPath.endsWith('.app'))
        return false;
    const execPath = join(appPath, 'Contents', 'MacOS', 'Adobe Photoshop');
    const altExecPath = join(appPath, 'Contents', 'MacOS', 'AdobePhotoshop');
    return existsSync(execPath) || existsSync(altExecPath) || existsSync(join(appPath, 'Contents', 'Info.plist'));
}
/**
 * Strategy 1: Check PHOTOSHOP_PATH environment variable.
 */
function checkEnvVar() {
    const envPath = process.env.PHOTOSHOP_PATH;
    if (!envPath)
        return null;
    logger.debug(`Checking PHOTOSHOP_PATH: ${envPath}`);
    if (existsSync(envPath) && isValidPhotoshopApp(envPath)) {
        return buildInfo(envPath);
    }
    logger.warn(`PHOTOSHOP_PATH set but invalid: ${envPath}`);
    return null;
}
/**
 * Strategy 2: Use Spotlight (mdfind) to find Photoshop.
 */
function checkSpotlight() {
    logger.debug('Searching via Spotlight (mdfind)...');
    try {
        const output = execSync('mdfind "kMDItemCFBundleIdentifier == com.adobe.Photoshop"', { encoding: 'utf-8', timeout: 10000 }).trim();
        if (!output)
            return null;
        const paths = output.split('\n').filter(p => p.length > 0);
        for (const appPath of paths) {
            if (existsSync(appPath) && isValidPhotoshopApp(appPath)) {
                return buildInfo(appPath);
            }
        }
    }
    catch {
        logger.debug('Spotlight search failed or timed out');
    }
    return null;
}
/**
 * Strategy 3: Scan common installation paths.
 */
function checkCommonPaths() {
    logger.debug('Scanning common Photoshop installation paths...');
    const years = Array.from({ length: 15 }, (_, i) => 2026 - i); // 2026 down to 2012
    const candidates = [];
    for (const year of years) {
        candidates.push(`/Applications/Adobe Photoshop ${year}/Adobe Photoshop ${year}.app`);
        candidates.push(`/Applications/Adobe Photoshop CC ${year}/Adobe Photoshop CC ${year}.app`);
    }
    // Non-year variants
    candidates.push('/Applications/Adobe Photoshop CC/Adobe Photoshop CC.app');
    candidates.push('/Applications/Adobe Photoshop/Adobe Photoshop.app');
    // Some installs put the .app directly in /Applications
    for (const year of years) {
        candidates.push(`/Applications/Adobe Photoshop ${year}.app`);
        candidates.push(`/Applications/Adobe Photoshop CC ${year}.app`);
    }
    candidates.push('/Applications/Adobe Photoshop.app');
    candidates.push('/Applications/Adobe Photoshop CC.app');
    for (const appPath of candidates) {
        if (existsSync(appPath) && isValidPhotoshopApp(appPath)) {
            return buildInfo(appPath);
        }
    }
    return null;
}
/**
 * Detect Photoshop on macOS using multiple strategies in priority order.
 */
export function detectPhotoshopMacOS() {
    logger.debug('Starting macOS Photoshop detection...');
    // Strategy 1: Environment variable (highest priority — user explicit)
    const fromEnv = checkEnvVar();
    if (fromEnv)
        return fromEnv;
    // Strategy 2: Spotlight (fast, reliable)
    const fromSpotlight = checkSpotlight();
    if (fromSpotlight)
        return fromSpotlight;
    // Strategy 3: Common paths (fallback)
    const fromPaths = checkCommonPaths();
    if (fromPaths)
        return fromPaths;
    logger.warn('No Photoshop installation found on macOS');
    return null;
}
//# sourceMappingURL=macos-detector.js.map