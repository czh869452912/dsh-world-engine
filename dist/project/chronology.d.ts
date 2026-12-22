import type { View } from '../knowledge/graph.js';
import type { Project } from './model.js';
export declare function chronology(view: View, changed: Set<string>, previous?: Project): {
    groups: {
        at: number;
        from: number;
        to: number;
        title: string;
    }[];
    warnings: {
        passage: string;
        position: number;
        at: number;
        delivered: number;
    }[];
    scenes: {
        event: string;
        at: number;
        detail: string;
        check?: number;
    }[];
};
