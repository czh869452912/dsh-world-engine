import { type Flow, type Page, type Screen } from './ui.js';
export type DirectoryPage = {
    kind: 'directory';
    query?: string;
};
export type DirectoryCommand = {
    op: 'directory';
};
export declare function homeSections(s: Screen): import("./ui.js").Node[];
export declare function directoryView(s: Screen, p: Extract<Page, DirectoryPage>): import("./ui.js").Node;
export declare function directoryAction(f: Flow, _c: DirectoryCommand): import("./ui.js").Effect;
