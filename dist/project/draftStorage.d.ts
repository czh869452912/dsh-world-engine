import type { DatabaseSync } from 'node:sqlite';
import type { TaskSummary } from './taskRows.js';
export declare const maxBlock = 32768;
export declare const minBlock = 6144;
export declare function snapshotChunks(bytes: Buffer): Generator<Buffer<ArrayBufferLike>, void, unknown>;
export declare function storeDraft(db: DatabaseSync, book: string, data: TaskSummary): string;
export declare function snapshotReader(db: DatabaseSync, cache?: boolean): (book: string, payload: string) => any;
export declare function expandDraft(db: DatabaseSync, book: string, payload: string): string;
