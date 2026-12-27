import type { z } from 'zod';
import { recipe } from '../../application/lineage.js';
import { type Page, type Screen, type Flow } from './ui.js';
type Recipe = z.infer<typeof recipe>;
type Lens = {
    kind: 'observe';
    source: string;
    mode?: 'reader' | 'author' | 'character';
    actor?: string;
    at?: number;
    cut?: number;
    work?: string;
    query?: string;
    detail?: number;
};
type Design = {
    kind: 'plan';
    source: string;
    operation: 'fork' | 'meeting' | 'parallel' | 'trial';
    other?: string;
    actor?: string;
    recipient?: string;
    selected?: string[];
    memories?: number[];
    choosing?: 'memories' | 'facts' | 'anchors';
};
type Trial = {
    kind: 'trial';
    source: string;
    until: number;
    a: string;
    b: string;
    id: string;
};
export type LinePage = {
    kind: 'version';
    source: string;
    anchors?: boolean;
} | Lens | {
    kind: 'compare';
    source: string;
    other?: string;
    detail?: number;
} | Design | Trial | {
    kind: 'previewLine';
    input: Recipe;
    token: string;
    attempt?: string;
};
export type LineCommand = {
    op: 'line';
} & ({
    step: 'observe';
    lens: Lens;
    maxTime: number;
    maxCut: number;
} | {
    step: 'prepare';
    plan: Design;
} | {
    step: 'trial';
    plan: Trial;
    index: number;
} | {
    step: 'publish';
    input: Recipe;
    token: string;
    attempt?: string;
});
export declare function previewLine(f: Flow, input: Recipe, attempt?: string): import("./ui.js").Effect;
export declare function lineView(s: Screen, page: Extract<Page, LinePage>): import("./ui.js").Node;
export declare function lineAction(f: Flow, cmd: LineCommand): import("./ui.js").Effect;
export {};
