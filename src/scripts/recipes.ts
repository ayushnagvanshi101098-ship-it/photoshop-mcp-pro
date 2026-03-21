/**
 * Effect recipe ExtendScript generators.
 * Each function returns an ExtendScript string that applies a complete multi-effect recipe.
 * All recipes wrap in suspendHistory for single-undo.
 */

// ─── Helpers ────────────────────────────────────────────────────────────────

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.substring(0, 2), 16),
    g: parseInt(h.substring(2, 4), 16),
    b: parseInt(h.substring(4, 6), 16),
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function colorBlock(varName: string, r: number, g: number, b: number): string {
  return `
  var ${varName} = new ActionDescriptor();
  ${varName}.putDouble(stringIDToTypeID("red"), ${r});
  ${varName}.putDouble(stringIDToTypeID("grain"), ${g});
  ${varName}.putDouble(stringIDToTypeID("blue"), ${b});`;
}

function effectHeader(): string {
  return `
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putProperty(stringIDToTypeID("property"), stringIDToTypeID("layerEffects"));
  ref.putEnumerated(stringIDToTypeID("layer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var fxDesc = new ActionDescriptor();
  fxDesc.putUnitDouble(stringIDToTypeID("scale"), stringIDToTypeID("percentUnit"), 100);`;
}

function effectFooter(): string {
  return `
  desc.putObject(stringIDToTypeID("to"), stringIDToTypeID("layerEffects"), fxDesc);
  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);`;
}

function effectBool(varName: string): string {
  return `
  ${varName}.putBoolean(stringIDToTypeID("enabled"), true);
  ${varName}.putBoolean(stringIDToTypeID("present"), true);
  ${varName}.putBoolean(stringIDToTypeID("showInDialog"), true);`;
}

function gradientStops2(
  c1: { r: number; g: number; b: number },
  c2: { r: number; g: number; b: number }
): string {
  return `
  var gradDesc = new ActionDescriptor();
  gradDesc.putString(stringIDToTypeID("name"), "Custom");
  gradDesc.putEnumerated(stringIDToTypeID("gradientForm"), stringIDToTypeID("gradientForm"), stringIDToTypeID("customStops"));
  var csList = new ActionList();
  var gs1 = new ActionDescriptor();
  var gc1 = new ActionDescriptor();
  gc1.putDouble(stringIDToTypeID("red"), ${c1.r});
  gc1.putDouble(stringIDToTypeID("grain"), ${c1.g});
  gc1.putDouble(stringIDToTypeID("blue"), ${c1.b});
  gs1.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), gc1);
  gs1.putEnumerated(stringIDToTypeID("type"), stringIDToTypeID("colorStopType"), stringIDToTypeID("userStop"));
  gs1.putInteger(stringIDToTypeID("location"), 0);
  gs1.putInteger(stringIDToTypeID("midpoint"), 50);
  csList.putObject(stringIDToTypeID("colorStop"), gs1);
  var gs2 = new ActionDescriptor();
  var gc2 = new ActionDescriptor();
  gc2.putDouble(stringIDToTypeID("red"), ${c2.r});
  gc2.putDouble(stringIDToTypeID("grain"), ${c2.g});
  gc2.putDouble(stringIDToTypeID("blue"), ${c2.b});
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
  gradDesc.putList(stringIDToTypeID("transparency"), tsList);`;
}

function gradientStops3(
  c1: { r: number; g: number; b: number },
  c2: { r: number; g: number; b: number },
  c3: { r: number; g: number; b: number }
): string {
  return `
  var gradDesc = new ActionDescriptor();
  gradDesc.putString(stringIDToTypeID("name"), "Custom");
  gradDesc.putEnumerated(stringIDToTypeID("gradientForm"), stringIDToTypeID("gradientForm"), stringIDToTypeID("customStops"));
  var csList = new ActionList();
  var gs1 = new ActionDescriptor();
  var gc1 = new ActionDescriptor();
  gc1.putDouble(stringIDToTypeID("red"), ${c1.r});
  gc1.putDouble(stringIDToTypeID("grain"), ${c1.g});
  gc1.putDouble(stringIDToTypeID("blue"), ${c1.b});
  gs1.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), gc1);
  gs1.putEnumerated(stringIDToTypeID("type"), stringIDToTypeID("colorStopType"), stringIDToTypeID("userStop"));
  gs1.putInteger(stringIDToTypeID("location"), 0);
  gs1.putInteger(stringIDToTypeID("midpoint"), 50);
  csList.putObject(stringIDToTypeID("colorStop"), gs1);
  var gs2 = new ActionDescriptor();
  var gc2 = new ActionDescriptor();
  gc2.putDouble(stringIDToTypeID("red"), ${c2.r});
  gc2.putDouble(stringIDToTypeID("grain"), ${c2.g});
  gc2.putDouble(stringIDToTypeID("blue"), ${c2.b});
  gs2.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), gc2);
  gs2.putEnumerated(stringIDToTypeID("type"), stringIDToTypeID("colorStopType"), stringIDToTypeID("userStop"));
  gs2.putInteger(stringIDToTypeID("location"), 2048);
  gs2.putInteger(stringIDToTypeID("midpoint"), 50);
  csList.putObject(stringIDToTypeID("colorStop"), gs2);
  var gs3 = new ActionDescriptor();
  var gc3 = new ActionDescriptor();
  gc3.putDouble(stringIDToTypeID("red"), ${c3.r});
  gc3.putDouble(stringIDToTypeID("grain"), ${c3.g});
  gc3.putDouble(stringIDToTypeID("blue"), ${c3.b});
  gs3.putObject(stringIDToTypeID("color"), stringIDToTypeID("RGBColor"), gc3);
  gs3.putEnumerated(stringIDToTypeID("type"), stringIDToTypeID("colorStopType"), stringIDToTypeID("userStop"));
  gs3.putInteger(stringIDToTypeID("location"), 4096);
  gs3.putInteger(stringIDToTypeID("midpoint"), 50);
  csList.putObject(stringIDToTypeID("colorStop"), gs3);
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
  gradDesc.putList(stringIDToTypeID("transparency"), tsList);`;
}

// ─── Layer-Style-Only Recipes ───────────────────────────────────────────────

