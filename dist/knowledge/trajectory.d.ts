import { type View } from './graph.js';
import type { Library } from '../project/store.js';
export declare function deliveries(view: Pick<View, 'events' | 'through'>): Generator<{
    source: string;
    i: number;
    at: number;
    message: import("../engine/model.js").Message;
}, void, unknown>;
export declare function trajectory(db: Library, book: string, request: string): {
    request: string;
    entities: {
        ref: string;
        type: string;
        title: string;
    }[];
    events: {
        offstage: boolean;
        origin: string | undefined;
        causes: string[];
        informedBy: string[];
        at: number;
        title: string;
        detail: string;
        actor: string | undefined;
        status: "success" | "failed" | "expired";
        refs: string[];
        sets: import("../engine/model.js").Facts;
        tracks?: string[] | undefined;
        beats?: string[] | undefined;
        id: string;
        scene: import("./eventScenes.js").EventScene;
        editable: boolean;
        track: string;
    }[];
    receipts: {
        id: string;
        source: string;
        at: number;
        title: string;
        actor: string;
        recipient: string;
        detail: string | undefined;
        refs: string[];
        sets: import("../engine/model.js").Facts | undefined;
    }[];
    anchors: {
        condition: string;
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
    network: {
        timelines?: [string, import("../project/state.js").StateSeries[]][] | undefined;
        nodes: ({
            ref: string;
            name: string;
            at: number;
            registered?: boolean;
            summary?: string;
            profile?: import("../project/dossier.js").Profile;
            state?: ReturnType<typeof import("./frame.js").stateAt>;
            aliases?: string[];
        } & {
            state?: ReturnType<typeof import("./frame.js").stateAt>;
        })[];
        records: {
            id?: string;
            from: string;
            to: string;
            at: number;
            label: string;
            source: string;
            layer: "\u5173\u7CFB" | "\u4EFB\u804C" | "\u63D0\u53CA" | "\u4FE1\u4EFB" | "\u6001\u5EA6" | "\u4F4D\u7F6E" | "\u6301\u6709" | "\u53C2\u4E0E";
            fact?: string;
            ended?: boolean;
            membership?: boolean;
            event?: string;
            passage?: string;
            detail?: string;
            delta?: number;
            aspect?: string;
            value?: string | number | boolean;
            conflict?: boolean;
        }[];
        assignments: {
            fact: string;
            value: string | number | boolean;
            event: string;
            at: number;
        }[];
        times: number[];
        through: number;
    };
};
