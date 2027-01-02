import { type EntityKind } from '../../project/dossier.js';
import { type Flow, type Page, type Screen, type Node } from './ui.js';
type Value = 'text' | 'number' | 'boolean';
type Slot = {
    ref: string;
    key?: string;
    type?: Value;
};
type NewEntry = {
    category: EntityKind;
    ref?: string;
    name?: string;
};
export type DossierPage = {
    kind: 'dossier';
} & ({
    step: 'types';
} | ({
    step: 'create';
} & NewEntry) | {
    step: 'profile' | 'aliases' | 'remove';
    ref: string;
} | ({
    step: 'field';
} & Slot));
export type DossierCommand = {
    op: 'dossier';
} & (({
    step: 'create';
} & NewEntry) | {
    step: 'aliases' | 'remove';
    ref: string;
} | ({
    step: 'field';
    erase?: boolean;
} & Slot));
export declare function implicit(s: Screen, ref: string, name: string): false | Node;
export declare function dossierView(s: Screen, p: Extract<Page, {
    kind: 'dossier';
}>): Node;
export declare function dossierAction(f: Flow, c: DossierCommand): import("./ui.js").Effect;
export {};