export function neonGlowScript(
  intensity: number = 1.0,
  color?: string,
  _angle?: number
): string {
  const i = clamp(intensity, 0.5, 1.5);
  const c = hexToRgb(color || '#FF006E');

  return `
app.activeDocument.suspendHistory('Recipe: Neon Glow', function() {
  var s2t = stringIDToTypeID;
${effectHeader()}

  // Outer Glow
  var ogDesc = new ActionDescriptor();
${effectBool('ogDesc')}
  ogDesc.putEnumerated(s2t("mode"), s2t("blendMode"), s2t("screen"));
${colorBlock('ogColor', c.r, c.g, c.b)}
  ogDesc.putObject(s2t("color"), s2t("RGBColor"), ogColor);
  ogDesc.putUnitDouble(s2t("opacity"), s2t("percentUnit"), ${clamp(Math.round(80 * i), 0, 100)});
  ogDesc.putEnumerated(s2t("glowTechnique"), s2t("matteTechnique"), s2t("softMatte"));
  ogDesc.putUnitDouble(s2t("chokeMatte"), s2t("pixelsUnit"), 0);
  ogDesc.putUnitDouble(s2t("blur"), s2t("pixelsUnit"), ${Math.round(20 * i)});
  fxDesc.putObject(s2t("outerGlow"), s2t("outerGlow"), ogDesc);

  // Inner Glow
  var igDesc = new ActionDescriptor();
${effectBool('igDesc')}
  igDesc.putEnumerated(s2t("mode"), s2t("blendMode"), s2t("screen"));
${colorBlock('igColor', c.r, c.g, c.b)}
  igDesc.putObject(s2t("color"), s2t("RGBColor"), igColor);
  igDesc.putUnitDouble(s2t("opacity"), s2t("percentUnit"), ${clamp(Math.round(50 * i), 0, 100)});
  igDesc.putEnumerated(s2t("glowTechnique"), s2t("matteTechnique"), s2t("softMatte"));
  igDesc.putEnumerated(s2t("innerGlowSource"), s2t("innerGlowSourceType"), s2t("edgeHighlight"));
  igDesc.putUnitDouble(s2t("chokeMatte"), s2t("pixelsUnit"), 0);
  igDesc.putUnitDouble(s2t("blur"), s2t("pixelsUnit"), ${Math.round(5 * i)});
  fxDesc.putObject(s2t("innerGlow"), s2t("innerGlow"), igDesc);

  // Color Overlay (solidFill) - white at low opacity
  var coDesc = new ActionDescriptor();
${effectBool('coDesc')}
  coDesc.putEnumerated(s2t("mode"), s2t("blendMode"), s2t("normal"));
  coDesc.putUnitDouble(s2t("opacity"), s2t("percentUnit"), ${clamp(Math.round(30 * i), 0, 100)});
${colorBlock('coColor', 255, 255, 255)}
  coDesc.putObject(s2t("color"), s2t("RGBColor"), coColor);
  fxDesc.putObject(s2t("solidFill"), s2t("solidFill"), coDesc);

  // Drop Shadow (glow color, distance 0 = glow beneath)
  var dsDesc = new ActionDescriptor();
${effectBool('dsDesc')}
  dsDesc.putEnumerated(s2t("mode"), s2t("blendMode"), s2t("screen"));
${colorBlock('dsColor', c.r, c.g, c.b)}
  dsDesc.putObject(s2t("color"), s2t("RGBColor"), dsColor);
  dsDesc.putUnitDouble(s2t("opacity"), s2t("percentUnit"), ${clamp(Math.round(50 * i), 0, 100)});
  dsDesc.putBoolean(s2t("useGlobalAngle"), true);
  dsDesc.putUnitDouble(s2t("localLightingAngle"), s2t("angleUnit"), 120);
  dsDesc.putUnitDouble(s2t("distance"), s2t("pixelsUnit"), 0);
  dsDesc.putUnitDouble(s2t("chokeMatte"), s2t("pixelsUnit"), 0);
  dsDesc.putUnitDouble(s2t("blur"), s2t("pixelsUnit"), ${Math.round(30 * i)});
  fxDesc.putObject(s2t("dropShadow"), s2t("dropShadow"), dsDesc);

${effectFooter()}
  return "Neon Glow applied";
});
`;
}

export function metallicTextScript(
  intensity: number = 1.0,
  color?: string,
  angle?: number
): string {
  const i = clamp(intensity, 0.5, 1.5);
  const ang = angle ?? 90;
  const isGold = color?.toLowerCase() === 'gold';
  const c1 = isGold ? hexToRgb('#FFD700') : hexToRgb('#C0C0C0');
  const c2 = isGold ? hexToRgb('#8B6914') : hexToRgb('#404040');

  return `
app.activeDocument.suspendHistory('Recipe: Metallic Text', function() {
  var s2t = stringIDToTypeID;
${effectHeader()}

  // Bevel & Emboss
  var beDesc = new ActionDescriptor();
${effectBool('beDesc')}
  beDesc.putEnumerated(s2t("bevelStyle"), s2t("bevelEmbossStyle"), s2t("innerBevel"));
  beDesc.putEnumerated(s2t("bevelTechnique"), s2t("bevelTechnique"), s2t("slopeLimitMatte"));
  beDesc.putUnitDouble(s2t("strengthRatio"), s2t("percentUnit"), ${Math.round(300 * i)});
  beDesc.putEnumerated(s2t("bevelDirection"), s2t("bevelEmbossStampStyle"), s2t("stampIn"));
  beDesc.putUnitDouble(s2t("blur"), s2t("pixelsUnit"), 3);
  beDesc.putUnitDouble(s2t("softness"), s2t("pixelsUnit"), 0);
  beDesc.putBoolean(s2t("useGlobalAngle"), true);
  beDesc.putUnitDouble(s2t("localLightingAngle"), s2t("angleUnit"), ${ang});
  beDesc.putUnitDouble(s2t("localLightingAltitude"), s2t("angleUnit"), 30);
  beDesc.putEnumerated(s2t("highlightMode"), s2t("blendMode"), s2t("screen"));
  beDesc.putUnitDouble(s2t("highlightOpacity"), s2t("percentUnit"), 75);
  beDesc.putEnumerated(s2t("shadowMode"), s2t("blendMode"), s2t("multiply"));
  beDesc.putUnitDouble(s2t("shadowOpacity"), s2t("percentUnit"), 75);
  fxDesc.putObject(s2t("bevelEmboss"), s2t("bevelEmboss"), beDesc);

  // Gradient Overlay
  var gfDesc = new ActionDescriptor();
${effectBool('gfDesc')}
  gfDesc.putEnumerated(s2t("mode"), s2t("blendMode"), s2t("normal"));
  gfDesc.putUnitDouble(s2t("opacity"), s2t("percentUnit"), 100);
${gradientStops2(c1, c2)}
  gfDesc.putObject(s2t("gradient"), s2t("gradient"), gradDesc);
  gfDesc.putUnitDouble(s2t("angle"), s2t("angleUnit"), ${ang});
  gfDesc.putEnumerated(s2t("type"), s2t("gradientType"), s2t("linear"));
  gfDesc.putUnitDouble(s2t("scale"), s2t("percentUnit"), 100);
  fxDesc.putObject(s2t("gradientFill"), s2t("gradientFill"), gfDesc);

  // Drop Shadow
  var dsDesc = new ActionDescriptor();
${effectBool('dsDesc')}
  dsDesc.putEnumerated(s2t("mode"), s2t("blendMode"), s2t("multiply"));
${colorBlock('dsColor', 0, 0, 0)}
  dsDesc.putObject(s2t("color"), s2t("RGBColor"), dsColor);
  dsDesc.putUnitDouble(s2t("opacity"), s2t("percentUnit"), ${clamp(Math.round(60 * i), 0, 100)});
  dsDesc.putBoolean(s2t("useGlobalAngle"), true);
  dsDesc.putUnitDouble(s2t("localLightingAngle"), s2t("angleUnit"), 120);
  dsDesc.putUnitDouble(s2t("distance"), s2t("pixelsUnit"), 3);
  dsDesc.putUnitDouble(s2t("chokeMatte"), s2t("pixelsUnit"), 0);
  dsDesc.putUnitDouble(s2t("blur"), s2t("pixelsUnit"), 5);
  fxDesc.putObject(s2t("dropShadow"), s2t("dropShadow"), dsDesc);

  // Satin (chromeFX)
  var satDesc = new ActionDescriptor();
${effectBool('satDesc')}
  satDesc.putEnumerated(s2t("mode"), s2t("blendMode"), s2t("multiply"));
${colorBlock('satColor', 0, 0, 0)}
  satDesc.putObject(s2t("color"), s2t("RGBColor"), satColor);
  satDesc.putUnitDouble(s2t("opacity"), s2t("percentUnit"), ${clamp(Math.round(30 * i), 0, 100)});
  satDesc.putUnitDouble(s2t("localLightingAngle"), s2t("angleUnit"), 19);
  satDesc.putUnitDouble(s2t("distance"), s2t("pixelsUnit"), 11);
  satDesc.putUnitDouble(s2t("blur"), s2t("pixelsUnit"), 14);
  satDesc.putBoolean(s2t("invert"), false);
  fxDesc.putObject(s2t("chromeFX"), s2t("chromeFX"), satDesc);

${effectFooter()}
  return "Metallic Text applied";
});
`;
}

