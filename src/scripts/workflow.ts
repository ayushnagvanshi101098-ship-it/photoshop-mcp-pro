/**
 * Workflow script generators.
 * Returns ExtendScript for high-level design creation, batch operations, and visual review.
 */

// Preset dimensions matching the tool definitions
const PRESETS: Record<string, { width: number; height: number; resolution: number }> = {
  'instagram-post': { width: 1080, height: 1080, resolution: 72 },
  'instagram-story': { width: 1080, height: 1920, resolution: 72 },
  'linkedin-post': { width: 1200, height: 627, resolution: 72 },
  'linkedin-banner': { width: 1584, height: 396, resolution: 72 },
  'youtube-thumbnail': { width: 1280, height: 720, resolution: 72 },
  'twitter-post': { width: 1200, height: 675, resolution: 72 },
  'facebook-cover': { width: 820, height: 312, resolution: 72 },
  'a4-print': { width: 2480, height: 3508, resolution: 300 },
  'a4-landscape': { width: 3508, height: 2480, resolution: 300 },
  'poster-18x24': { width: 5400, height: 7200, resolution: 300 },
  'business-card': { width: 1050, height: 600, resolution: 300 },
};

interface BackgroundDef {
  type: 'solid' | 'gradient' | 'image';
  color?: { r: number; g: number; b: number };
  gradient?: {
    color1: { r: number; g: number; b: number };
    color2: { r: number; g: number; b: number };
    angle?: number;
  };
  imagePath?: string;
}

interface TextLayerDef {
  type: 'text';
  text: string;
  x: number;
  y: number;
  fontSize: number;
  fontName?: string;
  color?: { r: number; g: number; b: number };
  alignment?: 'left' | 'center' | 'right';
}

interface ImageLayerDef {
  type: 'image';
  filePath: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
}

interface ShapeLayerDef {
  type: 'shape';
  shape: 'rectangle' | 'ellipse' | 'rounded-rectangle';
  x: number;
  y: number;
  width: number;
  height: number;
  fill?: { r: number; g: number; b: number };
  cornerRadius?: number;
}

type LayerDef = TextLayerDef | ImageLayerDef | ShapeLayerDef;

interface CreateDesignOptions {
  preset: string;
  background: BackgroundDef;
  layers: LayerDef[];
  guides?: string;
}

interface BatchOperationsOptions {
  operations: Array<{ tool: string; args: Record<string, unknown> }>;
}

function escapeString(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '\\r');
}

