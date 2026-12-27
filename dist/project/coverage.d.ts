import type { View } from '../knowledge/graph.js';
import type { Project } from './model.js';
export declare function unboundScenes(p: Project): {
    event: string;
    first: string;
    count: number;
}[];
export declare function scriptCoverage(v: View): {
    missing: {
        event: string;
        at: number;
        title: string | undefined;
        threads: string[];
        status: "success" | "failed" | "expired";
    }[];
    unbound: {
        event: string;
        first: string;
        count: number;
    }[];
    summaries: {
        beat: string;
        version: string;
        kind: string;
    }[];
    deferred: {
        status: "deferred" | "uncertain" | "archived";
        reason: string;
        event: string;
    }[];
};
export declare function coverageCounts(v: View): {
    unbound: number;
    missing: number;
    summaries: number;
    deferred: number;
};
