/**
 * Style script generators.
 * Returns ExtendScript for setting layer properties (opacity, blend mode, fill opacity).
 */
interface LayerPropertiesOptions {
    opacity?: number;
    blendMode?: string;
    fillOpacity?: number;
}
export declare function setLayerPropertiesScript(opts: LayerPropertiesOptions): string;
export {};
//# sourceMappingURL=style.d.ts.map