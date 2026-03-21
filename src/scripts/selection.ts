/**
 * Selection and mask script generators (unified interface).
 * Wraps the low-level selection/mask operations from selections.ts
 * into the consolidated API expected by the tools.
 */

interface SelectOptions {
  type: 'all' | 'none' | 'inverse' | 'rectangle' | 'ellipse' | 'color-range';
  params?: {
    left?: number;
    top?: number;
    right?: number;
    bottom?: number;
    r?: number;
    g?: number;
    b?: number;
    fuzziness?: number;
  };
}

interface MaskOptions {
  action: 'create' | 'apply' | 'delete' | 'create-from-selection';
}

export function selectScript(opts: SelectOptions): string {
  const { type, params } = opts;

  switch (type) {
    case 'all':
      return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putProperty(stringIDToTypeID("channel"), stringIDToTypeID("selection"));
  desc.putReference(stringIDToTypeID("null"), ref);
  desc.putEnumerated(stringIDToTypeID("to"), stringIDToTypeID("ordinal"), stringIDToTypeID("allEnum"));
  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);
  return JSON.stringify({ success: true, selection: "all" });
})();
`;

    case 'none':
      return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putProperty(stringIDToTypeID("channel"), stringIDToTypeID("selection"));
  desc.putReference(stringIDToTypeID("null"), ref);
  desc.putEnumerated(stringIDToTypeID("to"), stringIDToTypeID("ordinal"), stringIDToTypeID("none"));
  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);
  return JSON.stringify({ success: true, selection: "none" });
})();
`;

    case 'inverse':
      return `
(function() {
  executeAction(stringIDToTypeID("inverse"), new ActionDescriptor(), DialogModes.NO);
  return JSON.stringify({ success: true, selection: "inverse" });
})();
`;

    case 'rectangle':
      return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putProperty(stringIDToTypeID("channel"), stringIDToTypeID("selection"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var rectDesc = new ActionDescriptor();
  rectDesc.putUnitDouble(stringIDToTypeID("top"), stringIDToTypeID("pixelsUnit"), ${params?.top ?? 0});
  rectDesc.putUnitDouble(stringIDToTypeID("left"), stringIDToTypeID("pixelsUnit"), ${params?.left ?? 0});
  rectDesc.putUnitDouble(stringIDToTypeID("bottom"), stringIDToTypeID("pixelsUnit"), ${params?.bottom ?? 100});
  rectDesc.putUnitDouble(stringIDToTypeID("right"), stringIDToTypeID("pixelsUnit"), ${params?.right ?? 100});
  desc.putObject(stringIDToTypeID("to"), stringIDToTypeID("rectangle"), rectDesc);

  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);
  return JSON.stringify({ success: true, selection: "rectangle", bounds: { left: ${params?.left ?? 0}, top: ${params?.top ?? 0}, right: ${params?.right ?? 100}, bottom: ${params?.bottom ?? 100} } });
})();
`;

    case 'ellipse':
      return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putProperty(stringIDToTypeID("channel"), stringIDToTypeID("selection"));
  desc.putReference(stringIDToTypeID("null"), ref);

  var ellipseDesc = new ActionDescriptor();
  ellipseDesc.putUnitDouble(stringIDToTypeID("top"), stringIDToTypeID("pixelsUnit"), ${params?.top ?? 0});
  ellipseDesc.putUnitDouble(stringIDToTypeID("left"), stringIDToTypeID("pixelsUnit"), ${params?.left ?? 0});
  ellipseDesc.putUnitDouble(stringIDToTypeID("bottom"), stringIDToTypeID("pixelsUnit"), ${params?.bottom ?? 100});
  ellipseDesc.putUnitDouble(stringIDToTypeID("right"), stringIDToTypeID("pixelsUnit"), ${params?.right ?? 100});
  desc.putObject(stringIDToTypeID("to"), stringIDToTypeID("ellipse"), ellipseDesc);

  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);
  return JSON.stringify({ success: true, selection: "ellipse", bounds: { left: ${params?.left ?? 0}, top: ${params?.top ?? 0}, right: ${params?.right ?? 100}, bottom: ${params?.bottom ?? 100} } });
})();
`;

    case 'color-range':
      return `
(function() {
  var desc = new ActionDescriptor();
  desc.putInteger(stringIDToTypeID("fuzziness"), ${params?.fuzziness ?? 40});

  var colorDesc = new ActionDescriptor();
  colorDesc.putDouble(stringIDToTypeID("red"), ${params?.r ?? 0});
  colorDesc.putDouble(stringIDToTypeID("grain"), ${params?.g ?? 0});
  colorDesc.putDouble(stringIDToTypeID("blue"), ${params?.b ?? 0});
  desc.putObject(stringIDToTypeID("minimum"), stringIDToTypeID("RGBColor"), colorDesc);

  var maxColor = new ActionDescriptor();
  maxColor.putDouble(stringIDToTypeID("red"), ${params?.r ?? 0});
  maxColor.putDouble(stringIDToTypeID("grain"), ${params?.g ?? 0});
  maxColor.putDouble(stringIDToTypeID("blue"), ${params?.b ?? 0});
  desc.putObject(stringIDToTypeID("maximum"), stringIDToTypeID("RGBColor"), maxColor);

  desc.putBoolean(stringIDToTypeID("invert"), false);

  executeAction(stringIDToTypeID("colorRange"), desc, DialogModes.NO);
  return JSON.stringify({ success: true, selection: "color-range", color: { r: ${params?.r ?? 0}, g: ${params?.g ?? 0}, b: ${params?.b ?? 0} }, fuzziness: ${params?.fuzziness ?? 40} });
})();
`;

    default:
      return `(function() { return JSON.stringify({ error: "Unknown selection type: ${type}" }); })();`;
  }
}

