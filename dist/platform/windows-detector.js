/**
 * Windows Photoshop detector.
 * Strategy: env var → registry scan → common paths scan.
 */
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { logger } from '../utils/logger.js';
/**
 * Derive a display name from the Photoshop executable path.
 */
function deriveNameFromPath(exePath) {
    // e.g. C:\Program Files\Adobe\Adobe Photoshop 2026\Photoshop.exe
    const parts = exePath.replace(/\\/g, '/').split('/');
    // Find the "Adobe Photoshop XXXX" folder
    const psFolder = parts.find(p => p.toLowerCase().includes('photoshop'));
    return psFolder || 'Adobe Photoshop';
}
/**
 * Try to extract version from Photoshop.exe file properties via PowerShell.
 */
function extractVersion(exePath) {
    try {
        const cmd = `powershell -NoProfile -Command "(Get-Item '${exePath}').VersionInfo.ProductVersion"`;
        const version = execSync(cmd, { encoding: 'utf-8', timeout: 10000 }).trim();
        return version || 'unknown';
    }
    catch {
        logger.debug(`Failed to extract version from ${exePath}`);
        return 'unknown';
    }
}
/**
 * Find the Photoshop.exe within an installation directory.
 */
function findExecutable(dirPath) {
    const candidates = [
        join(dirPath, 'Photoshop.exe'),
        join(dirPath, 'Adobe Photoshop.exe'),
    ];
    for (const candidate of candidates) {
        if (existsSync(candidate))
            return candidate;
    }
    return null;
}
/**
 * Build PhotoshopInfo from a validated executable path.
 */
function buildInfo(exePath) {
    const version = extractVersion(exePath);
    const name = deriveNameFromPath(exePath);
    logger.info(`Found Photoshop: ${name} v${version} at ${exePath}`);
    return { path: exePath, version, name };
}
/**
 * Strategy 1: Check PHOTOSHOP_PATH environment variable.
 */
function checkEnvVar() {
    const envPath = process.env.PHOTOSHOP_PATH;
    if (!envPath)
        return null;
    logger.debug(`Checking PHOTOSHOP_PATH: ${envPath}`);
    // Could be a directory or direct exe path
    if (existsSync(envPath)) {
        if (envPath.toLowerCase().endsWith('.exe')) {
            return buildInfo(envPath);
        }
        const exe = findExecutable(envPath);
        if (exe)
            return buildInfo(exe);
    }
    logger.warn(`PHOTOSHOP_PATH set but invalid: ${envPath}`);
    return null;
}
/**
 * Strategy 2: Scan Windows registry for Photoshop installations.
 */
function checkRegistry() {
    logger.debug('Scanning Windows registry for Photoshop...');
    try {
        // Query the Adobe Photoshop registry key for subkeys (version numbers)
        const regOutput = execSync('reg query "HKLM\\SOFTWARE\\Adobe\\Photoshop" /s 2>nul', { encoding: 'utf-8', timeout: 10000 });
        // Look for ApplicationPath in the output
        const lines = regOutput.split('\n');
        for (const line of lines) {
            const match = line.match(/ApplicationPath\s+REG_SZ\s+(.+)/i);
            if (match) {
                const appPath = match[1].trim();
                if (existsSync(appPath)) {
                    const exe = findExecutable(appPath);
                    if (exe)
                        return buildInfo(exe);
                }
            }
        }
        // Also look for PluginPath or similar — the parent directory
        for (const line of lines) {
            const match = line.match(/PluginPath\s+REG_SZ\s+(.+)/i);
            if (match) {
                const pluginPath = match[1].trim();
                // PluginPath is usually inside the PS install dir
                const parentDir = join(pluginPath, '..');
                if (existsSync(parentDir)) {
                    const exe = findExecutable(parentDir);
                    if (exe)
                        return buildInfo(exe);
                }
            }
        }
    }
    catch {
        logger.debug('Registry scan failed or Photoshop key not found');
    }
    // Also try the 64-bit registry view
    try {
        const regOutput = execSync('reg query "HKLM\\SOFTWARE\\Adobe\\Photoshop" /s /reg:64 2>nul', { encoding: 'utf-8', timeout: 10000 });
        const lines = regOutput.split('\n');
        for (const line of lines) {
            const match = line.match(/ApplicationPath\s+REG_SZ\s+(.+)/i);
            if (match) {
                const appPath = match[1].trim();
                if (existsSync(appPath)) {
                    const exe = findExecutable(appPath);
                    if (exe)
                        return buildInfo(exe);
                }
            }
        }
    }
    catch {
        logger.debug('64-bit registry scan failed');
    }
    return null;
}
/**
 * Strategy 3: Scan common installation paths.
 */
function checkCommonPaths() {
    logger.debug('Scanning common Photoshop installation paths on Windows...');
    const programFiles = process.env.ProgramFiles || 'C:\\Program Files';
    const programFilesX86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
    const roots = [programFiles, programFilesX86];
    const years = Array.from({ length: 15 }, (_, i) => 2026 - i); // 2026 down to 2012
    for (const root of roots) {
        for (const year of years) {
            const candidates = [
                join(root, 'Adobe', `Adobe Photoshop ${year}`),
                join(root, 'Adobe', `Adobe Photoshop CC ${year}`),
            ];
            for (const dir of candidates) {
                if (existsSync(dir)) {
                    const exe = findExecutable(dir);
                    if (exe)
                        return buildInfo(exe);
                }
            }
        }
        // Non-year variants
        const nonYearCandidates = [
            join(root, 'Adobe', 'Adobe Photoshop CC'),
            join(root, 'Adobe', 'Adobe Photoshop'),
        ];
        for (const dir of nonYearCandidates) {
            if (existsSync(dir)) {
                const exe = findExecutable(dir);
                if (exe)
                    return buildInfo(exe);
            }
        }
    }
    return null;
}
/**
 * Detect Photoshop on Windows using multiple strategies in priority order.
 */
export function detectPhotoshopWindows() {
    logger.debug('Starting Windows Photoshop detection...');
    // Strategy 1: Environment variable (highest priority)
    const fromEnv = checkEnvVar();
    if (fromEnv)
        return fromEnv;
    // Strategy 2: Registry (most reliable on Windows)
    const fromRegistry = checkRegistry();
    if (fromRegistry)
        return fromRegistry;
    // Strategy 3: Common paths (fallback)
    const fromPaths = checkCommonPaths();
    if (fromPaths)
        return fromPaths;
    logger.warn('No Photoshop installation found on Windows');
    return null;
}
//# sourceMappingURL=windows-detector.js.map