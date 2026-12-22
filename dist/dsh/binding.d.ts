import type { Library } from '../project/store.js';
export declare const database: () => string;
export declare const newStory: string;
export declare function binding(db: Library, session?: string): string;
