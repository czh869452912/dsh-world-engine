import { type Inbox, type Reports } from './history.js';
import type { Option, Outcome, TrustCheck } from './model.js';
import type { Goal } from './planner.js';
export declare function assess(action: Option, events: Outcome[], at: number): {
    assessment: {
        influences?: {
            source: string;
            person: string;
            aspect: string;
            value: import("./model.js").Value;
            weight: number;
        }[] | undefined;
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
export declare function assessReports(action: Option, events: Outcome[], at: number, reports: Reports): {
    assessment: {
        influences?: {
            source: string;
            person: string;
            aspect: string;
            value: import("./model.js").Value;
            weight: number;
        }[] | undefined;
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
export declare function drives(actions: Option[], events: Outcome[], at: number, inbox: Inbox): {
    goals: Goal[];
    reasons: Map<string, {
        assessment: {
            influences?: {
                source: string;
                person: string;
                aspect: string;
                value: import("./model.js").Value;
                weight: number;
            }[] | undefined;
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
