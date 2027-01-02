import type { Library } from '../project/store.js';
import type { View } from '../knowledge/graph.js';
import type { Check } from '../services/registry.js';
export declare function streamSketch(db: Library, scope: {
    session: string;
    book: string;
    source: string;
    task: string;
    base: number;
    signal: AbortSignal;
}, view: View, until: number, paths: unknown, shared: unknown, checks?: Check[]): Promise<string>;
