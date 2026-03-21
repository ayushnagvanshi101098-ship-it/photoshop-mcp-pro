/**
 * Filter script generators.
 * Returns ExtendScript for applying Photoshop filters.
 */
interface FilterOptions {
    type: 'gaussian-blur' | 'motion-blur' | 'sharpen' | 'noise' | 'radial-blur';
    params: {
        radius?: number;
        angle?: number;
        distance?: number;
        amount?: number;
        threshold?: number;
        distribution?: 'uniform' | 'gaussian';
        monochromatic?: boolean;
        method?: 'spin' | 'zoom';
        quality?: 'draft' | 'good' | 'best';
    };
}
export declare function applyFilterScript(opts: FilterOptions): string;
export {};
//# sourceMappingURL=filter.d.ts.map