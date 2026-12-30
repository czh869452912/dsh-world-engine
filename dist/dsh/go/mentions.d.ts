import type { Library } from '../../project/store.js';
export type Mention = {
    label: string;
    detail: string;
    insertText: string;
    icon: string;
};
export declare function mentions(db: Library, session: string, query: string): Mention[];
