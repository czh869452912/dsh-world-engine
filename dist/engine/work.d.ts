import { type Log } from './model.js';
export interface Passage {
    id: string;
    version: string;
    text: string;
    event: string;
    /** An explicitly documented unsuccessful attempt. Legacy passages require success. */
    outcome?: 'failed' | 'expired';
    reveals: string[];
}
export interface Anchor {
    passage: string;
    version: string;
    quote: string;
}
export interface PromiseRecord {
    question: string;
    seed: Anchor;
    evidence: (Anchor | null)[];
    payoff?: Anchor;
    earliest: number;
    due: number;
}
export interface Work {
    id: string;
    world: string;
    branch: string;
    passages: Passage[];
    promises: PromiseRecord[];
}
/** Cut is a count in publication order, independent of story time. */
export declare function readWork(work: Work, log: Log, cut?: number): {
    work: string;
    cut: number;
    stale: string[];
    disclosed: string[];
    promises: {
        title: string;
        state: string;
        anchors: string[];
        overdue: boolean;
    }[];
};
/** Detailed anchor checks are for the author only. Keep readWork's public shape unchanged. */
export declare function inspectWork(work: Work, log: Log, cut?: number): {
    checks: {
        index: number;
        seed: number;
        evidence: number[];
        payoff: number;
    }[];
    review: {
        work: string;
        cut: number;
        stale: string[];
        disclosed: string[];
        promises: {
            title: string;
            state: string;
            anchors: string[];
            overdue: boolean;
        }[];
    };
};
