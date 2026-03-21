/**
 * Context information script generator.
 * Returns ExtendScript that gathers document and active layer info as JSON.
 */
export function getContextInfoScript() {
    return `
(function() {
  var result = {
    hasDocument: false,
    document: null,
    activeLayer: null
  };

  try {
    if (app.documents.length === 0) {
      return JSON.stringify(result);
    }

    result.hasDocument = true;
    var doc = app.activeDocument;

    // Color mode mapping
    var colorModeMap = {
      'DocumentMode.RGB': 'RGB',
      'DocumentMode.CMYK': 'CMYK',
      'DocumentMode.GRAYSCALE': 'Grayscale',
      'DocumentMode.LAB': 'Lab',
      'DocumentMode.BITMAP': 'Bitmap',
      'DocumentMode.INDEXEDCOLOR': 'IndexedColor',
      'DocumentMode.MULTICHANNEL': 'Multichannel',
      'DocumentMode.DUOTONE': 'Duotone'
    };

    var colorMode = colorModeMap[String(doc.mode)] || String(doc.mode);

    result.document = {
      name: doc.name,
      width: doc.width.as('px'),
      height: doc.height.as('px'),
      resolution: doc.resolution,
      colorMode: colorMode,
      layerCount: doc.layers.length,
      hasSelection: false
    };

    // Check for active selection
    try {
      var bounds = doc.selection.bounds;
      result.document.hasSelection = true;
    } catch (e) {
      result.document.hasSelection = false;
    }

    // Active layer info
    var layer = doc.activeLayer;

    // Layer kind mapping
    var kindMap = {
      'LayerKind.NORMAL': 'NORMAL',
      'LayerKind.TEXT': 'TEXT',
      'LayerKind.SOLIDFILL': 'SOLIDFILL',
      'LayerKind.GRADIENTFILL': 'GRADIENTFILL',
      'LayerKind.PATTERNFILL': 'PATTERNFILL',
      'LayerKind.LEVELS': 'LEVELS',
      'LayerKind.CURVES': 'CURVES',
      'LayerKind.COLORBALANCE': 'COLORBALANCE',
      'LayerKind.BRIGHTNESSCONTRAST': 'BRIGHTNESSCONTRAST',
      'LayerKind.HUESATURATION': 'HUESATURATION',
      'LayerKind.SELECTIVECOLOR': 'SELECTIVECOLOR',
      'LayerKind.SMARTOBJECT': 'SMARTOBJECT',
      'LayerKind.PHOTOFILTER': 'PHOTOFILTER',
      'LayerKind.EXPOSURE': 'EXPOSURE',
      'LayerKind.CHANNELMIXER': 'CHANNELMIXER',
      'LayerKind.GRADIENTMAP': 'GRADIENTMAP',
      'LayerKind.INVERSION': 'INVERSION',
      'LayerKind.THRESHOLD': 'THRESHOLD',
      'LayerKind.POSTERIZE': 'POSTERIZE',
      'LayerKind.VIBRANCE': 'VIBRANCE',
      'LayerKind.BLACKANDWHITE': 'BLACKANDWHITE',
      'LayerKind.LAYER3D': 'LAYER3D',
      'LayerKind.VIDEO': 'VIDEO'
    };

    var layerKind = kindMap[String(layer.kind)] || String(layer.kind);

    // Blend mode mapping
    var blendModeMap = {
      'BlendMode.NORMAL': 'normal',
      'BlendMode.DISSOLVE': 'dissolve',
      'BlendMode.DARKEN': 'darken',
      'BlendMode.MULTIPLY': 'multiply',
      'BlendMode.COLORBURN': 'colorBurn',
      'BlendMode.LINEARBURN': 'linearBurn',
      'BlendMode.DARKERCOLOR': 'darkerColor',
      'BlendMode.LIGHTEN': 'lighten',
      'BlendMode.SCREEN': 'screen',
      'BlendMode.COLORDODGE': 'colorDodge',
      'BlendMode.LINEARDODGE': 'linearDodge',
      'BlendMode.LIGHTERCOLOR': 'lighterColor',
      'BlendMode.OVERLAY': 'overlay',
      'BlendMode.SOFTLIGHT': 'softLight',
      'BlendMode.HARDLIGHT': 'hardLight',
      'BlendMode.VIVIDLIGHT': 'vividLight',
      'BlendMode.LINEARLIGHT': 'linearLight',
      'BlendMode.PINLIGHT': 'pinLight',
      'BlendMode.HARDMIX': 'hardMix',
      'BlendMode.DIFFERENCE': 'difference',
      'BlendMode.EXCLUSION': 'exclusion',
      'BlendMode.HUE': 'hue',
      'BlendMode.SATURATION': 'saturation',
      'BlendMode.COLOR': 'color',
      'BlendMode.LUMINOSITY': 'luminosity'
    };

    var blendMode = blendModeMap[String(layer.blendMode)] || String(layer.blendMode);

    var bounds = layer.bounds;
    result.activeLayer = {
      name: layer.name,
      kind: layerKind,
      opacity: layer.opacity,
      blendMode: blendMode,
      visible: layer.visible,
      locked: layer.allLocked,
      isBackground: layer.isBackgroundLayer,
      bounds: {
        left: bounds[0].as('px'),
        top: bounds[1].as('px'),
        right: bounds[2].as('px'),
        bottom: bounds[3].as('px')
      }
    };

  } catch (e) {
    result.error = e.message;
  }

  return JSON.stringify(result);
})();
`;
}
//# sourceMappingURL=context.js.map