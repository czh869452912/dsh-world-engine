import type { Context } from '@deepseek-ai/cordis';
import { type ContextFormed } from '@deepseek-ai/dsh-llm';
import type { ToolExecution } from '@deepseek-ai/dsh-tools';
import type { Library } from '../project/store.js';
import type { review } from '../application/tasks.js';
import type { goalRounds } from './goal.js';
declare module '@deepseek-ai/dsh-llm' {
    interface MessageSourceMap {
        'world-progress': {
            kind: 'world-progress';
        } & ContextFormed;
    }
}
type Agent = NonNullable<ToolExecution['agent']>;
type Report = ReturnType<typeof review>;
export declare function trackJourney(ctx: Context, db: Library, rounds: ReturnType<typeof goalRounds>): (agent: Agent | undefined, book: string, r?: Report) => void;
export {};
