import type { Library } from '../project/store.js';
export type StoryPoint = {
    kind: '事件' | '收信' | '锚点';
    id: string;
    title: string;
    at: number;
    failed?: boolean;
};
type Node = {
    index: number;
    previous?: number;
    at: number;
    points: StoryPoint[];
    routes: number[];
    meeting?: {
        from?: number;
        source: number;
        visitor: number;
        alias?: string;
        recipient?: string;
    };
};
type Memory = {
    actor: string;
    note: string;
    at: number;
};
type Member = {
    node: number;
    route: number;
    changed?: boolean;
    evidence?: string;
};
type Join = {
    kind: 'result' | 'text';
    title: string;
    condition?: string;
    members: Member[];
    memories?: {
        actor: string;
        quotes: (Memory | undefined)[];
    }[];
};
type Route = {
    request: string;
    steps: number[];
    chapters: {
        title: string;
        events: string[];
    }[];
    through: number;
};
export declare function storyMap(db: Library, book: string, requests: string[], includeParents?: boolean): {
    routes: Route[];
    nodes: Node[];
    joins: Join[];
};
export {};
