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
    };
}
export interface Plan {
    previous?: string;
    completed?: string;
    goal: string;
    activation?: {
        source: string;
        delivered: number;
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
export declare function intents(world: Scenario, events: Outcome[], at: number): Option[];
