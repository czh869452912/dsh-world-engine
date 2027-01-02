import type { Context } from '@deepseek-ai/cordis';
import type { ToolExecution } from '@deepseek-ai/dsh-tools';
import { type Question } from '../application/roleChoices.js';
import type { Library } from '../project/store.js';
export declare function registerOffstage(ctx: Context, db: Library): void;
export declare function offstageRole(ctx: Context, db: Library): (exec: ToolExecution, question: Question, check: () => void) => Promise<{
    choice: number;
} | undefined>;
