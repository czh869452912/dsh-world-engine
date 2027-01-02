import { type AtlasPage, type AtlasPin } from './atlas.js';
import { type Page, type Flow, type Screen } from './ui.js';
declare const modes: {
    home: string;
    changes: string;
    active: string;
    ended: string;
    overview: string;
    independent: string;
    hints: string;
    matrix: string;
    shared: string;
    multiple: string;
};
type Mode = keyof typeof modes;
type Scope = {
    origin?: AtlasPage['origin'];
    at?: number;
    pin?: AtlasPin;
    since?: number;
    query?: string;
    mode?: Mode;
};
export type ConnectionsPage = {
    kind: 'connections';
    ref?: string;
    pair?: string;
    record?: number;
    passage?: true;
    old?: boolean;
} & Scope;
export type ConnectionsCommand = {
    op: 'connections';
    scope: Scope;
    through: number;
};
export declare function connectionsView(s: Screen, p: Extract<Page, ConnectionsPage>): import("./ui.js").Node;
export declare function connectionsAction(f: Flow, c: ConnectionsCommand): import("./ui.js").Effect;
export {};
