/**
 * Color script generators.
 * Each function returns ExtendScript for foreground/background color management.
 */
export function colorActionScript(opts) {
    const { action, color, x, y } = opts;
    switch (action) {
        case 'set-foreground':
            return `
(function() {
  var c = new SolidColor();
  c.rgb.red = ${color?.r ?? 0};
  c.rgb.green = ${color?.g ?? 0};
  c.rgb.blue = ${color?.b ?? 0};
  app.foregroundColor = c;
  return JSON.stringify({ success: true, action: "set-foreground", color: { r: ${color?.r ?? 0}, g: ${color?.g ?? 0}, b: ${color?.b ?? 0} } });
})();
`;
        case 'set-background':
            return `
(function() {
  var c = new SolidColor();
  c.rgb.red = ${color?.r ?? 0};
  c.rgb.green = ${color?.g ?? 0};
  c.rgb.blue = ${color?.b ?? 0};
  app.backgroundColor = c;
  return JSON.stringify({ success: true, action: "set-background", color: { r: ${color?.r ?? 0}, g: ${color?.g ?? 0}, b: ${color?.b ?? 0} } });
})();
`;
        case 'swap':
            return `
(function() {
  var fg = app.foregroundColor;
  var bg = app.backgroundColor;
  app.foregroundColor = bg;
  app.backgroundColor = fg;
  return JSON.stringify({ success: true, action: "swap" });
})();
`;
        case 'sample-pixel':
            return `
(function() {
  var doc = app.activeDocument;
  var sampler = doc.colorSamplers.add([new UnitValue(${x ?? 0}, "px"), new UnitValue(${y ?? 0}, "px")]);
  var c = sampler.color;
  var result = {
    success: true,
    action: "sample-pixel",
    x: ${x ?? 0},
    y: ${y ?? 0},
    color: {
      r: Math.round(c.rgb.red),
      g: Math.round(c.rgb.green),
      b: Math.round(c.rgb.blue)
    }
  };
  sampler.remove();
  return JSON.stringify(result);
})();
`;
        default:
            return `(function() { return JSON.stringify({ error: "Unknown color action: ${action}" }); })();`;
    }
}
//# sourceMappingURL=color.js.map