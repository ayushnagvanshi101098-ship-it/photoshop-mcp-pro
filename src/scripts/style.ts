/**
 * Style script generators.
 * Returns ExtendScript for setting layer properties (opacity, blend mode, fill opacity).
 */

interface LayerPropertiesOptions {
  opacity?: number;
  blendMode?: string;
  fillOpacity?: number;
}

const BLEND_MODE_MAP: Record<string, string> = {
  normal: 'BlendMode.NORMAL',
  dissolve: 'BlendMode.DISSOLVE',
  darken: 'BlendMode.DARKEN',
  multiply: 'BlendMode.MULTIPLY',
  colorBurn: 'BlendMode.COLORBURN',
  linearBurn: 'BlendMode.LINEARBURN',
  darkerColor: 'BlendMode.DARKERCOLOR',
  lighten: 'BlendMode.LIGHTEN',
  screen: 'BlendMode.SCREEN',
  colorDodge: 'BlendMode.COLORDODGE',
  linearDodge: 'BlendMode.LINEARDODGE',
  lighterColor: 'BlendMode.LIGHTERCOLOR',
  overlay: 'BlendMode.OVERLAY',
  softLight: 'BlendMode.SOFTLIGHT',
  hardLight: 'BlendMode.HARDLIGHT',
  vividLight: 'BlendMode.VIVIDLIGHT',
  linearLight: 'BlendMode.LINEARLIGHT',
  pinLight: 'BlendMode.PINLIGHT',
  hardMix: 'BlendMode.HARDMIX',
  difference: 'BlendMode.DIFFERENCE',
  exclusion: 'BlendMode.EXCLUSION',
  hue: 'BlendMode.HUE',
  saturation: 'BlendMode.SATURATION',
  color: 'BlendMode.COLOR',
  luminosity: 'BlendMode.LUMINOSITY',
  subtract: 'BlendMode.SUBTRACT',
  divide: 'BlendMode.DIVIDE',
  passThrough: 'BlendMode.PASSTHROUGH',
};

export function setLayerPropertiesScript(opts: LayerPropertiesOptions): string {
  const { opacity, blendMode, fillOpacity } = opts;

  const opacityCode = opacity !== undefined
    ? `layer.opacity = ${opacity};`
    : '';

  const blendModeCode = blendMode
    ? `layer.blendMode = ${BLEND_MODE_MAP[blendMode] ?? 'BlendMode.NORMAL'};`
    : '';

  // Fill opacity requires Action Descriptor since DOM doesn't expose it directly
  const fillOpacityCode = fillOpacity !== undefined
    ? `
  // Set fill opacity via Action Descriptor
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putEnumerated(stringIDToTypeID("layer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);
  var setDesc = new ActionDescriptor();
  setDesc.putUnitDouble(stringIDToTypeID("fillOpacity"), stringIDToTypeID("percentUnit"), ${fillOpacity});
  desc.putObject(stringIDToTypeID("to"), stringIDToTypeID("layer"), setDesc);
  executeAction(stringIDToTypeID("set"), desc, DialogModes.NO);
`
    : '';

  return `
(function() {
  var layer = app.activeDocument.activeLayer;
  ${opacityCode}
  ${blendModeCode}
  ${fillOpacityCode}

  var result = {
    success: true,
    layerName: layer.name
  };
  ${opacity !== undefined ? `result.opacity = ${opacity};` : ''}
  ${blendMode ? `result.blendMode = "${blendMode}";` : ''}
  ${fillOpacity !== undefined ? `result.fillOpacity = ${fillOpacity};` : ''}
  return JSON.stringify(result);
})();
`;
}
