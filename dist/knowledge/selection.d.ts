import { type Target, type Entry } from './neighborhood.js';
import type { View } from './graph.js';
export type NodeFocus = {
    base: number;
    time: number;
    viewer: string;
    kind: Target['kind'];
    key: string;
};
export declare function visibleEntries(view: View, time: number, viewer: string): Entry[];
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
        kind: import("./neighborhood.js").NodeKind;
        title: string;
        location: string | undefined;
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
        kind: import("./neighborhood.js").NodeKind;
        title: string;
        location: string | undefined;
        via: string;
    })[];
    total: number;
};
