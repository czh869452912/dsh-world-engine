import type { View } from './graph.js';
import { network } from './network.js';
export declare function storyChapters(view: View, time?: number): {
    title: string;
    events: string[];
}[];
export type AtlasIndex = {
    dossiers: {
        ref: string;
        name: string;
        summary?: string;
        aliases?: string[];
        registered?: boolean;
    }[];
    ties: {
        from: string;
        to: string;
        label: string;
        event?: string;
        source: string;
        at: number;
    }[];
    chapters: ReturnType<typeof storyChapters>;
    mentions: {
        ref: string;
        event: string;
        quote: string;
        source: string;
        passage?: string;
    }[];
    notes: {
        actor: string;
        at: number;
        note: string;
    }[];
};
export declare function atlasIndex(view: View, time: number, viewer: string, map?: ReturnType<typeof network>): AtlasIndex | undefined;