export function maskScript(opts: MaskOptions): string {
  const { action } = opts;

  switch (action) {
    case 'create':
      return `
(function() {
  var layer = app.activeDocument.activeLayer;

  // Background layers cannot have masks
  if (layer.isBackgroundLayer) {
    return JSON.stringify({ success: false, error: "Cannot add a mask to the Background layer. Convert it to a regular layer first (double-click it or use ps_manage_layers with action 'rasterize')." });
  }

  // Adjustment layers already have built-in masks — check via Action Manager
  var kindStr = String(layer.kind);
  var adjustmentKinds = [
    "LayerKind.LEVELS", "LayerKind.CURVES", "LayerKind.COLORBALANCE",
    "LayerKind.BRIGHTNESSCONTRAST", "LayerKind.HUESATURATION",
    "LayerKind.SELECTIVECOLOR", "LayerKind.PHOTOFILTER", "LayerKind.EXPOSURE",
    "LayerKind.CHANNELMIXER", "LayerKind.GRADIENTMAP", "LayerKind.INVERSION",
    "LayerKind.THRESHOLD", "LayerKind.POSTERIZE", "LayerKind.VIBRANCE",
    "LayerKind.BLACKANDWHITE"
  ];
  for (var i = 0; i < adjustmentKinds.length; i++) {
    if (kindStr === adjustmentKinds[i]) {
      return JSON.stringify({ success: false, error: "Adjustment layers already have a built-in mask. Select the mask thumbnail in the Layers panel and paint on it directly, or use ps_select to make a selection first, then use ps_mask with action 'create-from-selection'." });
    }
  }

  // Check if layer already has a user mask
  try {
    var ref = new ActionReference();
    ref.putEnumerated(stringIDToTypeID("layer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
    var layerDesc = executeActionGet(ref);
    if (layerDesc.hasKey(stringIDToTypeID("userMaskEnabled"))) {
      return JSON.stringify({ success: false, error: "This layer already has a mask. Delete the existing mask first with ps_mask action 'delete', or paint on the existing mask." });
    }
  } catch(e) {}

  // Create a reveal-all mask
  var desc = new ActionDescriptor();
  desc.putClass(stringIDToTypeID("new"), stringIDToTypeID("channel"));

  var ref2 = new ActionReference();
  ref2.putEnumerated(stringIDToTypeID("channel"), stringIDToTypeID("channel"), stringIDToTypeID("mask"));
  desc.putReference(stringIDToTypeID("at"), ref2);

  desc.putEnumerated(stringIDToTypeID("using"), stringIDToTypeID("userMaskEnabled"), stringIDToTypeID("revealAll"));

  executeAction(stringIDToTypeID("make"), desc, DialogModes.NO);
  return JSON.stringify({ success: true, action: "create", type: "reveal-all", layer: layer.name });
})();
`;

    case 'create-from-selection':
      return `
(function() {
  var layer = app.activeDocument.activeLayer;

  if (layer.isBackgroundLayer) {
    return JSON.stringify({ success: false, error: "Cannot add a mask to the Background layer. Convert it to a regular layer first." });
  }

  // Check for active selection
  try {
    var selBounds = app.activeDocument.selection.bounds;
  } catch(e) {
    return JSON.stringify({ success: false, error: "No active selection. Make a selection first using ps_select, then use this action." });
  }

  var desc = new ActionDescriptor();
  desc.putClass(stringIDToTypeID("new"), stringIDToTypeID("channel"));

  var ref = new ActionReference();
  ref.putEnumerated(stringIDToTypeID("channel"), stringIDToTypeID("channel"), stringIDToTypeID("mask"));
  desc.putReference(stringIDToTypeID("at"), ref);

  desc.putEnumerated(stringIDToTypeID("using"), stringIDToTypeID("userMaskEnabled"), stringIDToTypeID("revealSelection"));

  executeAction(stringIDToTypeID("make"), desc, DialogModes.NO);
  return JSON.stringify({ success: true, action: "create-from-selection", layer: layer.name });
})();
`;

    case 'apply':
      return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putEnumerated(stringIDToTypeID("channel"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);
  desc.putBoolean(stringIDToTypeID("apply"), true);
  executeAction(stringIDToTypeID("delete"), desc, DialogModes.NO);
  return JSON.stringify({ success: true, action: "apply" });
})();
`;

    case 'delete':
      return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putEnumerated(stringIDToTypeID("channel"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);
  desc.putBoolean(stringIDToTypeID("apply"), false);
  executeAction(stringIDToTypeID("delete"), desc, DialogModes.NO);
  return JSON.stringify({ success: true, action: "delete" });
})();
`;

    default:
      return `(function() { return JSON.stringify({ error: "Unknown mask action: ${action}" }); })();`;
  }
}
