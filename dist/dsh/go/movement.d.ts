import { type AtlasPage } from './atlas.js';
import { type Flow, type Screen } from './ui.js';
declare const filters: {
    all: string;
    on: string;
    off: string;
    prose: string;
};
type Filter = keyof typeof filters;
type Scope = {
    origin?: AtlasPage['origin'];
    prior?: boolean;
    filter?: Filter;
    query?: string;
};
export type MovementPage = Scope & {
    kind: 'movement';
    event?: string;
    passage?: string;
    offset?: number;
    part?: number;
};
export type MovementCommand = {
    op: 'movement';
    scope: Scope;
};
export declare function movementView(s: Screen, p: MovementPage): import("./ui.js").Node;
export declare function movementAction(f: Flow, c: MovementCommand): import("./ui.js").Effect;
export {};
