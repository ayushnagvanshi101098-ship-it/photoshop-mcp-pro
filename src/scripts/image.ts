/**
 * Image script generators.
 * Returns ExtendScript for placing images and resizing canvas/image.
 */

interface PlaceImageOptions {
  filePath: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  asSmartObject: boolean;
}

interface ResizeOptions {
  action: 'canvas' | 'image';
  width: number;
  height: number;
  resampleMethod?: string;
}

export function placeImageScript(opts: PlaceImageOptions): string {
  const { filePath, x, y, width, height, asSmartObject } = opts;
  const escapedPath = filePath.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

  return `
(function() {
  var doc = app.activeDocument;
  var f = new File("${escapedPath}");
  if (!f.exists) {
    return JSON.stringify({ error: "File not found: ${escapedPath}" });
  }

  // Place the file using Action Descriptor for smart object support
  var desc = new ActionDescriptor();
  desc.putPath(stringIDToTypeID("null"), f);
  desc.putEnumerated(stringIDToTypeID("freeTransformCenterState"), stringIDToTypeID("quadCenterState"), stringIDToTypeID("QCSAverage"));
  ${asSmartObject ? '' : '// Not placing as smart object — will rasterize after'}

  var offsetDesc = new ActionDescriptor();
  offsetDesc.putUnitDouble(stringIDToTypeID("horizontal"), stringIDToTypeID("pixelsUnit"), 0);
  offsetDesc.putUnitDouble(stringIDToTypeID("vertical"), stringIDToTypeID("pixelsUnit"), 0);
  desc.putObject(stringIDToTypeID("offset"), stringIDToTypeID("offset"), offsetDesc);

  executeAction(stringIDToTypeID("placeEvent"), desc, DialogModes.NO);

  var layer = doc.activeLayer;
${width || height ? `
  // Resize placed image
  var bounds = layer.bounds;
  var curW = bounds[2].as("px") - bounds[0].as("px");
  var curH = bounds[3].as("px") - bounds[1].as("px");
  var scaleX = ${width ? `(${width} / curW) * 100` : height ? '((' + height + ' / curH) * 100)' : '100'};
  var scaleY = ${height ? `(${height} / curH) * 100` : width ? '((' + width + ' / curW) * 100)' : '100'};
  layer.resize(scaleX, scaleY, AnchorPosition.TOPLEFT);
` : ''}
${(x !== undefined || y !== undefined) ? `
  // Position the layer
  var bounds = layer.bounds;
  var curX = bounds[0].as("px");
  var curY = bounds[1].as("px");
  layer.translate(new UnitValue(${x ?? 0} - curX, "px"), new UnitValue(${y ?? 0} - curY, "px"));
` : ''}
${!asSmartObject ? `
  // Rasterize the layer
  layer.rasterize(RasterizeType.ENTIRELAYER);
` : ''}
  return JSON.stringify({
    success: true,
    layerName: layer.name,
    isSmartObject: ${asSmartObject},
    bounds: {
      left: layer.bounds[0].as("px"),
      top: layer.bounds[1].as("px"),
      right: layer.bounds[2].as("px"),
      bottom: layer.bounds[3].as("px")
    }
  });
})();
`;
}

export function resizeScript(opts: ResizeOptions): string {
  const { action, width, height, resampleMethod } = opts;

  const resampleMap: Record<string, string> = {
    bicubic: 'ResampleMethod.BICUBIC',
    bilinear: 'ResampleMethod.BILINEAR',
    'nearest-neighbor': 'ResampleMethod.NEARESTNEIGHBOR',
  };
  const resample = resampleMap[resampleMethod ?? 'bicubic'] ?? 'ResampleMethod.BICUBIC';

  if (action === 'canvas') {
    return `
(function() {
  var doc = app.activeDocument;
  doc.resizeCanvas(new UnitValue(${width}, "px"), new UnitValue(${height}, "px"), AnchorPosition.MIDDLECENTER);
  return JSON.stringify({
    success: true,
    action: "canvas",
    width: doc.width.as("px"),
    height: doc.height.as("px")
  });
})();
`;
  }

  return `
(function() {
  var doc = app.activeDocument;
  doc.resizeImage(
    new UnitValue(${width}, "px"),
    new UnitValue(${height}, "px"),
    doc.resolution,
    ${resample}
  );
  return JSON.stringify({
    success: true,
    action: "image",
    width: doc.width.as("px"),
    height: doc.height.as("px"),
    resampleMethod: "${resampleMethod ?? 'bicubic'}"
  });
})();
`;
}
