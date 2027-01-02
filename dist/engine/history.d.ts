import { type Evidence, type Log, type Outcome } from './model.js';
export interface Interval extends Evidence {
    from: number;
    to: number | null;
    revision: number;
}
/** A log prefix is a version. Writes at a given tick become visible atomically. */
export declare function history(log: Log, revision?: number): Interval[];
export declare function snapshot(log: Log, at?: number, revision?: number): Map<string, {
    key: string;
    value: import("./model.js").Value;
    source: string;
}>;
/** Retain all reports. Later deliveries supersede earlier ones. Simultaneous
 * contradictory reports leave that belief unresolved until a new delivery. */
export declare function received(events: Outcome[], actor: string, at: number): {
    delivered: number;
    source: string;
    message: import("./model.js").Message;
}[];
export declare function beliefs(events: Outcome[], actor: string, at: number): Map<string, Evidence>;
export type Reports = ReturnType<typeof received>;
export type Inbox = (actor: string, at: number) => Reports;
export declare function reportBeliefs(reports: ReturnType<typeof received>): Map<string, Evidence>;
/** Internal evidence for an actor's decisions. Clamp the sum once per delivery
 * time, so simultaneous testimony has no ordering bias. */
export declare function trustHistory(reports: ReturnType<typeof received>): Map<string, {
    score: number;
    sources: string[];
}>;
/** A dimension belongs to one directed pair. Contradictory simultaneous reports remain unresolved. */
export declare function attitudes(reports: ReturnType<typeof received>): {
    person: string;
    aspect: string;
    value: string | number | boolean;
    at: number;
    source: string;
    conflict: boolean;
}[];
/** Public recollection omits internal event IDs, future deliveries and other recipients. */
export declare function mind(log: Log, actor: string, at?: number): {
    beliefs: {
        [k: string]: import("./model.js").Value;
    };
    trust: {
        person: string;
        score: number;
    }[];
    memories: {
        trust?: {
            person: string;
            delta: number;
        } | undefined;
        attitude?: {
            person: string;
            aspects: {
                [x: string]: import("./model.js").Value;
            };
        } | undefined;
        note: string;
        at: number;
        via: string;
    }[];
    citations?: {
        at: number;
        via: string;
        citation: string;
        keys: string[];
    }[] | undefined;
    relations?: {
        person: string;
        aspect: string;
        value: string | number | boolean;
        at: number;
    }[] | undefined;
};
/** This is the character-facing boundary. Never spread an internal event here. */
export declare function observe(log: Log, actor: string, at?: number): {
    fragment?: import("./model.js").Fragment | undefined;
    memory?: {
        trust?: {
            person: string;
            delta: number;
        } | undefined;
        attitude?: {
            person: string;
            aspects: {
                [x: string]: import("./model.js").Value;
            };
        } | undefined;
        note: string;
    } | undefined;
    beliefs: {
        [x: string]: import("./model.js").Value;
    };
    citation?: string | undefined;
    at: number;
    via: string;
}[];
export declare function impact(log: Log, changed: string[]): {
    affected: string[];
    paths: {
        from: string;
        to: string;
        type: "cause" | "observation";
    }[];
};
export declare function explain(log: Log, id: string): Outcome[];
/** Compare independent runs, matching the same candidate IDs on both branches. */
export declare function compareRuns(before: Log, after: Log): {
    changes: {
        id: string;
        before: string;
        after: string;
    }[];
    oldImpact: {
        affected: string[];
        paths: {
            from: string;
            to: string;
            type: "cause" | "observation";
        }[];
    };
    newImpact: {
        affected: string[];
        paths: {
            from: string;
            to: string;
            type: "cause" | "observation";
        }[];
    };
};
