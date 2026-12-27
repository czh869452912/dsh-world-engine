import { type Screen, type Flow, type Page } from './ui.js';
type Pair = {
    from: string;
    to: string;
};
type Hint = {
    source: string;
    detail?: string;
    event?: string;
};
type Change = Pair & {
    end?: string;
    membership?: boolean;
    event?: string;
};
export type RelationsPage = {
    kind: 'relations';
} & ({
    step: 'index';
    from: string;
    at?: number;
} | {
    step: 'choose';
    from: string;
    query?: string;
} | ({
    step: 'history';
    index?: number;
    at?: number;
} & Pair) | ({
    step: 'basis' | 'write';
    hint?: Hint;
} & Change));
export type RelationsCommand = {
    op: 'relations';
} & ({
    step: 'search' | 'time';
    from: string;
} | {
    step: 'remove';
    id: string;
} | ({
    step: 'write';
} & Change));
export declare function relationsView(s: Screen, p: Extract<Page, {
    kind: 'relations';
}>): import("./ui.js").Node;
export declare function relationsAction(f: Flow, c: RelationsCommand): import("./ui.js").Effect;
export {};
