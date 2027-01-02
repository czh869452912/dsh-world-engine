import type { Unit } from '../../project/model.js';
import type { Target } from './journal.js';
import { type Scene } from './studio.js';
import { type Flow, type Page, type Screen } from './ui.js';
type Link = NonNullable<NonNullable<Unit['result']>['uses']>[number];
type TargetScene = Scene & {
    draft?: Target;
};
export type QuotesEdit = TargetScene & {
    links: Link[];
    disclosed: number[];
};
type Place = {
    pick: number;
    old?: number;
};
type Quote = Place & {
    row: number;
};
export type QuotesPage = {
    kind: 'quotes';
} & ({
    step: 'main' | 'picks' | 'expired' | 'review';
} | {
    step: 'link';
    index: number;
} | {
    step: 'reports';
    index?: number;
} | ({
    step: 'location';
} & Place) | ({
    step: 'quote';
} & Quote));
export type QuotesCommand = {
    op: 'quotes';
} & (({
    step: 'open';
} & TargetScene) | {
    step: 'remove' | 'report';
    index: number;
} | {
    step: 'save';
} | ({
    step: 'add';
    whole?: boolean;
    literal?: boolean;
} & Quote));
export declare function quotesView(s: Screen, p: Extract<Page, {
    kind: 'quotes';
}>): import("./ui.js").Node;
export declare function quotesAction(f: Flow, c: QuotesCommand): import("./ui.js").Effect;
export {};
