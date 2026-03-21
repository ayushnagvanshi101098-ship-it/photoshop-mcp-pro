/**
 * Palette script generators.
 * Generates ExtendScript for sampling pixel colors from a Photoshop document.
 */
/**
 * Returns ExtendScript that samples a 5×5 grid of pixels (25 points) from the
 * active document (or a named layer) and returns a JSON array of {r, g, b} objects.
 *
 * Grid positions are evenly distributed with a 10% margin from the edges so
 * that sampled colors represent the interior of the image rather than borders.
 *
 * @param layerName  Optional layer name to activate before sampling. If omitted
 *                   the currently active layer is used.
 */
export declare function samplePixelsScript(layerName?: string): string;
//# sourceMappingURL=palette.d.ts.map