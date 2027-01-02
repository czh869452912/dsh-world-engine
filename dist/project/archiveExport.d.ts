import type { DatabaseSync } from 'node:sqlite';
import type { Library } from './store.js';
export declare function replayDigest({ events, through, waiting, review }: Pick<ReturnType<Library['read']>, 'events' | 'through' | 'waiting' | 'review'>): string;
export declare function prepareExport(db: Library, sql: DatabaseSync, session: string, active: string, request: string): {
    signature: string;
    pack(): Buffer<ArrayBuffer>;
    title: string;
};
