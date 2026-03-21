/**
 * Filter script generators.
 * Returns ExtendScript for applying Photoshop filters.
 */

interface FilterOptions {
  type: 'gaussian-blur' | 'motion-blur' | 'sharpen' | 'noise' | 'radial-blur';
  params: {
    radius?: number;
    angle?: number;
    distance?: number;
    amount?: number;
    threshold?: number;
    distribution?: 'uniform' | 'gaussian';
    monochromatic?: boolean;
    method?: 'spin' | 'zoom';
    quality?: 'draft' | 'good' | 'best';
  };
}

export function applyFilterScript(opts: FilterOptions): string {
  const { type, params } = opts;

  switch (type) {
    case 'gaussian-blur':
      return `
(function() {
  var desc = new ActionDescriptor();
  desc.putUnitDouble(stringIDToTypeID("radius"), stringIDToTypeID("pixelsUnit"), ${params.radius ?? 5});
  executeAction(stringIDToTypeID("gaussianBlur"), desc, DialogModes.NO);
  return JSON.stringify({ success: true, filter: "gaussian-blur", radius: ${params.radius ?? 5} });
})();
`;

    case 'motion-blur':
      return `
(function() {
  var desc = new ActionDescriptor();
  desc.putInteger(stringIDToTypeID("angle"), ${params.angle ?? 0});
  desc.putUnitDouble(stringIDToTypeID("distance"), stringIDToTypeID("pixelsUnit"), ${params.distance ?? 10});
  executeAction(stringIDToTypeID("motionBlur"), desc, DialogModes.NO);
  return JSON.stringify({ success: true, filter: "motion-blur", angle: ${params.angle ?? 0}, distance: ${params.distance ?? 10} });
})();
`;

    case 'sharpen':
      return `
(function() {
  var desc = new ActionDescriptor();
  desc.putUnitDouble(stringIDToTypeID("amount"), stringIDToTypeID("percentUnit"), ${params.amount ?? 100});
  desc.putUnitDouble(stringIDToTypeID("radius"), stringIDToTypeID("pixelsUnit"), ${params.radius ?? 1});
  desc.putInteger(stringIDToTypeID("threshold"), ${params.threshold ?? 0});
  executeAction(stringIDToTypeID("unsharpMask"), desc, DialogModes.NO);
  return JSON.stringify({ success: true, filter: "sharpen", amount: ${params.amount ?? 100}, radius: ${params.radius ?? 1}, threshold: ${params.threshold ?? 0} });
})();
`;

    case 'noise':
      return `
(function() {
  var desc = new ActionDescriptor();
  desc.putUnitDouble(stringIDToTypeID("amount"), stringIDToTypeID("percentUnit"), ${params.amount ?? 10});
  desc.putEnumerated(
    stringIDToTypeID("distribution"),
    stringIDToTypeID("distribution"),
    stringIDToTypeID("${params.distribution === 'uniform' ? 'uniform' : 'gaussianDistribution'}")
  );
  desc.putBoolean(stringIDToTypeID("monochromatic"), ${params.monochromatic ?? false});
  executeAction(stringIDToTypeID("addNoise"), desc, DialogModes.NO);
  return JSON.stringify({ success: true, filter: "noise", amount: ${params.amount ?? 10}, distribution: "${params.distribution ?? 'gaussian'}", monochromatic: ${params.monochromatic ?? false} });
})();
`;

    case 'radial-blur': {
      const methodMap: Record<string, string> = { spin: 'spinBlurMethod', zoom: 'zoomBlurMethod' };
      const qualityMap: Record<string, string> = { draft: 'draft', good: 'good', best: 'best' };
      const method = methodMap[params.method ?? 'spin'] ?? 'spinBlurMethod';
      const qual = qualityMap[params.quality ?? 'good'] ?? 'good';
      return `
(function() {
  var desc = new ActionDescriptor();
  desc.putInteger(stringIDToTypeID("amount"), ${params.amount ?? 10});
  desc.putEnumerated(
    stringIDToTypeID("blurMethod"),
    stringIDToTypeID("blurMethod"),
    stringIDToTypeID("${method}")
  );
  desc.putEnumerated(
    stringIDToTypeID("blurQuality"),
    stringIDToTypeID("blurQuality"),
    stringIDToTypeID("${qual}")
  );
  executeAction(stringIDToTypeID("radialBlur"), desc, DialogModes.NO);
  return JSON.stringify({ success: true, filter: "radial-blur", amount: ${params.amount ?? 10}, method: "${params.method ?? 'spin'}", quality: "${params.quality ?? 'good'}" });
})();
`;
    }

    default:
      return `(function() { return JSON.stringify({ error: "Unknown filter type: ${type}" }); })();`;
  }
}
