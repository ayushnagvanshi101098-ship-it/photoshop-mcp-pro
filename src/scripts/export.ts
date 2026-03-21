/**
 * Export script generators.
 * Returns ExtendScript for exporting documents to various formats.
 */

interface ExportDocumentOptions {
  format: 'PNG' | 'JPEG' | 'PSD' | 'TIFF';
  path: string;
  quality?: number;
  scale?: number;
}

export function exportDocumentScript(opts: ExportDocumentOptions): string {
  const { format, path, quality, scale } = opts;
  const escapedPath = path.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

  switch (format) {
    case 'PNG':
      return `
(function() {
  var doc = app.activeDocument;
  var f = new File("${escapedPath}");
  ${scale && scale !== 1 ? `
  // Scale for export
  var origWidth = doc.width.as("px");
  var origHeight = doc.height.as("px");
  doc.resizeImage(
    new UnitValue(origWidth * ${scale}, "px"),
    new UnitValue(origHeight * ${scale}, "px"),
    doc.resolution,
    ResampleMethod.BICUBIC
  );
  ` : ''}
  var opts = new PNGSaveOptions();
  opts.compression = 6;
  opts.interlaced = false;
  doc.saveAs(f, opts, true, Extension.LOWERCASE);
  ${scale && scale !== 1 ? `
  // Restore original size
  doc.resizeImage(
    new UnitValue(origWidth, "px"),
    new UnitValue(origHeight, "px"),
    doc.resolution,
    ResampleMethod.BICUBIC
  );
  ` : ''}
  return JSON.stringify({ success: true, path: "${escapedPath}", format: "PNG"${scale ? `, scale: ${scale}` : ''} });
})();
`;

    case 'JPEG':
      return `
(function() {
  var f = new File("${escapedPath}");
  var opts = new JPEGSaveOptions();
  opts.quality = ${quality ?? 10};
  opts.embedColorProfile = true;
  opts.formatOptions = FormatOptions.PROGRESSIVE;
  app.activeDocument.saveAs(f, opts, true, Extension.LOWERCASE);
  return JSON.stringify({ success: true, path: "${escapedPath}", format: "JPEG", quality: ${quality ?? 10} });
})();
`;

    case 'PSD':
      return `
(function() {
  var f = new File("${escapedPath}");
  var opts = new PhotoshopSaveOptions();
  opts.layers = true;
  opts.embedColorProfile = true;
  app.activeDocument.saveAs(f, opts, true, Extension.LOWERCASE);
  return JSON.stringify({ success: true, path: "${escapedPath}", format: "PSD" });
})();
`;

    case 'TIFF':
      return `
(function() {
  var f = new File("${escapedPath}");
  var opts = new TiffSaveOptions();
  opts.embedColorProfile = true;
  opts.imageCompression = TIFFEncoding.TIFFLZW;
  opts.layers = true;
  app.activeDocument.saveAs(f, opts, true, Extension.LOWERCASE);
  return JSON.stringify({ success: true, path: "${escapedPath}", format: "TIFF" });
})();
`;

    default:
      return `(function() { return JSON.stringify({ error: "Unknown export format: ${format}" }); })();`;
  }
}