export function createDesignScript(opts: CreateDesignOptions): string {
  const { preset, background, layers, guides } = opts;
  const p = PRESETS[preset] ?? { width: 1920, height: 1080, resolution: 72 };

  // Build background code
  let bgCode = '';
  if (background.type === 'solid' && background.color) {
    bgCode = `
  // Solid background
  var bgColor = new SolidColor();
  bgColor.rgb.red = ${background.color.r};
  bgColor.rgb.green = ${background.color.g};
  bgColor.rgb.blue = ${background.color.b};
  var bgLayer = doc.artLayers[doc.artLayers.length - 1];
  doc.activeLayer = bgLayer;
  doc.selection.selectAll();
  doc.selection.fill(bgColor);
  doc.selection.deselect();
  bgLayer.name = "Background";
`;
  } else if (background.type === 'gradient' && background.gradient) {
    const g = background.gradient;
    const angle = g.angle ?? 90;
    bgCode = `
  // Gradient background
  var bgLayer = doc.artLayers[doc.artLayers.length - 1];
  doc.activeLayer = bgLayer;
  doc.selection.selectAll();

  var gradDesc = new ActionDescriptor();
  gradDesc.putEnumerated(stringIDToTypeID("type"), stringIDToTypeID("gradientType"), stringIDToTypeID("linear"));
  gradDesc.putUnitDouble(stringIDToTypeID("angle"), stringIDToTypeID("angleUnit"), ${angle});

  var gradientDesc = new ActionDescriptor();
  gradientDesc.putEnumerated(stringIDToTypeID("gradientForm"), stringIDToTypeID("gradientForm"), stringIDToTypeID("customStops"));

  var colorList = new ActionList();
  var stop1 = new ActionDescriptor();
  var c1 = new ActionDescriptor();
  c1.putDouble(stringIDToTypeID("red"), ${g.color1.r});
  c1.putDouble(stringIDToTypeID("grain"), ${g.color1.g});
  c1.putDouble(stringIDToTypeID("blue"), ${g.color1.b});
  stop1.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), c1);
  stop1.putInteger(stringIDToTypeID("location"), 0);
  stop1.putInteger(stringIDToTypeID("midpoint"), 50);
  stop1.putEnumerated(stringIDToTypeID("type"), stringIDToTypeID("colorStopType"), stringIDToTypeID("userStop"));
  colorList.putObject(stringIDToTypeID("colorStop"), stop1);

  var stop2 = new ActionDescriptor();
  var c2 = new ActionDescriptor();
  c2.putDouble(stringIDToTypeID("red"), ${g.color2.r});
  c2.putDouble(stringIDToTypeID("grain"), ${g.color2.g});
  c2.putDouble(stringIDToTypeID("blue"), ${g.color2.b});
  stop2.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), c2);
  stop2.putInteger(stringIDToTypeID("location"), 4096);
  stop2.putInteger(stringIDToTypeID("midpoint"), 50);
  stop2.putEnumerated(stringIDToTypeID("type"), stringIDToTypeID("colorStopType"), stringIDToTypeID("userStop"));
  colorList.putObject(stringIDToTypeID("colorStop"), stop2);

  gradientDesc.putList(stringIDToTypeID("colors"), colorList);

  var transList = new ActionList();
  var trans1 = new ActionDescriptor();
  trans1.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), 100);
  trans1.putInteger(stringIDToTypeID("location"), 0);
  trans1.putInteger(stringIDToTypeID("midpoint"), 50);
  transList.putObject(stringIDToTypeID("transferSpec"), trans1);
  var trans2 = new ActionDescriptor();
  trans2.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), 100);
  trans2.putInteger(stringIDToTypeID("location"), 4096);
  trans2.putInteger(stringIDToTypeID("midpoint"), 50);
  transList.putObject(stringIDToTypeID("transferSpec"), trans2);
  gradientDesc.putList(stringIDToTypeID("transparency"), transList);

  gradDesc.putObject(stringIDToTypeID("gradient"), stringIDToTypeID("gradientClassEvent"), gradientDesc);

  executeAction(stringIDToTypeID("gradientClassEvent"), gradDesc, DialogModes.NO);
  doc.selection.deselect();
  bgLayer.name = "Background";
`;
  } else if (background.type === 'image' && background.imagePath) {
    const imgPath = escapeString(background.imagePath);
    bgCode = `
  // Image background
  var imgFile = new File("${imgPath}");
  var placeDesc = new ActionDescriptor();
  placeDesc.putPath(stringIDToTypeID("null"), imgFile);
  placeDesc.putEnumerated(stringIDToTypeID("freeTransformCenterState"), stringIDToTypeID("quadCenterState"), stringIDToTypeID("QCSAverage"));
  executeAction(stringIDToTypeID("placeEvent"), placeDesc, DialogModes.NO);

  // Fit to document
  var bgLayer = doc.activeLayer;
  var bounds = bgLayer.bounds;
  var bw = bounds[2].as("px") - bounds[0].as("px");
  var bh = bounds[3].as("px") - bounds[1].as("px");
  if (bw > 0 && bh > 0) {
    var sx = (doc.width.as("px") / bw) * 100;
    var sy = (doc.height.as("px") / bh) * 100;
    bgLayer.resize(sx, sy, AnchorPosition.TOPLEFT);
    var nb = bgLayer.bounds;
    bgLayer.translate(new UnitValue(-nb[0].as("px"), "px"), new UnitValue(-nb[1].as("px"), "px"));
  }
  bgLayer.name = "Background Image";
`;
  }

  // Build guides code
  let guidesCode = '';
  if (guides === 'rule-of-thirds') {
    guidesCode = `
  var w = doc.width.as("px"); var h = doc.height.as("px");
  doc.guides.add(Direction.VERTICAL, new UnitValue(w/3, "px"));
  doc.guides.add(Direction.VERTICAL, new UnitValue(w*2/3, "px"));
  doc.guides.add(Direction.HORIZONTAL, new UnitValue(h/3, "px"));
  doc.guides.add(Direction.HORIZONTAL, new UnitValue(h*2/3, "px"));
`;
  } else if (guides === 'center') {
    guidesCode = `
  var w = doc.width.as("px"); var h = doc.height.as("px");
  doc.guides.add(Direction.VERTICAL, new UnitValue(w/2, "px"));
  doc.guides.add(Direction.HORIZONTAL, new UnitValue(h/2, "px"));
`;
  } else if (guides === 'golden-ratio') {
    guidesCode = `
  var w = doc.width.as("px"); var h = doc.height.as("px"); var phi = 1.618;
  doc.guides.add(Direction.VERTICAL, new UnitValue(w/phi, "px"));
  doc.guides.add(Direction.VERTICAL, new UnitValue(w - w/phi, "px"));
  doc.guides.add(Direction.HORIZONTAL, new UnitValue(h/phi, "px"));
  doc.guides.add(Direction.HORIZONTAL, new UnitValue(h - h/phi, "px"));
`;
  }

  // Build layer creation code
  let layersCode = '';
  for (let i = 0; i < layers.length; i++) {
    const layerDef = layers[i];

    if (layerDef.type === 'text') {
      const t = layerDef;
      const escapedText = escapeString(t.text);
      const cr = t.color?.r ?? 255;
      const cg = t.color?.g ?? 255;
      const cb = t.color?.b ?? 255;
      const fontName = t.fontName ?? 'ArialMT';
      const alignMap: Record<string, string> = { left: 'left', center: 'center', right: 'right' };
      const alignId = alignMap[t.alignment ?? 'left'] ?? 'left';
      layersCode += `
  // Text layer ${i}
  (function() {
    var txtDesc = new ActionDescriptor();
    var txtRef = new ActionReference();
    txtRef.putClass(stringIDToTypeID("textLayer"));
    txtDesc.putReference(stringIDToTypeID("null"), txtRef);

    var textObj = new ActionDescriptor();
    textObj.putString(stringIDToTypeID("textKey"), "${escapedText}");

    var textStyle = new ActionDescriptor();
    textStyle.putUnitDouble(stringIDToTypeID("size"), stringIDToTypeID("pointsUnit"), ${t.fontSize});
    textStyle.putString(stringIDToTypeID("fontPostScriptName"), "${escapeString(fontName)}");

    var colorDesc = new ActionDescriptor();
    colorDesc.putDouble(stringIDToTypeID("red"), ${cr});
    colorDesc.putDouble(stringIDToTypeID("grain"), ${cg});
    colorDesc.putDouble(stringIDToTypeID("blue"), ${cb});
    textStyle.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), colorDesc);

    var styleList = new ActionList();
    var styleRange = new ActionDescriptor();
    styleRange.putInteger(stringIDToTypeID("from"), 0);
    styleRange.putInteger(stringIDToTypeID("to"), "${escapedText}".length);
    styleRange.putObject(stringIDToTypeID("textStyle"), stringIDToTypeID("textStyle"), textStyle);
    styleList.putObject(stringIDToTypeID("textStyleRange"), styleRange);
    textObj.putList(stringIDToTypeID("textStyleRange"), styleList);

    var paraStyle = new ActionDescriptor();
    paraStyle.putEnumerated(stringIDToTypeID("textAlignment"), stringIDToTypeID("alignmentType"), stringIDToTypeID("${alignId}"));
    var paraList = new ActionList();
    var paraRange = new ActionDescriptor();
    paraRange.putInteger(stringIDToTypeID("from"), 0);
    paraRange.putInteger(stringIDToTypeID("to"), "${escapedText}".length);
    paraRange.putObject(stringIDToTypeID("paragraphStyle"), stringIDToTypeID("paragraphStyle"), paraStyle);
    paraList.putObject(stringIDToTypeID("paragraphStyleRange"), paraRange);
    textObj.putList(stringIDToTypeID("paragraphStyleRange"), paraList);

    // Position
    var clickPt = new ActionDescriptor();
    clickPt.putUnitDouble(stringIDToTypeID("horizontal"), stringIDToTypeID("pixelsUnit"), ${t.x});
    clickPt.putUnitDouble(stringIDToTypeID("vertical"), stringIDToTypeID("pixelsUnit"), ${t.y});
    textObj.putObject(stringIDToTypeID("textClickPoint"), stringIDToTypeID("point"), clickPt);

    txtDesc.putObject(stringIDToTypeID("using"), stringIDToTypeID("textLayer"), textObj);
    executeAction(stringIDToTypeID("make"), txtDesc, DialogModes.NO);
  })();
`;
    } else if (layerDef.type === 'image') {
      const img = layerDef;
      const imgPath = escapeString(img.filePath);
      layersCode += `
  // Image layer ${i}
  (function() {
    var imgFile = new File("${imgPath}");
    var plDesc = new ActionDescriptor();
    plDesc.putPath(stringIDToTypeID("null"), imgFile);
    plDesc.putEnumerated(stringIDToTypeID("freeTransformCenterState"), stringIDToTypeID("quadCenterState"), stringIDToTypeID("QCSAverage"));
    executeAction(stringIDToTypeID("placeEvent"), plDesc, DialogModes.NO);
    var imgLayer = doc.activeLayer;
    ${img.width || img.height ? `
    var bds = imgLayer.bounds;
    var cw = bds[2].as("px") - bds[0].as("px");
    var ch = bds[3].as("px") - bds[1].as("px");
    ${img.width && img.height ? `imgLayer.resize((${img.width}/cw)*100, (${img.height}/ch)*100, AnchorPosition.TOPLEFT);` : img.width ? `var s = (${img.width}/cw)*100; imgLayer.resize(s, s, AnchorPosition.TOPLEFT);` : `var s = (${img.height}/ch)*100; imgLayer.resize(s, s, AnchorPosition.TOPLEFT);`}
    ` : ''}
    ${img.x !== undefined || img.y !== undefined ? `
    var bds2 = imgLayer.bounds;
    imgLayer.translate(new UnitValue(${img.x ?? 0} - bds2[0].as("px"), "px"), new UnitValue(${img.y ?? 0} - bds2[1].as("px"), "px"));
    ` : ''}
  })();
`;
    } else if (layerDef.type === 'shape') {
      const s = layerDef;
      const fr = s.fill?.r ?? 128;
      const fg = s.fill?.g ?? 128;
      const fb = s.fill?.b ?? 128;
      const shapeType = s.shape === 'rounded-rectangle' ? 'roundedRectangle' : s.shape;

      let shapeSpecificCode = '';
      if (s.shape === 'ellipse') {
        shapeSpecificCode = `
    shpBounds.putUnitDouble(stringIDToTypeID("top"), stringIDToTypeID("pixelsUnit"), ${s.y});
    shpBounds.putUnitDouble(stringIDToTypeID("left"), stringIDToTypeID("pixelsUnit"), ${s.x});
    shpBounds.putUnitDouble(stringIDToTypeID("bottom"), stringIDToTypeID("pixelsUnit"), ${s.y + s.height});
    shpBounds.putUnitDouble(stringIDToTypeID("right"), stringIDToTypeID("pixelsUnit"), ${s.x + s.width});
    shpContentDesc.putObject(stringIDToTypeID("shape"), stringIDToTypeID("ellipse"), shpBounds);
`;
      } else {
        shapeSpecificCode = `
    shpBounds.putUnitDouble(stringIDToTypeID("top"), stringIDToTypeID("pixelsUnit"), ${s.y});
    shpBounds.putUnitDouble(stringIDToTypeID("left"), stringIDToTypeID("pixelsUnit"), ${s.x});
    shpBounds.putUnitDouble(stringIDToTypeID("bottom"), stringIDToTypeID("pixelsUnit"), ${s.y + s.height});
    shpBounds.putUnitDouble(stringIDToTypeID("right"), stringIDToTypeID("pixelsUnit"), ${s.x + s.width});
    ${s.shape === 'rounded-rectangle' ? `
    shpBounds.putUnitDouble(stringIDToTypeID("topLeft"), stringIDToTypeID("pixelsUnit"), ${s.cornerRadius ?? 10});
    shpBounds.putUnitDouble(stringIDToTypeID("topRight"), stringIDToTypeID("pixelsUnit"), ${s.cornerRadius ?? 10});
    shpBounds.putUnitDouble(stringIDToTypeID("bottomLeft"), stringIDToTypeID("pixelsUnit"), ${s.cornerRadius ?? 10});
    shpBounds.putUnitDouble(stringIDToTypeID("bottomRight"), stringIDToTypeID("pixelsUnit"), ${s.cornerRadius ?? 10});
    ` : ''}
    shpContentDesc.putObject(stringIDToTypeID("shape"), stringIDToTypeID("${shapeType}"), shpBounds);
`;
      }

      layersCode += `
  // Shape layer ${i}
  (function() {
    var shpDesc = new ActionDescriptor();
    var shpRef = new ActionReference();
    shpRef.putClass(stringIDToTypeID("contentLayer"));
    shpDesc.putReference(stringIDToTypeID("null"), shpRef);

    var shpContentDesc = new ActionDescriptor();
    var shpTypeDesc = new ActionDescriptor();

    var shpFillColor = new ActionDescriptor();
    shpFillColor.putDouble(stringIDToTypeID("red"), ${fr});
    shpFillColor.putDouble(stringIDToTypeID("grain"), ${fg});
    shpFillColor.putDouble(stringIDToTypeID("blue"), ${fb});
    shpTypeDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), shpFillColor);
    shpContentDesc.putObject(stringIDToTypeID("type"), stringIDToTypeID("solidColorLayer"), shpTypeDesc);

    var shpBounds = new ActionDescriptor();
    ${shapeSpecificCode}

    shpDesc.putObject(stringIDToTypeID("using"), stringIDToTypeID("contentLayer"), shpContentDesc);
    executeAction(stringIDToTypeID("make"), shpDesc, DialogModes.NO);
  })();
`;
    }
  }

  return `
(function() {
  // Create document
  var doc = app.documents.add(
    new UnitValue(${p.width}, "px"),
    new UnitValue(${p.height}, "px"),
    ${p.resolution},
    "${escapeString(preset)}",
    NewDocumentMode.RGB,
    DocumentFill.WHITE
  );
${bgCode}${guidesCode}${layersCode}
  return JSON.stringify({
    success: true,
    preset: "${preset}",
    width: ${p.width},
    height: ${p.height},
    layersCreated: ${layers.length}
  });
})();
`;
}

