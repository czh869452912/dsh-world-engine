import type { View } from '../knowledge/graph.js';
import type { Outcome } from '../engine/index.js';
export declare function threadNames(project: View['project']): {
    resolve: (track?: string) => string | undefined;
    declarations: {
        name: string;
        id: string;
        kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
        summary?: string | undefined;
        aliases?: string[] | undefined;
        profile?: Record<string, string | number | boolean> | undefined;
    }[];
};
/** One author-side interpretation of scene and offstage labels, also for legacy manuscripts. */
export declare function storyTracks(v: View): {
    lane: (e: Outcome) => string;
    hidden: (e: Outcome) => boolean;
    resolve: (track?: string) => string | undefined;
    declarations: {
        name: string;
        id: string;
        kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
        summary?: string | undefined;
        aliases?: string[] | undefined;
        profile?: Record<string, string | number | boolean> | undefined;
    }[];
    prose: Set<string>;
};
export declare function threads(v: View, tracks?: {
    lane: (e: Outcome) => string;
    hidden: (e: Outcome) => boolean;
    resolve: (track?: string) => string | undefined;
    declarations: {
        name: string;
        id: string;
        kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
        summary?: string | undefined;
        aliases?: string[] | undefined;
        profile?: Record<string, string | number | boolean> | undefined;
    }[];
    prose: Set<string>;
}): {
    id: string;
    name: string;
    last: number | undefined;
    next: number | undefined;
    summary: string | undefined;
}[];
/** Author-only chronological evidence. Do not use in a reader or character projection. */
export declare function threadLedger(v: View): {
    rows: {
        key: string;
        id?: string;
        name: string;
        last?: number;
        next?: number;
        summary?: string;
        events: Outcome[];
        planned: {
            at: number;
            id: string;
            fragment?: {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
            messages?: {
                to: string;
                via: string;
                memory?: {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                } | undefined;
                delay?: number | undefined;
                believes?: Record<string, string | number | boolean> | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
            }[] | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            response?: {
                via: string;
                source: string;
                delivered: number;
                reason: string;
                index?: number | undefined;
            } | undefined;
            goal?: string | undefined;
            choice?: string | undefined;
            expects?: Record<string, string | number | boolean> | undefined;
            after?: string[] | undefined;
            priority?: number | undefined;
            until?: number | undefined;
            produce?: Record<string, number> | undefined;
            interruptWhen?: Record<string, string | number | boolean> | undefined;
            consume?: Record<string, number> | undefined;
            duration?: number | undefined;
            actor?: string | undefined;
            needs?: Record<string, string | number | boolean> | undefined;
            uses?: string[] | undefined;
            onFailure?: {
                messages?: {
                    to: string;
                    via: string;
                    memory?: {
                        note: string;
                        attitude?: {
                            person: string;
                            aspects: Record<string, string | number | boolean>;
                        } | undefined;
                        trust?: {
                            person: string;
                            delta: number;
                        } | undefined;
                    } | undefined;
                    delay?: number | undefined;
                    believes?: Record<string, string | number | boolean> | undefined;
                    fragment?: {
                        track: string;
                        title: string;
                        detail: string;
                        relation?: [string, string, string] | undefined;
                        origin?: string | undefined;
                        offstage?: boolean | undefined;
                    } | undefined;
                }[] | undefined;
                sets?: Record<string, string | number | boolean> | undefined;
            } | undefined;
        }[];
        loose: number;
    }[];
    scenes: Outcome[];
    editable: Set<string>;
    declared: {
        id: string;
        name: string;
        last: number | undefined;
        next: number | undefined;
        summary: string | undefined;
    }[];
    loose: number;
    planned: number;
    started: number;
    times: number[];
};
/** Page past the author brief without leaking an action's effects or the manuscript. */
export declare function threadPage(v: View, offset?: number, query?: string): {
    nextOffset?: number | undefined;
    through: number;
    offset: number;
    total: number;
    threads: {
        id: string | undefined;
        name: string;
        summary: string | undefined;
        registered: boolean;
        last: number | undefined;
        next: number | undefined;
        loose: number;
        latest: {
            id: string;
            at: number;
            title: string | undefined;
            actor: string | undefined;
            origin: string | undefined;
            status: "success" | "failed" | "expired";
        } | undefined;
    }[];
};
/** Send only what is visible in the author's read-only draft ledger. */
export declare function threadPreview(v: View, changed: Set<string>): {
    through: number;
    names: {
        id: string;
        kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
        name: string;
    }[];
    log: {
        editable: string[];
        rows: {
            events: {
                changed: boolean;
                status?: "success" | "failed" | "expired" | undefined;
                id: string;
                at: number;
                actor: string | undefined;
                fragment: {
                    title: string;
                    detail: string;
                    origin: string | undefined;
                } | undefined;
            }[];
            planned: {
                changed: boolean;
                status?: "success" | "failed" | "expired" | undefined;
                id: string;
                at: number;
                actor: string | undefined;
                fragment: {
                    title: string;
                    detail: string;
                    origin: string | undefined;
                } | undefined;
            }[];
            key: string;
            id?: string;
            name: string;
            last?: number;
            next?: number;
            summary?: string;
            loose: number;
        }[];
        scenes: {
            id: string;
            at: number;
            fragment: {
                title: string;
            };
        }[];
        declared: {
            id: string;
            name: string;
            last: number | undefined;
            next: number | undefined;
            summary: string | undefined;
        }[];
        loose: number;
        planned: number;
        started: number;
        times: number[];
    };
};
export declare function evolution(v: View, changed: Outcome[], addedProse: boolean, previousTime?: number): {
    threads: number;
    candidates: {
        id: string;
        name: string;
        last: number | undefined;
        next: number | undefined;
        summary: string | undefined;
    }[];
    progressed: number;
    remaining: number;
    advanced: number;
    unlinked: number;
    events: {
        id: string;
        at: number;
        track: string;
        origin: string | undefined;
        status: "success" | "failed" | "expired";
    }[];
    check: boolean;
} | undefined;
