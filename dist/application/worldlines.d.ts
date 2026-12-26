import type { View } from '../knowledge/graph.js';
import type { Registry } from '../services/registry.js';
export declare function explorePaths(...args: Parameters<typeof exploreRounds>): {
    branch: string;
    from: number;
    until: number;
    firstDifference: number | null;
    shared: {
        id: string;
        allMet: boolean;
    }[];
    differentFacts: string[];
    differentMinds: string[];
    paths: {
        id: string;
        recipe: {
            kind: string;
            path: string;
            anchors: string[];
            changes: import("./operations.js").Command[];
            until: number;
            proof: string;
        };
        anchors: {
            remaining?: number | undefined;
            id: string;
            title: string;
            strength: "locked" | "guided" | "preferred" | "exploratory";
            state: import("../project/anchors.js").AnchorState;
            end: number;
            evidence: string | undefined;
            when: number | undefined;
            blocked: boolean;
        }[];
        valid: boolean;
        blockers: {
            hint: string;
            basis?: {
                source: string;
                index: number | undefined;
                via: string;
                delivered: number;
            } | undefined;
            kind: "prerequisite" | "belief" | "unknown" | "mismatch" | "busy" | "deadline" | "interrupted";
            key: string;
            expected?: import("../engine/model.js").Value;
            actual?: import("../engine/model.js").Value;
            source?: string;
            id: string;
            actor: string | undefined;
            title: string;
            planned: number;
        }[];
        stale: string[];
        responses: {
            id: string;
            actor: string | undefined;
            source: string;
            issues: import("../engine/model.js").Issue[];
        }[] | undefined;
        facts: {
            [k: string]: import("../engine/model.js").Value | null;
        };
        events: {
            id: string;
            at: number;
            actor: string | undefined;
            title: string;
            status: "success" | "failed" | "expired";
        }[];
        totalEvents: number;
        waiting: {
            id: string;
            issues: import("../engine/model.js").Issue[];
        }[];
    }[];
};
export declare function exploreRounds(source: View, registry: Registry, until: number, paths: unknown, shared?: unknown): Generator<{
    at: number;
    firstDifference: number | null;
    paths: {
        id: string;
        events: {
            id: string;
            at: number;
            actor: string | undefined;
            title: string;
            status: "success" | "failed" | "expired";
        }[];
        anchors: {
            remaining?: number | undefined;
            id: string;
            title: string;
            strength: "locked" | "guided" | "preferred" | "exploratory";
            state: import("../project/anchors.js").AnchorState;
            end: number;
            evidence: string | undefined;
            when: number | undefined;
            blocked: boolean;
        }[] | undefined;
    }[];
}, {
    branch: string;
    from: number;
    until: number;
    firstDifference: number | null;
    shared: {
        id: string;
        allMet: boolean;
    }[];
    differentFacts: string[];
    differentMinds: string[];
    paths: {
        id: string;
        recipe: {
            kind: string;
            path: string;
            anchors: string[];
            changes: import("./operations.js").Command[];
            until: number;
            proof: string;
        };
        anchors: {
            remaining?: number | undefined;
            id: string;
            title: string;
            strength: "locked" | "guided" | "preferred" | "exploratory";
            state: import("../project/anchors.js").AnchorState;
            end: number;
            evidence: string | undefined;
            when: number | undefined;
            blocked: boolean;
        }[];
        valid: boolean;
        blockers: {
            hint: string;
            basis?: {
                source: string;
                index: number | undefined;
                via: string;
                delivered: number;
            } | undefined;
            kind: "prerequisite" | "belief" | "unknown" | "mismatch" | "busy" | "deadline" | "interrupted";
            key: string;
            expected?: import("../engine/model.js").Value;
            actual?: import("../engine/model.js").Value;
            source?: string;
            id: string;
            actor: string | undefined;
            title: string;
            planned: number;
        }[];
        stale: string[];
        responses: {
            id: string;
            actor: string | undefined;
            source: string;
            issues: import("../engine/model.js").Issue[];
        }[] | undefined;
        facts: {
            [k: string]: import("../engine/model.js").Value | null;
        };
        events: {
            id: string;
            at: number;
            actor: string | undefined;
            title: string;
            status: "success" | "failed" | "expired";
        }[];
        totalEvents: number;
        waiting: {
            id: string;
            issues: import("../engine/model.js").Issue[];
        }[];
    }[];
}, unknown>;