export function glassTextScript(
  intensity: number = 1.0,
  _color?: string,
  angle?: number
): string {
  const i = clamp(intensity, 0.5, 1.5);
  const ang = angle ?? 90;

  return `
app.activeDocument.suspendHistory('Recipe: Glass Text', function() {
  var s2t = stringIDToTypeID;
${effectHeader()}

  // Inner Shadow
  var isDesc = new ActionDescriptor();
${effectBool('isDesc')}
  isDesc.putEnumerated(s2t("mode"), s2t("blendMode"), s2t("multiply"));
${colorBlock('isColor', 0, 0, 0)}
  isDesc.putObject(s2t("color"), s2t("RGBColor"), isColor);
  isDesc.putUnitDouble(s2t("opacity"), s2t("percentUnit"), ${clamp(Math.round(50 * i), 0, 100)});
  isDesc.putBoolean(s2t("useGlobalAngle"), true);
  isDesc.putUnitDouble(s2t("localLightingAngle"), s2t("angleUnit"), ${ang});
  isDesc.putUnitDouble(s2t("distance"), s2t("pixelsUnit"), 2);
  isDesc.putUnitDouble(s2t("chokeMatte"), s2t("pixelsUnit"), 0);
  isDesc.putUnitDouble(s2t("blur"), s2t("pixelsUnit"), 3);
  fxDesc.putObject(s2t("innerShadow"), s2t("innerShadow"), isDesc);

  // Gradient Overlay (white to transparent white)
  var gfDesc = new ActionDescriptor();
${effectBool('gfDesc')}
  gfDesc.putEnumerated(s2t("mode"), s2t("blendMode"), s2t("normal"));
  gfDesc.putUnitDouble(s2t("opacity"), s2t("percentUnit"), ${clamp(Math.round(20 * i), 0, 100)});
  var gradDesc = new ActionDescriptor();
  gradDesc.putString(s2t("name"), "Custom");
  gradDesc.putEnumerated(s2t("gradientForm"), s2t("gradientForm"), s2t("customStops"));
  var csList = new ActionList();
  var gs1 = new ActionDescriptor();
  var gc1 = new ActionDescriptor();
  gc1.putDouble(s2t("red"), 255);
  gc1.putDouble(s2t("grain"), 255);
  gc1.putDouble(s2t("blue"), 255);
  gs1.putObject(s2t("color"), s2t("RGBColor"), gc1);
  gs1.putEnumerated(s2t("type"), s2t("colorStopType"), s2t("userStop"));
  gs1.putInteger(s2t("location"), 0);
  gs1.putInteger(s2t("midpoint"), 50);
  csList.putObject(s2t("colorStop"), gs1);
  var gs2 = new ActionDescriptor();
  var gc2 = new ActionDescriptor();
  gc2.putDouble(s2t("red"), 255);
  gc2.putDouble(s2t("grain"), 255);
  gc2.putDouble(s2t("blue"), 255);
  gs2.putObject(s2t("color"), s2t("RGBColor"), gc2);
  gs2.putEnumerated(s2t("type"), s2t("colorStopType"), s2t("userStop"));
  gs2.putInteger(s2t("location"), 4096);
  gs2.putInteger(s2t("midpoint"), 50);
  csList.putObject(s2t("colorStop"), gs2);
  gradDesc.putList(s2t("colors"), csList);
  // Transparency: 100% at top to 0% at bottom
  var tsList = new ActionList();
  var ts1 = new ActionDescriptor();
  ts1.putUnitDouble(s2t("opacity"), s2t("percentUnit"), 100);
  ts1.putInteger(s2t("location"), 0);
  ts1.putInteger(s2t("midpoint"), 50);
  tsList.putObject(s2t("transparencyStop"), ts1);
  var ts2 = new ActionDescriptor();
  ts2.putUnitDouble(s2t("opacity"), s2t("percentUnit"), 0);
  ts2.putInteger(s2t("location"), 4096);
  ts2.putInteger(s2t("midpoint"), 50);
  tsList.putObject(s2t("transparencyStop"), ts2);
  gradDesc.putList(s2t("transparency"), tsList);
  gfDesc.putObject(s2t("gradient"), s2t("gradient"), gradDesc);
  gfDesc.putUnitDouble(s2t("angle"), s2t("angleUnit"), ${ang});
  gfDesc.putEnumerated(s2t("type"), s2t("gradientType"), s2t("linear"));
  gfDesc.putUnitDouble(s2t("scale"), s2t("percentUnit"), 100);
  fxDesc.putObject(s2t("gradientFill"), s2t("gradientFill"), gfDesc);

  // Stroke (frameFX) - white 1px outside
  var stDesc = new ActionDescriptor();
${effectBool('stDesc')}
  stDesc.putEnumerated(s2t("style"), s2t("frameStyle"), s2t("outsetFrame"));
  stDesc.putEnumerated(s2t("paintType"), s2t("frameFill"), s2t("solidColor"));
  stDesc.putEnumerated(s2t("mode"), s2t("blendMode"), s2t("normal"));
  stDesc.putUnitDouble(s2t("opacity"), s2t("percentUnit"), ${clamp(Math.round(40 * i), 0, 100)});
  stDesc.putUnitDouble(s2t("size"), s2t("pixelsUnit"), 1);
${colorBlock('stColor', 255, 255, 255)}
  stDesc.putObject(s2t("color"), s2t("RGBColor"), stColor);
  fxDesc.putObject(s2t("frameFX"), s2t("frameFX"), stDesc);

  // Bevel & Emboss - soft, subtle
  var beDesc = new ActionDescriptor();
${effectBool('beDesc')}
  beDesc.putEnumerated(s2t("bevelStyle"), s2t("bevelEmbossStyle"), s2t("innerBevel"));
  beDesc.putEnumerated(s2t("bevelTechnique"), s2t("bevelTechnique"), s2t("softMatte"));
  beDesc.putUnitDouble(s2t("strengthRatio"), s2t("percentUnit"), 100);
  beDesc.putEnumerated(s2t("bevelDirection"), s2t("bevelEmbossStampStyle"), s2t("stampIn"));
  beDesc.putUnitDouble(s2t("blur"), s2t("pixelsUnit"), 1);
  beDesc.putUnitDouble(s2t("softness"), s2t("pixelsUnit"), 0);
  beDesc.putBoolean(s2t("useGlobalAngle"), true);
  beDesc.putUnitDouble(s2t("localLightingAngle"), s2t("angleUnit"), ${ang});
  beDesc.putUnitDouble(s2t("localLightingAltitude"), s2t("angleUnit"), 30);
  beDesc.putEnumerated(s2t("highlightMode"), s2t("blendMode"), s2t("screen"));
  beDesc.putUnitDouble(s2t("highlightOpacity"), s2t("percentUnit"), ${clamp(Math.round(50 * i), 0, 100)});
  beDesc.putEnumerated(s2t("shadowMode"), s2t("blendMode"), s2t("multiply"));
  beDesc.putUnitDouble(s2t("shadowOpacity"), s2t("percentUnit"), ${clamp(Math.round(20 * i), 0, 100)});
  fxDesc.putObject(s2t("bevelEmboss"), s2t("bevelEmboss"), beDesc);

${effectFooter()}
  return "Glass Text applied";
});
`;
}

