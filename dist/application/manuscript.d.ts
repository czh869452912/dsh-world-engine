import type { compare } from '../project/changes.js';
import type { View } from '../knowledge/graph.js';
type Pages = ReturnType<typeof compare>['passages'];
export declare function promiseChanges(before: View, after: View): ({
    title: string;
    state: string;
    overdue: boolean;
    seed: {
        truncated?: boolean | undefined;
        passage: string;
        chapter: string | undefined;
        position: number;
        at: number | undefined;
        quote: string;
    } | undefined;
    evidence: {
        truncated?: boolean | undefined;
        passage: string;
        chapter: string | undefined;
        position: number;
        at: number | undefined;
        quote: string;
    }[];
    payoff: {
        truncated?: boolean | undefined;
        passage: string;
        chapter: string | undefined;
        position: number;
        at: number | undefined;
        quote: string;
    } | undefined;
    id: string;
    before: string | undefined;
} | {
    title: string;
    state: string;
    evidence: never[];
    id: string;
    before: string | undefined;
})[];
export declare function writingSummary(before: View, after: View, changes: Pages): {
    promises?: ({
        evidenceCount: number;
        title: string;
        state: string;
        overdue: boolean;
        seed: {
            truncated?: boolean | undefined;
            passage: string;
            chapter: string | undefined;
            position: number;
            at: number | undefined;
            quote: string;
        } | undefined;
        payoff: {
            truncated?: boolean | undefined;
            passage: string;
            chapter: string | undefined;
            position: number;
            at: number | undefined;
            quote: string;
        } | undefined;
        id: string;
        before: string | undefined;
    } | {
        evidenceCount: number;
        title: string;
        state: string;
        id: string;
        before: string | undefined;
    })[] | undefined;
    morePromises?: number | undefined;
    ending?: {
        id: string;
        text: string;
    } | undefined;
    revised: number;
    relinked: number;
    removed: number;
    characters: number;
    chapters: string[];
    scenes?: number | undefined;
    newChapters?: number | undefined;
    currentChapter?: {
        title: string;
        characters: number;
        paragraphs: number;
    } | undefined;
    added: number;
} | undefined;
export {};
