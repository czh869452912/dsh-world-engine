import type { View } from '../../knowledge/graph.js';
import type { compare } from '../../project/changes.js';
import { type Page, type Screen } from './ui.js';
export declare const fieldNames: Record<string, string>;
type Context = Extract<Page, {
    kind: 'review';
} | {
    kind: 'journal';
    step: 'item';
}>;
export declare function changeView(s: Screen, p: Context, before: View, after: View, diff: ReturnType<typeof compare>): import("./ui.js").Node;
export {};
