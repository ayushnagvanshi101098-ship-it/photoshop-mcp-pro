/**
 * Shape script generators.
 * Returns ExtendScript for drawing vector shapes on new shape layers.
 */

interface PathPoint {
  anchor: { x: number; y: number };
  leftDir?: { x: number; y: number };
  rightDir?: { x: number; y: number };
}

interface ShapeParams {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  cornerRadius?: number;
  centerX?: number;
  centerY?: number;
  radiusX?: number;
  radiusY?: number;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  radius?: number;
  sides?: number;
  outerRadius?: number;
  innerRadius?: number;
  points?: number | PathPoint[];
  closed?: boolean;
  fill?: { r: number; g: number; b: number };
  color?: { r: number; g: number; b: number };
  stroke?: { r: number; g: number; b: number; width: number };
}

interface DrawShapeOptions {
  type: 'rectangle' | 'rounded-rectangle' | 'ellipse' | 'line' | 'polygon' | 'star' | 'custom-path';
  params: ShapeParams;
}

function getFillColor(params: ShapeParams): { r: number; g: number; b: number } {
  return params.fill ?? params.color ?? { r: 128, g: 128, b: 128 };
}

export function drawShapeScript(opts: DrawShapeOptions): string {
  const { type, params } = opts;
  const fill = getFillColor(params);

  switch (type) {
    case 'rectangle':
      return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putClass(stringIDToTypeID("contentLayer"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var layerDesc = new ActionDescriptor();

  // Color fill
  var typeDesc = new ActionDescriptor();
  var colorDesc = new ActionDescriptor();
  colorDesc.putDouble(stringIDToTypeID("red"), ${fill.r});
  colorDesc.putDouble(stringIDToTypeID("grain"), ${fill.g});
  colorDesc.putDouble(stringIDToTypeID("blue"), ${fill.b});
  typeDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), colorDesc);
  layerDesc.putObject(stringIDToTypeID("type"), stringIDToTypeID("solidColorLayer"), typeDesc);

  // Shape bounds
  var rectDesc = new ActionDescriptor();
  rectDesc.putUnitDouble(stringIDToTypeID("top"), stringIDToTypeID("pixelsUnit"), ${params.y ?? 0});
  rectDesc.putUnitDouble(stringIDToTypeID("left"), stringIDToTypeID("pixelsUnit"), ${params.x ?? 0});
  rectDesc.putUnitDouble(stringIDToTypeID("bottom"), stringIDToTypeID("pixelsUnit"), ${(params.y ?? 0) + (params.height ?? 100)});
  rectDesc.putUnitDouble(stringIDToTypeID("right"), stringIDToTypeID("pixelsUnit"), ${(params.x ?? 0) + (params.width ?? 100)});
  layerDesc.putObject(stringIDToTypeID("shape"), stringIDToTypeID("rectangle"), rectDesc);

  desc.putObject(stringIDToTypeID("using"), stringIDToTypeID("contentLayer"), layerDesc);
  executeAction(stringIDToTypeID("make"), desc, DialogModes.NO);

  return JSON.stringify({ success: true, shape: "rectangle", x: ${params.x ?? 0}, y: ${params.y ?? 0}, width: ${params.width ?? 100}, height: ${params.height ?? 100} });
})();
`;

    case 'rounded-rectangle':
      return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putClass(stringIDToTypeID("contentLayer"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var layerDesc = new ActionDescriptor();

  var typeDesc = new ActionDescriptor();
  var colorDesc = new ActionDescriptor();
  colorDesc.putDouble(stringIDToTypeID("red"), ${fill.r});
  colorDesc.putDouble(stringIDToTypeID("grain"), ${fill.g});
  colorDesc.putDouble(stringIDToTypeID("blue"), ${fill.b});
  typeDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), colorDesc);
  layerDesc.putObject(stringIDToTypeID("type"), stringIDToTypeID("solidColorLayer"), typeDesc);

  var rectDesc = new ActionDescriptor();
  rectDesc.putUnitDouble(stringIDToTypeID("top"), stringIDToTypeID("pixelsUnit"), ${params.y ?? 0});
  rectDesc.putUnitDouble(stringIDToTypeID("left"), stringIDToTypeID("pixelsUnit"), ${params.x ?? 0});
  rectDesc.putUnitDouble(stringIDToTypeID("bottom"), stringIDToTypeID("pixelsUnit"), ${(params.y ?? 0) + (params.height ?? 100)});
  rectDesc.putUnitDouble(stringIDToTypeID("right"), stringIDToTypeID("pixelsUnit"), ${(params.x ?? 0) + (params.width ?? 100)});
  rectDesc.putUnitDouble(stringIDToTypeID("topLeft"), stringIDToTypeID("pixelsUnit"), ${params.cornerRadius ?? 10});
  rectDesc.putUnitDouble(stringIDToTypeID("topRight"), stringIDToTypeID("pixelsUnit"), ${params.cornerRadius ?? 10});
  rectDesc.putUnitDouble(stringIDToTypeID("bottomLeft"), stringIDToTypeID("pixelsUnit"), ${params.cornerRadius ?? 10});
  rectDesc.putUnitDouble(stringIDToTypeID("bottomRight"), stringIDToTypeID("pixelsUnit"), ${params.cornerRadius ?? 10});
  layerDesc.putObject(stringIDToTypeID("shape"), stringIDToTypeID("roundedRectangle"), rectDesc);

  desc.putObject(stringIDToTypeID("using"), stringIDToTypeID("contentLayer"), layerDesc);
  executeAction(stringIDToTypeID("make"), desc, DialogModes.NO);

  return JSON.stringify({ success: true, shape: "rounded-rectangle", x: ${params.x ?? 0}, y: ${params.y ?? 0}, width: ${params.width ?? 100}, height: ${params.height ?? 100}, cornerRadius: ${params.cornerRadius ?? 10} });
})();
`;

    case 'ellipse':
      return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putClass(stringIDToTypeID("contentLayer"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var layerDesc = new ActionDescriptor();

  var typeDesc = new ActionDescriptor();
  var colorDesc = new ActionDescriptor();
  colorDesc.putDouble(stringIDToTypeID("red"), ${fill.r});
  colorDesc.putDouble(stringIDToTypeID("grain"), ${fill.g});
  colorDesc.putDouble(stringIDToTypeID("blue"), ${fill.b});
  typeDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), colorDesc);
  layerDesc.putObject(stringIDToTypeID("type"), stringIDToTypeID("solidColorLayer"), typeDesc);

  var cx = ${params.centerX ?? 100};
  var cy = ${params.centerY ?? 100};
  var rx = ${params.radiusX ?? 50};
  var ry = ${params.radiusY ?? 50};

  var ellipseDesc = new ActionDescriptor();
  ellipseDesc.putUnitDouble(stringIDToTypeID("top"), stringIDToTypeID("pixelsUnit"), cy - ry);
  ellipseDesc.putUnitDouble(stringIDToTypeID("left"), stringIDToTypeID("pixelsUnit"), cx - rx);
  ellipseDesc.putUnitDouble(stringIDToTypeID("bottom"), stringIDToTypeID("pixelsUnit"), cy + ry);
  ellipseDesc.putUnitDouble(stringIDToTypeID("right"), stringIDToTypeID("pixelsUnit"), cx + rx);
  layerDesc.putObject(stringIDToTypeID("shape"), stringIDToTypeID("ellipse"), ellipseDesc);

  desc.putObject(stringIDToTypeID("using"), stringIDToTypeID("contentLayer"), layerDesc);
  executeAction(stringIDToTypeID("make"), desc, DialogModes.NO);

  return JSON.stringify({ success: true, shape: "ellipse", centerX: cx, centerY: cy, radiusX: rx, radiusY: ry });
})();
`;

    case 'line': {
      const lineColor = params.color ?? params.fill ?? { r: 0, g: 0, b: 0 };
      const strokeW = params.stroke?.width ?? params.width ?? 2;
      return `
