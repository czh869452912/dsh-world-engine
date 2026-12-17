import type { View } from '../knowledge/graph.js';
import type { Outcome } from '../engine/index.js';
export declare function storyTracks(v: View): {
    lane: (e: Outcome) => string;
    hidden: (e: Outcome) => boolean;
};
export declare function threads(v: View): {
    id: string;
    name: string;
    last: number | undefined;
    summary: string | undefined;
}[];
export declare function evolution(v: View, changed: Outcome[], addedProse: boolean): {
    threads: number;
    candidates: {
        id: string;
        name: string;
        last: number | undefined;
        summary: string | undefined;
    }[];
    advanced: number;
    events: {
        id: string;
        at: number;
        track: string;
        origin: string | undefined;
        status: "success" | "failed" | "expired";
    }[];
    check: boolean;
} | undefined;
