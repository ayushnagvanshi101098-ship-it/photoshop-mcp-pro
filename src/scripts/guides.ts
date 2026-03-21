/**
 * Guide script generators.
 * Each function returns ExtendScript for managing document guides.
 */

export function addGuideScript(
  position: number,
  orientation: "horizontal" | "vertical"
): string {
  const orientID = orientation === "horizontal" ? "horizontal" : "vertical";
  return `
(function() {
  var desc = new ActionDescriptor();
  var guideDesc = new ActionDescriptor();
  guideDesc.putUnitDouble(stringIDToTypeID("position"), stringIDToTypeID("pixelsUnit"), ${position});
  guideDesc.putEnumerated(stringIDToTypeID("orientation"), stringIDToTypeID("orientation"), stringIDToTypeID("${orientID}"));
  desc.putObject(stringIDToTypeID("new"), stringIDToTypeID("guide"), guideDesc);
  executeAction(stringIDToTypeID("make"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function addGridGuidesScript(
  columns: number,
  rows: number,
  gutter: number = 0
): string {
  return `
(function() {
  var doc = app.activeDocument;
  var docW = doc.width.as('px');
  var docH = doc.height.as('px');

  var cols = ${columns};
  var rows = ${rows};
  var gutter = ${gutter};

  // Calculate column guides
  if (cols > 1) {
    var totalGutterW = gutter * (cols - 1);
    var colWidth = (docW - totalGutterW) / cols;

    for (var c = 1; c < cols; c++) {
      // Right edge of column c
      var pos = c * colWidth + (c - 1) * gutter;

      // Add guide at right edge of column
      var desc1 = new ActionDescriptor();
      var gDesc1 = new ActionDescriptor();
      gDesc1.putUnitDouble(stringIDToTypeID("position"), stringIDToTypeID("pixelsUnit"), pos);
      gDesc1.putEnumerated(stringIDToTypeID("orientation"), stringIDToTypeID("orientation"), stringIDToTypeID("vertical"));
      desc1.putObject(stringIDToTypeID("new"), stringIDToTypeID("guide"), gDesc1);
      executeAction(stringIDToTypeID("make"), desc1, DialogModes.NO);

      // If gutter > 0, add guide at left edge of next column
      if (gutter > 0) {
        var desc2 = new ActionDescriptor();
        var gDesc2 = new ActionDescriptor();
        gDesc2.putUnitDouble(stringIDToTypeID("position"), stringIDToTypeID("pixelsUnit"), pos + gutter);
        gDesc2.putEnumerated(stringIDToTypeID("orientation"), stringIDToTypeID("orientation"), stringIDToTypeID("vertical"));
        desc2.putObject(stringIDToTypeID("new"), stringIDToTypeID("guide"), gDesc2);
        executeAction(stringIDToTypeID("make"), desc2, DialogModes.NO);
      }
    }
  }

  // Calculate row guides
  if (rows > 1) {
    var totalGutterH = gutter * (rows - 1);
    var rowHeight = (docH - totalGutterH) / rows;

    for (var r = 1; r < rows; r++) {
      var pos = r * rowHeight + (r - 1) * gutter;

      var desc3 = new ActionDescriptor();
      var gDesc3 = new ActionDescriptor();
      gDesc3.putUnitDouble(stringIDToTypeID("position"), stringIDToTypeID("pixelsUnit"), pos);
      gDesc3.putEnumerated(stringIDToTypeID("orientation"), stringIDToTypeID("orientation"), stringIDToTypeID("horizontal"));
      desc3.putObject(stringIDToTypeID("new"), stringIDToTypeID("guide"), gDesc3);
      executeAction(stringIDToTypeID("make"), desc3, DialogModes.NO);

      if (gutter > 0) {
        var desc4 = new ActionDescriptor();
        var gDesc4 = new ActionDescriptor();
        gDesc4.putUnitDouble(stringIDToTypeID("position"), stringIDToTypeID("pixelsUnit"), pos + gutter);
        gDesc4.putEnumerated(stringIDToTypeID("orientation"), stringIDToTypeID("orientation"), stringIDToTypeID("horizontal"));
        desc4.putObject(stringIDToTypeID("new"), stringIDToTypeID("guide"), gDesc4);
        executeAction(stringIDToTypeID("make"), desc4, DialogModes.NO);
      }
    }
  }

  return "ok";
})();
`;
}

export function removeAllGuidesScript(): string {
  return `
(function() {
  var desc = new ActionDescriptor();
  var ref = new ActionReference();
  ref.putEnumerated(stringIDToTypeID("guide"), stringIDToTypeID("ordinal"), stringIDToTypeID("allEnum"));
  desc.putReference(stringIDToTypeID("null"), ref);
  executeAction(stringIDToTypeID("delete"), desc, DialogModes.NO);
  return "ok";
})();
`;
}

export function getGuidesScript(): string {
  return `
(function() {
  var doc = app.activeDocument;
  var guides = [];

  for (var i = 0; i < doc.guides.length; i++) {
    var guide = doc.guides[i];
    guides.push({
      position: guide.coordinate.as('px'),
      orientation: guide.direction == Direction.HORIZONTAL ? "horizontal" : "vertical"
    });
  }

  return JSON.stringify(guides);
})();
`;
}
