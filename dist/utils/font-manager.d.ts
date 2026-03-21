/**
 * Font manager — install fonts from Google Fonts, check installation status.
 * Uses execFileSync with array args only; never execSync with string interpolation.
 */
/**
 * Validate that a font name contains only alphanumeric characters and spaces.
 * Rejects anything with special characters to prevent injection attacks.
 */
export declare function validateFontName(name: string): boolean;
/**
 * List all .ttf and .otf font files installed in the platform font directory.
 */
export declare function listInstalledFonts(): string[];
/**
 * Check whether a specific font family is already installed.
 * Matching is case-insensitive and ignores weight/style suffixes (e.g. "-Bold").
 *
 * @returns `{ installed: boolean, files: string[] }` — files contains all
 *   matching font files found on disk.
 */
export declare function checkFontInstalled(fontName: string): {
    installed: boolean;
    files: string[];
};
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
export declare function installFont(fontName: string): {
    success: boolean;
    files: string[];
    message: string;
};
//# sourceMappingURL=font-manager.d.ts.map