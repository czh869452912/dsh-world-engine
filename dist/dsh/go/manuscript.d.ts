import { type Flow, type Page, type Screen } from './ui.js';
type Passage = {
    passage: string;
    chunk?: number;
};
export type ManuscriptPage = {
    kind: 'manuscript';
} & ({
    step: 'chapters';
    start?: number;
} | {
    step: 'find';
    query?: string;
} | {
    step: 'append';
} | {
    step: 'change';
    start: number;
} | {
    step: 'write';
    unit?: string;
    passage?: string;
    chunk?: number;
} | ({
    step: 'pin';
} & Passage));
export type ManuscriptCommand = {
    op: 'manuscript';
} & ({
    step: 'search';
} | {
    step: 'write';
    unit?: string;
    passage?: string;
    chunk?: number;
} | {
    step: 'merge';
    start: number;
} | {
    step: 'rename';
    start: number;
} | ({
    step: 'pin' | 'clear';
} & Passage));
export declare function manuscriptView(s: Screen, p: Extract<Page, {
    kind: 'manuscript';
}>): import("./ui.js").Node;
export declare function manuscriptAction(f: Flow, c: ManuscriptCommand): import("./ui.js").Effect;
export {};
