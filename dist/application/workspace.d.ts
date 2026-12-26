import type { Library } from '../project/store.js';
type Head = NonNullable<ReturnType<Library['head']>>;
type Focus = ReturnType<Library['focus']>;
export declare function workspaceDirectory(head: Head, focus: Focus): {
    review: number;
    coverage: {
        unbound: number;
        missing: number;
        summaries: number;
        deferred: number;
    };
    excerpt: {
        index: number;
        pinned: boolean;
        chapter: string;
        text: string;
    };
    last: {
        at: number;
        title: string;
    } | undefined;
    chapters: number;
    characters: number;
    open: number;
    request: string;
    base: number;
    through: number;
    world: string;
    branch: string;
    beats: number;
    works: number;
    events: number;
    passages: number;
    entities: number;
    cast: number;
    upcoming: number;
};
export declare function manuscriptPage(head: Head, index: number, menu?: number, term?: string): {
    chapter: {
        number: number;
        start: number;
        title: string;
        count: number;
        characters: number;
    };
    menu: {
        offset: number;
        limit: number;
        total: number;
        items: {
            start: number;
            title: string;
        }[];
    };
    items: {
        id: string;
        version: string;
        text: string;
    }[];
    event: {
        id: string;
        at: number;
        title: string;
    } | undefined;
    scenes?: {
        title: string;
        checkDialogue?: {
            beat: string;
            count: number;
        };
        first: string;
        at: number;
        from: number;
        to: number;
        sourceAt?: number;
    }[] | undefined;
    request: string;
    index: number;
    first: number;
};
export declare function timelinePage(head: Head, offset?: number, event?: string): {
    request: string;
    offset: number;
    limit: number;
    total: number;
    items: {
        id: string;
        at: number;
        status: "success" | "failed" | "expired";
        passage: number | undefined;
        title: string;
        tracks: string;
        detail: string;
    }[];
};
export {};
