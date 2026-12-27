import { type Page, type Screen } from './ui.js';
export declare function people(s: Screen, page: Extract<Page, {
    kind: 'people';
}>): import("./ui.js").Node;
export declare function events(s: Screen, page: Extract<Page, {
    kind: 'events';
}>): import("./ui.js").Node;
