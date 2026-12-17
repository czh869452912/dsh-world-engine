import type { View } from './graph.js';
type Party = {
    ref: string;
    name: string;
    at: number;
    summary?: string;
};
type RecordEdge = {
    from: string;
    to: string;
    at: number;
    label: string;
    source: string;
    layer: '关系' | '任职' | '提及' | '信任' | '态度';
    ended?: boolean;
    event?: string;
    detail?: string;
    delta?: number;
    aspect?: string;
};
export declare function network(view: View): {
    nodes: Party[];
    records: RecordEdge[];
    times: number[];
    through: number;
};
export {};
