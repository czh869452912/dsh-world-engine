import type { View } from '../knowledge/graph.js';
export declare function participants(view: View): string[];
export declare function manuscriptTotals({ project: p, review }: View): {
    chapters: number;
    characters: number;
    open: number;
};
