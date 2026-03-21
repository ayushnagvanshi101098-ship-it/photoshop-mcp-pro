/**
 * Design analysis script generator.
 * Returns ExtendScript that gathers comprehensive design data (layers, colors,
 * text properties, grid color samples) as JSON for automated analysis.
 */
export function gatherDesignDataScript() {
    return `
(function() {
  try {
    if (app.documents.length === 0) return JSON.stringify({error: 'No document open'});
    var doc = app.activeDocument;
    var result = {
      document: {
        width: doc.width.as('px'),
        height: doc.height.as('px'),
        resolution: doc.resolution,
        colorMode: String(doc.mode)
      },
      layers: [],
      colorSamples: []
    };

    // Gather layer data
    for (var i = 0; i < doc.artLayers.length; i++) {
      var layer = doc.artLayers[i];
      if (!layer.visible) continue;
      var info = {
        name: layer.name,
        kind: String(layer.kind),
        bounds: {
          left: layer.bounds[0].as('px'),
          top: layer.bounds[1].as('px'),
          right: layer.bounds[2].as('px'),
          bottom: layer.bounds[3].as('px')
        },
        opacity: layer.opacity
      };

      // Text layer properties
      if (layer.kind == LayerKind.TEXT) {
        try {
          var ti = layer.textItem;
          info.textProperties = {
            font: ti.font,
            size: ti.size.as('pt'),
            color: { r: ti.color.rgb.red, g: ti.color.rgb.green, b: ti.color.rgb.blue },
            tracking: ti.tracking,
            alignment: String(ti.justification)
          };
          try { info.textProperties.leading = ti.leading.as('pt'); } catch(e) { info.textProperties.leading = 'auto'; }
        } catch(e) {}
      }

      // Non-text: sample center pixel for color
      if (layer.kind != LayerKind.TEXT) {
        try {
          var cx = (info.bounds.left + info.bounds.right) / 2;
          var cy = (info.bounds.top + info.bounds.bottom) / 2;
          var sampler = doc.colorSamplers.add([UnitValue(cx, 'px'), UnitValue(cy, 'px')]);
          info.fillColor = {
            r: sampler.color.rgb.red,
            g: sampler.color.rgb.green,
            b: sampler.color.rgb.blue
          };
          doc.colorSamplers.removeAll();
        } catch(e) {}
      }

      result.layers.push(info);
    }

    // 8x8 grid color samples (64 points)
    var cols = 8, rows = 8;
    var margin = 0.05;
    for (var row = 0; row < rows; row++) {
      for (var col = 0; col < cols; col++) {
        var sx = doc.width.as('px') * (margin + (1 - 2*margin) * col / (cols - 1));
        var sy = doc.height.as('px') * (margin + (1 - 2*margin) * row / (rows - 1));
        try {
          var s = doc.colorSamplers.add([UnitValue(sx, 'px'), UnitValue(sy, 'px')]);
          result.colorSamples.push({
            x: Math.round(sx), y: Math.round(sy),
            r: s.color.rgb.red, g: s.color.rgb.green, b: s.color.rgb.blue
          });
          doc.colorSamplers.removeAll();
        } catch(e) {}
      }
    }

    return JSON.stringify(result);
  } catch(e) {
    return JSON.stringify({error: e.message || String(e)});
  }
})();
`;
}
//# sourceMappingURL=analysis.js.map