export function embossedScript(
  intensity: number = 1.0,
  _color?: string,
  angle?: number
): string {
  const i = clamp(intensity, 0.5, 1.5);
  const ang = angle ?? 120;

  return `
app.activeDocument.suspendHistory('Recipe: Embossed', function() {
  var s2t = stringIDToTypeID;
${effectHeader()}

  // Bevel & Emboss
  var beDesc = new ActionDescriptor();
${effectBool('beDesc')}
  beDesc.putEnumerated(s2t("bevelStyle"), s2t("bevelEmbossStyle"), s2t("emboss"));
  beDesc.putEnumerated(s2t("bevelTechnique"), s2t("bevelTechnique"), s2t("softMatte"));
  beDesc.putUnitDouble(s2t("strengthRatio"), s2t("percentUnit"), ${Math.round(200 * i)});
  beDesc.putEnumerated(s2t("bevelDirection"), s2t("bevelEmbossStampStyle"), s2t("stampIn"));
  beDesc.putUnitDouble(s2t("blur"), s2t("pixelsUnit"), 3);
  beDesc.putUnitDouble(s2t("softness"), s2t("pixelsUnit"), 0);
  beDesc.putBoolean(s2t("useGlobalAngle"), true);
  beDesc.putUnitDouble(s2t("localLightingAngle"), s2t("angleUnit"), ${ang});
  beDesc.putUnitDouble(s2t("localLightingAltitude"), s2t("angleUnit"), 30);
  beDesc.putEnumerated(s2t("highlightMode"), s2t("blendMode"), s2t("screen"));
  beDesc.putUnitDouble(s2t("highlightOpacity"), s2t("percentUnit"), 75);
  beDesc.putEnumerated(s2t("shadowMode"), s2t("blendMode"), s2t("multiply"));
  beDesc.putUnitDouble(s2t("shadowOpacity"), s2t("percentUnit"), 75);
  fxDesc.putObject(s2t("bevelEmboss"), s2t("bevelEmboss"), beDesc);

  // Inner Shadow
  var isDesc = new ActionDescriptor();
${effectBool('isDesc')}
  isDesc.putEnumerated(s2t("mode"), s2t("blendMode"), s2t("multiply"));
${colorBlock('isColor', 0, 0, 0)}
  isDesc.putObject(s2t("color"), s2t("RGBColor"), isColor);
  isDesc.putUnitDouble(s2t("opacity"), s2t("percentUnit"), ${clamp(Math.round(40 * i), 0, 100)});
  isDesc.putBoolean(s2t("useGlobalAngle"), true);
  isDesc.putUnitDouble(s2t("localLightingAngle"), s2t("angleUnit"), ${ang});
  isDesc.putUnitDouble(s2t("distance"), s2t("pixelsUnit"), 1);
  isDesc.putUnitDouble(s2t("chokeMatte"), s2t("pixelsUnit"), 0);
  isDesc.putUnitDouble(s2t("blur"), s2t("pixelsUnit"), 2);
  fxDesc.putObject(s2t("innerShadow"), s2t("innerShadow"), isDesc);

${effectFooter()}
  return "Embossed applied";
});
`;
}

export function goldFoilScript(
  intensity: number = 1.0,
  _color?: string,
  angle?: number
): string {
  const i = clamp(intensity, 0.5, 1.5);
  const ang = angle ?? 135;
  const c1 = hexToRgb('#8B6914');
  const c2 = hexToRgb('#FFD700');
  const c3 = hexToRgb('#8B6914');

  return `
app.activeDocument.suspendHistory('Recipe: Gold Foil', function() {
  var s2t = stringIDToTypeID;
${effectHeader()}

  // Gradient Overlay (3-stop gold)
  var gfDesc = new ActionDescriptor();
${effectBool('gfDesc')}
  gfDesc.putEnumerated(s2t("mode"), s2t("blendMode"), s2t("normal"));
  gfDesc.putUnitDouble(s2t("opacity"), s2t("percentUnit"), 100);
${gradientStops3(c1, c2, c3)}
  gfDesc.putObject(s2t("gradient"), s2t("gradient"), gradDesc);
  gfDesc.putUnitDouble(s2t("angle"), s2t("angleUnit"), ${ang});
  gfDesc.putEnumerated(s2t("type"), s2t("gradientType"), s2t("linear"));
  gfDesc.putUnitDouble(s2t("scale"), s2t("percentUnit"), 100);
  fxDesc.putObject(s2t("gradientFill"), s2t("gradientFill"), gfDesc);

  // Bevel & Emboss
  var beDesc = new ActionDescriptor();
${effectBool('beDesc')}
  beDesc.putEnumerated(s2t("bevelStyle"), s2t("bevelEmbossStyle"), s2t("innerBevel"));
  beDesc.putEnumerated(s2t("bevelTechnique"), s2t("bevelTechnique"), s2t("slopeLimitMatte"));
  beDesc.putUnitDouble(s2t("strengthRatio"), s2t("percentUnit"), ${Math.round(200 * i)});
  beDesc.putEnumerated(s2t("bevelDirection"), s2t("bevelEmbossStampStyle"), s2t("stampIn"));
  beDesc.putUnitDouble(s2t("blur"), s2t("pixelsUnit"), 4);
  beDesc.putUnitDouble(s2t("softness"), s2t("pixelsUnit"), 0);
  beDesc.putBoolean(s2t("useGlobalAngle"), true);
  beDesc.putUnitDouble(s2t("localLightingAngle"), s2t("angleUnit"), ${ang});
  beDesc.putUnitDouble(s2t("localLightingAltitude"), s2t("angleUnit"), 30);
  beDesc.putEnumerated(s2t("highlightMode"), s2t("blendMode"), s2t("screen"));
  beDesc.putUnitDouble(s2t("highlightOpacity"), s2t("percentUnit"), 90);
  beDesc.putEnumerated(s2t("shadowMode"), s2t("blendMode"), s2t("multiply"));
  beDesc.putUnitDouble(s2t("shadowOpacity"), s2t("percentUnit"), 60);
  fxDesc.putObject(s2t("bevelEmboss"), s2t("bevelEmboss"), beDesc);

  // Satin (chromeFX)
  var satDesc = new ActionDescriptor();
${effectBool('satDesc')}
  satDesc.putEnumerated(s2t("mode"), s2t("blendMode"), s2t("multiply"));
${colorBlock('satColor', 62, 39, 35)}
  satDesc.putObject(s2t("color"), s2t("RGBColor"), satColor);
  satDesc.putUnitDouble(s2t("opacity"), s2t("percentUnit"), ${clamp(Math.round(30 * i), 0, 100)});
  satDesc.putUnitDouble(s2t("localLightingAngle"), s2t("angleUnit"), 19);
  satDesc.putUnitDouble(s2t("distance"), s2t("pixelsUnit"), 11);
  satDesc.putUnitDouble(s2t("blur"), s2t("pixelsUnit"), 14);
  satDesc.putBoolean(s2t("invert"), false);
  fxDesc.putObject(s2t("chromeFX"), s2t("chromeFX"), satDesc);

  // Drop Shadow
  var dsDesc = new ActionDescriptor();
${effectBool('dsDesc')}
  dsDesc.putEnumerated(s2t("mode"), s2t("blendMode"), s2t("multiply"));
${colorBlock('dsColor', 0, 0, 0)}
  dsDesc.putObject(s2t("color"), s2t("RGBColor"), dsColor);
  dsDesc.putUnitDouble(s2t("opacity"), s2t("percentUnit"), ${clamp(Math.round(50 * i), 0, 100)});
  dsDesc.putBoolean(s2t("useGlobalAngle"), true);
  dsDesc.putUnitDouble(s2t("localLightingAngle"), s2t("angleUnit"), 120);
  dsDesc.putUnitDouble(s2t("distance"), s2t("pixelsUnit"), 4);
  dsDesc.putUnitDouble(s2t("chokeMatte"), s2t("pixelsUnit"), 0);
  dsDesc.putUnitDouble(s2t("blur"), s2t("pixelsUnit"), 8);
  fxDesc.putObject(s2t("dropShadow"), s2t("dropShadow"), dsDesc);

${effectFooter()}
  return "Gold Foil applied";
});
`;
}

// ─── Multi-Step Recipes ─────────────────────────────────────────────────────

