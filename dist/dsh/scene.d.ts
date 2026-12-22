import type { Library } from '../project/store.js';
export declare function readScene(db: Library, book: string, session: string | undefined, { passage, base, actor, selected }: {
    passage?: string;
    base?: number;
    actor?: string;
    selected?: boolean;
}): string;
