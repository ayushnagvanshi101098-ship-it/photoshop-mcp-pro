/**
 * Layer script generators.
 * Returns ExtendScript for creating, managing, inspecting, and reordering layers.
 */
interface CreateLayerOptions {
    name?: string;
    type: 'normal' | 'group';
    below?: string;
}
interface ManageLayerOptions {
    action: 'delete' | 'duplicate' | 'merge-visible' | 'flatten' | 'rasterize' | 'group' | 'ungroup' | 'lock' | 'unlock' | 'show' | 'hide';
    layerName?: string;
}
interface ReorderLayerOptions {
    layerName?: string;
    position: 'top' | 'bottom' | 'up' | 'down';
    targetLayer?: string;
}
export declare function createLayerScript(opts: CreateLayerOptions): string;
export declare function manageLayerScript(opts: ManageLayerOptions): string;
export declare function getLayersScript(): string;
export declare function reorderLayerScript(opts: ReorderLayerOptions): string;
export {};
//# sourceMappingURL=layer.d.ts.map