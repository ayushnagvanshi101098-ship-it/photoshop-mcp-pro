/**
 * Non-destructive adjustment layer script generators.
 * Each function returns ExtendScript that creates an adjustment layer via Action Descriptors.
 */

export function addCurvesLayerScript(
  points: { input: number; output: number }[]
): string {
  const pointEntries = points
    .map(
      (p) => `
    var pt = new ActionDescriptor();
    pt.putDouble(stringIDToTypeID("horizontal"), ${p.input});
    pt.putDouble(stringIDToTypeID("vertical"), ${p.output});
    pointList.putObject(stringIDToTypeID("curvePoint"), pt);`
    )
    .join("\n");

  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putClass(stringIDToTypeID("adjustmentLayer"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var adjDesc = new ActionDescriptor();
  var typeDesc = new ActionDescriptor();

  var curvesAdj = new ActionList();
  var channelCurve = new ActionDescriptor();

  var chanRef = new ActionReference();
  chanRef.putEnumerated(stringIDToTypeID("channel"), stringIDToTypeID("channel"), stringIDToTypeID("composite"));
  channelCurve.putReference(stringIDToTypeID("channel"), chanRef);

  var pointList = new ActionList();
${pointEntries}
  channelCurve.putList(stringIDToTypeID("curve"), pointList);
  curvesAdj.putObject(stringIDToTypeID("curvesAdjustment"), channelCurve);

  typeDesc.putList(stringIDToTypeID("adjustment"), curvesAdj);
  adjDesc.putObject(stringIDToTypeID("type"), stringIDToTypeID("curves"), typeDesc);
  desc.putObject(stringIDToTypeID("using"), stringIDToTypeID("adjustmentLayer"), adjDesc);

  executeAction(stringIDToTypeID("make"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function addLevelsLayerScript(
  inputShadows: number,
  inputHighlights: number,
  gamma: number,
  outputShadows: number,
  outputHighlights: number
): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putClass(stringIDToTypeID("adjustmentLayer"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var adjDesc = new ActionDescriptor();
  var typeDesc = new ActionDescriptor();

  var levelsAdj = new ActionList();
  var channelLevels = new ActionDescriptor();

  var chanRef = new ActionReference();
  chanRef.putEnumerated(stringIDToTypeID("channel"), stringIDToTypeID("channel"), stringIDToTypeID("composite"));
  channelLevels.putReference(stringIDToTypeID("channel"), chanRef);

  var inputLevels = new ActionList();
  inputLevels.putInteger(${inputShadows});
  inputLevels.putInteger(${inputHighlights});
  channelLevels.putList(stringIDToTypeID("input"), inputLevels);

  channelLevels.putDouble(stringIDToTypeID("gamma"), ${gamma});

  var outputLevels = new ActionList();
  outputLevels.putInteger(${outputShadows});
  outputLevels.putInteger(${outputHighlights});
  channelLevels.putList(stringIDToTypeID("output"), outputLevels);

  levelsAdj.putObject(stringIDToTypeID("levelsAdjustment"), channelLevels);

  typeDesc.putList(stringIDToTypeID("adjustment"), levelsAdj);
  adjDesc.putObject(stringIDToTypeID("type"), stringIDToTypeID("levels"), typeDesc);
  desc.putObject(stringIDToTypeID("using"), stringIDToTypeID("adjustmentLayer"), adjDesc);

  executeAction(stringIDToTypeID("make"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function addHueSaturationLayerScript(
  hue: number,
  saturation: number,
  lightness: number,
  colorize: boolean = false
): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putClass(stringIDToTypeID("adjustmentLayer"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var adjDesc = new ActionDescriptor();
  var typeDesc = new ActionDescriptor();

  typeDesc.putBoolean(stringIDToTypeID("colorize"), ${colorize});

  var adjList = new ActionList();
  var hsAdj = new ActionDescriptor();

  hsAdj.putInteger(stringIDToTypeID("hue"), ${hue});
  hsAdj.putInteger(stringIDToTypeID("saturation"), ${saturation});
  hsAdj.putInteger(stringIDToTypeID("lightness"), ${lightness});

  adjList.putObject(stringIDToTypeID("hueSatAdjustmentV2"), hsAdj);
  typeDesc.putList(stringIDToTypeID("adjustment"), adjList);

  adjDesc.putObject(stringIDToTypeID("type"), stringIDToTypeID("hueSaturation"), typeDesc);
  desc.putObject(stringIDToTypeID("using"), stringIDToTypeID("adjustmentLayer"), adjDesc);

  executeAction(stringIDToTypeID("make"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

interface ColorBalanceRange {
  cyan_red: number;
  magenta_green: number;
  yellow_blue: number;
}

export function addColorBalanceLayerScript(
  shadows: ColorBalanceRange,
  midtones: ColorBalanceRange,
  highlights: ColorBalanceRange
): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putClass(stringIDToTypeID("adjustmentLayer"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var adjDesc = new ActionDescriptor();
  var typeDesc = new ActionDescriptor();

  // Shadows
  var shadowLevels = new ActionList();
  shadowLevels.putInteger(${shadows.cyan_red});
  shadowLevels.putInteger(${shadows.magenta_green});
  shadowLevels.putInteger(${shadows.yellow_blue});
  typeDesc.putList(stringIDToTypeID("shadowLevels"), shadowLevels);

  // Midtones
  var midtoneLevels = new ActionList();
  midtoneLevels.putInteger(${midtones.cyan_red});
  midtoneLevels.putInteger(${midtones.magenta_green});
  midtoneLevels.putInteger(${midtones.yellow_blue});
  typeDesc.putList(stringIDToTypeID("midtoneLevels"), midtoneLevels);

  // Highlights
  var highlightLevels = new ActionList();
  highlightLevels.putInteger(${highlights.cyan_red});
  highlightLevels.putInteger(${highlights.magenta_green});
  highlightLevels.putInteger(${highlights.yellow_blue});
  typeDesc.putList(stringIDToTypeID("highlightLevels"), highlightLevels);

  typeDesc.putBoolean(stringIDToTypeID("preserveLuminosity"), true);

  adjDesc.putObject(stringIDToTypeID("type"), stringIDToTypeID("colorBalance"), typeDesc);
  desc.putObject(stringIDToTypeID("using"), stringIDToTypeID("adjustmentLayer"), adjDesc);

  executeAction(stringIDToTypeID("make"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function addGradientMapLayerScript(
  color1: { r: number; g: number; b: number },
  color2: { r: number; g: number; b: number }
): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putClass(stringIDToTypeID("adjustmentLayer"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var adjDesc = new ActionDescriptor();
  var typeDesc = new ActionDescriptor();

  var gradDesc = new ActionDescriptor();
  gradDesc.putString(stringIDToTypeID("name"), "Custom");
  gradDesc.putEnumerated(stringIDToTypeID("gradientForm"), stringIDToTypeID("gradientForm"), stringIDToTypeID("customStops"));

  var colorStopList = new ActionList();

  var stop1 = new ActionDescriptor();
  var c1 = new ActionDescriptor();
  c1.putDouble(stringIDToTypeID("red"), ${color1.r});
  c1.putDouble(stringIDToTypeID("grain"), ${color1.g});
  c1.putDouble(stringIDToTypeID("blue"), ${color1.b});
  stop1.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), c1);
  stop1.putEnumerated(stringIDToTypeID("type"), stringIDToTypeID("colorStopType"), stringIDToTypeID("userStop"));
  stop1.putInteger(stringIDToTypeID("location"), 0);
  stop1.putInteger(stringIDToTypeID("midpoint"), 50);
  colorStopList.putObject(stringIDToTypeID("colorStop"), stop1);

  var stop2 = new ActionDescriptor();
  var c2 = new ActionDescriptor();
  c2.putDouble(stringIDToTypeID("red"), ${color2.r});
  c2.putDouble(stringIDToTypeID("grain"), ${color2.g});
  c2.putDouble(stringIDToTypeID("blue"), ${color2.b});
  stop2.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), c2);
  stop2.putEnumerated(stringIDToTypeID("type"), stringIDToTypeID("colorStopType"), stringIDToTypeID("userStop"));
  stop2.putInteger(stringIDToTypeID("location"), 4096);
  stop2.putInteger(stringIDToTypeID("midpoint"), 50);
  colorStopList.putObject(stringIDToTypeID("colorStop"), stop2);

  gradDesc.putList(stringIDToTypeID("colors"), colorStopList);

  var transpList = new ActionList();
  var t1 = new ActionDescriptor();
  t1.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), 100);
  t1.putInteger(stringIDToTypeID("location"), 0);
  t1.putInteger(stringIDToTypeID("midpoint"), 50);
  transpList.putObject(stringIDToTypeID("transparencyStop"), t1);
  var t2 = new ActionDescriptor();
  t2.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), 100);
  t2.putInteger(stringIDToTypeID("location"), 4096);
  t2.putInteger(stringIDToTypeID("midpoint"), 50);
  transpList.putObject(stringIDToTypeID("transparencyStop"), t2);
  gradDesc.putList(stringIDToTypeID("transparency"), transpList);

  typeDesc.putObject(stringIDToTypeID("gradient"), stringIDToTypeID("gradient"), gradDesc);

  adjDesc.putObject(stringIDToTypeID("type"), stringIDToTypeID("gradientMapClass"), typeDesc);
  desc.putObject(stringIDToTypeID("using"), stringIDToTypeID("adjustmentLayer"), adjDesc);

  executeAction(stringIDToTypeID("make"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function addSolidColorLayerScript(
  r: number,
  g: number,
  b: number
): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putClass(stringIDToTypeID("contentLayer"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var contentDesc = new ActionDescriptor();
  var typeDesc = new ActionDescriptor();

  var colorDesc = new ActionDescriptor();
  colorDesc.putDouble(stringIDToTypeID("red"), ${r});
  colorDesc.putDouble(stringIDToTypeID("grain"), ${g});
  colorDesc.putDouble(stringIDToTypeID("blue"), ${b});
  typeDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), colorDesc);

  contentDesc.putObject(stringIDToTypeID("type"), stringIDToTypeID("solidColorLayer"), typeDesc);
  desc.putObject(stringIDToTypeID("using"), stringIDToTypeID("contentLayer"), contentDesc);

  executeAction(stringIDToTypeID("make"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function addPhotoFilterLayerScript(
  r: number,
  g: number,
  b: number,
  density: number,
  preserveLuminosity: boolean = true
): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putClass(stringIDToTypeID("adjustmentLayer"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var adjDesc = new ActionDescriptor();
  var typeDesc = new ActionDescriptor();

  var colorDesc = new ActionDescriptor();
  colorDesc.putDouble(stringIDToTypeID("red"), ${r});
  colorDesc.putDouble(stringIDToTypeID("grain"), ${g});
  colorDesc.putDouble(stringIDToTypeID("blue"), ${b});
  typeDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), colorDesc);

  typeDesc.putUnitDouble(stringIDToTypeID("density"), stringIDToTypeID("percentUnit"), ${density});
  typeDesc.putBoolean(stringIDToTypeID("preserveLuminosity"), ${preserveLuminosity});

  adjDesc.putObject(stringIDToTypeID("type"), stringIDToTypeID("photoFilter"), typeDesc);
  desc.putObject(stringIDToTypeID("using"), stringIDToTypeID("adjustmentLayer"), adjDesc);

  executeAction(stringIDToTypeID("make"), desc, DialogModes.NO);
  return "ok";
})();
`;
}
