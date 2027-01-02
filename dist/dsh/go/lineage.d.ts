import { type Desk } from './ui.js';
type Moment = {
    at: number;
    events: number;
    receipts: number;
    anchors: number;
};
export type Ruler = {
    index: number;
    ticks: Moment[];
    offset: number;
    total: number;
};
export declare const rulerSize = 24;
export type StoryTurn = {
    kind: '分歧' | '共同结果' | '共用正文' | '正文已改' | '交汇';
    stops: [number, number][];
};
export declare function lineageData(s: Desk, ticket: string, limit: number, filter: {
    query?: string;
    offset?: number;
    trace?: string;
    rulerOffset?: number;
}, picked?: string): {
    data: {
        ticket: string;
        title: string;
        branch: string;
        sourceTitle: string;
        layer: "lines";
        readOnly: boolean;
        query: string;
        offset: number;
        total: number;
        limit: number;
        lineCount: number;
        turnCount: number;
        turns: StoryTurn[];
        ruler: Ruler | undefined;
        nodes: {
            kind: string;
            name: string;
            type: string;
            detail: string;
            revision: number;
            at: number;
            events: number;
            cut: number;
            entities: number;
            active: boolean;
            context: boolean;
            line: number;
            origin: "parallel" | "fork" | "trial" | "meeting" | undefined;
            joint: number | undefined;
            parents: number[];
            omitted: number;
        }[];
        edges: never[];
        empty: string | undefined;
    };
    refs: string[];
};
export {};
