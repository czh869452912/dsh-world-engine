import { type Flow, type Page, type Screen } from './ui.js';
type Entry = {
    key: 'guide';
} | {
    key: 'examples' | 'avoid';
    index: number;
} | {
    key: 'voices';
    actor: string;
};
type Change = {
    step: 'create';
    module: string;
    main?: boolean;
} | {
    step: 'rename';
    work: string;
} | {
    step: 'edit';
    work: string;
    entry: Entry;
    chunk?: number;
};
export type ProfilePage = {
    kind: 'profile';
} & (Change | {
    step: 'medium';
} | {
    step: 'overview' | 'copy' | 'show' | 'voices' | 'examples' | 'avoid';
    work: string;
});
export type ProfileCommand = {
    op: 'profile';
} & (Change | {
    step: 'reset';
    work: string;
    source?: string;
} | {
    step: 'remove';
    work: string;
    entry: Entry;
});
export declare function profileView(s: Screen, p: Extract<Page, {
    kind: 'profile';
}>): import("./ui.js").Node;
export declare function profileAction(f: Flow, c: ProfileCommand): import("./ui.js").Effect;
export {};
