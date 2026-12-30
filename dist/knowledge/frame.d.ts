import type { network } from './network.js';
type Network = ReturnType<typeof network>;
type Assignment = Network['assignments'][number];
export type ActiveRow = Network['records'][number] & {
    base?: number;
    sum?: number;
    score?: number;
    verify?: Assignment;
};
export type FramePair = {
    key: string;
    from: string;
    to: string;
    history: ActiveRow[];
    states: Map<string, ActiveRow>;
    hint: boolean;
    current: ActiveRow[];
    signature: string;
};
export declare const pairKey: (a: string, b: string) => string;
export declare function frame(map: Network, at: number, mentions?: boolean): {
    nodes: Map<string, {
        ref: string;
        name: string;
        at: number;
        registered?: boolean;
        summary?: string;
        profile?: import("../project/dossier.js").Profile;
        aliases?: string[];
    }>;
    edges: Map<string, FramePair>;
    pairs: Map<string, FramePair>;
    state: Map<string, {
        fact: string;
        value: string | number | boolean;
        event: string;
        at: number;
    }>;
};
export declare function connectionIndex({ nodes, edges }: ReturnType<typeof frame>): {
    independent: {
        ref: string;
        name: string;
        at: number;
        registered?: boolean;
        summary?: string;
        profile?: import("../project/dossier.js").Profile;
        aliases?: string[];
    }[];
    hints: Map<string, FramePair[]>;
    suggested: number;
};
export declare function networkDiff(now: ReturnType<typeof frame>, before?: ReturnType<typeof frame>): {
    added: Set<string>;
    edited: Set<string>;
    touched: Set<string>;
    changed: Map<string, "新增" | "变更">;
    removed: FramePair[];
    missing: {
        ref: string;
        name: string;
        at: number;
        registered?: boolean;
        summary?: string;
        profile?: import("../project/dossier.js").Profile;
        aliases?: string[];
    }[];
};
type Member = Network['nodes'][number] & {
    order: number;
    kind: string;
    confirmed: number;
    links: Tie[];
    groups: Map<string, Tie>;
};
type Tie = {
    other: Member;
    edge: FramePair;
    affiliation?: ActiveRow;
    row: ActiveRow;
};
export declare const kindOf: (ref: string) => string;
export declare const isMembership: (row?: ActiveRow) => boolean;
export declare function relationKind(edge: FramePair): string;
export declare function overviewIndex(nodes: Network['nodes'], edges: FramePair[]): {
    list: Member[];
    factions: Member[];
    people: Member[];
    shared: Member[];
    multiple: Member[];
};
export declare function networkLayer(now: ReturnType<typeof frame>, delta: ReturnType<typeof networkDiff>, center: string, activeLayer: string): {
    nodes: {
        ref: string;
        name: string;
        at: number;
        registered?: boolean;
        summary?: string;
        profile?: import("../project/dossier.js").Profile;
        aliases?: string[];
    }[];
    edges: FramePair[];
    removed: FramePair[];
};
export {};
