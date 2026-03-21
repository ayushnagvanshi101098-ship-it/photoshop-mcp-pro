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
export declare function exportDocumentScript(opts: ExportDocumentOptions): string;
export {};
//# sourceMappingURL=export.d.ts.map