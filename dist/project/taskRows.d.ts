import type { DatabaseSync } from 'node:sqlite';
import type { Command } from '../services/registry.js';
export type TaskSummary = {
    objective: string;
    session?: string;
    passed: boolean;
    project: {
        horizon?: number;
    };
    operations: Command[];
};
export declare function insertStep(db: DatabaseSync, book: string, task: string, base: number, step: number, data: TaskSummary | string, proposal?: string | null): void;