export function batchOperationsScript(opts: BatchOperationsOptions): string {
  // Batch operations generates a combined script that runs operations in sequence.
  // Since we can't dynamically resolve tool scripts at runtime in ExtendScript,
  // we serialize the operations info and return it for the caller to handle.
  const opsJson = JSON.stringify(opts.operations);

  return `
(function() {
  // Batch operations — each operation is logged
  var results = [];
  var operations = ${opsJson};

  for (var i = 0; i < operations.length; i++) {
    results.push({
      index: i,
      tool: operations[i].tool,
      args: operations[i].args,
      status: "queued"
    });
  }

  return JSON.stringify({
    success: true,
    message: "Batch operations received. " + operations.length + " operations queued.",
    operations: results
  });
})();
`;
}

export function reviewScript(): string {
  return `
(function() {
  var doc = app.activeDocument;
  var result = {};

  // Export a temporary PNG for screenshot
  var tmpFolder = Folder.temp;
  var tmpFile = new File(tmpFolder.fsName + "/ps_mcp_review_" + (new Date()).getTime() + ".png");

  // Duplicate, flatten, and export
  var dupDoc = doc.duplicate("_review_tmp");
  dupDoc.flatten();
  var pngOpts = new PNGSaveOptions();
  pngOpts.compression = 9;
  pngOpts.interlaced = false;

  // Resize if larger than 1200px on any side for performance
  var w = dupDoc.width.as("px");
  var h = dupDoc.height.as("px");
  if (w > 1200 || h > 1200) {
    var scale = Math.min(1200 / w, 1200 / h);
    dupDoc.resizeImage(
      new UnitValue(w * scale, "px"),
      new UnitValue(h * scale, "px"),
      dupDoc.resolution,
      ResampleMethod.BICUBIC
    );
  }

  dupDoc.saveAs(tmpFile, pngOpts, true, Extension.LOWERCASE);
  dupDoc.close(SaveOptions.DONOTSAVECHANGES);

  // Read the file as base64
  tmpFile.open("r");
  tmpFile.encoding = "BINARY";
  var raw = tmpFile.read();
  tmpFile.close();

  // Base64 encode
  var base64Chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  var b64 = "";
  for (var i = 0; i < raw.length; i += 3) {
    var b0 = raw.charCodeAt(i) & 0xFF;
    var b1 = (i + 1 < raw.length) ? raw.charCodeAt(i + 1) & 0xFF : 0;
    var b2 = (i + 2 < raw.length) ? raw.charCodeAt(i + 2) & 0xFF : 0;

    b64 += base64Chars.charAt(b0 >> 2);
    b64 += base64Chars.charAt(((b0 & 3) << 4) | (b1 >> 4));
    b64 += (i + 1 < raw.length) ? base64Chars.charAt(((b1 & 15) << 2) | (b2 >> 6)) : "=";
    b64 += (i + 2 < raw.length) ? base64Chars.charAt(b2 & 63) : "=";
  }

  result.screenshot = b64;

  // Cleanup temp file
  tmpFile.remove();

  // Gather context info
  var colorModeMap = {
    "DocumentMode.RGB": "RGB",
    "DocumentMode.CMYK": "CMYK",
    "DocumentMode.GRAYSCALE": "Grayscale"
  };

  var layers = [];
  for (var j = 0; j < doc.layers.length; j++) {
    layers.push({
      name: doc.layers[j].name,
      visible: doc.layers[j].visible,
      opacity: doc.layers[j].opacity
    });
  }

  result.context = {
    name: doc.name,
    width: doc.width.as("px"),
    height: doc.height.as("px"),
    resolution: doc.resolution,
    colorMode: colorModeMap[String(doc.mode)] || String(doc.mode),
    layerCount: doc.layers.length,
    layers: layers,
    activeLayer: doc.activeLayer.name
  };

  return JSON.stringify(result);
})();
`;
}
