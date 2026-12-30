import type { View } from './graph.js';
import { type Profile } from '../project/dossier.js';
type Party = {
    ref: string;
    name: string;
    at: number;
    registered?: boolean;
    summary?: string;
    profile?: Profile;
    aliases?: string[];
};
type RecordEdge = {
    id?: string;
    from: string;
    to: string;
    at: number;
    label: string;
    source: string;
    layer: '关系' | '任职' | '提及' | '信任' | '态度' | '位置' | '持有' | '参与';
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
};
export declare function network(view: View, includeMentions?: boolean): {
    nodes: Party[];
    records: RecordEdge[];
    assignments: {
        fact: string;
        value: string | number | boolean;
        event: string;
        at: number;
    }[];
    times: number[];
    through: number;
};
export {};