export function longShadowScript(
  intensity: number = 1.0,
  color?: string,
  angle?: number
): string {
  const i = clamp(intensity, 0.5, 1.5);
  const ang = angle ?? 135;
  const dist = Math.round(40 * i);
  // Calculate x/y offsets from angle
  const rad = (ang * Math.PI) / 180;
  const dx = Math.round(Math.cos(rad) * 100) / 100;
  const dy = Math.round(Math.sin(rad) * 100) / 100;

  // If color given, use it; otherwise darken the layer's fill by 40%
  const shadowColorBlock = color
    ? `var sR = ${hexToRgb(color).r}; var sG = ${hexToRgb(color).g}; var sB = ${hexToRgb(color).b};`
    : `
    // Darken active layer fill color by 40%
    try {
      var fg = app.activeDocument.activeLayer.textItem ?
        app.activeDocument.activeLayer.textItem.color.rgb : app.foregroundColor.rgb;
      var sR = Math.round(fg.red * 0.6);
      var sG = Math.round(fg.green * 0.6);
      var sB = Math.round(fg.blue * 0.6);
    } catch(e) {
      var sR = 50; var sG = 50; var sB = 50;
    }`;

  return `
app.activeDocument.suspendHistory('Recipe: Long Shadow', function() {
  var s2t = stringIDToTypeID;
  var doc = app.activeDocument;
  var srcLayer = doc.activeLayer;
  var srcName = srcLayer.name;

  ${shadowColorBlock}

  // Create shadow layer below
  var shadowLayer = doc.artLayers.add();
  shadowLayer.name = "Shadow";
  shadowLayer.move(srcLayer, ElementPlacement.PLACEAFTER);

  // Set foreground to shadow color
  var newColor = new SolidColor();
  newColor.rgb.red = sR;
  newColor.rgb.green = sG;
  newColor.rgb.blue = sB;
  app.foregroundColor = newColor;

  // Select source layer transparency
  doc.activeLayer = srcLayer;
  var selDesc = new ActionDescriptor();
  var selRef = new ActionReference();
  selRef.putProperty(s2t("channel"), s2t("selection"));
  selDesc.putReference(s2t("null"), selRef);
  var transRef = new ActionReference();
  transRef.putEnumerated(s2t("channel"), s2t("channel"), s2t("transparencyEnum"));
  selDesc.putReference(s2t("to"), transRef);
  executeAction(s2t("set"), selDesc, DialogModes.NO);

  // Loop: nudge selection and fill on shadow layer
  doc.activeLayer = shadowLayer;
  var dx = ${dx};
  var dy = ${dy};
  for (var step = 1; step <= ${dist}; step++) {
    // Nudge selection
    var nudge = new ActionDescriptor();
    nudge.putReference(s2t("null"), selRef);
    nudge.putUnitDouble(s2t("horizontal"), s2t("pixelsUnit"), dx);
    nudge.putUnitDouble(s2t("vertical"), s2t("pixelsUnit"), dy);
    executeAction(s2t("move"), nudge, DialogModes.NO);

    // Fill selection on shadow layer
    var fillDesc = new ActionDescriptor();
    fillDesc.putEnumerated(s2t("using"), s2t("fillContents"), s2t("foregroundColor"));
    fillDesc.putUnitDouble(s2t("opacity"), s2t("percentUnit"), 100);
    fillDesc.putEnumerated(s2t("mode"), s2t("blendMode"), s2t("normal"));
    executeAction(s2t("fill"), fillDesc, DialogModes.NO);
  }

  // Deselect
  var deselDesc = new ActionDescriptor();
  var deselRef = new ActionReference();
  deselRef.putProperty(s2t("channel"), s2t("selection"));
  deselDesc.putReference(s2t("null"), deselRef);
  deselDesc.putEnumerated(s2t("to"), s2t("ordinal"), s2t("none"));
  executeAction(s2t("set"), deselDesc, DialogModes.NO);

  // Reselect source layer
  doc.activeLayer = srcLayer;
  return "Long Shadow applied (" + ${dist} + "px at " + ${ang} + " degrees)";
});
`;
}

export function duotoneScript(
  intensity: number = 1.0,
  color?: string,
  _angle?: number
): string {
  const _i = clamp(intensity, 0.5, 1.5);

  // Default: dark teal shadow, warm sand highlight
  let highlightC = hexToRgb(color || '#FFE66D');
  // Darken highlight for shadow color
  let shadowC: { r: number; g: number; b: number };
  if (color) {
    shadowC = {
      r: Math.round(highlightC.r * 0.2),
      g: Math.round(highlightC.g * 0.2),
      b: Math.round(highlightC.b * 0.2),
    };
  } else {
    shadowC = hexToRgb('#1A535C');
    highlightC = hexToRgb('#FFE66D');
  }

  return `
app.activeDocument.suspendHistory('Recipe: Duotone', function() {
  var s2t = stringIDToTypeID;

  // Step 1: Hue/Saturation adjustment layer — full desaturate
  var hsDesc = new ActionDescriptor();
  var hsRef = new ActionReference();
  hsRef.putClass(s2t("adjustmentLayer"));
  hsDesc.putReference(s2t("null"), hsRef);
  var hsAdj = new ActionDescriptor();
  var hsType = new ActionDescriptor();
  hsType.putBoolean(s2t("colorize"), false);
  var hsList = new ActionList();
  var hsItem = new ActionDescriptor();
  hsItem.putInteger(s2t("hue"), 0);
  hsItem.putInteger(s2t("saturation"), -100);
  hsItem.putInteger(s2t("lightness"), 0);
  hsList.putObject(s2t("hueSatAdjustmentV2"), hsItem);
  hsType.putList(s2t("adjustment"), hsList);
  hsAdj.putObject(s2t("type"), s2t("hueSaturation"), hsType);
  hsDesc.putObject(s2t("using"), s2t("adjustmentLayer"), hsAdj);
  executeAction(s2t("make"), hsDesc, DialogModes.NO);

  // Step 2: Gradient Map adjustment layer
  var gmDesc = new ActionDescriptor();
  var gmRef = new ActionReference();
  gmRef.putClass(s2t("adjustmentLayer"));
  gmDesc.putReference(s2t("null"), gmRef);
  var gmAdj = new ActionDescriptor();
  var gmType = new ActionDescriptor();
  var gradDesc = new ActionDescriptor();
  gradDesc.putString(s2t("name"), "Custom");
  gradDesc.putEnumerated(s2t("gradientForm"), s2t("gradientForm"), s2t("customStops"));
  var csList = new ActionList();
  var gs1 = new ActionDescriptor();
  var gc1 = new ActionDescriptor();
  gc1.putDouble(s2t("red"), ${shadowC.r});
  gc1.putDouble(s2t("grain"), ${shadowC.g});
  gc1.putDouble(s2t("blue"), ${shadowC.b});
  gs1.putObject(s2t("color"), s2t("RGBColor"), gc1);
  gs1.putEnumerated(s2t("type"), s2t("colorStopType"), s2t("userStop"));
  gs1.putInteger(s2t("location"), 0);
  gs1.putInteger(s2t("midpoint"), 50);
  csList.putObject(s2t("colorStop"), gs1);
  var gs2 = new ActionDescriptor();
  var gc2 = new ActionDescriptor();
  gc2.putDouble(s2t("red"), ${highlightC.r});
  gc2.putDouble(s2t("grain"), ${highlightC.g});
  gc2.putDouble(s2t("blue"), ${highlightC.b});
  gs2.putObject(s2t("color"), s2t("RGBColor"), gc2);
  gs2.putEnumerated(s2t("type"), s2t("colorStopType"), s2t("userStop"));
  gs2.putInteger(s2t("location"), 4096);
  gs2.putInteger(s2t("midpoint"), 50);
  csList.putObject(s2t("colorStop"), gs2);
  gradDesc.putList(s2t("colors"), csList);
  var tsList = new ActionList();
  var ts1 = new ActionDescriptor();
  ts1.putUnitDouble(s2t("opacity"), s2t("percentUnit"), 100);
  ts1.putInteger(s2t("location"), 0);
  ts1.putInteger(s2t("midpoint"), 50);
  tsList.putObject(s2t("transparencyStop"), ts1);
  var ts2 = new ActionDescriptor();
  ts2.putUnitDouble(s2t("opacity"), s2t("percentUnit"), 100);
  ts2.putInteger(s2t("location"), 4096);
  ts2.putInteger(s2t("midpoint"), 50);
  tsList.putObject(s2t("transparencyStop"), ts2);
  gradDesc.putList(s2t("transparency"), tsList);
  gmType.putObject(s2t("gradient"), s2t("gradient"), gradDesc);
  gmAdj.putObject(s2t("type"), s2t("gradientMapClass"), gmType);
  gmDesc.putObject(s2t("using"), s2t("adjustmentLayer"), gmAdj);
  executeAction(s2t("make"), gmDesc, DialogModes.NO);

  return "Duotone applied (shadow: rgb(${shadowC.r},${shadowC.g},${shadowC.b}), highlight: rgb(${highlightC.r},${highlightC.g},${highlightC.b}))";
});
`;
}

