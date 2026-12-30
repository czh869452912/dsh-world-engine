import { type Scenario } from './model.js';
/** Author-only counterfactual. Stop at the first event round, delayed delivery
 * or unmet goal deadline. Never return cursor input or write world history. */
export declare function forecast(world: Scenario, from: number, until: number, budget?: number): {
    from: number;
    until: number;
    at: number | null;
    advance: number;
    events: import("./model.js").Outcome[];
    deliveries: {
        at: number;
        source: string;
        to: string;
        via: string;
    }[];
    expired: string[];
};
