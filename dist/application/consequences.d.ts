import type { View } from '../knowledge/graph.js';
import { stateAt } from '../project/state.js';
import type { Checkpoint } from '../project/checkpoints.js';
import type { Outcome, Value } from '../engine/model.js';
declare function index(v: View, definitions?: View): {
    events: Map<string, Outcome>;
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
    entities: Map<string, {
        id: string;
        name: string;
        kind: "object" | "thread" | "character" | "faction" | "location" | "lore";
        summary?: string | undefined;
        aliases?: string[] | undefined;
        profile?: Record<string, string | number | boolean> | undefined;
    }>;
    editable: Set<string>;
    prior: (ref: string, at: number) => ({
        value: Value;
        from: number;
        source: string;
        key: string;
        aliases?: string[] | undefined;
        attribute: string;
        field: string;
        ordered?: boolean | undefined;
    } | {
        unknown: boolean;
        key: string;
        aliases?: string[] | undefined;
        attribute: string;
        field: string;
        ordered?: boolean | undefined;
    })[];
    result: (e: Outcome) => {
        event: string;
        at: number;
        status: "success" | "failed" | "expired";
        actor: string | undefined;
        changes: {
            refs: string[];
            at: number;
            kind: "fact" | "relation" | "belief" | "trust" | "attitude" | "occupation";
            key: string;
            before?: Value;
            after?: Value;
            actor?: string;
            person?: string;
            conflict?: boolean;
        }[];
        deliveries: {
            at: number;
            ref: string;
            via: string;
        }[];
    };
    linked: (key: string, at: number) => Linked;
};
type Linked = {
    key: string;
    linked: true;
} & ({
    value: Value;
    from: number;
    source: string;
} | {
    unknown: true;
});
type Result = ReturnType<ReturnType<typeof index>['result']>;
type Item = {
    event: string;
    at: number;
    beat?: string;
    beats?: string[];
    ref?: string;
    name?: string;
    role: string;
    step?: string;
    text?: string;
    key?: string;
    id?: string;
    reason?: string;
    reviewed?: string;
    optional?: boolean;
    source?: string;
    result?: Result['changes'][number];
    previous?: Result['changes'][number];
    linkedIn?: Map<string, Set<string>>;
    linked?: boolean;
    before?: Field[];
    previousState?: Field[];
    via?: string;
    staticNotes?: Record<string, string | boolean | number>;
    effectKeys?: string[];
    outcome?: Outcome['status'];
};
export declare function consequences(before: View, after: View, scope: string, notes?: Checkpoint['reviewed']): Item[];
export declare function reviewCheckpoint(head: View, view: View, scope: string, inherited: Checkpoint['reviewed'], updates: Checkpoint['reviewed'], previous?: () => View): {
    id: string;
    reason: string;
}[];
type Field = ReturnType<typeof stateAt>[number] | Linked;
export declare function reviewItems(rows: Item[], reviewed: boolean): {
    reviewed: string | undefined;
    target?: {
        op: string;
        event: string;
    } | undefined;
    field?: string | undefined;
    prior?: {
        key: string;
        value: string | number | boolean | null;
        from: number | undefined;
    } | undefined;
    previousValue?: string | number | boolean | null | undefined;
    recorded?: string[] | undefined;
    id: string | undefined;
    beat: string | undefined;
    event: string;
    at: number;
    step: string | undefined;
    ref: string | undefined;
    name: string | undefined;
    role: string;
    key: string | undefined;
    text: string | undefined;
    reason: string;
}[];
export declare function consequenceSummary(rows: Item[], draft: string, readOnly?: boolean, protectedThrough?: number): {
    read: {
        draft: string;
        consequences: boolean;
    };
    samples?: {
        target?: {
            op: string;
            event: string;
        } | undefined;
        field?: string | undefined;
        prior?: {
            key: string;
            value: string | number | boolean | null;
            from: number | undefined;
        } | undefined;
        previousValue?: string | number | boolean | null | undefined;
        recorded?: string[] | undefined;
        id: string | undefined;
        beat: string | undefined;
        event: string;
        at: number;
        step: string | undefined;
        ref: string | undefined;
        name: string | undefined;
        role: string;
        key: string | undefined;
        text: string | undefined;
        reason: string;
    }[] | undefined;
    next?: string | undefined;
    dependencies: number;
    reviewed?: number | undefined;
    reviewedRead?: {
        draft: string;
        consequences: boolean;
        reviewed: boolean;
    } | undefined;
    unlinkedActions?: number | undefined;
    actionHint?: string | undefined;
    entities: number;
    pending: number;
} | undefined;
export declare function consequencePage(rows: Item[], filter: {
    refs?: string[];
    beat?: string;
    event?: string;
    reviewed?: boolean;
}, offset: number, limit: number, readOnly?: boolean): {
    items: (Item | {
        beats: string[] | undefined;
        before: ({
            value: unknown;
            source: string;
            from: number;
            linked: boolean;
            key: string;
        } | {
            unknown: boolean;
            linked: boolean;
            key: string;
        } | {
            value: unknown;
            source: string;
            from: number;
            field: string;
            key: string;
        } | {
            unknown: boolean;
            field: string;
            key: string;
        })[] | undefined;
        previousState: ({
            value: unknown;
            source: string;
            from: number;
            linked: boolean;
            key: string;
        } | {
            unknown: boolean;
            linked: boolean;
            key: string;
        } | {
            value: unknown;
            source: string;
            from: number;
            field: string;
            key: string;
        } | {
            unknown: boolean;
            field: string;
            key: string;
        })[] | undefined;
        result: {
            before: unknown;
            after: unknown;
            refs: string[];
            at: number;
            kind: "fact" | "relation" | "belief" | "trust" | "attitude" | "occupation";
            key: string;
            actor?: string;
            person?: string;
            conflict?: boolean;
        } | undefined;
        previous: {
            before: unknown;
            after: unknown;
            refs: string[];
            at: number;
            kind: "fact" | "relation" | "belief" | "trust" | "attitude" | "occupation";
            key: string;
            actor?: string;
            person?: string;
            conflict?: boolean;
        } | undefined;
        effectKeys: string[] | undefined;
        staticNotes: {
            [k: string]: string | number | boolean;
        } | undefined;
        shortened: boolean;
        more: string;
        event: string;
        at: number;
        beat?: string;
        ref?: string;
        name?: string;
        role: string;
        step?: string;
        text?: string;
        key?: string;
        id?: string;
        reason?: string;
        reviewed?: string;
        optional?: boolean;
        source?: string;
        linkedIn?: Map<string, Set<string>>;
        linked?: boolean;
        via?: string;
        outcome?: Outcome["status"];
    })[];
    nextOffset: number | null;
    next: string;
    unlinkedActions?: number | undefined;
    total: number;
    pending: number;
};
export {};
