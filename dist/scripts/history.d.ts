/**
 * History script generators.
 * Returns ExtendScript for undo, redo, and history state inspection.
 */
interface HistoryActionOptions {
    action: 'undo' | 'redo' | 'get-states';
    steps: number;
}
export declare function historyActionScript(opts: HistoryActionOptions): string;
export {};
//# sourceMappingURL=history.d.ts.map