/**
 * Transform script generators.
 * Returns ExtendScript for moving, scaling, rotating, flipping, fitting, and aligning layers.
 */

interface TransformLayerOptions {
  action: 'move' | 'scale' | 'rotate' | 'flip-horizontal' | 'flip-vertical' | 'fit-to-document';
  layerName?: string;
  x?: number;
  y?: number;
  angle?: number;
  scalePercent?: number;
  anchorPosition?: string;
}

interface AlignLayerOptions {
  alignment: 'center-horizontal' | 'center-vertical' | 'center-both' | 'left' | 'right' | 'top' | 'bottom';
  layerName?: string;
}

function selectLayerCode(layerName?: string): string {
  if (!layerName) return '';
  const escaped = layerName.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  return `
  // Select target layer
  (function() {
    var doc = app.activeDocument;
    function findLayer(layers, name) {
      for (var i = 0; i < layers.length; i++) {
        if (layers[i].name === name) { doc.activeLayer = layers[i]; return true; }
        if (layers[i].typename === "LayerSet") { if (findLayer(layers[i].layers, name)) return true; }
      }
      return false;
    }
    if (!findLayer(doc.layers, "${escaped}")) throw new Error("Layer not found: ${escaped}");
  })();
`;
}

function anchorPositionCode(anchor?: string): string {
  const map: Record<string, string> = {
    center: 'AnchorPosition.MIDDLECENTER',
    'top-left': 'AnchorPosition.TOPLEFT',
    'top-right': 'AnchorPosition.TOPRIGHT',
    'bottom-left': 'AnchorPosition.BOTTOMLEFT',
    'bottom-right': 'AnchorPosition.BOTTOMRIGHT',
  };
  return map[anchor ?? 'center'] ?? 'AnchorPosition.MIDDLECENTER';
}

