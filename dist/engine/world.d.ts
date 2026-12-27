/** Monotonic facts for a bounded preview. Plans are never committed here. */
export interface Action {
    id: string;
    day: number;
    track: string;
    title: string;
    detail: string;
    witnesses: string[];
    requires: string[];
    when?: string;
    phase?: 0 | 1;
    relation?: [string, string, string];
}
export interface Scenario {
    days: number;
    conditions: string[];
    actions: Action[];
    clues: {
        title: string;
        seed: string;
        evidence: string;
        payoff: string;
        due: number;
    }[];
}
export interface Beat extends Action {
    at: number;
}
export declare function simulate(world: Scenario, until: number): Beat[];
export declare function project(world: Scenario, day: number, viewer: string | null): {
    day: number;
    events: {
        id: string;
        title: string;
        detail: string;
        track: string;
        at: number;
        relation: [string, string, string] | undefined;
        causes: string[];
    }[];
    clues: {
        title: string;
        state: string;
        anchors: string[];
    }[];
};
