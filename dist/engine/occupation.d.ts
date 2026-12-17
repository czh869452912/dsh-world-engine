import type { Evidence, Facts, Issue, Option, Outcome, Run, Scenario } from './model.js';
export declare function validateWorkload(a: Option, world: Scenario): void;
export declare function charge(a: Option, reality: Map<string, Evidence>, world: Scenario, issues: Issue[], sources: string[]): {
    debit: Facts;
    credit: Facts;
};
export declare function occupations(events: Outcome[], at: number): Outcome[];
export declare function interruption(when: Facts | undefined, reality: Map<string, Evidence>): Issue[];
export declare function settle(run: Run, at: number, active: Outcome[], reality: Map<string, Evidence>): Outcome[];
export declare function startWork(run: Run, a: Option, event: Outcome, debit: Facts): Outcome;