export function vintagePhotoScript(
  intensity: number = 1.0,
  _color?: string,
  _angle?: number
): string {
  const i = clamp(intensity, 0.5, 1.5);
  const shadowLift = Math.round(30 * i);
  const highlightCrush = 255 - Math.round(20 * i);
  const satReduction = Math.round(-30 * i);
  const filterDensity = Math.round(40 * i);
  const noiseAmount = Math.round(3 * i);
  const vignetteOpacity = Math.round(40 * i);

  return `
app.activeDocument.suspendHistory('Recipe: Vintage Photo', function() {
  var s2t = stringIDToTypeID;
  var doc = app.activeDocument;

  // Step 1: Curves adjustment layer — lift shadows, crush highlights, S-curve midtones
  var cDesc = new ActionDescriptor();
  var cRef = new ActionReference();
  cRef.putClass(s2t("adjustmentLayer"));
  cDesc.putReference(s2t("null"), cRef);
  var cAdj = new ActionDescriptor();
  var cType = new ActionDescriptor();
  var curveList = new ActionList();
  var chanCurve = new ActionDescriptor();
  var chanRef = new ActionReference();
  chanRef.putEnumerated(s2t("channel"), s2t("channel"), s2t("composite"));
  chanCurve.putReference(s2t("channel"), chanRef);
  var ptList = new ActionList();
  // Shadow point lifted
  var p1 = new ActionDescriptor();
  p1.putDouble(s2t("horizontal"), 0);
  p1.putDouble(s2t("vertical"), ${shadowLift});
  ptList.putObject(s2t("curvePoint"), p1);
  // Quarter-tone (S-curve dark)
  var p2 = new ActionDescriptor();
  p2.putDouble(s2t("horizontal"), 64);
  p2.putDouble(s2t("vertical"), 56);
  ptList.putObject(s2t("curvePoint"), p2);
  // Midtone
  var p3 = new ActionDescriptor();
  p3.putDouble(s2t("horizontal"), 128);
  p3.putDouble(s2t("vertical"), 128);
  ptList.putObject(s2t("curvePoint"), p3);
  // Three-quarter (S-curve bright)
  var p4 = new ActionDescriptor();
  p4.putDouble(s2t("horizontal"), 192);
  p4.putDouble(s2t("vertical"), 200);
  ptList.putObject(s2t("curvePoint"), p4);
  // Highlight crushed
  var p5 = new ActionDescriptor();
  p5.putDouble(s2t("horizontal"), 255);
  p5.putDouble(s2t("vertical"), ${highlightCrush});
  ptList.putObject(s2t("curvePoint"), p5);
  chanCurve.putList(s2t("curve"), ptList);
  curveList.putObject(s2t("curvesAdjustment"), chanCurve);
  cType.putList(s2t("adjustment"), curveList);
  cAdj.putObject(s2t("type"), s2t("curves"), cType);
  cDesc.putObject(s2t("using"), s2t("adjustmentLayer"), cAdj);
  executeAction(s2t("make"), cDesc, DialogModes.NO);

  // Step 2: Hue/Saturation adjustment layer — reduce saturation
  var hsDesc = new ActionDescriptor();
  var hsRef = new ActionReference();
  hsRef.putClass(s2t("adjustmentLayer"));
  hsDesc.putReference(s2t("null"), hsRef);
  var hsAdj = new ActionDescriptor();
  var hsType = new ActionDescriptor();
  hsType.putBoolean(s2t("colorize"), false);
  var hsList = new ActionList();
  var hsItem = new ActionDescriptor();
  hsItem.putInteger(s2t("hue"), 0);
  hsItem.putInteger(s2t("saturation"), ${satReduction});
  hsItem.putInteger(s2t("lightness"), 0);
  hsList.putObject(s2t("hueSatAdjustmentV2"), hsItem);
  hsType.putList(s2t("adjustment"), hsList);
  hsAdj.putObject(s2t("type"), s2t("hueSaturation"), hsType);
  hsDesc.putObject(s2t("using"), s2t("adjustmentLayer"), hsAdj);
  executeAction(s2t("make"), hsDesc, DialogModes.NO);

  // Step 3: Photo Filter adjustment layer — sepia
  var pfDesc = new ActionDescriptor();
  var pfRef = new ActionReference();
  pfRef.putClass(s2t("adjustmentLayer"));
  pfDesc.putReference(s2t("null"), pfRef);
  var pfAdj = new ActionDescriptor();
  var pfType = new ActionDescriptor();
  var pfColor = new ActionDescriptor();
  pfColor.putDouble(s2t("red"), 112);
  pfColor.putDouble(s2t("grain"), 66);
  pfColor.putDouble(s2t("blue"), 20);
  pfType.putObject(s2t("color"), s2t("RGBColor"), pfColor);
  pfType.putUnitDouble(s2t("density"), s2t("percentUnit"), ${filterDensity});
  pfType.putBoolean(s2t("preserveLuminosity"), true);
  pfAdj.putObject(s2t("type"), s2t("photoFilter"), pfType);
  pfDesc.putObject(s2t("using"), s2t("adjustmentLayer"), pfAdj);
  executeAction(s2t("make"), pfDesc, DialogModes.NO);

  // Step 4: New layer with noise, blend=overlay
  var noiseLayer = doc.artLayers.add();
  noiseLayer.name = "Vintage Noise";
  // Fill with 50% gray
  var grayColor = new SolidColor();
  grayColor.rgb.red = 128;
  grayColor.rgb.green = 128;
  grayColor.rgb.blue = 128;
  doc.selection.selectAll();
  doc.selection.fill(grayColor, ColorBlendMode.NORMAL, 100, false);
  doc.selection.deselect();
  // Add noise
  var noiseDesc = new ActionDescriptor();
  noiseDesc.putUnitDouble(s2t("noise"), s2t("percentUnit"), ${noiseAmount});
  noiseDesc.putEnumerated(s2t("distribution"), s2t("distribution"), s2t("gaussian"));
  noiseDesc.putBoolean(s2t("monochromatic"), true);
  executeAction(s2t("addNoise"), noiseDesc, DialogModes.NO);
  noiseLayer.blendMode = BlendMode.OVERLAY;
  noiseLayer.opacity = 30;

  // Step 5: Vignette layer (radial gradient black edges)
  var vigLayer = doc.artLayers.add();
  vigLayer.name = "Vignette";
  vigLayer.blendMode = BlendMode.MULTIPLY;
  vigLayer.opacity = ${vignetteOpacity};
  // Fill with radial gradient white center -> black edges
  var gradDesc = new ActionDescriptor();
  gradDesc.putEnumerated(s2t("type"), s2t("gradientType"), s2t("radial"));
  gradDesc.putBoolean(s2t("dither"), true);

  var gd = new ActionDescriptor();
  gd.putString(s2t("name"), "Custom");
  gd.putEnumerated(s2t("gradientForm"), s2t("gradientForm"), s2t("customStops"));
  var csl = new ActionList();
  var s1 = new ActionDescriptor();
  var clr1 = new ActionDescriptor();
  clr1.putDouble(s2t("red"), 255);
  clr1.putDouble(s2t("grain"), 255);
  clr1.putDouble(s2t("blue"), 255);
  s1.putObject(s2t("color"), s2t("RGBColor"), clr1);
  s1.putEnumerated(s2t("type"), s2t("colorStopType"), s2t("userStop"));
  s1.putInteger(s2t("location"), 0);
  s1.putInteger(s2t("midpoint"), 50);
  csl.putObject(s2t("colorStop"), s1);
  var s2 = new ActionDescriptor();
  var clr2 = new ActionDescriptor();
  clr2.putDouble(s2t("red"), 0);
  clr2.putDouble(s2t("grain"), 0);
  clr2.putDouble(s2t("blue"), 0);
  s2.putObject(s2t("color"), s2t("RGBColor"), clr2);
  s2.putEnumerated(s2t("type"), s2t("colorStopType"), s2t("userStop"));
  s2.putInteger(s2t("location"), 4096);
  s2.putInteger(s2t("midpoint"), 50);
  csl.putObject(s2t("colorStop"), s2);
  gd.putList(s2t("colors"), csl);
  var trsl = new ActionList();
  var tr1 = new ActionDescriptor();
  tr1.putUnitDouble(s2t("opacity"), s2t("percentUnit"), 100);
  tr1.putInteger(s2t("location"), 0);
  tr1.putInteger(s2t("midpoint"), 50);
  trsl.putObject(s2t("transparencyStop"), tr1);
  var tr2 = new ActionDescriptor();
  tr2.putUnitDouble(s2t("opacity"), s2t("percentUnit"), 100);
  tr2.putInteger(s2t("location"), 4096);
  tr2.putInteger(s2t("midpoint"), 50);
  trsl.putObject(s2t("transparencyStop"), tr2);
  gd.putList(s2t("transparency"), trsl);

  gradDesc.putObject(s2t("gradient"), s2t("gradient"), gd);
  // Center of document
  var w = doc.width.as("px");
  var h = doc.height.as("px");
  gradDesc.putUnitDouble(s2t("from.horizontal"), s2t("percentUnit"), 50);
  gradDesc.putUnitDouble(s2t("from.vertical"), s2t("percentUnit"), 50);
  gradDesc.putUnitDouble(s2t("to.horizontal"), s2t("percentUnit"), 100);
  gradDesc.putUnitDouble(s2t("to.vertical"), s2t("percentUnit"), 100);
  executeAction(s2t("gradientClassEvent"), gradDesc, DialogModes.NO);

  return "Vintage Photo applied";
});
`;
}

