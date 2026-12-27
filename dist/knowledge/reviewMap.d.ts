import { network } from './network.js';
import type { View } from './graph.js';
import { type Outcome } from '../engine/index.js';
type RecordEdge = ReturnType<typeof network>['records'][number];
type Edge = Pick<RecordEdge, 'id' | 'label' | 'at' | 'event' | 'source' | 'detail' | 'ended' | 'conflict'> & {
    layer: RecordEdge['layer'] | '素材';
    from: string;
    to: string;
};
export declare function reviewMap(before: View, after: View, diff?: {
    from: number;
    to: number;
    events: {
        id: string;
        before?: Outcome | undefined;
        after?: Outcome | undefined;
    }[];
    passages: {
        id: string;
        before?: {
            id: string;
            event: string;
            version: string;
            text: string;
            reveals: string[];
            chapter?: string | undefined;
            outcome?: "failed" | "expired" | undefined;
        } | undefined;
        after?: {
            id: string;
            event: string;
            version: string;
            text: string;
            reveals: string[];
            chapter?: string | undefined;
            outcome?: "failed" | "expired" | undefined;
        } | undefined;
    }[];
}, settings?: {
    change: string;
    previous: string | undefined;
    fields?: {
        key: string;
        before: string | number | boolean | undefined;
        after: string | number | boolean | undefined;
    }[] | undefined;
    id: string;
    type: string;
    title: string;
    detail: string;
}[]): {
    from: number;
    to: number;
    nodes: {
        ref: string;
        name: string;
        change: string | undefined;
        existed: boolean;
        oldName: string | undefined;
        previous: string | undefined;
        detail: string | undefined;
        fields: {
            key: string;
            before: string | number | boolean | undefined;
            after: string | number | boolean | undefined;
        }[] | undefined;
    }[];
    links: {
        change: string;
        key: string;
        from: string;
        to: string;
        layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
        before: Edge | undefined;
        after: Edge | undefined;
        end: Edge | undefined;
    }[];
    context: {
        key: string;
        from: string;
        to: string;
        layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
        before: Edge | undefined;
        after: Edge | undefined;
        end: Edge | undefined;
    }[];
    moments: {
        id: string;
        change: string;
        before: {
            at: number;
            title: string;
            actor: string | undefined;
            actorId: string | undefined;
            status: "success" | "failed" | "expired";
            detail: string | undefined;
            lane: string;
            laneId: string;
            hidden: boolean;
            origin: string | undefined;
            scene: string | undefined;
            passages: number[] | undefined;
            pageRange: string | undefined;
        } | undefined;
        after: {
            at: number;
            title: string;
            actor: string | undefined;
            actorId: string | undefined;
            status: "success" | "failed" | "expired";
            detail: string | undefined;
            lane: string;
            laneId: string;
            hidden: boolean;
            origin: string | undefined;
            scene: string | undefined;
            passages: number[] | undefined;
            pageRange: string | undefined;
        } | undefined;
        prose: boolean;
        proseChanges: {
            added: number;
            removed: number;
            revised: number;
            linked: number;
        } | undefined;
        event: boolean;
    }[];
};
export declare function reviewMoments(before: View, after: View, diff?: {
    from: number;
    to: number;
    events: {
        id: string;
        before?: Outcome | undefined;
        after?: Outcome | undefined;
    }[];
    passages: {
        id: string;
        before?: {
            id: string;
            event: string;
            version: string;
            text: string;
            reveals: string[];
            chapter?: string | undefined;
            outcome?: "failed" | "expired" | undefined;
        } | undefined;
        after?: {
            id: string;
            event: string;
            version: string;
            text: string;
            reveals: string[];
            chapter?: string | undefined;
            outcome?: "failed" | "expired" | undefined;
        } | undefined;
    }[];
}): {
    id: string;
    change: string;
    before: {
        at: number;
        title: string;
        actor: string | undefined;
        actorId: string | undefined;
        status: "success" | "failed" | "expired";
        detail: string | undefined;
        lane: string;
        laneId: string;
        hidden: boolean;
        origin: string | undefined;
        scene: string | undefined;
        passages: number[] | undefined;
        pageRange: string | undefined;
    } | undefined;
    after: {
        at: number;
        title: string;
        actor: string | undefined;
        actorId: string | undefined;
        status: "success" | "failed" | "expired";
        detail: string | undefined;
        lane: string;
        laneId: string;
        hidden: boolean;
        origin: string | undefined;
        scene: string | undefined;
        passages: number[] | undefined;
        pageRange: string | undefined;
    } | undefined;
    prose: boolean;
    proseChanges: {
        added: number;
        removed: number;
        revised: number;
        linked: number;
    } | undefined;
    event: boolean;
}[];
export {};
