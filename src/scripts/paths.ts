/**
 * Path script generators.
 * Each function returns ExtendScript for creating and manipulating vector paths.
 */

interface PathPoint {
  anchor: [number, number];
  leftDir: [number, number];
  rightDir: [number, number];
  kind: "smooth" | "corner";
}

export function createPathScript(
  points: PathPoint[],
  closed: boolean = true,
  name: string = "Work Path"
): string {
  const escapedName = name.replace(/"/g, '\\"');

  const pointBlocks = points
    .map((pt, i) => {
      const pointKind = pt.kind === "smooth" ? "smooth" : "corner";
      return `
    var pt${i} = new ActionDescriptor();
    var anchor${i} = new ActionDescriptor();
    anchor${i}.putUnitDouble(stringIDToTypeID("horizontal"), stringIDToTypeID("pixelsUnit"), ${pt.anchor[0]});
    anchor${i}.putUnitDouble(stringIDToTypeID("vertical"), stringIDToTypeID("pixelsUnit"), ${pt.anchor[1]});
    pt${i}.putObject(stringIDToTypeID("anchor"), stringIDToTypeID("point"), anchor${i});

    var leftDir${i} = new ActionDescriptor();
    leftDir${i}.putUnitDouble(stringIDToTypeID("horizontal"), stringIDToTypeID("pixelsUnit"), ${pt.leftDir[0]});
    leftDir${i}.putUnitDouble(stringIDToTypeID("vertical"), stringIDToTypeID("pixelsUnit"), ${pt.leftDir[1]});
    pt${i}.putObject(stringIDToTypeID("forward"), stringIDToTypeID("point"), leftDir${i});

    var rightDir${i} = new ActionDescriptor();
    rightDir${i}.putUnitDouble(stringIDToTypeID("horizontal"), stringIDToTypeID("pixelsUnit"), ${pt.rightDir[0]});
    rightDir${i}.putUnitDouble(stringIDToTypeID("vertical"), stringIDToTypeID("pixelsUnit"), ${pt.rightDir[1]});
    pt${i}.putObject(stringIDToTypeID("backward"), stringIDToTypeID("point"), rightDir${i});

    pt${i}.putBoolean(stringIDToTypeID("smooth"), ${pt.kind === "smooth"});
    pointList.putObject(stringIDToTypeID("pathPoint"), pt${i});`;
    })
    .join("\n");

  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putProperty(stringIDToTypeID("path"), stringIDToTypeID("workPath"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var pathDesc = new ActionDescriptor();

  var subpathList = new ActionList();
  var subpathDesc = new ActionDescriptor();
  subpathDesc.putBoolean(stringIDToTypeID("closedSubpath"), ${closed});

  var pointList = new ActionList();
${pointBlocks}

  subpathDesc.putList(stringIDToTypeID("points"), pointList);
  subpathList.putObject(stringIDToTypeID("subpath"), subpathDesc);

  pathDesc.putList(stringIDToTypeID("subpathListKey"), subpathList);
  desc.putObject(stringIDToTypeID("to"), stringIDToTypeID("path"), pathDesc);

  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);

  // Rename path if not "Work Path"
  var pathName = "${escapedName}";
  if (pathName !== "Work Path") {
    var doc = app.activeDocument;
    doc.pathItems[doc.pathItems.length - 1].name = pathName;
  }

  return "ok";
})();
`;
}

export function strokePathScript(
  width: number,
  r: number,
  g: number,
  b: number
): string {
  return `
(function() {
  // Set foreground color
  var colorDesc = new ActionDescriptor();
  var fgColor = new ActionDescriptor();
  fgColor.putDouble(stringIDToTypeID("red"), ${r});
  fgColor.putDouble(stringIDToTypeID("grain"), ${g});
  fgColor.putDouble(stringIDToTypeID("blue"), ${b});
  colorDesc.putObject(stringIDToTypeID("to"), stringIDToTypeID("RGBColor"), fgColor);
  var fgRef = new ActionReference();
  fgRef.putProperty(stringIDToTypeID("color"), stringIDToTypeID("foregroundColor"));
  colorDesc.putReference(stringIDToTypeID("null"), fgRef);
  executeAction(stringIDToTypeID("set"), colorDesc, DialogModes.NO);

  // Set brush size
  var brushDesc = new ActionDescriptor();
  var brushRef = new ActionReference();
  brushRef.putClass(stringIDToTypeID("paintbrushTool"));
  brushDesc.putReference(stringIDToTypeID("null"), brushRef);
  var toolDesc = new ActionDescriptor();
  var brushOptions = new ActionDescriptor();
  brushOptions.putUnitDouble(stringIDToTypeID("masterDiameter"), stringIDToTypeID("pixelsUnit"), ${width});
  toolDesc.putObject(stringIDToTypeID("currentToolOptions"), stringIDToTypeID("paintbrushTool"), brushOptions);
  executeAction(stringIDToTypeID("select"), brushDesc, DialogModes.NO);

  // Stroke the path
  var strokeDesc = new ActionDescriptor();
  var pathRef = new ActionReference();
  pathRef.putProperty(stringIDToTypeID("path"), stringIDToTypeID("workPath"));
  strokeDesc.putReference(stringIDToTypeID("null"), pathRef);

  strokeDesc.putEnumerated(stringIDToTypeID("using"), stringIDToTypeID("paintbrushTool"), stringIDToTypeID("paintbrushTool"));
  executeAction(stringIDToTypeID("strokePath"), strokeDesc, DialogModes.NO);

  return "ok";
})();
`;
}

export function fillPathScript(r: number, g: number, b: number): string {
  return `
(function() {
  // Set foreground color
  var colorDesc = new ActionDescriptor();
  var fgColor = new ActionDescriptor();
  fgColor.putDouble(stringIDToTypeID("red"), ${r});
  fgColor.putDouble(stringIDToTypeID("grain"), ${g});
  fgColor.putDouble(stringIDToTypeID("blue"), ${b});
  colorDesc.putObject(stringIDToTypeID("to"), stringIDToTypeID("RGBColor"), fgColor);
  var fgRef = new ActionReference();
  fgRef.putProperty(stringIDToTypeID("color"), stringIDToTypeID("foregroundColor"));
  colorDesc.putReference(stringIDToTypeID("null"), fgRef);
  executeAction(stringIDToTypeID("set"), colorDesc, DialogModes.NO);

  // Fill the path
  var fillDesc = new ActionDescriptor();
  var pathRef = new ActionReference();
  pathRef.putProperty(stringIDToTypeID("path"), stringIDToTypeID("workPath"));
  fillDesc.putReference(stringIDToTypeID("null"), pathRef);

  var fillWith = new ActionDescriptor();
  var fillColor = new ActionDescriptor();
  fillColor.putDouble(stringIDToTypeID("red"), ${r});
  fillColor.putDouble(stringIDToTypeID("grain"), ${g});
  fillColor.putDouble(stringIDToTypeID("blue"), ${b});
  fillWith.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), fillColor);

  fillDesc.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), 100);
  fillDesc.putEnumerated(stringIDToTypeID("mode"), stringIDToTypeID("blendMode"), stringIDToTypeID("normal"));
  fillDesc.putUnitDouble(stringIDToTypeID("feather"), stringIDToTypeID("pixelsUnit"), 0);
  fillDesc.putBoolean(stringIDToTypeID("wholePath"), true);
  fillDesc.putBoolean(stringIDToTypeID("antiAlias"), true);

  executeAction(stringIDToTypeID("fill"), fillDesc, DialogModes.NO);

  return "ok";
})();
`;
}

export function pathToSelectionScript(): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putProperty(stringIDToTypeID("channel"), stringIDToTypeID("selection"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var pathRef = new ActionReference();
  pathRef.putProperty(stringIDToTypeID("path"), stringIDToTypeID("workPath"));
  desc.putReference(stringIDToTypeID("to"), pathRef);

  desc.putUnitDouble(stringIDToTypeID("feather"), stringIDToTypeID("pixelsUnit"), 0);
  desc.putBoolean(stringIDToTypeID("antiAlias"), true);

  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);
  return "ok";
})();
`;
}
