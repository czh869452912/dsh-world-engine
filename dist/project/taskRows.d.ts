import type { DatabaseSync } from 'node:sqlite';
import type { Command } from '../services/registry.js';
import type { Checkpoint } from './checkpoints.js';
export type TaskContext = {
    key: string;
    objective: string;
    revision: number;
};
export type TaskSummary = {
    checkpoint?: Checkpoint;
    derivedFrom?: {
        task: string;
        step: number;
    };
    rebasedFrom?: {
        task: string;
        step?: number;
    };
    objective: string;
    session?: string;
    passed: boolean;
    project: {
        horizon?: number;
        gates?: unknown[];
    };
    checks?: unknown[];
    operations: Command[];
};
export declare function insertStep(db: DatabaseSync, book: string, task: string, base: number, step: number, data: TaskSummary | string, proposal?: string | null, { context, imported }?: {
    context?: TaskContext;
    imported?: boolean;
}): void;
