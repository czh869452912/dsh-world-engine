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
export {};