(function() {
  var doc = app.activeDocument;

  // Create a content layer with a line shape
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putClass(stringIDToTypeID("contentLayer"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var layerDesc = new ActionDescriptor();

  var typeDesc = new ActionDescriptor();
  var colorDesc = new ActionDescriptor();
  colorDesc.putDouble(stringIDToTypeID("red"), ${lineColor.r});
  colorDesc.putDouble(stringIDToTypeID("grain"), ${lineColor.g});
  colorDesc.putDouble(stringIDToTypeID("blue"), ${lineColor.b});
  typeDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), colorDesc);
  layerDesc.putObject(stringIDToTypeID("type"), stringIDToTypeID("solidColorLayer"), typeDesc);

  var lineDesc = new ActionDescriptor();
  lineDesc.putUnitDouble(stringIDToTypeID("startX"), stringIDToTypeID("pixelsUnit"), ${params.x1 ?? 0});
  lineDesc.putUnitDouble(stringIDToTypeID("startY"), stringIDToTypeID("pixelsUnit"), ${params.y1 ?? 0});
  lineDesc.putUnitDouble(stringIDToTypeID("endX"), stringIDToTypeID("pixelsUnit"), ${params.x2 ?? 100});
  lineDesc.putUnitDouble(stringIDToTypeID("endY"), stringIDToTypeID("pixelsUnit"), ${params.y2 ?? 100});
  lineDesc.putUnitDouble(stringIDToTypeID("width"), stringIDToTypeID("pixelsUnit"), ${strokeW});
  layerDesc.putObject(stringIDToTypeID("shape"), stringIDToTypeID("line"), lineDesc);

  desc.putObject(stringIDToTypeID("using"), stringIDToTypeID("contentLayer"), layerDesc);
  executeAction(stringIDToTypeID("make"), desc, DialogModes.NO);

  return JSON.stringify({ success: true, shape: "line", x1: ${params.x1 ?? 0}, y1: ${params.y1 ?? 0}, x2: ${params.x2 ?? 100}, y2: ${params.y2 ?? 100} });
})();
`;
    }

    case 'polygon': {
      const sides = params.sides ?? 6;
      const cx = params.centerX ?? 100;
      const cy = params.centerY ?? 100;
      const radius = params.radius ?? 50;
      return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putClass(stringIDToTypeID("contentLayer"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var layerDesc = new ActionDescriptor();

  var typeDesc = new ActionDescriptor();
  var colorDesc = new ActionDescriptor();
  colorDesc.putDouble(stringIDToTypeID("red"), ${fill.r});
  colorDesc.putDouble(stringIDToTypeID("grain"), ${fill.g});
  colorDesc.putDouble(stringIDToTypeID("blue"), ${fill.b});
  typeDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), colorDesc);
  layerDesc.putObject(stringIDToTypeID("type"), stringIDToTypeID("solidColorLayer"), typeDesc);

  // Build polygon path
  var pathList = new ActionList();
  var subPath = new ActionDescriptor();
  subPath.putBoolean(stringIDToTypeID("closedSubpath"), true);
  var pointList = new ActionList();

  var sides = ${sides};
  var cx = ${cx};
  var cy = ${cy};
  var r = ${radius};

  for (var i = 0; i < sides; i++) {
    var angle = (i * 2 * Math.PI / sides) - Math.PI / 2;
    var px = cx + r * Math.cos(angle);
    var py = cy + r * Math.sin(angle);

    var ptDesc = new ActionDescriptor();
    var anchorDesc = new ActionDescriptor();
    anchorDesc.putUnitDouble(stringIDToTypeID("horizontal"), stringIDToTypeID("pixelsUnit"), px);
    anchorDesc.putUnitDouble(stringIDToTypeID("vertical"), stringIDToTypeID("pixelsUnit"), py);
    ptDesc.putObject(stringIDToTypeID("anchor"), stringIDToTypeID("point"), anchorDesc);
    pointList.putObject(stringIDToTypeID("pathPoint"), ptDesc);
  }

  subPath.putList(stringIDToTypeID("pathComponents"), pointList);
  pathList.putObject(stringIDToTypeID("subpathListKey"), subPath);
  layerDesc.putList(stringIDToTypeID("shape"), pathList);

  desc.putObject(stringIDToTypeID("using"), stringIDToTypeID("contentLayer"), layerDesc);
  executeAction(stringIDToTypeID("make"), desc, DialogModes.NO);

  return JSON.stringify({ success: true, shape: "polygon", sides: sides, centerX: cx, centerY: cy, radius: r });
})();
`;
    }

    case 'star': {
      const numPoints = typeof params.points === 'number' ? params.points : 5;
      const cx = params.centerX ?? 100;
      const cy = params.centerY ?? 100;
      const outerR = params.outerRadius ?? params.radius ?? 50;
      const innerR = params.innerRadius ?? outerR * 0.4;
      return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putClass(stringIDToTypeID("contentLayer"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var layerDesc = new ActionDescriptor();

  var typeDesc = new ActionDescriptor();
  var colorDesc = new ActionDescriptor();
  colorDesc.putDouble(stringIDToTypeID("red"), ${fill.r});
  colorDesc.putDouble(stringIDToTypeID("grain"), ${fill.g});
  colorDesc.putDouble(stringIDToTypeID("blue"), ${fill.b});
  typeDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), colorDesc);
  layerDesc.putObject(stringIDToTypeID("type"), stringIDToTypeID("solidColorLayer"), typeDesc);

  // Build star path
  var pathList = new ActionList();
  var subPath = new ActionDescriptor();
  subPath.putBoolean(stringIDToTypeID("closedSubpath"), true);
  var pointList = new ActionList();

  var pts = ${numPoints};
  var cx = ${cx};
  var cy = ${cy};
  var outerR = ${outerR};
  var innerR = ${innerR};

  for (var i = 0; i < pts * 2; i++) {
    var angle = (i * Math.PI / pts) - Math.PI / 2;
    var r = (i % 2 === 0) ? outerR : innerR;
    var px = cx + r * Math.cos(angle);
    var py = cy + r * Math.sin(angle);

    var ptDesc = new ActionDescriptor();
    var anchorDesc = new ActionDescriptor();
    anchorDesc.putUnitDouble(stringIDToTypeID("horizontal"), stringIDToTypeID("pixelsUnit"), px);
    anchorDesc.putUnitDouble(stringIDToTypeID("vertical"), stringIDToTypeID("pixelsUnit"), py);
    ptDesc.putObject(stringIDToTypeID("anchor"), stringIDToTypeID("point"), anchorDesc);
    pointList.putObject(stringIDToTypeID("pathPoint"), ptDesc);
  }

  subPath.putList(stringIDToTypeID("pathComponents"), pointList);
  pathList.putObject(stringIDToTypeID("subpathListKey"), subPath);
  layerDesc.putList(stringIDToTypeID("shape"), pathList);

  desc.putObject(stringIDToTypeID("using"), stringIDToTypeID("contentLayer"), layerDesc);
  executeAction(stringIDToTypeID("make"), desc, DialogModes.NO);

  return JSON.stringify({ success: true, shape: "star", points: pts, centerX: cx, centerY: cy, outerRadius: outerR, innerRadius: innerR });
})();
`;
    }

    case 'custom-path': {
      const pathPoints = Array.isArray(params.points) ? params.points : [];
      const closed = params.closed ?? true;
      const pointsJson = JSON.stringify(pathPoints);
      return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putClass(stringIDToTypeID("contentLayer"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var layerDesc = new ActionDescriptor();

  var typeDesc = new ActionDescriptor();
  var colorDesc = new ActionDescriptor();
  colorDesc.putDouble(stringIDToTypeID("red"), ${fill.r});
  colorDesc.putDouble(stringIDToTypeID("grain"), ${fill.g});
  colorDesc.putDouble(stringIDToTypeID("blue"), ${fill.b});
  typeDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), colorDesc);
  layerDesc.putObject(stringIDToTypeID("type"), stringIDToTypeID("solidColorLayer"), typeDesc);

  var pathList = new ActionList();
  var subPath = new ActionDescriptor();
  subPath.putBoolean(stringIDToTypeID("closedSubpath"), ${closed});
  var pointList = new ActionList();

  var pts = ${pointsJson};
  for (var i = 0; i < pts.length; i++) {
    var pt = pts[i];
    var ptDesc = new ActionDescriptor();

    var anchorDesc = new ActionDescriptor();
    anchorDesc.putUnitDouble(stringIDToTypeID("horizontal"), stringIDToTypeID("pixelsUnit"), pt.anchor.x);
    anchorDesc.putUnitDouble(stringIDToTypeID("vertical"), stringIDToTypeID("pixelsUnit"), pt.anchor.y);
    ptDesc.putObject(stringIDToTypeID("anchor"), stringIDToTypeID("point"), anchorDesc);

    if (pt.leftDir) {
      var ldDesc = new ActionDescriptor();
      ldDesc.putUnitDouble(stringIDToTypeID("horizontal"), stringIDToTypeID("pixelsUnit"), pt.leftDir.x);
      ldDesc.putUnitDouble(stringIDToTypeID("vertical"), stringIDToTypeID("pixelsUnit"), pt.leftDir.y);
      ptDesc.putObject(stringIDToTypeID("forward"), stringIDToTypeID("point"), ldDesc);
    }

    if (pt.rightDir) {
      var rdDesc = new ActionDescriptor();
      rdDesc.putUnitDouble(stringIDToTypeID("horizontal"), stringIDToTypeID("pixelsUnit"), pt.rightDir.x);
      rdDesc.putUnitDouble(stringIDToTypeID("vertical"), stringIDToTypeID("pixelsUnit"), pt.rightDir.y);
      ptDesc.putObject(stringIDToTypeID("backward"), stringIDToTypeID("point"), rdDesc);
    }

    pointList.putObject(stringIDToTypeID("pathPoint"), ptDesc);
  }

  subPath.putList(stringIDToTypeID("pathComponents"), pointList);
  pathList.putObject(stringIDToTypeID("subpathListKey"), subPath);
  layerDesc.putList(stringIDToTypeID("shape"), pathList);

  desc.putObject(stringIDToTypeID("using"), stringIDToTypeID("contentLayer"), layerDesc);
  executeAction(stringIDToTypeID("make"), desc, DialogModes.NO);

  return JSON.stringify({ success: true, shape: "custom-path", pointCount: pts.length, closed: ${closed} });
})();
`;
    }

    default:
      return `(function() { return JSON.stringify({ error: "Unknown shape type: ${type}" }); })();`;
  }
}
