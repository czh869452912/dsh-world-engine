import { type NodeFocus } from '../../knowledge/selection.js';
import { type Screen, type Flow, type Page } from './ui.js';
type Cursor = {
    actor: string;
    at?: number;
    index?: number;
};
export type LensPage = {
    kind: 'lens';
} & (({
    step: 'actor';
} & Cursor) | {
    step: 'selection';
    focus: NodeFocus;
});
export type LensCommand = {
    op: 'lens';
} & ({
    step: 'cut';
    actor: string;
} | {
    step: 'pin' | 'clear';
    focus: NodeFocus;
});
export declare function lensView(s: Screen, p: Extract<Page, {
    kind: 'lens';
}>): import("./ui.js").Node;
export declare function lensAction(f: Flow, c: LensCommand): import("./ui.js").Effect;
export {};
