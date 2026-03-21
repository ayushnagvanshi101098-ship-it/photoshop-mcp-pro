/**
 * Document script generators.
 * Each function returns ExtendScript for document creation, inspection, and saving.
 */
interface CreateDocumentOptions {
    width: number;
    height: number;
    resolution: number;
    colorMode: string;
    name: string;
    backgroundColor?: {
        r: number;
        g: number;
        b: number;
    };
    guides?: string;
}
interface SaveDocumentOptions {
    path: string;
    format: 'PSD' | 'JPEG' | 'PNG';
    quality?: number;
}
export declare function createDocumentScript(opts: CreateDocumentOptions): string;
export declare function getDocumentInfoScript(): string;
export declare function saveDocumentScript(opts: SaveDocumentOptions): string;
export {};
//# sourceMappingURL=document.d.ts.map