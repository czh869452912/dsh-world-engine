import type { View } from '../knowledge/graph.js';
import type { Outcome } from '../engine/index.js';
export declare function threadNames(project: View['project']): {
    resolve: (track?: string) => string | undefined;
    declarations: {
        id: string;
        name: string;
        kind: "object" | "thread" | "character" | "faction" | "location" | "lore";
        summary?: string | undefined;
        aliases?: string[] | undefined;
        profile?: Record<string, string | number | boolean> | undefined;
    }[];
};
/** One author-side interpretation of scene and offstage labels, also for legacy manuscripts. */
export declare function storyTracks(v: View): {
    lane: (e: Outcome) => string;
    lanes: (e: Outcome) => string[];
    hidden: (e: Outcome) => boolean;
    resolve: (track?: string) => string | undefined;
    declarations: {
        id: string;
        name: string;
        kind: "object" | "thread" | "character" | "faction" | "location" | "lore";
        summary?: string | undefined;
        aliases?: string[] | undefined;
        profile?: Record<string, string | number | boolean> | undefined;
    }[];
    prose: Set<string>;
    linked: (e: Pick<Outcome, "id" | "fragment">) => string[];
    beats: Map<string, {
        id: string;
        sources: string[];
        choice: string;
        version: string;
        threads: string[];
        intent: string;
        stakes: string;
        title?: string | undefined;
        trigger?: string | undefined;
        story?: string | undefined;
        history?: {
            kind: "scene";
            format: 1;
            stage?: "draft" | undefined;
            steps?: {
                id: string;
                kind: "action" | "dialogue" | "sound" | "environment";
                text: string;
                actor?: string | undefined;
                source?: string | undefined;
                outcome?: "success" | "failed" | "expired" | undefined;
                links?: {
                    ref: string;
                    role: string;
                    keys?: string[] | undefined;
                }[] | undefined;
                changes?: {
                    key: string;
                    to: string | number | boolean;
                    from?: string | number | boolean | undefined;
                }[] | undefined;
                facts?: {
                    key: string;
                    equals: string | number | boolean;
                }[] | undefined;
                facets?: {
                    id: string;
                    text: string;
                    via?: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
                    viewer?: string | undefined;
                    scope?: "narrator" | "external" | "global" | undefined;
                    verbatim?: true | undefined;
                    spokenBy?: "pov" | "other" | undefined;
                    pace?: "linger" | "brief" | undefined;
                    transition?: "continue" | "cut" | "return" | undefined;
                }[] | undefined;
            }[] | undefined;
            end?: string | undefined;
            heading?: string | undefined;
            present?: string[] | undefined;
            start?: string | undefined;
            silent?: boolean | undefined;
            act?: string | undefined;
            order?: number | undefined;
        } | {
            kind: "note";
            format: 1;
            stage?: "draft" | undefined;
            text?: string | undefined;
            act?: string | undefined;
            order?: number | undefined;
        } | undefined;
        place?: string | undefined;
        cast?: {
            ref: string;
            role: string;
        }[] | undefined;
        turn?: {
            after: string;
            evidence: string;
            before: string;
        } | undefined;
    }[]>;
};
export declare function threads(v: View, tracks?: {
    lane: (e: Outcome) => string;
    lanes: (e: Outcome) => string[];
    hidden: (e: Outcome) => boolean;
    resolve: (track?: string) => string | undefined;
    declarations: {
        id: string;
        name: string;
        kind: "object" | "thread" | "character" | "faction" | "location" | "lore";
        summary?: string | undefined;
        aliases?: string[] | undefined;
        profile?: Record<string, string | number | boolean> | undefined;
    }[];
    prose: Set<string>;
    linked: (e: Pick<Outcome, "id" | "fragment">) => string[];
    beats: Map<string, {
        id: string;
        sources: string[];
        choice: string;
        version: string;
        threads: string[];
        intent: string;
        stakes: string;
        title?: string | undefined;
        trigger?: string | undefined;
        story?: string | undefined;
        history?: {
            kind: "scene";
            format: 1;
            stage?: "draft" | undefined;
            steps?: {
                id: string;
                kind: "action" | "dialogue" | "sound" | "environment";
                text: string;
                actor?: string | undefined;
                source?: string | undefined;
                outcome?: "success" | "failed" | "expired" | undefined;
                links?: {
                    ref: string;
                    role: string;
                    keys?: string[] | undefined;
                }[] | undefined;
                changes?: {
                    key: string;
                    to: string | number | boolean;
                    from?: string | number | boolean | undefined;
                }[] | undefined;
                facts?: {
                    key: string;
                    equals: string | number | boolean;
                }[] | undefined;
                facets?: {
                    id: string;
                    text: string;
                    via?: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
                    viewer?: string | undefined;
                    scope?: "narrator" | "external" | "global" | undefined;
                    verbatim?: true | undefined;
                    spokenBy?: "pov" | "other" | undefined;
                    pace?: "linger" | "brief" | undefined;
                    transition?: "continue" | "cut" | "return" | undefined;
                }[] | undefined;
            }[] | undefined;
            end?: string | undefined;
            heading?: string | undefined;
            present?: string[] | undefined;
            start?: string | undefined;
            silent?: boolean | undefined;
            act?: string | undefined;
            order?: number | undefined;
        } | {
            kind: "note";
            format: 1;
            stage?: "draft" | undefined;
            text?: string | undefined;
            act?: string | undefined;
            order?: number | undefined;
        } | undefined;
        place?: string | undefined;
        cast?: {
            ref: string;
            role: string;
        }[] | undefined;
        turn?: {
            after: string;
            evidence: string;
            before: string;
        } | undefined;
    }[]>;
}, evidence?: Map<string, {
    changes: import("./sourceIndex.js").Difference[];
    uses: import("./evidence.js").Consequence[];
}>): {
    id: string;
    name: string;
    last: number | undefined;
    next: number | undefined;
    question: string | undefined;
    stage: string | undefined;
    change: {
        at: number;
        event: string;
        effect: string;
        usedBy?: string;
    } | undefined;
    signal: {
        at: number;
        actor: string;
        via: string;
        source: string;
        index: number;
    } | undefined;
    stakes: string | undefined;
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
        question?: string;
        stage?: string;
        change?: {
            at: number;
            event: string;
            effect: string;
            usedBy?: string;
        } | undefined;
        signal?: {
            at: number;
            actor: string;
            via: string;
            source: string;
            index: number;
        } | undefined;
        stakes?: string;
        events: Outcome[];
        planned: {
            at: number;
            id: string;
            actor?: string | undefined;
            needs?: Record<string, string | number | boolean> | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            uses?: string[] | undefined;
            messages?: {
                via: string;
                to: string;
                fragment?: {
                    detail: string;
                    track: string;
                    title: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
                believes?: Record<string, string | number | boolean> | undefined;
                citation?: string | undefined;
                memory?: {
                    note: string;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                } | undefined;
                delay?: number | undefined;
            }[] | undefined;
            fragment?: {
                detail: string;
                track: string;
                title: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
            onFailure?: {
                sets?: Record<string, string | number | boolean> | undefined;
                messages?: {
                    via: string;
                    to: string;
                    fragment?: {
                        detail: string;
                        track: string;
                        title: string;
                        relation?: [string, string, string] | undefined;
                        origin?: string | undefined;
                        offstage?: boolean | undefined;
                    } | undefined;
                    believes?: Record<string, string | number | boolean> | undefined;
                    citation?: string | undefined;
                    memory?: {
                        note: string;
                        trust?: {
                            person: string;
                            delta: number;
                        } | undefined;
                        attitude?: {
                            person: string;
                            aspects: Record<string, string | number | boolean>;
                        } | undefined;
                    } | undefined;
                    delay?: number | undefined;
                }[] | undefined;
            } | undefined;
            response?: {
                source: string;
                delivered: number;
                via: string;
                reason: string;
                index?: number | undefined;
            } | undefined;
            until?: number | undefined;
            after?: string[] | undefined;
            goal?: string | undefined;
            priority?: number | undefined;
            choice?: string | undefined;
            expects?: Record<string, string | number | boolean> | undefined;
            produce?: Record<string, number> | undefined;
            interruptWhen?: Record<string, string | number | boolean> | undefined;
            consume?: Record<string, number> | undefined;
            duration?: number | undefined;
        }[];
        loose: number;
        main?: boolean;
        beats: {
            id: string;
            title: string;
            sources: string[];
        }[];
    }[];
    scenes: Outcome[];
    editable: Set<string>;
    declared: {
        id: string;
        name: string;
        last: number | undefined;
        next: number | undefined;
        question: string | undefined;
        stage: string | undefined;
        change: {
            at: number;
            event: string;
            effect: string;
            usedBy?: string;
        } | undefined;
        signal: {
            at: number;
            actor: string;
            via: string;
            source: string;
            index: number;
        } | undefined;
        stakes: string | undefined;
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
        name: string;
        summary: string | undefined;
        question: string | undefined;
        stage: string | undefined;
        change: {
            at: number;
            event: string;
            effect: string;
            usedBy?: string;
        } | undefined;
        signal: {
            at: number;
            actor: string;
            via: string;
            source: string;
            index: number;
        } | undefined;
        stakes: string | undefined;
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
        beats?: string[] | undefined;
        totalBeats?: number | undefined;
        script?: {
            script: boolean;
            thread: string;
        } | undefined;
        main?: boolean | undefined;
        id: string | undefined;
    }[];
};
export declare function threadScript(v: View): ({
    heading: string | undefined;
    start: string | undefined;
    end: string | undefined;
    steps: {
        kind: "action" | "dialogue" | "sound" | "environment";
        actor: string | undefined;
        text: string;
    }[] | undefined;
    id: string;
    event: string;
    at: number;
    title: string;
    threads: string[];
    stage: "draft" | undefined;
} | {
    text: string;
    id: string;
    event: string;
    at: number;
    title: string;
    threads: string[];
    stage: "draft" | undefined;
})[];
/** Send only what is visible in the author's read-only draft ledger. */
export declare function threadPreview(v: View, changed: Set<string>): {
    through: number;
    script: ({
        heading: string | undefined;
        start: string | undefined;
        end: string | undefined;
        steps: {
            kind: "action" | "dialogue" | "sound" | "environment";
            actor: string | undefined;
            text: string;
        }[] | undefined;
        id: string;
        event: string;
        at: number;
        title: string;
        threads: string[];
        stage: "draft" | undefined;
    } | {
        text: string;
        id: string;
        event: string;
        at: number;
        title: string;
        threads: string[];
        stage: "draft" | undefined;
    })[];
    names: {
        id: string;
        kind: "object" | "thread" | "character" | "faction" | "location" | "lore";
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
                    origin: string | undefined;
                    detail?: string | undefined;
                    title: string;
                } | undefined;
            }[];
            planned: {
                changed: boolean;
                status?: "success" | "failed" | "expired" | undefined;
                id: string;
                at: number;
                actor: string | undefined;
                fragment: {
                    origin: string | undefined;
                    detail?: string | undefined;
                    title: string;
                } | undefined;
            }[];
            key: string;
            id?: string;
            name: string;
            last?: number;
            next?: number;
            summary?: string;
            question?: string;
            stage?: string;
            change?: {
                at: number;
                event: string;
                effect: string;
                usedBy?: string;
            } | undefined;
            signal?: {
                at: number;
                actor: string;
                via: string;
                source: string;
                index: number;
            } | undefined;
            stakes?: string;
            loose: number;
            main?: boolean;
            beats: {
                id: string;
                title: string;
                sources: string[];
            }[];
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
            question: string | undefined;
            stage: string | undefined;
            change: {
                at: number;
                event: string;
                effect: string;
                usedBy?: string;
            } | undefined;
            signal: {
                at: number;
                actor: string;
                via: string;
                source: string;
                index: number;
            } | undefined;
            stakes: string | undefined;
            summary: string | undefined;
        }[];
        loose: number;
        planned: number;
        started: number;
        times: number[];
    };
};
export declare function evolution(v: View, changed: Outcome[], addedProse: boolean, previousTime?: number, scripted?: boolean): {
    threads: number;
    changedThreads: number;
    usedThreads: number;
    recordedOnly: number;
    candidates: {
        id: string;
        name: string;
        last: number | undefined;
        next: number | undefined;
        question: string | undefined;
        stage: string | undefined;
        change: {
            at: number;
            event: string;
            effect: string;
            usedBy?: string;
        } | undefined;
        signal: {
            at: number;
            actor: string;
            via: string;
            source: string;
            index: number;
        } | undefined;
        stakes: string | undefined;
        summary: string | undefined;
    }[];
    successfulThreads: number;
    progressed: number;
    remaining: number;
    advanced: number;
    unlinked: number;
    events: {
        effect: string | undefined;
        usedBy: {
            moreKeys?: number | undefined;
            keys: string[];
            at: number;
            status: "success" | "failed" | "expired";
            id: string;
            actor?: string | undefined;
            via: "cause" | "observation";
        }[] | undefined;
        recordOnly: boolean;
        threads?: string[] | undefined;
        id: string;
        at: number;
        track: string;
        origin: string | undefined;
        status: "success" | "failed" | "expired";
    }[];
    check: boolean;
} | undefined;
