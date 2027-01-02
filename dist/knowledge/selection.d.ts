import { type Target, type Entry } from './neighborhood.js';
import type { View } from './graph.js';
import type { Library } from '../project/store.js';
export type NodeFocus = {
    base: number;
    time: number;
    viewer: string;
    kind: Target['kind'];
    key: string;
};
export declare function visibleEntries(view: View, time: number, viewer: string): Entry[];
export declare function lineSky(db: Library, book: string, request: string, time: number): {
    request: string;
    time: number;
    entries: {
        event?: {
            id: string;
            at: number;
            status: "success" | "failed" | "expired";
            actor: string | undefined;
            sets: import("../engine/model.js").Facts;
            causes: string[];
            informedBy: string[];
        } | undefined;
        name: string;
        at: number;
        track: string;
        relation?: [string, string, string];
        text: string;
        recipients?: string[];
        positions?: Record<string, unknown>;
        scene?: import("./eventScenes.js").EventScene;
    }[];
    catalog: import("./atlasIndex.js").AtlasIndex | undefined;
};
export declare function describeSelection(view: View & {
    base: number;
}, focus: NodeFocus): {
    base: number;
    horizon: number;
    viewer: string | null;
    selection: {
        ref?: string | undefined;
        actor?: string | undefined;
        status?: "success" | "failed" | "expired" | undefined;
        kind: "event";
        title: string;
        at: number;
        track: string;
        detail: string;
        relation: [string, string, string] | undefined;
    } | {
        ref?: string | undefined;
        location: string | undefined;
        detail?: string | undefined;
        kind: import("./neighborhood.js").NodeKind;
        title: string;
    };
    related: ({
        ref?: string | undefined;
        actor?: string | undefined;
        status?: "success" | "failed" | "expired" | undefined;
        kind: "event";
        title: string;
        at: number;
        track: string;
        detail: string;
        relation: [string, string, string] | undefined;
        via: string;
    } | {
        ref?: string | undefined;
        location: string | undefined;
        detail?: string | undefined;
        kind: import("./neighborhood.js").NodeKind;
        title: string;
        via: string;
    })[];
    total: number;
};