export function transformLayerScript(opts: TransformLayerOptions): string {
  const { action, layerName, x, y, angle, scalePercent, anchorPosition } = opts;

  const selectCode = selectLayerCode(layerName);

  switch (action) {
    case 'move':
      return `
(function() {
  var doc = app.activeDocument;
  ${selectCode}
  var layer = doc.activeLayer;

  // Check if layer has content (bounds will be all zeros for empty layers)
  var b = layer.bounds;
  var w = b[2].as("px") - b[0].as("px");
  var h = b[3].as("px") - b[1].as("px");
  if (w === 0 && h === 0 && String(layer.kind) === "LayerKind.NORMAL") {
    return JSON.stringify({ success: false, error: "Cannot move an empty layer. Add content to the layer first." });
  }

  layer.translate(new UnitValue(${x ?? 0}, "px"), new UnitValue(${y ?? 0}, "px"));
  return JSON.stringify({ success: true, action: "move", layerName: layer.name, x: ${x ?? 0}, y: ${y ?? 0} });
})();
`;

    case 'scale':
      return `
(function() {
  var doc = app.activeDocument;
  ${selectCode}
  var layer = doc.activeLayer;

  var b = layer.bounds;
  var w = b[2].as("px") - b[0].as("px");
  var h = b[3].as("px") - b[1].as("px");
  if (w === 0 && h === 0 && String(layer.kind) === "LayerKind.NORMAL") {
    return JSON.stringify({ success: false, error: "Cannot scale an empty layer. Add content to the layer first." });
  }

  layer.resize(${scalePercent ?? 100}, ${scalePercent ?? 100}, ${anchorPositionCode(anchorPosition)});
  return JSON.stringify({ success: true, action: "scale", layerName: layer.name, scalePercent: ${scalePercent ?? 100} });
})();
`;

    case 'rotate':
      return `
(function() {
  var doc = app.activeDocument;
  ${selectCode}
  var layer = doc.activeLayer;

  var b = layer.bounds;
  var w = b[2].as("px") - b[0].as("px");
  var h = b[3].as("px") - b[1].as("px");
  if (w === 0 && h === 0 && String(layer.kind) === "LayerKind.NORMAL") {
    return JSON.stringify({ success: false, error: "Cannot rotate an empty layer. Add content to the layer first." });
  }

  layer.rotate(${angle ?? 0}, ${anchorPositionCode(anchorPosition)});
  return JSON.stringify({ success: true, action: "rotate", layerName: layer.name, angle: ${angle ?? 0} });
})();
`;

    case 'flip-horizontal':
      return `
(function() {
  var doc = app.activeDocument;
  ${selectCode}
  var layer = doc.activeLayer;
  // Flip horizontal via transform
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putEnumerated(stringIDToTypeID("layer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);
  desc.putEnumerated(stringIDToTypeID("axis"), stringIDToTypeID("orientation"), stringIDToTypeID("horizontal"));
  executeAction(stringIDToTypeID("flip"), desc, DialogModes.NO);
  return JSON.stringify({ success: true, action: "flip-horizontal", layerName: layer.name });
})();
`;

    case 'flip-vertical':
      return `
(function() {
  var doc = app.activeDocument;
  ${selectCode}
  var layer = doc.activeLayer;
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putEnumerated(stringIDToTypeID("layer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);
  desc.putEnumerated(stringIDToTypeID("axis"), stringIDToTypeID("orientation"), stringIDToTypeID("vertical"));
  executeAction(stringIDToTypeID("flip"), desc, DialogModes.NO);
  return JSON.stringify({ success: true, action: "flip-vertical", layerName: layer.name });
})();
`;

    case 'fit-to-document':
      return `
(function() {
  var doc = app.activeDocument;
  ${selectCode}
  var layer = doc.activeLayer;
  var bounds = layer.bounds;
  var layerW = bounds[2].as("px") - bounds[0].as("px");
  var layerH = bounds[3].as("px") - bounds[1].as("px");
  var docW = doc.width.as("px");
  var docH = doc.height.as("px");

  if (layerW === 0 || layerH === 0) {
    return JSON.stringify({ success: false, error: "Cannot fit an empty layer to document. Add content to the layer first." });
  }

  var scaleX = (docW / layerW) * 100;
  var scaleY = (docH / layerH) * 100;
  layer.resize(scaleX, scaleY, AnchorPosition.TOPLEFT);

  // Move to origin
  var newBounds = layer.bounds;
  var offsetX = -newBounds[0].as("px");
  var offsetY = -newBounds[1].as("px");
  layer.translate(new UnitValue(offsetX, "px"), new UnitValue(offsetY, "px"));

  return JSON.stringify({ success: true, action: "fit-to-document", layerName: layer.name, docWidth: docW, docHeight: docH });
})();
`;

    default:
      return `(function() { return JSON.stringify({ error: "Unknown transform action: ${action}" }); })();`;
  }
}

export function alignLayerScript(opts: AlignLayerOptions): string {
  const { alignment, layerName } = opts;
  const selectCode = selectLayerCode(layerName);

  return `
(function() {
  var doc = app.activeDocument;
  ${selectCode}
  var layer = doc.activeLayer;
  var bounds = layer.bounds;
  var layerW = bounds[2].as("px") - bounds[0].as("px");
  var layerH = bounds[3].as("px") - bounds[1].as("px");

  if (layerW === 0 && layerH === 0 && String(layer.kind) === "LayerKind.NORMAL") {
    return JSON.stringify({ success: false, error: "Cannot align an empty layer. Add content to the layer first." });
  }

  var layerX = bounds[0].as("px");
  var layerY = bounds[1].as("px");
  var docW = doc.width.as("px");
  var docH = doc.height.as("px");

  var dx = 0;
  var dy = 0;

  var alignment = "${alignment}";

  if (alignment === "center-horizontal" || alignment === "center-both") {
    dx = (docW - layerW) / 2 - layerX;
  }
  if (alignment === "center-vertical" || alignment === "center-both") {
    dy = (docH - layerH) / 2 - layerY;
  }
  if (alignment === "left") {
    dx = -layerX;
  }
  if (alignment === "right") {
    dx = docW - layerW - layerX;
  }
  if (alignment === "top") {
    dy = -layerY;
  }
  if (alignment === "bottom") {
    dy = docH - layerH - layerY;
  }

  if (dx !== 0 || dy !== 0) {
    layer.translate(new UnitValue(dx, "px"), new UnitValue(dy, "px"));
  }

  return JSON.stringify({ success: true, action: "align", alignment: alignment, layerName: layer.name });
})();
`;
}
