/**
 * Text layer script generators.
 * Each function returns ExtendScript for creating or modifying text layers.
 * Uses DOM API for reliable cross-version compatibility.
 */

export function createPointTextScript(
  text: string,
  x: number,
  y: number,
  fontSize: number,
  fontName: string,
  r: number,
  g: number,
  b: number,
  alignment: string = "LEFT"
): string {
  const escapedText = text.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\n/g, "\\n").replace(/\r/g, "\\r");
  const alignMap: Record<string, string> = {
    LEFT: "Justification.LEFT",
    CENTER: "Justification.CENTER",
    RIGHT: "Justification.RIGHT",
    FULLYJUSTIFIED: "Justification.FULLYJUSTIFIED",
  };
  const justification = alignMap[alignment] || "Justification.LEFT";

  return `
(function() {
  var doc = app.activeDocument;
  var layer = doc.artLayers.add();
  layer.kind = LayerKind.TEXT;
  var ti = layer.textItem;
  ti.kind = TextType.POINTTEXT;
  ti.contents = '${escapedText}';
  ti.size = new UnitValue(${fontSize}, "pt");
  ti.position = [new UnitValue(${x}, "px"), new UnitValue(${y}, "px")];
  ti.font = "${fontName}";
  ti.justification = ${justification};
  var c = new SolidColor();
  c.rgb.red = ${r};
  c.rgb.green = ${g};
  c.rgb.blue = ${b};
  ti.color = c;
  return JSON.stringify({
    success: true,
    layer: layer.name,
    type: "point",
    position: { x: ${x}, y: ${y} },
    fontSize: ${fontSize},
    font: "${fontName}"
  });
})();
`;
}

export function createAreaTextScript(
  text: string,
  x: number,
  y: number,
  width: number,
  height: number,
  fontSize: number,
  fontName: string,
  r: number,
  g: number,
  b: number,
  alignment: string = "LEFT",
  leading?: number
): string {
  const escapedText = text.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\n/g, "\\n").replace(/\r/g, "\\r");
  const alignMap: Record<string, string> = {
    LEFT: "Justification.LEFT",
    CENTER: "Justification.CENTER",
    RIGHT: "Justification.RIGHT",
    FULLYJUSTIFIED: "Justification.FULLYJUSTIFIED",
  };
  const justification = alignMap[alignment] || "Justification.LEFT";
  const leadingBlock = leading !== undefined
    ? `ti.leading = new UnitValue(${leading}, "pt");
  ti.useAutoLeading = false;`
    : "";

  return `
(function() {
  var doc = app.activeDocument;
  var layer = doc.artLayers.add();
  layer.kind = LayerKind.TEXT;
  var ti = layer.textItem;
  ti.kind = TextType.PARAGRAPHTEXT;
  ti.contents = '${escapedText}';
  ti.size = new UnitValue(${fontSize}, "pt");
  ti.position = [new UnitValue(${x}, "px"), new UnitValue(${y}, "px")];
  ti.width = new UnitValue(${width}, "px");
  ti.height = new UnitValue(${height}, "px");
  ti.font = "${fontName}";
  ti.justification = ${justification};
  ${leadingBlock}
  var c = new SolidColor();
  c.rgb.red = ${r};
  c.rgb.green = ${g};
  c.rgb.blue = ${b};
  ti.color = c;
  return JSON.stringify({
    success: true,
    layer: layer.name,
    type: "area",
    position: { x: ${x}, y: ${y} },
    dimensions: { width: ${width}, height: ${height} },
    fontSize: ${fontSize},
    font: "${fontName}"
  });
})();
`;
}

export function setTextPropertiesScript(
  tracking?: number,
  leading?: number,
  useAutoLeading?: boolean,
  capitalization?: string,
  antiAlias?: string
): string {
  const parts: string[] = [];
  if (tracking !== undefined) parts.push(`ti.tracking = ${tracking};`);
  if (leading !== undefined) parts.push(`ti.leading = new UnitValue(${leading}, "pt");`);
  if (useAutoLeading !== undefined) parts.push(`ti.useAutoLeading = ${useAutoLeading};`);
  if (capitalization !== undefined) {
    const capMap: Record<string, string> = {
      normal: "TextCase.NORMAL",
      allCaps: "TextCase.ALLCAPS",
      smallCaps: "TextCase.SMALLCAPS",
    };
    parts.push(`ti.capitalization = ${capMap[capitalization] || "TextCase.NORMAL"};`);
  }
  if (antiAlias !== undefined) {
    const aaMap: Record<string, string> = {
      none: "AntiAlias.NONE",
      sharp: "AntiAlias.SHARP",
      crisp: "AntiAlias.CRISP",
      strong: "AntiAlias.STRONG",
      smooth: "AntiAlias.SMOOTH",
    };
    parts.push(`ti.antiAliasMethod = ${aaMap[antiAlias] || "AntiAlias.SHARP"};`);
  }

  return `
(function() {
  var layer = app.activeDocument.activeLayer;
  if (String(layer.kind) !== "LayerKind.TEXT") {
    return JSON.stringify({ error: "Active layer is not a text layer" });
  }
  var ti = layer.textItem;
  ${parts.join("\n  ")}
  return JSON.stringify({ success: true, layer: layer.name });
})();
`;
}

