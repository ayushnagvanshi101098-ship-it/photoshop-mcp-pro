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
export function samplePixelsScript(layerName) {
    const selectLayerCode = layerName
        ? `
    try {
      var targetLayer = doc.artLayers.getByName(${JSON.stringify(layerName)});
      doc.activeLayer = targetLayer;
    } catch (layerErr) {
      // layer not found — continue with active layer
    }`
        : '';
    return `(function() {
  try {
    var doc = app.activeDocument;
    ${selectLayerCode}

    var w = doc.width.as('px');
    var h = doc.height.as('px');

    // 10% margin so we sample the interior of the image
    var marginX = w * 0.10;
    var marginY = h * 0.10;
    var usableW = w - 2 * marginX;
    var usableH = h - 2 * marginY;

    // 5×5 grid = 25 sample points
    var cols = 5;
    var rows = 5;
    var samples = [];

    for (var row = 0; row < rows; row++) {
      for (var col = 0; col < cols; col++) {
        // Fractional position within the usable area (0 to 1)
        var fx = cols > 1 ? col / (cols - 1) : 0.5;
        var fy = rows > 1 ? row / (rows - 1) : 0.5;

        var px = marginX + fx * usableW;
        var py = marginY + fy * usableH;

        // Clamp to valid pixel bounds
        px = Math.min(Math.max(px, 0), w - 1);
        py = Math.min(Math.max(py, 0), h - 1);

        var sampler = doc.colorSamplers.add(
          [new UnitValue(px, 'px'), new UnitValue(py, 'px')]
        );

        var c = sampler.color;
        samples.push({
          r: Math.round(c.rgb.red),
          g: Math.round(c.rgb.green),
          b: Math.round(c.rgb.blue)
        });
      }
    }

    return JSON.stringify(samples);
  } catch (err) {
    return JSON.stringify({ error: String(err) });
  } finally {
    try {
      app.activeDocument.colorSamplers.removeAll();
    } catch (cleanErr) {
      // ignore cleanup errors
    }
  }
})();`;
}
//# sourceMappingURL=palette.js.map