import { decodeTask, type Handoff } from './portableTask.js';
import { type GitRepository } from './gitRepository.js';
import type { Library } from './store.js';
import type { View } from '../knowledge/graph.js';
type Media = {
    mime: string;
    data: Buffer;
};
export type Snapshot = {
    view: View;
    media: Map<string, Media>;
    draft?: ReturnType<typeof decodeTask>;
};
export declare function snapshotFiles(db: Library, book: string, repo: Pick<GitRepository, 'id'>, view: View, draft?: Handoff): Map<string, Buffer<ArrayBufferLike>>;
export declare function readSnapshot(db: Library, repo: GitRepository, commit: string, loadMedia?: boolean): Snapshot;
export {};