export function setTextWarpScript(
  warpStyle: string,
  bend: number,
  hDistortion: number,
  vDistortion: number
): string {
  // Warp requires Action Descriptors — DOM doesn't expose warp
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putEnumerated(stringIDToTypeID("textLayer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var tkDesc = new ActionDescriptor();

  var warpDesc = new ActionDescriptor();
  warpDesc.putEnumerated(stringIDToTypeID("warpStyle"), stringIDToTypeID("warpStyle"), stringIDToTypeID("${warpStyle}"));
  warpDesc.putDouble(stringIDToTypeID("warpValue"), ${bend});
  warpDesc.putDouble(stringIDToTypeID("warpPerspective"), ${hDistortion});
  warpDesc.putDouble(stringIDToTypeID("warpPerspectiveOther"), ${vDistortion});
  warpDesc.putEnumerated(stringIDToTypeID("warpRotate"), stringIDToTypeID("orientation"), stringIDToTypeID("horizontal"));

  tkDesc.putObject(stringIDToTypeID("warp"), stringIDToTypeID("warp"), warpDesc);

  desc.putObject(stringIDToTypeID("to"), stringIDToTypeID("textLayer"), tkDesc);

  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);
  return JSON.stringify({ success: true, warpStyle: "${warpStyle}", bend: ${bend} });
})();
`;
}

export function updateTextContentScript(text: string): string {
  const escapedText = text.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\n/g, "\\n").replace(/\r/g, "\\r");
  return `
(function() {
  var layer = app.activeDocument.activeLayer;
  if (String(layer.kind) !== "LayerKind.TEXT") {
    return JSON.stringify({ error: "Active layer is not a text layer" });
  }
  layer.textItem.contents = '${escapedText}';
  return JSON.stringify({ success: true, layer: layer.name, text: '${escapedText}' });
})();
`;
}

export function setTextFontScript(fontName: string, fontSize?: number): string {
  const sizeBlock = fontSize !== undefined
    ? `ti.size = new UnitValue(${fontSize}, "pt");`
    : "";

  return `
(function() {
  var layer = app.activeDocument.activeLayer;
  if (String(layer.kind) !== "LayerKind.TEXT") {
    return JSON.stringify({ error: "Active layer is not a text layer" });
  }
  var ti = layer.textItem;
  ti.font = "${fontName}";
  ${sizeBlock}
  return JSON.stringify({ success: true, layer: layer.name, font: "${fontName}" });
})();
`;
}

export function setTextColorScript(r: number, g: number, b: number): string {
  return `
(function() {
  var layer = app.activeDocument.activeLayer;
  if (String(layer.kind) !== "LayerKind.TEXT") {
    return JSON.stringify({ error: "Active layer is not a text layer" });
  }
  var c = new SolidColor();
  c.rgb.red = ${r};
  c.rgb.green = ${g};
  c.rgb.blue = ${b};
  layer.textItem.color = c;
  return JSON.stringify({ success: true, layer: layer.name, color: { r: ${r}, g: ${g}, b: ${b} } });
})();
`;
}

export function setTextAlignmentScript(alignment: string): string {
  const alignMap: Record<string, string> = {
    LEFT: "Justification.LEFT",
    CENTER: "Justification.CENTER",
    RIGHT: "Justification.RIGHT",
    FULLYJUSTIFIED: "Justification.FULLYJUSTIFIED",
  };
  const justification = alignMap[alignment] || "Justification.LEFT";

  return `
(function() {
  var layer = app.activeDocument.activeLayer;
  if (String(layer.kind) !== "LayerKind.TEXT") {
    return JSON.stringify({ error: "Active layer is not a text layer" });
  }
  layer.textItem.justification = ${justification};
  return JSON.stringify({ success: true, layer: layer.name, alignment: "${alignment}" });
})();
`;
}
