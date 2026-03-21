/**
 * Color script generators.
 * Each function returns ExtendScript for foreground/background color management.
 */
interface ColorActionOptions {
    action: 'set-foreground' | 'set-background' | 'swap' | 'sample-pixel';
    color?: {
        r: number;
        g: number;
        b: number;
    };
    x?: number;
    y?: number;
}
export declare function colorActionScript(opts: ColorActionOptions): string;
export {};
//# sourceMappingURL=color.d.ts.map