import { type Flow, type Page, type Screen } from './ui.js';
type Attachment = {
    event: string;
    origin: string;
    thread?: string;
    sync: boolean;
};
type Batch = {
    items: Attachment[];
};
export type StoryPage = {
    kind: 'story';
} & ({
    step: 'ledger';
    key?: string;
    planned?: boolean;
} | {
    step: 'lookup';
    query?: string;
    at?: number;
} | {
    step: 'trace';
    event: string;
} | ({
    step: 'batch' | 'preview';
} & Batch) | ({
    step: 'origin';
    event: string;
} & Batch) | ({
    step: 'edit';
    item: Attachment;
} & Batch));
export type StoryCommand = {
    op: 'story';
} & ({
    step: 'lookup';
} | ({
    step: 'include';
    item: Attachment;
} & Batch) | ({
    step: 'submit';
    request: string;
} & Batch));
export declare function storyView(s: Screen, p: Extract<Page, {
    kind: 'story';
}>): import("./ui.js").Node;
export declare function storyAction(f: Flow, c: StoryCommand): import("./ui.js").Effect;
export {};
