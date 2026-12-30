import type { evaluate } from '../project/schema.js';
export type View = ReturnType<typeof evaluate>;
export type Node = {
    ref: string;
    type: string;
    title: string;
    summary: string;
    state?: string;
    at?: number;
    data: unknown;
};
export type Edge = {
    from: string;
    to: string;
    kind: string;
    source?: string;
};
export declare function graph(view: View, at?: number, registry?: import("../services/registry.js").Registry): {
    nodes: Map<string, Node>;
    links: Map<string, Edge[]>;
    at: number;
};
export type Graph = ReturnType<typeof graph>;
