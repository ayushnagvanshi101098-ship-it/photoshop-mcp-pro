/**
 * Selection and mask script generators.
 * Each function returns ExtendScript for selection/mask operations.
 */

export function selectRectangleScript(
  left: number,
  top: number,
  right: number,
  bottom: number
): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putProperty(stringIDToTypeID("channel"), stringIDToTypeID("selection"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var rectDesc = new ActionDescriptor();
  rectDesc.putUnitDouble(stringIDToTypeID("top"), stringIDToTypeID("pixelsUnit"), ${top});
  rectDesc.putUnitDouble(stringIDToTypeID("left"), stringIDToTypeID("pixelsUnit"), ${left});
  rectDesc.putUnitDouble(stringIDToTypeID("bottom"), stringIDToTypeID("pixelsUnit"), ${bottom});
  rectDesc.putUnitDouble(stringIDToTypeID("right"), stringIDToTypeID("pixelsUnit"), ${right});
  desc.putObject(stringIDToTypeID("to"), stringIDToTypeID("rectangle"), rectDesc);

  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function selectEllipseScript(
  left: number,
  top: number,
  right: number,
  bottom: number
): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putProperty(stringIDToTypeID("channel"), stringIDToTypeID("selection"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var ellipseDesc = new ActionDescriptor();
  ellipseDesc.putUnitDouble(stringIDToTypeID("top"), stringIDToTypeID("pixelsUnit"), ${top});
  ellipseDesc.putUnitDouble(stringIDToTypeID("left"), stringIDToTypeID("pixelsUnit"), ${left});
  ellipseDesc.putUnitDouble(stringIDToTypeID("bottom"), stringIDToTypeID("pixelsUnit"), ${bottom});
  ellipseDesc.putUnitDouble(stringIDToTypeID("right"), stringIDToTypeID("pixelsUnit"), ${right});
  desc.putObject(stringIDToTypeID("to"), stringIDToTypeID("ellipse"), ellipseDesc);

  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function selectAllScript(): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putProperty(stringIDToTypeID("channel"), stringIDToTypeID("selection"));
  desc.putReference(stringIDToTypeID("null"), ref);
  desc.putEnumerated(stringIDToTypeID("to"), stringIDToTypeID("ordinal"), stringIDToTypeID("allEnum"));
  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function deselectScript(): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putProperty(stringIDToTypeID("channel"), stringIDToTypeID("selection"));
  desc.putReference(stringIDToTypeID("null"), ref);
  desc.putEnumerated(stringIDToTypeID("to"), stringIDToTypeID("ordinal"), stringIDToTypeID("none"));
  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function invertSelectionScript(): string {
  return `
(function() {
  executeAction(stringIDToTypeID("inverse"), new ActionDescriptor(), DialogModes.NO);
  return "ok";
})();
`;
}

export function selectColorRangeScript(
  r: number,
  g: number,
  b: number,
  fuzziness: number
): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  desc.putInteger(stringIDToTypeID("fuzziness"), ${fuzziness});

  var colorDesc = new ActionDescriptor();
  colorDesc.putDouble(stringIDToTypeID("red"), ${r});
  colorDesc.putDouble(stringIDToTypeID("grain"), ${g});
  colorDesc.putDouble(stringIDToTypeID("blue"), ${b});
  desc.putObject(stringIDToTypeID("minimum"), stringIDToTypeID("RGBColor"), colorDesc);

  // Max color same as min for single color selection
  var maxColor = new ActionDescriptor();
  maxColor.putDouble(stringIDToTypeID("red"), ${r});
  maxColor.putDouble(stringIDToTypeID("grain"), ${g});
  maxColor.putDouble(stringIDToTypeID("blue"), ${b});
  desc.putObject(stringIDToTypeID("maximum"), stringIDToTypeID("RGBColor"), maxColor);

  desc.putBoolean(stringIDToTypeID("invert"), false);

  executeAction(stringIDToTypeID("colorRange"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function createLayerMaskScript(): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  desc.putClass(stringIDToTypeID("new"), stringIDToTypeID("channel"));

  var ref = new ActionReference();
  ref.putEnumerated(stringIDToTypeID("channel"), stringIDToTypeID("channel"), stringIDToTypeID("mask"));
  desc.putReference(stringIDToTypeID("at"), ref);

  desc.putEnumerated(stringIDToTypeID("using"), stringIDToTypeID("userMaskEnabled"), stringIDToTypeID("revealSelection"));

  executeAction(stringIDToTypeID("make"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function applyLayerMaskScript(): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putEnumerated(stringIDToTypeID("channel"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);
  desc.putBoolean(stringIDToTypeID("apply"), true);
  executeAction(stringIDToTypeID("delete"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function deleteLayerMaskScript(): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putEnumerated(stringIDToTypeID("channel"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);
  desc.putBoolean(stringIDToTypeID("apply"), false);
  executeAction(stringIDToTypeID("delete"), desc, DialogModes.NO);
  return "ok";
})();
`;
}
