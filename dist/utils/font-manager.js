/**
 * Font manager — install fonts from Google Fonts, check installation status.
 * Uses execFileSync with array args only; never execSync with string interpolation.
 */
import { execFileSync } from 'child_process';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { logger } from './logger.js';
// ---------------------------------------------------------------------------
// Platform detection
// ---------------------------------------------------------------------------
const IS_WINDOWS = process.platform === 'win32';
/**
 * Resolve the user-level font installation directory for the current platform.
 */
function getFontDir() {
    if (IS_WINDOWS) {
        const localAppData = process.env['LOCALAPPDATA'];
        if (!localAppData) {
            throw new Error('LOCALAPPDATA environment variable is not set');
        }
        return path.join(localAppData, 'Microsoft', 'Windows', 'Fonts');
    }
    // macOS (and Linux fallback)
    return path.join(os.homedir(), 'Library', 'Fonts');
}
// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------
const FONT_NAME_REGEX = /^[a-zA-Z0-9\s]+$/;
/**
 * Validate that a font name contains only alphanumeric characters and spaces.
 * Rejects anything with special characters to prevent injection attacks.
 */
export function validateFontName(name) {
    return FONT_NAME_REGEX.test(name);
}
// ---------------------------------------------------------------------------
// List installed fonts
// ---------------------------------------------------------------------------
/**
 * Recursively collect all .ttf and .otf files under a directory.
 */
function collectFontFiles(dir) {
    const results = [];
    let entries;
    try {
        entries = fs.readdirSync(dir, { withFileTypes: true });
    }
    catch {
        return results;
    }
    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            results.push(...collectFontFiles(fullPath));
        }
        else if (entry.isFile()) {
            const ext = path.extname(entry.name).toLowerCase();
            if (ext === '.ttf' || ext === '.otf') {
                results.push(fullPath);
            }
        }
    }
    return results;
}
/**
 * List all .ttf and .otf font files installed in the platform font directory.
 */
export function listInstalledFonts() {
    const fontDir = getFontDir();
    logger.debug(`[font-manager] listing fonts in: ${fontDir}`);
    return collectFontFiles(fontDir);
}
// ---------------------------------------------------------------------------
// Check font installed
// ---------------------------------------------------------------------------
/**
 * Check whether a specific font family is already installed.
 * Matching is case-insensitive and ignores weight/style suffixes (e.g. "-Bold").
 *
 * @returns `{ installed: boolean, files: string[] }` — files contains all
 *   matching font files found on disk.
 */
export function checkFontInstalled(fontName) {
    const fontDir = getFontDir();
    const allFiles = collectFontFiles(fontDir);
    // Normalise: "Open Sans" → "opensans", then match against basename without
    // extension and common weight/style suffixes.
    const normalised = fontName.toLowerCase().replace(/\s+/g, '');
    const matched = allFiles.filter((filePath) => {
        const base = path.basename(filePath, path.extname(filePath))
            .toLowerCase()
            .replace(/[-_]/g, '')
            // strip trailing weight/style words
            .replace(/(thin|extralight|light|regular|medium|semibold|bold|extrabold|black|italic|oblique)+$/, '');
        return base.startsWith(normalised) || base === normalised;
    });
    logger.debug(`[font-manager] checkFontInstalled("${fontName}"): ${matched.length} file(s) found`);
    return { installed: matched.length > 0, files: matched };
}
// ---------------------------------------------------------------------------
// Install font
// ---------------------------------------------------------------------------
/**
 * Download a Google Fonts family, unzip it, and copy all font files into the
 * platform font directory.
 *
 * Steps:
 * 1. Validate font name.
 * 2. Return early if already installed.
 * 3. Download zip via curl.
 * 4. Unzip (macOS: `unzip`; Windows: PowerShell `Expand-Archive`).
 * 5. Copy .ttf/.otf files to font dir.
 * 6. Clean up temp dir in a finally block.
 */
export function installFont(fontName) {
    // Step 1 — validate
    if (!validateFontName(fontName)) {
        return {
            success: false,
            files: [],
            message: `Invalid font name "${fontName}". Only alphanumeric characters and spaces are allowed.`,
        };
    }
    // Step 2 — already installed?
    const existing = checkFontInstalled(fontName);
    if (existing.installed) {
        logger.info(`[font-manager] "${fontName}" is already installed (${existing.files.length} file(s))`);
        return {
            success: true,
            files: existing.files,
            message: `Font "${fontName}" is already installed.`,
        };
    }
    const fontDir = getFontDir();
    // Ensure font directory exists
    fs.mkdirSync(fontDir, { recursive: true });
    // Create a temp working directory
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'font-install-'));
    const zipPath = path.join(tmpDir, 'font.zip');
    const extractDir = path.join(tmpDir, 'extracted');
    try {
        // Step 3 — download
        const encoded = encodeURIComponent(fontName);
        const url = `https://fonts.google.com/download?family=${encoded}`;
        logger.info(`[font-manager] downloading "${fontName}" from ${url}`);
        try {
            execFileSync('curl', ['-sL', '-o', zipPath, url]);
        }
        catch (err) {
            throw new Error(`curl download failed: ${String(err)}`);
        }
        // Verify the zip is non-empty / a valid zip (basic size check)
        const zipStat = fs.statSync(zipPath);
        if (zipStat.size < 100) {
            throw new Error(`Downloaded file is too small (${zipStat.size} bytes). The font family "${fontName}" may not exist on Google Fonts.`);
        }
        fs.mkdirSync(extractDir, { recursive: true });
        // Step 4 — unzip
        if (IS_WINDOWS) {
            logger.debug('[font-manager] extracting with PowerShell Expand-Archive');
            execFileSync('powershell', [
                '-NoProfile',
                '-NonInteractive',
                '-Command',
                `Expand-Archive -Path '${zipPath}' -DestinationPath '${extractDir}' -Force`,
            ]);
        }
        else {
            logger.debug('[font-manager] extracting with unzip');
            execFileSync('unzip', ['-q', '-o', zipPath, '-d', extractDir]);
        }
        // Step 5 — copy font files to font dir
        const extractedFonts = collectFontFiles(extractDir);
        if (extractedFonts.length === 0) {
            throw new Error('No .ttf or .otf files found in the downloaded zip.');
        }
        const installedFiles = [];
        for (const src of extractedFonts) {
            const dest = path.join(fontDir, path.basename(src));
            fs.copyFileSync(src, dest);
            installedFiles.push(dest);
            logger.debug(`[font-manager] installed: ${dest}`);
        }
        logger.info(`[font-manager] installed ${installedFiles.length} font file(s) for "${fontName}"`);
        return {
            success: true,
            files: installedFiles,
            message: `Successfully installed ${installedFiles.length} font file(s) for "${fontName}".`,
        };
    }
    catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        logger.error(`[font-manager] failed to install "${fontName}": ${message}`);
        return { success: false, files: [], message };
    }
    finally {
        // Step 6 — clean up temp files
        try {
            fs.rmSync(tmpDir, { recursive: true, force: true });
            logger.debug(`[font-manager] cleaned up temp dir: ${tmpDir}`);
        }
        catch (cleanErr) {
            logger.warn(`[font-manager] could not clean up temp dir ${tmpDir}: ${String(cleanErr)}`);
        }
    }
}
//# sourceMappingURL=font-manager.js.map