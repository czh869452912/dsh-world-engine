import type { DatabaseSync } from 'node:sqlite';
import type { Library, LineOrigin } from './store.js';
type Entry = ReturnType<Library['read']>;
export declare function restoreArchive(db: Library, sql: DatabaseSync, session: string, file: Buffer, title: string, checkBranch: (parent: Entry, first: Entry, kind: LineOrigin['kind']) => void): string;
export {};
