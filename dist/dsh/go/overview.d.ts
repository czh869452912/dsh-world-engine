import { type Screen, type Page } from './ui.js';
export type OverviewPage = {
    kind: 'overview';
} & ({
    step: 'main' | 'events' | 'busy' | 'clues';
} | {
    step: 'topics';
} | {
    step: 'trace';
    withRequest?: boolean;
} | {
    step: 'topic';
    id: string;
    source?: string;
    index?: number;
} | {
    step: 'trust' | 'future' | 'waiting';
    index?: number;
});
type Overview = Extract<Page, {
    kind: 'overview';
}>;
export declare function topics(s: Screen, head: NonNullable<ReturnType<Screen['db']['head']>>): {
    rows: {
        detail: string;
        title: string;
        ref?: string | undefined;
        event?: string | undefined;
    }[] | undefined;
    source: string;
    placement: string;
    id: string;
    title: string;
    order: number;
}[];
export declare function overviewView(s: Screen, p: Overview): import("./ui.js").Node;
export {};
