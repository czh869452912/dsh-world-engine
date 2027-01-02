import type { Facts, Option, Outcome, Scenario, TrustCheck, TrustGate, Workload } from './model.js';
export interface Rule extends Workload {
    id: string;
    actor: string;
    needs: Facts;
    sets: Facts;
    trust?: TrustGate;
    cost?: number;
    uses?: string[];
    messages?: Option['messages'];
    fragment?: Option['fragment'];
    onFailure?: Option['onFailure'];
}
export interface Goal {
    id: string;
    actor: string;
    at: number;
    until: number;
    target: Facts;
    priority?: number;
    motive?: {
        id: string;
        stage: number;
        thread: string;
    };
    paused?: boolean;
    trust?: TrustGate;
    withdraw?: {
        via: string;
        believes?: Facts;
    };
    trigger?: {
        via: string;
        believes?: Facts;
        /** A one-tick attempt bound to one addressed report and one rule. */
        exact?: {
            source: string;
            index: number;
            delivered: number;
            rule: string;
        };
    };
}
export interface Plan {
    previous?: string;
    completed?: string;
    goal: string;
    activation?: {
        source: string;
        delivered: number;
        index?: number;
    };
    trust?: TrustCheck[];
    withdrawal?: {
        source: string;
        delivered: number;
    };
    state: 'ready' | 'locked' | 'suspended' | 'withdrawn' | 'dormant' | 'satisfied' | 'waiting' | 'expired' | 'paused' | 'planned' | 'limited';
    steps: string[];
}
/** Bounded uniform-cost search over this actor's reports only. Replan after each action. */
export declare function plan(world: Scenario, events: Outcome[], goal: Goal, at: number): Plan;
export declare function goalProgress(world: Scenario, events: Outcome[], goal: Goal, through: number): Plan;
export declare function driveProgress(world: Scenario, events: Outcome[], action: Option, at: number): {
    score: {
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
            target: Facts;
            previous: string | undefined;
            expected: string | undefined;
        } | undefined;
        state: string;
        score: number;
        checks: TrustCheck[];
    };
    next: Plan | undefined;
    state: string;
};
export declare function planningWindow(world: Scenario): {
    drives: Option[];
    inbox: (actor: string, at: number) => {
        delivered: number;
        source: string;
        message: import("./model.js").Message;
    }[];
    failures: Map<string, Outcome[]>;
    commit(event: Outcome): void;
    record(event: Outcome, index: number, delivered: number): void;
    candidates(at: number): Goal[];
};
export declare function intents(world: Scenario, events: Outcome[], at: number, window: ReturnType<typeof planningWindow>): Option[];
