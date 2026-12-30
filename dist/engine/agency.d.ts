import type { Option, Outcome, Scenario, TrustCheck } from './model.js';
import type { Goal } from './planner.js';
export declare function assess(action: Option, events: Outcome[], at: number): {
    assessment: {
        gains: Record<string, number>;
        fears: Record<string, number>;
        score: number;
        sources: string[];
    };
    pursuit?: {
        thread: string;
        stage: number;
        total: number;
        target: import("./model.js").Facts;
        previous: string | undefined;
        expected: string | undefined;
    } | undefined;
    state: string;
    score: number;
    checks: TrustCheck[];
};
export declare function drives(world: Scenario, events: Outcome[], at: number): {
    goals: Goal[];
    reasons: Map<string, {
        assessment: {
            gains: Record<string, number>;
            fears: Record<string, number>;
            score: number;
            sources: string[];
        };
        pursuit?: {
            thread: string;
            stage: number;
            total: number;
            target: import("./model.js").Facts;
            previous: string | undefined;
            expected: string | undefined;
        } | undefined;
        state: string;
        score: number;
        checks: TrustCheck[];
    }>;
};
