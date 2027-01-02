import type { StateSeries } from '../project/state.js';
import type { Profile } from '../project/dossier.js';
import type { network } from './network.js';
export declare function stateAt(series: StateSeries[], at: number): ({
    value: import("../engine/model.js").Value;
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
export declare function projectState<T extends {
    profile?: Profile;
}>(e: T, rows: StateSeries[] | undefined, at: number): T & {
    state?: ReturnType<typeof stateAt>;
};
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
        profile?: Profile;
        state?: ReturnType<typeof stateAt>;
        aliases?: string[];
    } & {
        state?: ReturnType<typeof stateAt>;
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
    independent: ({
        ref: string;
        name: string;
        at: number;
        registered?: boolean;
        summary?: string;
        profile?: Profile;
        state?: ReturnType<typeof stateAt>;
        aliases?: string[];
    } & {
        state?: ReturnType<typeof stateAt>;
    })[];
    hints: Map<string, FramePair[]>;
    suggested: number;
};
export declare function networkDiff(now: ReturnType<typeof frame>, before?: ReturnType<typeof frame>): {
    added: Set<string>;
    edited: Set<string>;
    touched: Set<string>;
    changed: Map<string, "变更" | "新增">;
    removed: FramePair[];
    missing: ({
        ref: string;
        name: string;
        at: number;
        registered?: boolean;
        summary?: string;
        profile?: Profile;
        state?: ReturnType<typeof stateAt>;
        aliases?: string[];
    } & {
        state?: ReturnType<typeof stateAt>;
    })[];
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
    nodes: ({
        ref: string;
        name: string;
        at: number;
        registered?: boolean;
        summary?: string;
        profile?: Profile;
        state?: ReturnType<typeof stateAt>;
        aliases?: string[];
    } & {
        state?: ReturnType<typeof stateAt>;
    })[];
    edges: FramePair[];
    removed: FramePair[];
};
export {};
