import type { Project } from '../../project/model.js';
import { type Screen, type Flow, type Page } from './ui.js';
type PromiseItem = Project['promises'][number];
type Slot = 'seed' | 'payoff' | number;
type Edit = {
    slot: Slot;
    value: PromiseItem['seed'];
};
type Draft = {
    index: number;
    edits?: Edit[];
};
type Pick = Draft & {
    slot: Slot;
};
export type CluesPage = {
    kind: 'clues';
} & ({
    step: 'list';
} | {
    step: 'new';
    passage: string;
} | ({
    step: 'detail' | 'window';
} & Draft) | ({
    step: 'choose';
} & Pick) | ({
    step: 'quote';
    passage: string;
} & Pick) | {
    step: 'retained';
    index?: number;
});
export type CluesCommand = {
    op: 'clues';
} & ({
    step: 'new';
    passage: string;
} | ({
    step: 'window' | 'defer' | 'remove' | 'save';
} & Draft) | ({
    step: 'locate';
} & Pick) | ({
    step: 'cite';
    passage: string;
} & Pick));
export declare function cluesView(s: Screen, p: Extract<Page, {
    kind: 'clues';
}>): import("./ui.js").Node;
export declare function cluesAction(f: Flow, c: CluesCommand): import("./ui.js").Effect;
export {};
