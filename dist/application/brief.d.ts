import type { Library } from '../project/store.js';
import type { TaskContext } from '../project/taskRows.js';
import { type Outcome } from '../engine/index.js';
export declare const briefLimit = 12288;
export declare function deliverySummary(events: Outcome[], from: number, until: number): {
    arrivals?: undefined;
    remainingArrivals?: undefined;
} | {
    arrivals: {
        beliefs?: {
            [k: string]: import("../engine/model.js").Value | null;
        } | undefined;
        note?: string | undefined;
        at: number;
        source: string;
        actor: string;
        via: string;
    }[];
    remainingArrivals: number;
};
export declare function authorBrief(db: Library, head: NonNullable<ReturnType<Library['head']>>, session?: string, context?: TaskContext): string;