export function cinematicScript(
  intensity: number = 1.0,
  _color?: string,
  _angle?: number
): string {
  const i = clamp(intensity, 0.5, 1.5);
  const shadowCyanRed = Math.round(-15 * i);
  const shadowYellowBlue = Math.round(20 * i);
  const highlightCyanRed = Math.round(10 * i);
  const highlightYellowBlue = Math.round(-10 * i);
  const inputShadows = Math.round(10 * i);
  const inputHighlights = 255 - Math.round(10 * i);

  return `
app.activeDocument.suspendHistory('Recipe: Cinematic', function() {
  var s2t = stringIDToTypeID;

  // Step 1: Color Balance adjustment layer
  var cbDesc = new ActionDescriptor();
  var cbRef = new ActionReference();
  cbRef.putClass(s2t("adjustmentLayer"));
  cbDesc.putReference(s2t("null"), cbRef);
  var cbAdj = new ActionDescriptor();
  var cbType = new ActionDescriptor();
  // Shadows
  var shadowLvls = new ActionList();
  shadowLvls.putInteger(${shadowCyanRed});
  shadowLvls.putInteger(0);
  shadowLvls.putInteger(${shadowYellowBlue});
  cbType.putList(s2t("shadowLevels"), shadowLvls);
  // Midtones
  var midLvls = new ActionList();
  midLvls.putInteger(0);
  midLvls.putInteger(0);
  midLvls.putInteger(0);
  cbType.putList(s2t("midtoneLevels"), midLvls);
  // Highlights
  var hiLvls = new ActionList();
  hiLvls.putInteger(${highlightCyanRed});
  hiLvls.putInteger(0);
  hiLvls.putInteger(${highlightYellowBlue});
  cbType.putList(s2t("highlightLevels"), hiLvls);
  cbType.putBoolean(s2t("preserveLuminosity"), true);
  cbAdj.putObject(s2t("type"), s2t("colorBalance"), cbType);
  cbDesc.putObject(s2t("using"), s2t("adjustmentLayer"), cbAdj);
  executeAction(s2t("make"), cbDesc, DialogModes.NO);

  // Step 2: Curves adjustment layer — gentle S-curve
  var cDesc = new ActionDescriptor();
  var cRef = new ActionReference();
  cRef.putClass(s2t("adjustmentLayer"));
  cDesc.putReference(s2t("null"), cRef);
  var cAdj = new ActionDescriptor();
  var cType = new ActionDescriptor();
  var curveList = new ActionList();
  var chanCurve = new ActionDescriptor();
  var chanRef = new ActionReference();
  chanRef.putEnumerated(s2t("channel"), s2t("channel"), s2t("composite"));
  chanCurve.putReference(s2t("channel"), chanRef);
  var ptList = new ActionList();
  var p1 = new ActionDescriptor();
  p1.putDouble(s2t("horizontal"), 0);
  p1.putDouble(s2t("vertical"), 0);
  ptList.putObject(s2t("curvePoint"), p1);
  var p2 = new ActionDescriptor();
  p2.putDouble(s2t("horizontal"), 64);
  p2.putDouble(s2t("vertical"), 56);
  ptList.putObject(s2t("curvePoint"), p2);
  var p3 = new ActionDescriptor();
  p3.putDouble(s2t("horizontal"), 192);
  p3.putDouble(s2t("vertical"), 200);
  ptList.putObject(s2t("curvePoint"), p3);
  var p4 = new ActionDescriptor();
  p4.putDouble(s2t("horizontal"), 255);
  p4.putDouble(s2t("vertical"), 255);
  ptList.putObject(s2t("curvePoint"), p4);
  chanCurve.putList(s2t("curve"), ptList);
  curveList.putObject(s2t("curvesAdjustment"), chanCurve);
  cType.putList(s2t("adjustment"), curveList);
  cAdj.putObject(s2t("type"), s2t("curves"), cType);
  cDesc.putObject(s2t("using"), s2t("adjustmentLayer"), cAdj);
  executeAction(s2t("make"), cDesc, DialogModes.NO);

  // Step 3: Levels adjustment layer
  var lDesc = new ActionDescriptor();
  var lRef = new ActionReference();
  lRef.putClass(s2t("adjustmentLayer"));
  lDesc.putReference(s2t("null"), lRef);
  var lAdj = new ActionDescriptor();
  var lType = new ActionDescriptor();
  var levList = new ActionList();
  var chanLev = new ActionDescriptor();
  var chanRef2 = new ActionReference();
  chanRef2.putEnumerated(s2t("channel"), s2t("channel"), s2t("composite"));
  chanLev.putReference(s2t("channel"), chanRef2);
  var inputLvls = new ActionList();
  inputLvls.putInteger(${inputShadows});
  inputLvls.putInteger(${inputHighlights});
  chanLev.putList(s2t("input"), inputLvls);
  chanLev.putDouble(s2t("gamma"), 1.0);
  var outputLvls = new ActionList();
  outputLvls.putInteger(0);
  outputLvls.putInteger(255);
  chanLev.putList(s2t("output"), outputLvls);
  levList.putObject(s2t("levelsAdjustment"), chanLev);
  lType.putList(s2t("adjustment"), levList);
  lAdj.putObject(s2t("type"), s2t("levels"), lType);
  lDesc.putObject(s2t("using"), s2t("adjustmentLayer"), lAdj);
  executeAction(s2t("make"), lDesc, DialogModes.NO);

  return "Cinematic applied";
});
`;
}

