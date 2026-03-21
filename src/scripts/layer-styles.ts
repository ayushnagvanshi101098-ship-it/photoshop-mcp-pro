/**
 * Layer styles script generators.
 * Each function returns ExtendScript that applies a layer effect via Action Descriptors.
 */

// Helper: generate blend mode string ID mapping in ExtendScript
function blendModeBlock(varName: string, blendMode: string): string {
  return `
  var ${varName} = stringIDToTypeID("${blendMode}");`;
}

export function addDropShadowScript(
  opacity: number,
  angle: number,
  distance: number,
  spread: number,
  size: number,
  r: number,
  g: number,
  b: number,
  blendMode: string = "multiply"
): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putProperty(stringIDToTypeID("property"), stringIDToTypeID("layerEffects"));
  ref.putEnumerated(stringIDToTypeID("layer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var fxDesc = new ActionDescriptor();
  fxDesc.putUnitDouble(stringIDToTypeID("scale"), stringIDToTypeID("percentUnit"), 100);

  var dsDesc = new ActionDescriptor();
  dsDesc.putBoolean(stringIDToTypeID("enabled"), true);
  dsDesc.putBoolean(stringIDToTypeID("present"), true);
  dsDesc.putBoolean(stringIDToTypeID("showInDialog"), true);
  dsDesc.putEnumerated(stringIDToTypeID("mode"), stringIDToTypeID("blendMode"), stringIDToTypeID("${blendMode}"));

  var colorDesc = new ActionDescriptor();
  colorDesc.putDouble(stringIDToTypeID("red"), ${r});
  colorDesc.putDouble(stringIDToTypeID("grain"), ${g});
  colorDesc.putDouble(stringIDToTypeID("blue"), ${b});
  dsDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), colorDesc);

  dsDesc.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), ${opacity});
  dsDesc.putBoolean(stringIDToTypeID("useGlobalAngle"), true);
  dsDesc.putUnitDouble(stringIDToTypeID("localLightingAngle"), stringIDToTypeID("angleUnit"), ${angle});
  dsDesc.putUnitDouble(stringIDToTypeID("distance"), stringIDToTypeID("pixelsUnit"), ${distance});
  dsDesc.putUnitDouble(stringIDToTypeID("chokeMatte"), stringIDToTypeID("pixelsUnit"), ${spread});
  dsDesc.putUnitDouble(stringIDToTypeID("blur"), stringIDToTypeID("pixelsUnit"), ${size});

  fxDesc.putObject(stringIDToTypeID("dropShadow"), stringIDToTypeID("dropShadow"), dsDesc);
  desc.putObject(stringIDToTypeID("to"), stringIDToTypeID("layerEffects"), fxDesc);

  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function addInnerShadowScript(
  opacity: number,
  angle: number,
  distance: number,
  choke: number,
  size: number,
  r: number,
  g: number,
  b: number,
  blendMode: string = "multiply"
): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putProperty(stringIDToTypeID("property"), stringIDToTypeID("layerEffects"));
  ref.putEnumerated(stringIDToTypeID("layer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var fxDesc = new ActionDescriptor();
  fxDesc.putUnitDouble(stringIDToTypeID("scale"), stringIDToTypeID("percentUnit"), 100);

  var isDesc = new ActionDescriptor();
  isDesc.putBoolean(stringIDToTypeID("enabled"), true);
  isDesc.putBoolean(stringIDToTypeID("present"), true);
  isDesc.putBoolean(stringIDToTypeID("showInDialog"), true);
  isDesc.putEnumerated(stringIDToTypeID("mode"), stringIDToTypeID("blendMode"), stringIDToTypeID("${blendMode}"));

  var colorDesc = new ActionDescriptor();
  colorDesc.putDouble(stringIDToTypeID("red"), ${r});
  colorDesc.putDouble(stringIDToTypeID("grain"), ${g});
  colorDesc.putDouble(stringIDToTypeID("blue"), ${b});
  isDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), colorDesc);

  isDesc.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), ${opacity});
  isDesc.putBoolean(stringIDToTypeID("useGlobalAngle"), true);
  isDesc.putUnitDouble(stringIDToTypeID("localLightingAngle"), stringIDToTypeID("angleUnit"), ${angle});
  isDesc.putUnitDouble(stringIDToTypeID("distance"), stringIDToTypeID("pixelsUnit"), ${distance});
  isDesc.putUnitDouble(stringIDToTypeID("chokeMatte"), stringIDToTypeID("pixelsUnit"), ${choke});
  isDesc.putUnitDouble(stringIDToTypeID("blur"), stringIDToTypeID("pixelsUnit"), ${size});

  fxDesc.putObject(stringIDToTypeID("innerShadow"), stringIDToTypeID("innerShadow"), isDesc);
  desc.putObject(stringIDToTypeID("to"), stringIDToTypeID("layerEffects"), fxDesc);

  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function addOuterGlowScript(
  opacity: number,
  spread: number,
  size: number,
  r: number,
  g: number,
  b: number,
  technique: string = "softMatte",
  blendMode: string = "screen"
): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putProperty(stringIDToTypeID("property"), stringIDToTypeID("layerEffects"));
  ref.putEnumerated(stringIDToTypeID("layer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var fxDesc = new ActionDescriptor();
  fxDesc.putUnitDouble(stringIDToTypeID("scale"), stringIDToTypeID("percentUnit"), 100);

  var ogDesc = new ActionDescriptor();
  ogDesc.putBoolean(stringIDToTypeID("enabled"), true);
  ogDesc.putBoolean(stringIDToTypeID("present"), true);
  ogDesc.putBoolean(stringIDToTypeID("showInDialog"), true);
  ogDesc.putEnumerated(stringIDToTypeID("mode"), stringIDToTypeID("blendMode"), stringIDToTypeID("${blendMode}"));

  var colorDesc = new ActionDescriptor();
  colorDesc.putDouble(stringIDToTypeID("red"), ${r});
  colorDesc.putDouble(stringIDToTypeID("grain"), ${g});
  colorDesc.putDouble(stringIDToTypeID("blue"), ${b});
  ogDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), colorDesc);

  ogDesc.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), ${opacity});
  ogDesc.putEnumerated(stringIDToTypeID("glowTechnique"), stringIDToTypeID("matteTechnique"), stringIDToTypeID("${technique}"));
  ogDesc.putUnitDouble(stringIDToTypeID("chokeMatte"), stringIDToTypeID("pixelsUnit"), ${spread});
  ogDesc.putUnitDouble(stringIDToTypeID("blur"), stringIDToTypeID("pixelsUnit"), ${size});

  fxDesc.putObject(stringIDToTypeID("outerGlow"), stringIDToTypeID("outerGlow"), ogDesc);
  desc.putObject(stringIDToTypeID("to"), stringIDToTypeID("layerEffects"), fxDesc);

  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function addInnerGlowScript(
  opacity: number,
  spread: number,
  size: number,
  r: number,
  g: number,
  b: number,
  technique: string = "softMatte",
  source: string = "edgeHighlight",
  blendMode: string = "screen"
): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putProperty(stringIDToTypeID("property"), stringIDToTypeID("layerEffects"));
  ref.putEnumerated(stringIDToTypeID("layer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var fxDesc = new ActionDescriptor();
  fxDesc.putUnitDouble(stringIDToTypeID("scale"), stringIDToTypeID("percentUnit"), 100);

  var igDesc = new ActionDescriptor();
  igDesc.putBoolean(stringIDToTypeID("enabled"), true);
  igDesc.putBoolean(stringIDToTypeID("present"), true);
  igDesc.putBoolean(stringIDToTypeID("showInDialog"), true);
  igDesc.putEnumerated(stringIDToTypeID("mode"), stringIDToTypeID("blendMode"), stringIDToTypeID("${blendMode}"));

  var colorDesc = new ActionDescriptor();
  colorDesc.putDouble(stringIDToTypeID("red"), ${r});
  colorDesc.putDouble(stringIDToTypeID("grain"), ${g});
  colorDesc.putDouble(stringIDToTypeID("blue"), ${b});
  igDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), colorDesc);

  igDesc.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), ${opacity});
  igDesc.putEnumerated(stringIDToTypeID("glowTechnique"), stringIDToTypeID("matteTechnique"), stringIDToTypeID("${technique}"));
  igDesc.putEnumerated(stringIDToTypeID("innerGlowSource"), stringIDToTypeID("innerGlowSourceType"), stringIDToTypeID("${source}"));
  igDesc.putUnitDouble(stringIDToTypeID("chokeMatte"), stringIDToTypeID("pixelsUnit"), ${spread});
  igDesc.putUnitDouble(stringIDToTypeID("blur"), stringIDToTypeID("pixelsUnit"), ${size});

  fxDesc.putObject(stringIDToTypeID("innerGlow"), stringIDToTypeID("innerGlow"), igDesc);
  desc.putObject(stringIDToTypeID("to"), stringIDToTypeID("layerEffects"), fxDesc);

  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function addBevelEmbossScript(
  style: string,
  technique: string,
  depth: number,
  direction: string,
  size: number,
  soften: number,
  highlightOpacity: number,
  shadowOpacity: number,
  angle: number = 120,
  altitude: number = 30
): string {
  // style: "innerBevel", "outerBevel", "emboss", "pillowEmboss", "strokeEmboss"
  // technique: "smoothBurin", "chiselHard", "chiselSoft"
  // direction: "stampIn", "stampOut"
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putProperty(stringIDToTypeID("property"), stringIDToTypeID("layerEffects"));
  ref.putEnumerated(stringIDToTypeID("layer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var fxDesc = new ActionDescriptor();
  fxDesc.putUnitDouble(stringIDToTypeID("scale"), stringIDToTypeID("percentUnit"), 100);

  var beDesc = new ActionDescriptor();
  beDesc.putBoolean(stringIDToTypeID("enabled"), true);
  beDesc.putBoolean(stringIDToTypeID("present"), true);
  beDesc.putBoolean(stringIDToTypeID("showInDialog"), true);
  beDesc.putEnumerated(stringIDToTypeID("bevelStyle"), stringIDToTypeID("bevelEmbossStyle"), stringIDToTypeID("${style}"));
  beDesc.putEnumerated(stringIDToTypeID("bevelTechnique"), stringIDToTypeID("bevelTechnique"), stringIDToTypeID("${technique}"));
  beDesc.putUnitDouble(stringIDToTypeID("strengthRatio"), stringIDToTypeID("percentUnit"), ${depth});
  beDesc.putEnumerated(stringIDToTypeID("bevelDirection"), stringIDToTypeID("bevelEmbossStampStyle"), stringIDToTypeID("${direction}"));
  beDesc.putUnitDouble(stringIDToTypeID("blur"), stringIDToTypeID("pixelsUnit"), ${size});
  beDesc.putUnitDouble(stringIDToTypeID("softness"), stringIDToTypeID("pixelsUnit"), ${soften});

  beDesc.putBoolean(stringIDToTypeID("useGlobalAngle"), true);
  beDesc.putUnitDouble(stringIDToTypeID("localLightingAngle"), stringIDToTypeID("angleUnit"), ${angle});
  beDesc.putUnitDouble(stringIDToTypeID("localLightingAltitude"), stringIDToTypeID("angleUnit"), ${altitude});

  beDesc.putEnumerated(stringIDToTypeID("highlightMode"), stringIDToTypeID("blendMode"), stringIDToTypeID("screen"));
  beDesc.putUnitDouble(stringIDToTypeID("highlightOpacity"), stringIDToTypeID("percentUnit"), ${highlightOpacity});

  var hlColor = new ActionDescriptor();
  hlColor.putDouble(stringIDToTypeID("red"), 255);
  hlColor.putDouble(stringIDToTypeID("grain"), 255);
  hlColor.putDouble(stringIDToTypeID("blue"), 255);
  beDesc.putObject(stringIDToTypeID("highlightColor"), stringIDToTypeID("RGBColor"), hlColor);

  beDesc.putEnumerated(stringIDToTypeID("shadowMode"), stringIDToTypeID("blendMode"), stringIDToTypeID("multiply"));
  beDesc.putUnitDouble(stringIDToTypeID("shadowOpacity"), stringIDToTypeID("percentUnit"), ${shadowOpacity});

  var shColor = new ActionDescriptor();
  shColor.putDouble(stringIDToTypeID("red"), 0);
  shColor.putDouble(stringIDToTypeID("grain"), 0);
  shColor.putDouble(stringIDToTypeID("blue"), 0);
  beDesc.putObject(stringIDToTypeID("shadowColor"), stringIDToTypeID("RGBColor"), shColor);

  fxDesc.putObject(stringIDToTypeID("bevelEmboss"), stringIDToTypeID("bevelEmboss"), beDesc);
  desc.putObject(stringIDToTypeID("to"), stringIDToTypeID("layerEffects"), fxDesc);

  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function addGradientOverlayScript(
  angle: number,
  scale: number,
  blendMode: string,
  opacity: number,
  color1: { r: number; g: number; b: number },
  color2: { r: number; g: number; b: number },
  gradientType: string = "linear"
): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putProperty(stringIDToTypeID("property"), stringIDToTypeID("layerEffects"));
  ref.putEnumerated(stringIDToTypeID("layer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var fxDesc = new ActionDescriptor();
  fxDesc.putUnitDouble(stringIDToTypeID("scale"), stringIDToTypeID("percentUnit"), 100);

  var gfDesc = new ActionDescriptor();
  gfDesc.putBoolean(stringIDToTypeID("enabled"), true);
  gfDesc.putBoolean(stringIDToTypeID("present"), true);
  gfDesc.putBoolean(stringIDToTypeID("showInDialog"), true);
  gfDesc.putEnumerated(stringIDToTypeID("mode"), stringIDToTypeID("blendMode"), stringIDToTypeID("${blendMode}"));
  gfDesc.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), ${opacity});

  // Gradient descriptor
  var gradDesc = new ActionDescriptor();
  gradDesc.putString(stringIDToTypeID("name"), "Custom");
  gradDesc.putEnumerated(stringIDToTypeID("gradientForm"), stringIDToTypeID("gradientForm"), stringIDToTypeID("customStops"));

  // Color stops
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

  // Transparency stops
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

  gfDesc.putObject(stringIDToTypeID("gradient"), stringIDToTypeID("gradient"), gradDesc);
  gfDesc.putUnitDouble(stringIDToTypeID("angle"), stringIDToTypeID("angleUnit"), ${angle});
  gfDesc.putEnumerated(stringIDToTypeID("type"), stringIDToTypeID("gradientType"), stringIDToTypeID("${gradientType}"));
  gfDesc.putUnitDouble(stringIDToTypeID("scale"), stringIDToTypeID("percentUnit"), ${scale});

  fxDesc.putObject(stringIDToTypeID("gradientFill"), stringIDToTypeID("gradientFill"), gfDesc);
  desc.putObject(stringIDToTypeID("to"), stringIDToTypeID("layerEffects"), fxDesc);

  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function addPatternOverlayScript(
  patternName: string,
  scale: number,
  blendMode: string,
  opacity: number
): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putProperty(stringIDToTypeID("property"), stringIDToTypeID("layerEffects"));
  ref.putEnumerated(stringIDToTypeID("layer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var fxDesc = new ActionDescriptor();
  fxDesc.putUnitDouble(stringIDToTypeID("scale"), stringIDToTypeID("percentUnit"), 100);

  var pfDesc = new ActionDescriptor();
  pfDesc.putBoolean(stringIDToTypeID("enabled"), true);
  pfDesc.putBoolean(stringIDToTypeID("present"), true);
  pfDesc.putBoolean(stringIDToTypeID("showInDialog"), true);
  pfDesc.putEnumerated(stringIDToTypeID("mode"), stringIDToTypeID("blendMode"), stringIDToTypeID("${blendMode}"));
  pfDesc.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), ${opacity});

  var patternDesc = new ActionDescriptor();
  patternDesc.putString(stringIDToTypeID("name"), "${patternName}");
  pfDesc.putObject(stringIDToTypeID("pattern"), stringIDToTypeID("pattern"), patternDesc);
  pfDesc.putUnitDouble(stringIDToTypeID("scale"), stringIDToTypeID("percentUnit"), ${scale});

  fxDesc.putObject(stringIDToTypeID("patternFill"), stringIDToTypeID("patternFill"), pfDesc);
  desc.putObject(stringIDToTypeID("to"), stringIDToTypeID("layerEffects"), fxDesc);

  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function addSatinScript(
  blendMode: string,
  r: number,
  g: number,
  b: number,
  opacity: number,
  angle: number,
  distance: number,
  size: number
): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putProperty(stringIDToTypeID("property"), stringIDToTypeID("layerEffects"));
  ref.putEnumerated(stringIDToTypeID("layer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var fxDesc = new ActionDescriptor();
  fxDesc.putUnitDouble(stringIDToTypeID("scale"), stringIDToTypeID("percentUnit"), 100);

  var satinDesc = new ActionDescriptor();
  satinDesc.putBoolean(stringIDToTypeID("enabled"), true);
  satinDesc.putBoolean(stringIDToTypeID("present"), true);
  satinDesc.putBoolean(stringIDToTypeID("showInDialog"), true);
  satinDesc.putEnumerated(stringIDToTypeID("mode"), stringIDToTypeID("blendMode"), stringIDToTypeID("${blendMode}"));

  var colorDesc = new ActionDescriptor();
  colorDesc.putDouble(stringIDToTypeID("red"), ${r});
  colorDesc.putDouble(stringIDToTypeID("grain"), ${g});
  colorDesc.putDouble(stringIDToTypeID("blue"), ${b});
  satinDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), colorDesc);

  satinDesc.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), ${opacity});
  satinDesc.putUnitDouble(stringIDToTypeID("localLightingAngle"), stringIDToTypeID("angleUnit"), ${angle});
  satinDesc.putUnitDouble(stringIDToTypeID("distance"), stringIDToTypeID("pixelsUnit"), ${distance});
  satinDesc.putUnitDouble(stringIDToTypeID("blur"), stringIDToTypeID("pixelsUnit"), ${size});
  satinDesc.putBoolean(stringIDToTypeID("invert"), false);

  fxDesc.putObject(stringIDToTypeID("chromeFX"), stringIDToTypeID("chromeFX"), satinDesc);
  desc.putObject(stringIDToTypeID("to"), stringIDToTypeID("layerEffects"), fxDesc);

  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function addColorOverlayScript(
  r: number,
  g: number,
  b: number,
  blendMode: string,
  opacity: number
): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putProperty(stringIDToTypeID("property"), stringIDToTypeID("layerEffects"));
  ref.putEnumerated(stringIDToTypeID("layer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var fxDesc = new ActionDescriptor();
  fxDesc.putUnitDouble(stringIDToTypeID("scale"), stringIDToTypeID("percentUnit"), 100);

  var coDesc = new ActionDescriptor();
  coDesc.putBoolean(stringIDToTypeID("enabled"), true);
  coDesc.putBoolean(stringIDToTypeID("present"), true);
  coDesc.putBoolean(stringIDToTypeID("showInDialog"), true);
  coDesc.putEnumerated(stringIDToTypeID("mode"), stringIDToTypeID("blendMode"), stringIDToTypeID("${blendMode}"));
  coDesc.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), ${opacity});

  var colorDesc = new ActionDescriptor();
  colorDesc.putDouble(stringIDToTypeID("red"), ${r});
  colorDesc.putDouble(stringIDToTypeID("grain"), ${g});
  colorDesc.putDouble(stringIDToTypeID("blue"), ${b});
  coDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), colorDesc);

  fxDesc.putObject(stringIDToTypeID("solidFill"), stringIDToTypeID("solidFill"), coDesc);
  desc.putObject(stringIDToTypeID("to"), stringIDToTypeID("layerEffects"), fxDesc);

  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function addStrokeScript(
  size: number,
  position: string,
  blendMode: string,
  opacity: number,
  r: number,
  g: number,
  b: number
): string {
  // position: "insetFrame", "outsetFrame", "centeredFrame"
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putProperty(stringIDToTypeID("property"), stringIDToTypeID("layerEffects"));
  ref.putEnumerated(stringIDToTypeID("layer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var fxDesc = new ActionDescriptor();
  fxDesc.putUnitDouble(stringIDToTypeID("scale"), stringIDToTypeID("percentUnit"), 100);

  var strokeDesc = new ActionDescriptor();
  strokeDesc.putBoolean(stringIDToTypeID("enabled"), true);
  strokeDesc.putBoolean(stringIDToTypeID("present"), true);
  strokeDesc.putBoolean(stringIDToTypeID("showInDialog"), true);
  strokeDesc.putEnumerated(stringIDToTypeID("style"), stringIDToTypeID("frameStyle"), stringIDToTypeID("${position}"));
  strokeDesc.putEnumerated(stringIDToTypeID("paintType"), stringIDToTypeID("frameFill"), stringIDToTypeID("solidColor"));
  strokeDesc.putEnumerated(stringIDToTypeID("mode"), stringIDToTypeID("blendMode"), stringIDToTypeID("${blendMode}"));
  strokeDesc.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), ${opacity});
  strokeDesc.putUnitDouble(stringIDToTypeID("size"), stringIDToTypeID("pixelsUnit"), ${size});

  var colorDesc = new ActionDescriptor();
  colorDesc.putDouble(stringIDToTypeID("red"), ${r});
  colorDesc.putDouble(stringIDToTypeID("grain"), ${g});
  colorDesc.putDouble(stringIDToTypeID("blue"), ${b});
  strokeDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), colorDesc);

  fxDesc.putObject(stringIDToTypeID("frameFX"), stringIDToTypeID("frameFX"), strokeDesc);
  desc.putObject(stringIDToTypeID("to"), stringIDToTypeID("layerEffects"), fxDesc);

  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function clearLayerStylesScript(): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putEnumerated(stringIDToTypeID("layer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);
  executeAction(stringIDToTypeID("disableLayerStyle"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

interface StylesConfig {
  dropShadow?: { opacity: number; angle: number; distance: number; spread: number; size: number; r: number; g: number; b: number; blendMode?: string };
  innerShadow?: { opacity: number; angle: number; distance: number; choke: number; size: number; r: number; g: number; b: number; blendMode?: string };
  outerGlow?: { opacity: number; spread: number; size: number; r: number; g: number; b: number; technique?: string; blendMode?: string };
  innerGlow?: { opacity: number; spread: number; size: number; r: number; g: number; b: number; technique?: string; source?: string; blendMode?: string };
  bevelEmboss?: { style: string; technique: string; depth: number; direction: string; size: number; soften: number; highlightOpacity: number; shadowOpacity: number; angle?: number; altitude?: number };
  colorOverlay?: { r: number; g: number; b: number; blendMode: string; opacity: number };
  gradientOverlay?: { angle: number; scale: number; blendMode: string; opacity: number; color1: { r: number; g: number; b: number }; color2: { r: number; g: number; b: number }; gradientType?: string };
  patternOverlay?: { patternName: string; scale: number; blendMode: string; opacity: number };
  satin?: { blendMode: string; r: number; g: number; b: number; opacity: number; angle: number; distance: number; size: number };
  stroke?: { size: number; position: string; blendMode: string; opacity: number; r: number; g: number; b: number };
}

export function setMultipleStylesScript(styles: StylesConfig): string {
  // Build a single fxDesc containing all requested effects
  let effectBlocks = "";

  if (styles.dropShadow) {
    const s = styles.dropShadow;
    const bm = s.blendMode || "multiply";
    effectBlocks += `
  // Drop Shadow
  var dsDesc = new ActionDescriptor();
  dsDesc.putBoolean(stringIDToTypeID("enabled"), true);
  dsDesc.putBoolean(stringIDToTypeID("present"), true);
  dsDesc.putBoolean(stringIDToTypeID("showInDialog"), true);
  dsDesc.putEnumerated(stringIDToTypeID("mode"), stringIDToTypeID("blendMode"), stringIDToTypeID("${bm}"));
  var dsColor = new ActionDescriptor();
  dsColor.putDouble(stringIDToTypeID("red"), ${s.r});
  dsColor.putDouble(stringIDToTypeID("grain"), ${s.g});
  dsColor.putDouble(stringIDToTypeID("blue"), ${s.b});
  dsDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), dsColor);
  dsDesc.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), ${s.opacity});
  dsDesc.putBoolean(stringIDToTypeID("useGlobalAngle"), true);
  dsDesc.putUnitDouble(stringIDToTypeID("localLightingAngle"), stringIDToTypeID("angleUnit"), ${s.angle});
  dsDesc.putUnitDouble(stringIDToTypeID("distance"), stringIDToTypeID("pixelsUnit"), ${s.distance});
  dsDesc.putUnitDouble(stringIDToTypeID("chokeMatte"), stringIDToTypeID("pixelsUnit"), ${s.spread});
  dsDesc.putUnitDouble(stringIDToTypeID("blur"), stringIDToTypeID("pixelsUnit"), ${s.size});
  fxDesc.putObject(stringIDToTypeID("dropShadow"), stringIDToTypeID("dropShadow"), dsDesc);
`;
  }

  if (styles.innerShadow) {
    const s = styles.innerShadow;
    const bm = s.blendMode || "multiply";
    effectBlocks += `
  // Inner Shadow
  var isDesc = new ActionDescriptor();
  isDesc.putBoolean(stringIDToTypeID("enabled"), true);
  isDesc.putBoolean(stringIDToTypeID("present"), true);
  isDesc.putBoolean(stringIDToTypeID("showInDialog"), true);
  isDesc.putEnumerated(stringIDToTypeID("mode"), stringIDToTypeID("blendMode"), stringIDToTypeID("${bm}"));
  var isColor = new ActionDescriptor();
  isColor.putDouble(stringIDToTypeID("red"), ${s.r});
  isColor.putDouble(stringIDToTypeID("grain"), ${s.g});
  isColor.putDouble(stringIDToTypeID("blue"), ${s.b});
  isDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), isColor);
  isDesc.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), ${s.opacity});
  isDesc.putBoolean(stringIDToTypeID("useGlobalAngle"), true);
  isDesc.putUnitDouble(stringIDToTypeID("localLightingAngle"), stringIDToTypeID("angleUnit"), ${s.angle});
  isDesc.putUnitDouble(stringIDToTypeID("distance"), stringIDToTypeID("pixelsUnit"), ${s.distance});
  isDesc.putUnitDouble(stringIDToTypeID("chokeMatte"), stringIDToTypeID("pixelsUnit"), ${s.choke});
  isDesc.putUnitDouble(stringIDToTypeID("blur"), stringIDToTypeID("pixelsUnit"), ${s.size});
  fxDesc.putObject(stringIDToTypeID("innerShadow"), stringIDToTypeID("innerShadow"), isDesc);
`;
  }

  if (styles.outerGlow) {
    const s = styles.outerGlow;
    const bm = s.blendMode || "screen";
    const tech = s.technique || "softMatte";
    effectBlocks += `
  // Outer Glow
  var ogDesc = new ActionDescriptor();
  ogDesc.putBoolean(stringIDToTypeID("enabled"), true);
  ogDesc.putBoolean(stringIDToTypeID("present"), true);
  ogDesc.putBoolean(stringIDToTypeID("showInDialog"), true);
  ogDesc.putEnumerated(stringIDToTypeID("mode"), stringIDToTypeID("blendMode"), stringIDToTypeID("${bm}"));
  var ogColor = new ActionDescriptor();
  ogColor.putDouble(stringIDToTypeID("red"), ${s.r});
  ogColor.putDouble(stringIDToTypeID("grain"), ${s.g});
  ogColor.putDouble(stringIDToTypeID("blue"), ${s.b});
  ogDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), ogColor);
  ogDesc.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), ${s.opacity});
  ogDesc.putEnumerated(stringIDToTypeID("glowTechnique"), stringIDToTypeID("matteTechnique"), stringIDToTypeID("${tech}"));
  ogDesc.putUnitDouble(stringIDToTypeID("chokeMatte"), stringIDToTypeID("pixelsUnit"), ${s.spread});
  ogDesc.putUnitDouble(stringIDToTypeID("blur"), stringIDToTypeID("pixelsUnit"), ${s.size});
  fxDesc.putObject(stringIDToTypeID("outerGlow"), stringIDToTypeID("outerGlow"), ogDesc);
`;
  }

  if (styles.innerGlow) {
    const s = styles.innerGlow;
    const bm = s.blendMode || "screen";
    const tech = s.technique || "softMatte";
    const src = s.source || "edgeHighlight";
    effectBlocks += `
  // Inner Glow
  var igDesc = new ActionDescriptor();
  igDesc.putBoolean(stringIDToTypeID("enabled"), true);
  igDesc.putBoolean(stringIDToTypeID("present"), true);
  igDesc.putBoolean(stringIDToTypeID("showInDialog"), true);
  igDesc.putEnumerated(stringIDToTypeID("mode"), stringIDToTypeID("blendMode"), stringIDToTypeID("${bm}"));
  var igColor = new ActionDescriptor();
  igColor.putDouble(stringIDToTypeID("red"), ${s.r});
  igColor.putDouble(stringIDToTypeID("grain"), ${s.g});
  igColor.putDouble(stringIDToTypeID("blue"), ${s.b});
  igDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), igColor);
  igDesc.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), ${s.opacity});
  igDesc.putEnumerated(stringIDToTypeID("glowTechnique"), stringIDToTypeID("matteTechnique"), stringIDToTypeID("${tech}"));
  igDesc.putEnumerated(stringIDToTypeID("innerGlowSource"), stringIDToTypeID("innerGlowSourceType"), stringIDToTypeID("${src}"));
  igDesc.putUnitDouble(stringIDToTypeID("chokeMatte"), stringIDToTypeID("pixelsUnit"), ${s.spread});
  igDesc.putUnitDouble(stringIDToTypeID("blur"), stringIDToTypeID("pixelsUnit"), ${s.size});
  fxDesc.putObject(stringIDToTypeID("innerGlow"), stringIDToTypeID("innerGlow"), igDesc);
`;
  }

  if (styles.bevelEmboss) {
    const s = styles.bevelEmboss;
    const ang = s.angle ?? 120;
    const alt = s.altitude ?? 30;
    effectBlocks += `
  // Bevel & Emboss
  var beDesc = new ActionDescriptor();
  beDesc.putBoolean(stringIDToTypeID("enabled"), true);
  beDesc.putBoolean(stringIDToTypeID("present"), true);
  beDesc.putBoolean(stringIDToTypeID("showInDialog"), true);
  beDesc.putEnumerated(stringIDToTypeID("bevelStyle"), stringIDToTypeID("bevelEmbossStyle"), stringIDToTypeID("${s.style}"));
  beDesc.putEnumerated(stringIDToTypeID("bevelTechnique"), stringIDToTypeID("bevelTechnique"), stringIDToTypeID("${s.technique}"));
  beDesc.putUnitDouble(stringIDToTypeID("strengthRatio"), stringIDToTypeID("percentUnit"), ${s.depth});
  beDesc.putEnumerated(stringIDToTypeID("bevelDirection"), stringIDToTypeID("bevelEmbossStampStyle"), stringIDToTypeID("${s.direction}"));
  beDesc.putUnitDouble(stringIDToTypeID("blur"), stringIDToTypeID("pixelsUnit"), ${s.size});
  beDesc.putUnitDouble(stringIDToTypeID("softness"), stringIDToTypeID("pixelsUnit"), ${s.soften});
  beDesc.putBoolean(stringIDToTypeID("useGlobalAngle"), true);
  beDesc.putUnitDouble(stringIDToTypeID("localLightingAngle"), stringIDToTypeID("angleUnit"), ${ang});
  beDesc.putUnitDouble(stringIDToTypeID("localLightingAltitude"), stringIDToTypeID("angleUnit"), ${alt});
  beDesc.putEnumerated(stringIDToTypeID("highlightMode"), stringIDToTypeID("blendMode"), stringIDToTypeID("screen"));
  beDesc.putUnitDouble(stringIDToTypeID("highlightOpacity"), stringIDToTypeID("percentUnit"), ${s.highlightOpacity});
  beDesc.putEnumerated(stringIDToTypeID("shadowMode"), stringIDToTypeID("blendMode"), stringIDToTypeID("multiply"));
  beDesc.putUnitDouble(stringIDToTypeID("shadowOpacity"), stringIDToTypeID("percentUnit"), ${s.shadowOpacity});
  fxDesc.putObject(stringIDToTypeID("bevelEmboss"), stringIDToTypeID("bevelEmboss"), beDesc);
`;
  }

  if (styles.colorOverlay) {
    const s = styles.colorOverlay;
    effectBlocks += `
  // Color Overlay (solidFill)
  var coDesc = new ActionDescriptor();
  coDesc.putBoolean(stringIDToTypeID("enabled"), true);
  coDesc.putBoolean(stringIDToTypeID("present"), true);
  coDesc.putBoolean(stringIDToTypeID("showInDialog"), true);
  coDesc.putEnumerated(stringIDToTypeID("mode"), stringIDToTypeID("blendMode"), stringIDToTypeID("${s.blendMode}"));
  coDesc.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), ${s.opacity});
  var coColor = new ActionDescriptor();
  coColor.putDouble(stringIDToTypeID("red"), ${s.r});
  coColor.putDouble(stringIDToTypeID("grain"), ${s.g});
  coColor.putDouble(stringIDToTypeID("blue"), ${s.b});
  coDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), coColor);
  fxDesc.putObject(stringIDToTypeID("solidFill"), stringIDToTypeID("solidFill"), coDesc);
`;
  }

  if (styles.gradientOverlay) {
    const s = styles.gradientOverlay;
    const gt = s.gradientType || "linear";
    effectBlocks += `
  // Gradient Overlay (gradientFill)
  var gfDesc = new ActionDescriptor();
  gfDesc.putBoolean(stringIDToTypeID("enabled"), true);
  gfDesc.putBoolean(stringIDToTypeID("present"), true);
  gfDesc.putBoolean(stringIDToTypeID("showInDialog"), true);
  gfDesc.putEnumerated(stringIDToTypeID("mode"), stringIDToTypeID("blendMode"), stringIDToTypeID("${s.blendMode}"));
  gfDesc.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), ${s.opacity});
  var gradDesc = new ActionDescriptor();
  gradDesc.putString(stringIDToTypeID("name"), "Custom");
  gradDesc.putEnumerated(stringIDToTypeID("gradientForm"), stringIDToTypeID("gradientForm"), stringIDToTypeID("customStops"));
  var csList = new ActionList();
  var gs1 = new ActionDescriptor();
  var gc1 = new ActionDescriptor();
  gc1.putDouble(stringIDToTypeID("red"), ${s.color1.r});
  gc1.putDouble(stringIDToTypeID("grain"), ${s.color1.g});
  gc1.putDouble(stringIDToTypeID("blue"), ${s.color1.b});
  gs1.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), gc1);
  gs1.putEnumerated(stringIDToTypeID("type"), stringIDToTypeID("colorStopType"), stringIDToTypeID("userStop"));
  gs1.putInteger(stringIDToTypeID("location"), 0);
  gs1.putInteger(stringIDToTypeID("midpoint"), 50);
  csList.putObject(stringIDToTypeID("colorStop"), gs1);
  var gs2 = new ActionDescriptor();
  var gc2 = new ActionDescriptor();
  gc2.putDouble(stringIDToTypeID("red"), ${s.color2.r});
  gc2.putDouble(stringIDToTypeID("grain"), ${s.color2.g});
  gc2.putDouble(stringIDToTypeID("blue"), ${s.color2.b});
  gs2.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), gc2);
  gs2.putEnumerated(stringIDToTypeID("type"), stringIDToTypeID("colorStopType"), stringIDToTypeID("userStop"));
  gs2.putInteger(stringIDToTypeID("location"), 4096);
  gs2.putInteger(stringIDToTypeID("midpoint"), 50);
  csList.putObject(stringIDToTypeID("colorStop"), gs2);
  gradDesc.putList(stringIDToTypeID("colors"), csList);
  var tsList = new ActionList();
  var ts1 = new ActionDescriptor();
  ts1.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), 100);
  ts1.putInteger(stringIDToTypeID("location"), 0);
  ts1.putInteger(stringIDToTypeID("midpoint"), 50);
  tsList.putObject(stringIDToTypeID("transparencyStop"), ts1);
  var ts2 = new ActionDescriptor();
  ts2.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), 100);
  ts2.putInteger(stringIDToTypeID("location"), 4096);
  ts2.putInteger(stringIDToTypeID("midpoint"), 50);
  tsList.putObject(stringIDToTypeID("transparencyStop"), ts2);
  gradDesc.putList(stringIDToTypeID("transparency"), tsList);
  gfDesc.putObject(stringIDToTypeID("gradient"), stringIDToTypeID("gradient"), gradDesc);
  gfDesc.putUnitDouble(stringIDToTypeID("angle"), stringIDToTypeID("angleUnit"), ${s.angle});
  gfDesc.putEnumerated(stringIDToTypeID("type"), stringIDToTypeID("gradientType"), stringIDToTypeID("${gt}"));
  gfDesc.putUnitDouble(stringIDToTypeID("scale"), stringIDToTypeID("percentUnit"), ${s.scale});
  fxDesc.putObject(stringIDToTypeID("gradientFill"), stringIDToTypeID("gradientFill"), gfDesc);
`;
  }

  if (styles.patternOverlay) {
    const s = styles.patternOverlay;
    effectBlocks += `
  // Pattern Overlay (patternFill)
  var pfDesc = new ActionDescriptor();
  pfDesc.putBoolean(stringIDToTypeID("enabled"), true);
  pfDesc.putBoolean(stringIDToTypeID("present"), true);
  pfDesc.putBoolean(stringIDToTypeID("showInDialog"), true);
  pfDesc.putEnumerated(stringIDToTypeID("mode"), stringIDToTypeID("blendMode"), stringIDToTypeID("${s.blendMode}"));
  pfDesc.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), ${s.opacity});
  var patDesc = new ActionDescriptor();
  patDesc.putString(stringIDToTypeID("name"), "${s.patternName}");
  pfDesc.putObject(stringIDToTypeID("pattern"), stringIDToTypeID("pattern"), patDesc);
  pfDesc.putUnitDouble(stringIDToTypeID("scale"), stringIDToTypeID("percentUnit"), ${s.scale});
  fxDesc.putObject(stringIDToTypeID("patternFill"), stringIDToTypeID("patternFill"), pfDesc);
`;
  }

  if (styles.satin) {
    const s = styles.satin;
    effectBlocks += `
  // Satin (chromeFX)
  var satDesc = new ActionDescriptor();
  satDesc.putBoolean(stringIDToTypeID("enabled"), true);
  satDesc.putBoolean(stringIDToTypeID("present"), true);
  satDesc.putBoolean(stringIDToTypeID("showInDialog"), true);
  satDesc.putEnumerated(stringIDToTypeID("mode"), stringIDToTypeID("blendMode"), stringIDToTypeID("${s.blendMode}"));
  var satColor = new ActionDescriptor();
  satColor.putDouble(stringIDToTypeID("red"), ${s.r});
  satColor.putDouble(stringIDToTypeID("grain"), ${s.g});
  satColor.putDouble(stringIDToTypeID("blue"), ${s.b});
  satDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), satColor);
  satDesc.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), ${s.opacity});
  satDesc.putUnitDouble(stringIDToTypeID("localLightingAngle"), stringIDToTypeID("angleUnit"), ${s.angle});
  satDesc.putUnitDouble(stringIDToTypeID("distance"), stringIDToTypeID("pixelsUnit"), ${s.distance});
  satDesc.putUnitDouble(stringIDToTypeID("blur"), stringIDToTypeID("pixelsUnit"), ${s.size});
  satDesc.putBoolean(stringIDToTypeID("invert"), false);
  fxDesc.putObject(stringIDToTypeID("chromeFX"), stringIDToTypeID("chromeFX"), satDesc);
`;
  }

  if (styles.stroke) {
    const s = styles.stroke;
    effectBlocks += `
  // Stroke (frameFX)
  var stDesc = new ActionDescriptor();
  stDesc.putBoolean(stringIDToTypeID("enabled"), true);
  stDesc.putBoolean(stringIDToTypeID("present"), true);
  stDesc.putBoolean(stringIDToTypeID("showInDialog"), true);
  stDesc.putEnumerated(stringIDToTypeID("style"), stringIDToTypeID("frameStyle"), stringIDToTypeID("${s.position}"));
  stDesc.putEnumerated(stringIDToTypeID("paintType"), stringIDToTypeID("frameFill"), stringIDToTypeID("solidColor"));
  stDesc.putEnumerated(stringIDToTypeID("mode"), stringIDToTypeID("blendMode"), stringIDToTypeID("${s.blendMode}"));
  stDesc.putUnitDouble(stringIDToTypeID("opacity"), stringIDToTypeID("percentUnit"), ${s.opacity});
  stDesc.putUnitDouble(stringIDToTypeID("size"), stringIDToTypeID("pixelsUnit"), ${s.size});
  var stColor = new ActionDescriptor();
  stColor.putDouble(stringIDToTypeID("red"), ${s.r});
  stColor.putDouble(stringIDToTypeID("grain"), ${s.g});
  stColor.putDouble(stringIDToTypeID("blue"), ${s.b});
  stDesc.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), stColor);
  fxDesc.putObject(stringIDToTypeID("frameFX"), stringIDToTypeID("frameFX"), stDesc);
`;
  }

  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putProperty(stringIDToTypeID("property"), stringIDToTypeID("layerEffects"));
  ref.putEnumerated(stringIDToTypeID("layer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var fxDesc = new ActionDescriptor();
  fxDesc.putUnitDouble(stringIDToTypeID("scale"), stringIDToTypeID("percentUnit"), 100);
${effectBlocks}
  desc.putObject(stringIDToTypeID("to"), stringIDToTypeID("layerEffects"), fxDesc);

  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);
  return "ok";
})();
`;
}
