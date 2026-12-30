import { type RemovalMode } from '../../project/unitRemoval.js';
import type { Scene } from './studio.js';
import { type Flow, type Page, type Screen } from './ui.js';
type Change = {
    step: 'bind';
    unit: string;
    event: string;
} | ({
    step: 'move';
    before?: string;
} & Scene) | ({
    step: 'remove';
    mode: RemovalMode;
} & Scene);
export type OrderPage = {
    kind: 'order';
} & ({
    step: 'legacy';
    event?: string;
} | ({
    step: 'manage' | 'sort';
} & Scene) | Extract<Change, {
    step: 'remove' | 'move';
}>);
export type OrderCommand = {
    op: 'order';
} & Change;
export declare function orderView(s: Screen, p: Extract<Page, {
    kind: 'order';
}>): import("./ui.js").Node;
export declare function orderAction(f: Flow, c: OrderCommand): import("./ui.js").Effect;
export {};
