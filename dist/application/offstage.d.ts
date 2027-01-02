import type { View } from '../knowledge/graph.js';
import type { Registry } from '../services/registry.js';
import { type Outcome } from '../engine/index.js';
import { type Delivery } from '../project/reply.js';
import { type RoleLog } from '../project/roleLog.js';
export declare function arrivals(before: View, after: View): Delivery[];
export declare function foreground(v: View, tracks?: {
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
}): {
    events: Set<string>;
    slots: Map<number, Set<string>>;
};
type Entry = {
    kind: 'mail' | 'goal' | 'action' | 'routine' | 'impact' | 'thread' | 'character' | 'drive' | 'choice' | 'name' | 'message';
    beat?: string;
    step?: string;
    unit?: string;
    row?: number;
    state: string;
    lastAttempt?: Outcome['status'];
    goalState?: string;
    actor?: string;
    thread?: string;
    at?: number;
    event?: string;
    source?: string;
    via?: string;
    index?: number;
    delivered?: number;
    until?: number;
    goal?: string;
    rule?: string;
    rules?: number;
    changes?: number;
    usedBy?: string[];
    moreUses?: number;
    reason?: string;
};
export declare function offstageScan(before: View, after: View, registry: Registry, log?: RoleLog): {
    counts: {
        unconfigured: number;
        decisions?: {
            limits?: string[] | undefined;
            asked: number;
            selected: number;
            waiting: number;
            review: number;
            unavailable: number;
            conflict: number;
            invalidated: number;
            more: boolean;
        } | undefined;
        from: number;
        to: number;
        deliveries: number;
        open: number;
        actions: number;
        autonomous: number;
        routines: number;
        affected: number;
    };
    entries: Entry[];
    impacts: {
        event: string;
        at: number;
        status: string;
    }[];
};
export declare function offstageSummary(before: View, after: View, registry: Registry, draft: string, log?: RoleLog, authorDetails?: boolean): {
    next: string;
    attention?: string | undefined;
    read: {
        draft: string;
        offstage: boolean;
    };
    moreMain?: number | undefined;
    main?: {
        event: string;
        at: number;
        status: string;
    }[] | undefined;
    details?: {
        names: {
            unit: string | undefined;
            row: number | undefined;
            person: string | undefined;
        }[];
        choices: {
            label?: string | undefined;
            result?: "success" | "failed" | "expired" | undefined;
            at: number | undefined;
            person: string | undefined;
            state: string;
        }[];
        recent: {
            at: number;
            status: string;
            title: string;
        }[];
        messages?: {
            beat: string | undefined;
            step: string | undefined;
            unit: string | undefined;
            row: number | undefined;
        }[] | undefined;
    } | undefined;
    nameReview?: {
        count: number;
        unit: string | undefined;
        row: number | undefined;
        hint: string;
    } | undefined;
    messageReview?: {
        hint: string;
        readManuscript?: {
            offset?: number | undefined;
            draft: string;
            scene: {
                work: string;
                unit: string | undefined;
            };
            manuscript: boolean;
        } | undefined;
        readLine?: {
            draft: string;
            script: boolean;
            beat: string | undefined;
            step: string | undefined;
        } | undefined;
        beat?: string | undefined;
        step?: string | undefined;
        unit?: string | undefined;
        row?: number | undefined;
        count: number;
    } | undefined;
    unconfigured: number;
    decisions?: {
        limits?: string[] | undefined;
        asked: number;
        selected: number;
        waiting: number;
        review: number;
        unavailable: number;
        conflict: number;
        invalidated: number;
        more: boolean;
    } | undefined;
    from: number;
    to: number;
    deliveries: number;
    open: number;
    actions: number;
    autonomous: number;
    routines: number;
    affected: number;
} | undefined;
export declare function offstagePage(scan: ReturnType<typeof offstageScan>, offset: number, limit: number, draft?: string): {
    guide: string;
    nextRead?: {
        draft: string | undefined;
        offstage: boolean;
        limit: number;
        offset: number;
    } | undefined;
    total: number;
    rows: Entry[];
    unconfigured: number;
    decisions?: {
        limits?: string[] | undefined;
        asked: number;
        selected: number;
        waiting: number;
        review: number;
        unavailable: number;
        conflict: number;
        invalidated: number;
        more: boolean;
    } | undefined;
    from: number;
    to: number;
    deliveries: number;
    open: number;
    actions: number;
    autonomous: number;
    routines: number;
    affected: number;
};
export {};
