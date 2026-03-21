/**
 * Smart object script generators.
 * Each function returns ExtendScript for smart object operations.
 */

export function convertToSmartObjectScript(): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  executeAction(stringIDToTypeID("newPlacedLayer"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function placeAsSmartObjectScript(
  filePath: string,
  x?: number,
  y?: number
): string {
  // Normalize path for ExtendScript (forward slashes)
  const normalizedPath = filePath.replace(/\\/g, "/");
  const moveBlock =
    x !== undefined && y !== undefined
      ? `
  // Move to specified position
  var moveDesc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putEnumerated(stringIDToTypeID("layer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
  moveDesc.putReference(stringIDToTypeID("null"), ref);

  var posDesc = new ActionDescriptor();
  posDesc.putUnitDouble(stringIDToTypeID("horizontal"), stringIDToTypeID("pixelsUnit"), ${x});
  posDesc.putUnitDouble(stringIDToTypeID("vertical"), stringIDToTypeID("pixelsUnit"), ${y});
  moveDesc.putObject(stringIDToTypeID("to"), stringIDToTypeID("offset"), posDesc);

  executeAction(stringIDToTypeID("move"), moveDesc, DialogModes.NO);`
      : "";

  return `
(function() {
  var desc = new ActionDescriptor();
  desc.putPath(stringIDToTypeID("null"), new File("${normalizedPath}"));
  desc.putEnumerated(stringIDToTypeID("freeTransformCenterState"), stringIDToTypeID("quadCenterState"), stringIDToTypeID("QCSAverage"));

  // Place with default positioning
  var offsetDesc = new ActionDescriptor();
  offsetDesc.putUnitDouble(stringIDToTypeID("horizontal"), stringIDToTypeID("pixelsUnit"), 0);
  offsetDesc.putUnitDouble(stringIDToTypeID("vertical"), stringIDToTypeID("pixelsUnit"), 0);
  desc.putObject(stringIDToTypeID("offset"), stringIDToTypeID("offset"), offsetDesc);

  executeAction(stringIDToTypeID("placeEvent"), desc, DialogModes.NO);
  ${moveBlock}
  return "ok";
})();
`;
}
