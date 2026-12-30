import type { Claim, Project } from './model.js';
import type { View } from '../knowledge/graph.js';
export declare function visitProjectRefs(p: Project, visit: (ref: string, item: unknown) => void): void;
export declare function projectRefs(p: Project): Set<string>;
export declare function claimLinks(c: Claim): {
    field: string;
    ref: string;
}[];
type History = Pick<View, 'project' | 'events' | 'through'>;
export declare function checkClaimLinks(view: History): void;
export declare const alternativeLimit = 8;
export declare function claimGroups(claims: Claim[]): {
    groups: Map<string, {
        total: number;
        answers: Map<string | boolean | number, string[]>;
    }>;
    key: (t: Extract<NonNullable<Claim["test"]>, {
        kind: "fact" | "belief";
    }>) => string;
};
export declare function assessClaims(view: History, at?: number): {
    review: boolean;
    alternativeCount?: number | undefined;
    id: string;
    status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
    citations: ({
        field: "supports" | "counters";
        index: number;
        state: "linked";
        passage?: undefined;
        current?: undefined;
    } | {
        field: "supports" | "counters";
        index: number;
        state: "external";
        passage?: undefined;
        current?: undefined;
    } | {
        field: "supports" | "counters";
        index: number;
        state: "verified" | "stale";
        passage: string;
        current: string | undefined;
    })[];
    result: {
        remaining?: number | undefined;
        id: string;
        title: string;
        strength: "locked" | "guided" | "preferred" | "exploratory";
        state: import("./anchors.js").AnchorState;
        end: number;
        evidence: string | undefined;
        when: number | undefined;
        blocked: boolean;
    } | undefined;
    alternatives: string[];
}[];
export type ClaimReport = ReturnType<typeof assessClaims>[number];
export type Resolution = {
    version: string;
    note: string;
    recorded: string;
    revision: string;
};
export type ResolveClaim = (claim: Claim, report: ClaimReport, reports: ClaimReport[]) => {
    evidenceVersion: string;
    decision?: Resolution;
};
declare function reviewed(view: History, resolve?: ResolveClaim): {
    review: boolean;
    evidenceVersion?: string | undefined;
    decision?: Resolution;
    alternativeCount?: number | undefined;
    id: string;
    status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
    citations: ({
        field: "supports" | "counters";
        index: number;
        state: "linked";
        passage?: undefined;
        current?: undefined;
    } | {
        field: "supports" | "counters";
        index: number;
        state: "external";
        passage?: undefined;
        current?: undefined;
    } | {
        field: "supports" | "counters";
        index: number;
        state: "verified" | "stale";
        passage: string;
        current: string | undefined;
    })[];
    result: {
        remaining?: number | undefined;
        id: string;
        title: string;
        strength: "locked" | "guided" | "preferred" | "exploratory";
        state: import("./anchors.js").AnchorState;
        end: number;
        evidence: string | undefined;
        when: number | undefined;
        blocked: boolean;
    } | undefined;
    alternatives: string[];
}[];
export declare function claimDiagnostics(view: History, resolve?: ResolveClaim): {
    total: number;
    items: {
        review: boolean;
        evidenceVersion?: string | undefined;
        decision?: Resolution;
        alternativeCount?: number | undefined;
        id: string;
        status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
        citations: ({
            field: "supports" | "counters";
            index: number;
            state: "linked";
            passage?: undefined;
            current?: undefined;
        } | {
            field: "supports" | "counters";
            index: number;
            state: "external";
            passage?: undefined;
            current?: undefined;
        } | {
            field: "supports" | "counters";
            index: number;
            state: "verified" | "stale";
            passage: string;
            current: string | undefined;
        })[];
        result: {
            remaining?: number | undefined;
            id: string;
            title: string;
            strength: "locked" | "guided" | "preferred" | "exploratory";
            state: import("./anchors.js").AnchorState;
            end: number;
            evidence: string | undefined;
            when: number | undefined;
            blocked: boolean;
        } | undefined;
        alternatives: string[];
    }[];
} | undefined;
export declare function reviewDelta(before: History, after: History, previousReview?: ResolveClaim, currentReview?: ResolveClaim): {
    added: {
        total: number;
        items: {
            id: string;
            text: string;
        }[];
    };
    resolved: {
        total: number;
        items: {
            id: string;
            text: string;
        }[];
    };
    removed: {
        total: number;
        items: {
            id: string;
            text: string;
        }[];
    };
    remaining: number;
} | undefined;
export declare const claimLabels: {
    observed: string;
    reported: string;
    hypothesis: string;
    confirmed: string;
    refuted: string;
    unknown: string;
};
export declare function claimPage(view: History, before: Project | undefined, scope?: 'all' | 'changes' | 'review', query?: string, offset?: number, resolve?: ResolveClaim, target?: string): {
    total: number;
    changed: number;
    review: number;
    matched: number;
    rows: {
        claim: Claim;
        before?: Claim;
        report?: ReturnType<typeof reviewed>[number];
        change?: string;
    }[];
    links: {
        quote?: string | undefined;
        id: string;
        status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
        text: string;
    }[];
    previousLinks: {
        quote?: string | undefined;
        id: string;
        status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
        text: string;
    }[];
};
export {};
