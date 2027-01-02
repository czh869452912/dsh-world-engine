import type { EventScene } from './eventScenes.js';
import type { Outcome } from '../engine/index.js';
import type { AtlasIndex } from './atlasIndex.js';
export type Entry = {
    name: string;
    at: number;
    track: string;
    relation?: [string, string, string];
    text: string;
    event?: Outcome;
    recipients?: string[];
    positions?: Record<string, unknown>;
    scene?: EventScene;
};
export type NodeKind = 'person' | 'place' | 'entity';
export declare const nodeRef: (kind: NodeKind, name: string) => string;
export declare function nodeFor(ref: string): {
    kind: NodeKind;
    name: string;
};
export type Target = {
    kind: NodeKind;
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
export declare function neighborhood(entries: Entry[], catalog?: AtlasIndex): {
    people: Map<string, Set<Entry>>;
    sites: Map<string, Set<Entry>>;
    entities: Map<string, Set<Entry>>;
    here: Map<string, string>;
    explore: (target: Target) => Link[];
    title: (target: Target) => string;
    namesByKind: {
        person: Map<string, Set<Entry>>;
        place: Map<string, Set<Entry>>;
        entity: Map<string, Set<Entry>>;
    };
    records: Map<string, {
        ref: string;
        name: string;
        summary?: string;
        aliases?: string[];
        registered?: boolean;
    }>;
    byId: Map<string, Entry>;
    catalog: AtlasIndex | undefined;
};
