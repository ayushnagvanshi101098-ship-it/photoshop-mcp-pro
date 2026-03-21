/**
 * Layer script generators.
 * Returns ExtendScript for creating, managing, inspecting, and reordering layers.
 */

interface CreateLayerOptions {
  name?: string;
  type: 'normal' | 'group';
  below?: string;
}

interface ManageLayerOptions {
  action: 'delete' | 'duplicate' | 'merge-visible' | 'flatten' | 'rasterize' | 'group' | 'ungroup' | 'lock' | 'unlock' | 'show' | 'hide';
  layerName?: string;
}

interface ReorderLayerOptions {
  layerName?: string;
  position: 'top' | 'bottom' | 'up' | 'down';
  targetLayer?: string;
}

export function createLayerScript(opts: CreateLayerOptions): string {
  const { name, type, below } = opts;
  const escapedName = name ? name.replace(/\\/g, '\\\\').replace(/"/g, '\\"') : '';
  const escapedBelow = below ? below.replace(/\\/g, '\\\\').replace(/"/g, '\\"') : '';

  if (type === 'group') {
    return `
(function() {
  var doc = app.activeDocument;
  var grp = doc.layerSets.add();
  ${name ? `grp.name = "${escapedName}";` : ''}
  ${below ? `
  // Move below the target layer
  try {
    var target = doc.artLayers.getByName("${escapedBelow}");
    grp.move(target, ElementPlacement.PLACEAFTER);
  } catch (e) {
    try {
      var target = doc.layerSets.getByName("${escapedBelow}");
      grp.move(target, ElementPlacement.PLACEAFTER);
    } catch (e2) {}
  }
  ` : ''}
  return JSON.stringify({ success: true, layerName: grp.name, type: "group" });
})();
`;
  }

  return `
(function() {
  var doc = app.activeDocument;
  var layer = doc.artLayers.add();
  ${name ? `layer.name = "${escapedName}";` : ''}
  ${below ? `
  // Move below the target layer
  try {
    var target = doc.artLayers.getByName("${escapedBelow}");
    layer.move(target, ElementPlacement.PLACEAFTER);
  } catch (e) {
    try {
      var target = doc.layerSets.getByName("${escapedBelow}");
      layer.move(target, ElementPlacement.PLACEAFTER);
    } catch (e2) {}
  }
  ` : ''}
  return JSON.stringify({ success: true, layerName: layer.name, type: "normal" });
})();
`;
}

export function manageLayerScript(opts: ManageLayerOptions): string {
  const { action, layerName } = opts;
  const escapedName = layerName ? layerName.replace(/\\/g, '\\\\').replace(/"/g, '\\"') : '';

  const selectLayer = layerName ? `
  // Select the target layer
  (function() {
    var found = false;
    function findLayer(layers) {
      for (var i = 0; i < layers.length; i++) {
        if (layers[i].name === "${escapedName}") {
          doc.activeLayer = layers[i];
          found = true;
          return;
        }
        if (layers[i].typename === "LayerSet") {
          findLayer(layers[i].layers);
          if (found) return;
        }
      }
    }
    findLayer(doc.layers);
    if (!found) throw new Error("Layer not found: ${escapedName}");
  })();
` : '';

  switch (action) {
    case 'delete':
      return `
(function() {
  var doc = app.activeDocument;
  ${selectLayer}
  var name = doc.activeLayer.name;
  doc.activeLayer.remove();
  return JSON.stringify({ success: true, action: "delete", layerName: name });
})();
`;

    case 'duplicate':
      return `
(function() {
  var doc = app.activeDocument;
  ${selectLayer}
  var dup = doc.activeLayer.duplicate();
  return JSON.stringify({ success: true, action: "duplicate", originalName: doc.activeLayer.name, newName: dup.name });
})();
`;

    case 'merge-visible':
      return `
(function() {
  var doc = app.activeDocument;
  doc.mergeVisibleLayers();
  return JSON.stringify({ success: true, action: "merge-visible" });
})();
`;

    case 'flatten':
      return `
(function() {
  var doc = app.activeDocument;
  doc.flatten();
  return JSON.stringify({ success: true, action: "flatten" });
})();
`;

    case 'rasterize':
      return `
(function() {
  var doc = app.activeDocument;
  ${selectLayer}
  var name = doc.activeLayer.name;
  doc.activeLayer.rasterize(RasterizeType.ENTIRELAYER);
  return JSON.stringify({ success: true, action: "rasterize", layerName: name });
})();
`;

    case 'group':
      return `
(function() {
  var doc = app.activeDocument;
  ${selectLayer}
  var name = doc.activeLayer.name;
  // Use action descriptor to group the active layer
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putClass(stringIDToTypeID("layerSection"));
  desc.putReference(stringIDToTypeID("null"), ref);
  var fromRef = new ActionReference();
  fromRef.putEnumerated(stringIDToTypeID("layer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("from"), fromRef);
  executeAction(stringIDToTypeID("make"), desc, DialogModes.NO);
  return JSON.stringify({ success: true, action: "group", layerName: name });
})();
`;

    case 'ungroup':
      return `
(function() {
  var doc = app.activeDocument;
  ${selectLayer}
  var name = doc.activeLayer.name;
  // Ungroup via action descriptor
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putEnumerated(stringIDToTypeID("layer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);
  executeAction(stringIDToTypeID("ungroupLayersEvent"), desc, DialogModes.NO);
  return JSON.stringify({ success: true, action: "ungroup", layerName: name });
})();
`;

    case 'lock':
      return `
(function() {
  var doc = app.activeDocument;
  ${selectLayer}
  doc.activeLayer.allLocked = true;
  return JSON.stringify({ success: true, action: "lock", layerName: doc.activeLayer.name });
})();
`;

    case 'unlock':
      return `
(function() {
  var doc = app.activeDocument;
  ${selectLayer}
  doc.activeLayer.allLocked = false;
  return JSON.stringify({ success: true, action: "unlock", layerName: doc.activeLayer.name });
})();
`;

    case 'show':
      return `
(function() {
  var doc = app.activeDocument;
  ${selectLayer}
  doc.activeLayer.visible = true;
  return JSON.stringify({ success: true, action: "show", layerName: doc.activeLayer.name });
})();
`;

    case 'hide':
      return `
(function() {
  var doc = app.activeDocument;
  ${selectLayer}
  doc.activeLayer.visible = false;
  return JSON.stringify({ success: true, action: "hide", layerName: doc.activeLayer.name });
})();
`;

    default:
      return `(function() { return JSON.stringify({ error: "Unknown layer action: ${action}" }); })();`;
  }
}

export function getLayersScript(): string {
  return `
(function() {
  var doc = app.activeDocument;

  var blendModeMap = {
    "BlendMode.NORMAL": "normal",
    "BlendMode.DISSOLVE": "dissolve",
    "BlendMode.DARKEN": "darken",
    "BlendMode.MULTIPLY": "multiply",
    "BlendMode.COLORBURN": "colorBurn",
    "BlendMode.LINEARBURN": "linearBurn",
    "BlendMode.LIGHTEN": "lighten",
    "BlendMode.SCREEN": "screen",
    "BlendMode.COLORDODGE": "colorDodge",
    "BlendMode.LINEARDODGE": "linearDodge",
    "BlendMode.OVERLAY": "overlay",
    "BlendMode.SOFTLIGHT": "softLight",
    "BlendMode.HARDLIGHT": "hardLight",
    "BlendMode.VIVIDLIGHT": "vividLight",
    "BlendMode.LINEARLIGHT": "linearLight",
    "BlendMode.PINLIGHT": "pinLight",
    "BlendMode.HARDMIX": "hardMix",
    "BlendMode.DIFFERENCE": "difference",
    "BlendMode.EXCLUSION": "exclusion",
    "BlendMode.HUE": "hue",
    "BlendMode.SATURATION": "saturation",
    "BlendMode.COLOR": "color",
    "BlendMode.LUMINOSITY": "luminosity",
    "BlendMode.PASSTHROUGH": "passThrough"
  };

  var kindMap = {
    "LayerKind.NORMAL": "NORMAL",
    "LayerKind.TEXT": "TEXT",
    "LayerKind.SOLIDFILL": "SOLIDFILL",
    "LayerKind.SMARTOBJECT": "SMARTOBJECT",
    "LayerKind.GRADIENTFILL": "GRADIENTFILL",
    "LayerKind.PATTERNFILL": "PATTERNFILL"
  };

  function processLayers(layers) {
    var result = [];
    for (var i = 0; i < layers.length; i++) {
      var layer = layers[i];
      var info = {
        name: layer.name,
        visible: layer.visible,
        opacity: layer.opacity,
        blendMode: blendModeMap[String(layer.blendMode)] || String(layer.blendMode),
        isGroup: layer.typename === "LayerSet",
        bounds: {
          left: layer.bounds[0].as("px"),
          top: layer.bounds[1].as("px"),
          right: layer.bounds[2].as("px"),
          bottom: layer.bounds[3].as("px")
        }
      };

      if (layer.typename === "ArtLayer") {
        info.kind = kindMap[String(layer.kind)] || String(layer.kind);
        info.isBackground = layer.isBackgroundLayer;
      }

      if (layer.typename === "LayerSet") {
        info.children = processLayers(layer.layers);
      }

      result.push(info);
    }
    return result;
  }

  var tree = processLayers(doc.layers);
  return JSON.stringify({
    success: true,
    activeLayer: doc.activeLayer.name,
    layers: tree
  });
})();
`;
}

export function reorderLayerScript(opts: ReorderLayerOptions): string {
  const { layerName, position, targetLayer } = opts;
  const escapedName = layerName ? layerName.replace(/\\/g, '\\\\').replace(/"/g, '\\"') : '';
  const escapedTarget = targetLayer ? targetLayer.replace(/\\/g, '\\\\').replace(/"/g, '\\"') : '';

  const selectCode = layerName ? `
  function findAndSelect(layers, name) {
    for (var i = 0; i < layers.length; i++) {
      if (layers[i].name === name) {
        doc.activeLayer = layers[i];
        return true;
      }
      if (layers[i].typename === "LayerSet") {
        if (findAndSelect(layers[i].layers, name)) return true;
      }
    }
    return false;
  }
  if (!findAndSelect(doc.layers, "${escapedName}")) {
    return JSON.stringify({ error: "Layer not found: ${escapedName}" });
  }
` : '';

  switch (position) {
    case 'top':
      return `
(function() {
  var doc = app.activeDocument;
  ${selectCode}
  var layer = doc.activeLayer;
  layer.move(doc.layers[0], ElementPlacement.PLACEBEFORE);
  return JSON.stringify({ success: true, action: "reorder", position: "top", layerName: layer.name });
})();
`;

    case 'bottom':
      return `
(function() {
  var doc = app.activeDocument;
  ${selectCode}
  var layer = doc.activeLayer;
  var lastIdx = doc.layers.length - 1;
  // Cannot move below locked background layer
  if (doc.layers[lastIdx].isBackgroundLayer) {
    layer.move(doc.layers[lastIdx], ElementPlacement.PLACEBEFORE);
  } else {
    layer.move(doc.layers[lastIdx], ElementPlacement.PLACEAFTER);
  }
  return JSON.stringify({ success: true, action: "reorder", position: "bottom", layerName: layer.name });
})();
`;

    case 'up':
      return `
(function() {
  var doc = app.activeDocument;
  ${selectCode}
  var layer = doc.activeLayer;
  // Find current index and move up one
  for (var i = 0; i < doc.layers.length; i++) {
    if (doc.layers[i] === layer && i > 0) {
      layer.move(doc.layers[i - 1], ElementPlacement.PLACEBEFORE);
      break;
    }
  }
  return JSON.stringify({ success: true, action: "reorder", position: "up", layerName: layer.name });
})();
`;

    case 'down':
      return `
(function() {
  var doc = app.activeDocument;
  ${selectCode}
  var layer = doc.activeLayer;
  for (var i = 0; i < doc.layers.length; i++) {
    if (doc.layers[i] === layer && i < doc.layers.length - 1) {
      var target = doc.layers[i + 1];
      if (target.isBackgroundLayer) break;
      layer.move(target, ElementPlacement.PLACEAFTER);
      break;
    }
  }
  return JSON.stringify({ success: true, action: "reorder", position: "down", layerName: layer.name });
})();
`;

    default:
      return `(function() { return JSON.stringify({ error: "Unknown position: ${position}" }); })();`;
  }
}
