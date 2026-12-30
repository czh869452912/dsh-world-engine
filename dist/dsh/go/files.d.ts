import { stageProject } from '../projectFile.js';
import type { Subscription } from '../../project/subscriptions.js';
import { type MediaCommand } from './media.js';
import { type Desk, type Effect, type Flow, type Page, type Screen } from './ui.js';
type Document = {
    kind: 'project';
} | {
    kind: 'work';
    id: string;
};
type Preview = ReturnType<typeof stageProject>;
type DiskEntry = {
    name: string;
    sub: boolean;
    size: number;
    mtime: number;
};
export type FilePage = {
    kind: 'files';
} & ({
    step: 'import' | 'browse' | 'exports';
} | {
    step: 'preview';
    upload: Preview;
    link?: Subscription;
} | {
    step: 'confirm';
    doc: Document;
} | {
    step: 'saved';
    name: string;
    size: number;
});
type Choice = {
    step: 'pickProject';
};
export type FileCommand = {
    op: 'file';
} & (Choice | MediaCommand | {
    step: 'open';
    params: boolean;
} | {
    step: 'load';
    file: DiskEntry;
} | {
    step: 'restore';
    token: string;
    title: string;
} | {
    step: 'export';
    doc: Document;
} | {
    step: 'copy';
    id: string;
});
export declare function fileView(s: Screen, p: Extract<Page, {
    kind: 'files';
}>): import("./ui.js").Node;
export declare class FileSelection {
    private pending?;
    private release?;
    clear(): void;
    preview(s: Desk, file: Buffer, open: (p: Page) => void, link?: Subscription): Effect;
    receive(s: Desk, value: Record<string, unknown>, read: (handle: string) => Uint8Array, open: (p: Page) => void): Effect;
    invoke(f: Flow, cmd: FileCommand): Effect;
}
export {};
