import type { evaluate } from './schema.js';
type Snapshot = ReturnType<typeof evaluate>;
export declare function authorPulse(head: Snapshot, previous?: Snapshot): {
    trust: {
        actor: string;
        person: string;
        from: number;
        to: number;
        sources: {
            event: string;
            at: number;
        }[];
    }[];
    clues: {
        missing: number;
        remaining: number;
        next: boolean;
        priority: number;
        index: number;
        seed: number;
        evidence: number[];
        payoff: number;
    }[];
    changed: string[];
};
export {};
