import type { Entry } from './neighborhood.js';
import type { View } from './graph.js';
export type Change = {
    kind: 'delivery' | 'departure' | 'arrival' | 'promise';
    text: string;
    entry: Entry;
    actor?: string;
    site?: string;
};
export declare function changesAt(view: View, entries: Entry[], time: number, viewer: string): Change[];
