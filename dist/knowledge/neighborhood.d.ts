import type { Outcome } from '../engine/index.js';
export type Entry = {
    name: string;
    at: number;
    track: string;
    relation?: [string, string, string];
    text: string;
    event?: Outcome;
    recipients?: string[];
    positions?: Record<string, unknown>;
};
export type Target = {
    kind: 'person' | 'place';
    name: string;
} | {
    kind: 'event';
    entry: Entry;
};
export type Link = {
    target: Target;
    caption: string;
    side: 0 | 1;
};
export declare function neighborhood(entries: Entry[]): {
    people: Map<string, Set<Entry>>;
    sites: Map<string, Set<Entry>>;
    here: Map<string, string>;
    explore: (target: Target) => Link[];
};
