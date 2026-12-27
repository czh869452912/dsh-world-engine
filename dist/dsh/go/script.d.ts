import { type Flow, type Page, type Screen } from './ui.js';
declare const status: {
    deferred: string;
    uncertain: string;
    archived: string;
};
type Decision = {
    step: 'decision';
    event: string;
    status: keyof typeof status;
};
type Summary = {
    title: string;
    intent: string;
    choice: string;
    stakes: string;
    trigger?: string;
};
type Note = {
    step: 'note';
    event: string;
    thread: string;
    summary: Summary;
    affected?: string;
};
export type ScriptPage = {
    kind: 'script';
} & ({
    step: 'overview' | 'missing' | 'deferred' | 'events' | 'beats' | 'summaries';
} | {
    step: 'beat';
    beat: string;
} | {
    step: 'event' | 'threads';
    event: string;
} | {
    step: 'summary';
    event: string;
    thread: string;
} | Decision | Note);
export type ScriptCommand = {
    op: 'script';
} & ({
    step: 'require';
    enabled: boolean;
} | {
    step: 'summary';
    event: string;
    thread: string;
} | Decision | Note);
export declare function scriptView(s: Screen, p: Extract<Page, {
    kind: 'script';
}>): import("./ui.js").Node;
export declare function scriptAction(f: Flow, c: ScriptCommand): import("./ui.js").Effect;
export {};
