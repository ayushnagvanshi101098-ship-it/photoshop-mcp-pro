/**
 * History script generators.
 * Returns ExtendScript for undo, redo, and history state inspection.
 */

interface HistoryActionOptions {
  action: 'undo' | 'redo' | 'get-states';
  steps: number;
}

export function historyActionScript(opts: HistoryActionOptions): string {
  const { action, steps } = opts;

  switch (action) {
    case 'undo':
      return `
(function() {
  var doc = app.activeDocument;
  var count = ${steps};
  for (var i = 0; i < count; i++) {
    doc.activeHistoryState = doc.historyStates[doc.historyStates.length - 2 - i < 0 ? 0 : doc.historyStates.length - 2 - i];
  }
  return JSON.stringify({ success: true, action: "undo", steps: ${steps}, currentState: doc.activeHistoryState.name });
})();
`;

    case 'redo':
      return `
(function() {
  var count = ${steps};
  for (var i = 0; i < count; i++) {
    var desc = new ActionDescriptor();
    var ref = new ActionReference();
    ref.putEnumerated(stringIDToTypeID("historyState"), stringIDToTypeID("ordinal"), stringIDToTypeID("next"));
    desc.putReference(stringIDToTypeID("null"), ref);
    executeAction(stringIDToTypeID("select"), desc, DialogModes.NO);
  }
  return JSON.stringify({ success: true, action: "redo", steps: ${steps}, currentState: app.activeDocument.activeHistoryState.name });
})();
`;

    case 'get-states':
      return `
(function() {
  var doc = app.activeDocument;
  var states = [];
  var currentIdx = -1;
  for (var i = 0; i < doc.historyStates.length; i++) {
    var hs = doc.historyStates[i];
    states.push({ index: i, name: hs.name, snapshot: hs.snapshot });
    if (hs === doc.activeHistoryState) {
      currentIdx = i;
    }
  }
  return JSON.stringify({ success: true, action: "get-states", states: states, currentIndex: currentIdx, totalStates: states.length });
})();
`;

    default:
      return `(function() { return JSON.stringify({ error: "Unknown history action: ${action}" }); })();`;
  }
}
