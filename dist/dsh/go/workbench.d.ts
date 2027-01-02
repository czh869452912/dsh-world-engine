import { type Desk, type Page, type Screen } from './ui.js';
export declare const revisionText: (s: Desk, revision: {
    task: string;
    step: number;
}) => string;
export declare function workbench(s: Screen, page: Page): import("./ui.js").Node;
