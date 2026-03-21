/**
 * Document script generators.
 * Each function returns ExtendScript for document creation, inspection, and saving.
 */

interface CreateDocumentOptions {
  width: number;
  height: number;
  resolution: number;
  colorMode: string;
  name: string;
  backgroundColor?: { r: number; g: number; b: number };
  guides?: string;
}

interface SaveDocumentOptions {
  path: string;
  format: 'PSD' | 'JPEG' | 'PNG';
  quality?: number;
}

export function createDocumentScript(opts: CreateDocumentOptions): string {
  const { width, height, resolution, colorMode, name, backgroundColor, guides } = opts;

  const colorModeMap: Record<string, string> = {
    RGB: 'NewDocumentMode.RGB',
    CMYK: 'NewDocumentMode.CMYK',
    Grayscale: 'NewDocumentMode.GRAYSCALE',
  };
  const mode = colorModeMap[colorMode] || 'NewDocumentMode.RGB';
  const escapedName = name.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

  let bgFill = '';
  if (backgroundColor) {
    bgFill = `
  // Fill background
  var bgColor = new SolidColor();
  bgColor.rgb.red = ${backgroundColor.r};
  bgColor.rgb.green = ${backgroundColor.g};
  bgColor.rgb.blue = ${backgroundColor.b};
  doc.selection.selectAll();
  doc.selection.fill(bgColor);
  doc.selection.deselect();
`;
  }

  let guidesCode = '';
  if (guides === 'rule-of-thirds') {
    guidesCode = `
  // Rule of thirds guides
  var w = doc.width.as("px");
  var h = doc.height.as("px");
  doc.guides.add(Direction.VERTICAL, new UnitValue(w / 3, "px"));
  doc.guides.add(Direction.VERTICAL, new UnitValue(w * 2 / 3, "px"));
  doc.guides.add(Direction.HORIZONTAL, new UnitValue(h / 3, "px"));
  doc.guides.add(Direction.HORIZONTAL, new UnitValue(h * 2 / 3, "px"));
`;
  } else if (guides === 'center') {
    guidesCode = `
  // Center guides
  var w = doc.width.as("px");
  var h = doc.height.as("px");
  doc.guides.add(Direction.VERTICAL, new UnitValue(w / 2, "px"));
  doc.guides.add(Direction.HORIZONTAL, new UnitValue(h / 2, "px"));
`;
  } else if (guides === 'golden-ratio') {
    guidesCode = `
  // Golden ratio guides
  var w = doc.width.as("px");
  var h = doc.height.as("px");
  var phi = 1.618;
  doc.guides.add(Direction.VERTICAL, new UnitValue(w / phi, "px"));
  doc.guides.add(Direction.VERTICAL, new UnitValue(w - w / phi, "px"));
  doc.guides.add(Direction.HORIZONTAL, new UnitValue(h / phi, "px"));
  doc.guides.add(Direction.HORIZONTAL, new UnitValue(h - h / phi, "px"));
`;
  }

  return `
(function() {
  var doc = app.documents.add(
    new UnitValue(${width}, "px"),
    new UnitValue(${height}, "px"),
    ${resolution},
    "${escapedName}",
    ${mode},
    DocumentFill.WHITE
  );
${bgFill}${guidesCode}
  return JSON.stringify({
    success: true,
    document: {
      name: doc.name,
      width: ${width},
      height: ${height},
      resolution: ${resolution},
      colorMode: "${colorMode}"
    }
  });
})();
`;
}

export function getDocumentInfoScript(): string {
  return `
(function() {
  if (app.documents.length === 0) {
    return JSON.stringify({ error: "No document open" });
  }
  var doc = app.activeDocument;

  var colorModeMap = {
    "DocumentMode.RGB": "RGB",
    "DocumentMode.CMYK": "CMYK",
    "DocumentMode.GRAYSCALE": "Grayscale",
    "DocumentMode.LAB": "Lab",
    "DocumentMode.BITMAP": "Bitmap",
    "DocumentMode.INDEXEDCOLOR": "IndexedColor"
  };

  var hasSelection = false;
  try {
    var sb = doc.selection.bounds;
    hasSelection = true;
  } catch (e) {}

  var layers = [];
  for (var i = 0; i < doc.layers.length; i++) {
    layers.push({
      name: doc.layers[i].name,
      visible: doc.layers[i].visible,
      opacity: doc.layers[i].opacity
    });
  }

  return JSON.stringify({
    name: doc.name,
    width: doc.width.as("px"),
    height: doc.height.as("px"),
    resolution: doc.resolution,
    colorMode: colorModeMap[String(doc.mode)] || String(doc.mode),
    layerCount: doc.layers.length,
    layers: layers,
    hasSelection: hasSelection,
    activeLayer: doc.activeLayer.name,
    saved: doc.saved,
    path: (function() { try { return doc.saved ? doc.path.fsName : null; } catch(e) { return null; } })()
  });
})();
`;
}

export function saveDocumentScript(opts: SaveDocumentOptions): string {
  const { path, format, quality } = opts;
  const escapedPath = path.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

  switch (format) {
    case 'PSD':
      return `
(function() {
  var f = new File("${escapedPath}");
  var opts = new PhotoshopSaveOptions();
  opts.layers = true;
  opts.embedColorProfile = true;
  app.activeDocument.saveAs(f, opts, true, Extension.LOWERCASE);
  return JSON.stringify({ success: true, path: "${escapedPath}", format: "PSD" });
})();
`;

    case 'JPEG':
      return `
(function() {
  var f = new File("${escapedPath}");
  var opts = new JPEGSaveOptions();
  opts.quality = ${quality ?? 10};
  opts.embedColorProfile = true;
  opts.formatOptions = FormatOptions.PROGRESSIVE;
  app.activeDocument.saveAs(f, opts, true, Extension.LOWERCASE);
  return JSON.stringify({ success: true, path: "${escapedPath}", format: "JPEG", quality: ${quality ?? 10} });
})();
`;

    case 'PNG':
      return `
(function() {
  var f = new File("${escapedPath}");
  var opts = new PNGSaveOptions();
  opts.compression = 6;
  opts.interlaced = false;
  app.activeDocument.saveAs(f, opts, true, Extension.LOWERCASE);
  return JSON.stringify({ success: true, path: "${escapedPath}", format: "PNG" });
})();
`;

    default:
      return `(function() { return JSON.stringify({ error: "Unknown format: ${format}" }); })();`;
  }
}
