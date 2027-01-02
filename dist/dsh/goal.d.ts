import type { Context } from '@deepseek-ai/cordis';
import type { ToolExecution } from '@deepseek-ai/dsh-tools';
import type { Library } from '../project/store.js';
export declare function hostGoal(ctx: Context, agent: ToolExecution['agent']): {
    current: {
        activation: "armed" | "disarmed";
        revision: number;
        phase: "active" | "paused" | "blocked" | "complete";
        roundsStarted: number;
        maxGoalRounds: number;
    };
    stamp: {
        key: string;
        objective: string;
        revision: number;
    };
} | undefined;
type Agent = NonNullable<ToolExecution['agent']>;
export type GoalPolicy = {
    hold?: string;
    blocked?: string;
};
export declare function goalRounds(ctx: Context, db: Library): {
    claim: (agent: Agent, turn: number, message: {
        kind: string;
    }) => void;
    clear: (agent: Agent) => boolean;
    inspect: (agent: Agent | undefined, book?: string, task?: string) => {
        live: {
            current: {
                activation: "armed" | "disarmed";
                revision: number;
                phase: "active" | "paused" | "blocked" | "complete";
                roundsStarted: number;
                maxGoalRounds: number;
            };
            stamp: {
                key: string;
                objective: string;
                revision: number;
            };
        } | undefined;
        hold: string | undefined;
        blocked: string | undefined;
    } | undefined;
    requireWrite: (agent: Agent | undefined, book?: string, task?: string) => {
        current: {
            activation: "armed" | "disarmed";
            revision: number;
            phase: "active" | "paused" | "blocked" | "complete";
            roundsStarted: number;
            maxGoalRounds: number;
        };
        stamp: {
            key: string;
            objective: string;
            revision: number;
        };
    } | undefined;
    progress: (agent: Agent | undefined, book: string, report: {
        task: string;
        base: number;
        changes: {
            to: number;
        };
    }, from?: number) => {
        from: any;
        to: number;
        advanced: number;
    } | undefined;
};
export {};
