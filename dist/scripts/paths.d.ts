/**
 * Path script generators.
 * Each function returns ExtendScript for creating and manipulating vector paths.
 */
interface PathPoint {
    anchor: [number, number];
    leftDir: [number, number];
    rightDir: [number, number];
    kind: "smooth" | "corner";
}
export declare function createPathScript(points: PathPoint[], closed?: boolean, name?: string): string;
export declare function strokePathScript(width: number, r: number, g: number, b: number): string;
export declare function fillPathScript(r: number, g: number, b: number): string;
export declare function pathToSelectionScript(): string;
export {};
//# sourceMappingURL=paths.d.ts.map