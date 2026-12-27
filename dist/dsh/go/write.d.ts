import { type FilmPage, type FilmCommand } from './film.js';
import { type ShotPage, type ShotCommand } from './shot.js';
import type { Blocks } from '../../services/outputs.js';
import type { Target } from './journal.js';
import { type Scene } from './studio.js';
import { type Flow, type Page, type Screen } from './ui.js';
type Source = Scene & {
    draft?: Target;
};
export type WriteEdit = Source & {
    rows: Blocks;
    origins: number[];
    disclosed: number[];
    chapter?: string;
};
type TextEdit = {
    step: 'text';
    index: number;
    key: 'text' | 'caption';
    chunk?: number;
    append?: boolean;
};
export type WritePage = {
    kind: 'write';
} & ({
    step: 'main' | 'materials' | 'chapter' | 'preview' | 'check';
} | {
    step: 'reports';
    index?: number;
} | {
    step: 'item' | 'delete';
    index: number;
} | FilmPage | ShotPage | TextEdit);
export type WriteCommand = {
    op: 'write';
} & (({
    step: 'open';
} & Source) | {
    step: 'up' | 'down' | 'delete' | 'report';
    index: number;
} | {
    step: 'chapter';
} | FilmCommand | ShotCommand | {
    step: 'save';
    draft: boolean;
} | TextEdit);
export declare const writing: WritePage;
export declare const writingItem: (index: number) => WritePage;
export declare function writeView(s: Screen, p: Extract<Page, {
    kind: 'write';
}>): import("./ui.js").Node;
export declare function writeAction(f: Flow, c: WriteCommand): import("./ui.js").Effect;
export {};