export function frostedGlassScript(
  intensity: number = 1.0,
  _color?: string,
  _angle?: number
): string {
  const i = clamp(intensity, 0.5, 1.5);
  const blurRadius = Math.round(15 * i);

  return `
app.activeDocument.suspendHistory('Recipe: Frosted Glass', function() {
  var s2t = stringIDToTypeID;
  var doc = app.activeDocument;
  var srcLayer = doc.activeLayer;

  // Step 1: Duplicate active layer
  var dupDesc = new ActionDescriptor();
  var dupRef = new ActionReference();
  dupRef.putEnumerated(s2t("layer"), s2t("ordinal"), s2t("targetEnum"));
  dupDesc.putReference(s2t("null"), dupRef);
  executeAction(s2t("duplicate"), dupDesc, DialogModes.NO);
  var blurLayer = doc.activeLayer;
  blurLayer.name = srcLayer.name + " Frosted";

  // Step 2: Apply Gaussian Blur
  var blurDesc = new ActionDescriptor();
  blurDesc.putUnitDouble(s2t("radius"), s2t("pixelsUnit"), ${blurRadius});
  executeAction(s2t("gaussianBlur"), blurDesc, DialogModes.NO);

  // Step 3: Reduce opacity
  blurLayer.opacity = 85;

  // Step 4: Add layer styles — inner shadow + stroke
${effectHeader()}

  // Inner Shadow (white)
  var isDesc = new ActionDescriptor();
${effectBool('isDesc')}
  isDesc.putEnumerated(s2t("mode"), s2t("blendMode"), s2t("screen"));
  var isColor = new ActionDescriptor();
  isColor.putDouble(s2t("red"), 255);
  isColor.putDouble(s2t("grain"), 255);
  isColor.putDouble(s2t("blue"), 255);
  isDesc.putObject(s2t("color"), s2t("RGBColor"), isColor);
  isDesc.putUnitDouble(s2t("opacity"), s2t("percentUnit"), ${clamp(Math.round(30 * i), 0, 100)});
  isDesc.putBoolean(s2t("useGlobalAngle"), true);
  isDesc.putUnitDouble(s2t("localLightingAngle"), s2t("angleUnit"), 120);
  isDesc.putUnitDouble(s2t("distance"), s2t("pixelsUnit"), 1);
  isDesc.putUnitDouble(s2t("chokeMatte"), s2t("pixelsUnit"), 0);
  isDesc.putUnitDouble(s2t("blur"), s2t("pixelsUnit"), 1);
  fxDesc.putObject(s2t("innerShadow"), s2t("innerShadow"), isDesc);

  // Stroke (frameFX) — white inset
  var stDesc = new ActionDescriptor();
${effectBool('stDesc')}
  stDesc.putEnumerated(s2t("style"), s2t("frameStyle"), s2t("insetFrame"));
  stDesc.putEnumerated(s2t("paintType"), s2t("frameFill"), s2t("solidColor"));
  stDesc.putEnumerated(s2t("mode"), s2t("blendMode"), s2t("normal"));
  stDesc.putUnitDouble(s2t("opacity"), s2t("percentUnit"), ${clamp(Math.round(20 * i), 0, 100)});
  stDesc.putUnitDouble(s2t("size"), s2t("pixelsUnit"), 1);
  var stColor = new ActionDescriptor();
  stColor.putDouble(s2t("red"), 255);
  stColor.putDouble(s2t("grain"), 255);
  stColor.putDouble(s2t("blue"), 255);
  stDesc.putObject(s2t("color"), s2t("RGBColor"), stColor);
  fxDesc.putObject(s2t("frameFX"), s2t("frameFX"), stDesc);

${effectFooter()}
  return "Frosted Glass applied";
});
`;
}

export function popArtScript(
  intensity: number = 1.0,
  color?: string,
  _angle?: number
): string {
  const i = clamp(intensity, 0.5, 1.5);
  const levels = Math.max(2, Math.round(6 - 2 * i));
  const satBoost = Math.round(60 * i);
  const hasColor = !!color;
  const c = color ? hexToRgb(color) : { r: 0, g: 0, b: 0 };

  return `
app.activeDocument.suspendHistory('Recipe: Pop Art', function() {
  var s2t = stringIDToTypeID;
  var doc = app.activeDocument;

  // Step 1: Duplicate layer
  var dupDesc = new ActionDescriptor();
  var dupRef = new ActionReference();
  dupRef.putEnumerated(s2t("layer"), s2t("ordinal"), s2t("targetEnum"));
  dupDesc.putReference(s2t("null"), dupRef);
  executeAction(s2t("duplicate"), dupDesc, DialogModes.NO);
  doc.activeLayer.name = "Pop Art";

  // Step 2: Apply Posterize
  var postDesc = new ActionDescriptor();
  postDesc.putInteger(s2t("levels"), ${levels});
  executeAction(s2t("posterize"), postDesc, DialogModes.NO);

  // Step 3: Hue/Saturation adjustment — boost saturation
  var hsDesc = new ActionDescriptor();
  var hsRef = new ActionReference();
  hsRef.putClass(s2t("adjustmentLayer"));
  hsDesc.putReference(s2t("null"), hsRef);
  var hsAdj = new ActionDescriptor();
  var hsType = new ActionDescriptor();
  hsType.putBoolean(s2t("colorize"), false);
  var hsList = new ActionList();
  var hsItem = new ActionDescriptor();
  hsItem.putInteger(s2t("hue"), 0);
  hsItem.putInteger(s2t("saturation"), ${satBoost});
  hsItem.putInteger(s2t("lightness"), 0);
  hsList.putObject(s2t("hueSatAdjustmentV2"), hsItem);
  hsType.putList(s2t("adjustment"), hsList);
  hsAdj.putObject(s2t("type"), s2t("hueSaturation"), hsType);
  hsDesc.putObject(s2t("using"), s2t("adjustmentLayer"), hsAdj);
  executeAction(s2t("make"), hsDesc, DialogModes.NO);

  ${hasColor ? `
  // Step 4: Color Overlay via solidFill adjustment
  var coDesc = new ActionDescriptor();
  var coRef = new ActionReference();
  coRef.putClass(s2t("contentLayer"));
  coDesc.putReference(s2t("null"), coRef);
  var coContent = new ActionDescriptor();
  var coType = new ActionDescriptor();
  var coColor = new ActionDescriptor();
  coColor.putDouble(s2t("red"), ${c.r});
  coColor.putDouble(s2t("grain"), ${c.g});
  coColor.putDouble(s2t("blue"), ${c.b});
  coType.putObject(s2t("color"), s2t("RGBColor"), coColor);
  coContent.putObject(s2t("type"), s2t("solidColorLayer"), coType);
  coDesc.putObject(s2t("using"), s2t("contentLayer"), coContent);
  executeAction(s2t("make"), coDesc, DialogModes.NO);
  doc.activeLayer.opacity = ${clamp(Math.round(30 * i), 0, 100)};
  doc.activeLayer.blendMode = BlendMode.OVERLAY;
  ` : '// No color overlay requested'}

  return "Pop Art applied (posterize: ${levels} levels, saturation: +${satBoost})";
});
`;
}

export function watercolorScript(
  intensity: number = 1.0,
  _color?: string,
  _angle?: number
): string {
  const i = clamp(intensity, 0.5, 1.5);
  const blurRadius = Math.round(3 * i);
  const noiseAmount = Math.round(5 * i);

  return `
app.activeDocument.suspendHistory('Recipe: Watercolor', function() {
  var s2t = stringIDToTypeID;
  var doc = app.activeDocument;

  // Step 1: Duplicate layer
  var dupDesc = new ActionDescriptor();
  var dupRef = new ActionReference();
  dupRef.putEnumerated(s2t("layer"), s2t("ordinal"), s2t("targetEnum"));
  dupDesc.putReference(s2t("null"), dupRef);
  executeAction(s2t("duplicate"), dupDesc, DialogModes.NO);
  doc.activeLayer.name = "Watercolor";

  // Step 2: Gaussian Blur
  var blurDesc = new ActionDescriptor();
  blurDesc.putUnitDouble(s2t("radius"), s2t("pixelsUnit"), ${blurRadius});
  executeAction(s2t("gaussianBlur"), blurDesc, DialogModes.NO);

  // Step 3: Add Noise
  var noiseDesc = new ActionDescriptor();
  noiseDesc.putUnitDouble(s2t("noise"), s2t("percentUnit"), ${noiseAmount});
  noiseDesc.putEnumerated(s2t("distribution"), s2t("distribution"), s2t("gaussian"));
  noiseDesc.putBoolean(s2t("monochromatic"), false);
  executeAction(s2t("addNoise"), noiseDesc, DialogModes.NO);

  // Step 4: Set blend mode to softLight
  doc.activeLayer.blendMode = BlendMode.SOFTLIGHT;

  // Step 5: Set opacity
  doc.activeLayer.opacity = 85;

  return "Watercolor applied (blur: ${blurRadius}px, noise: ${noiseAmount}%)";
});
`;
}
