import type { Context } from '@deepseek-ai/cordis';
import { type ContextFormed } from '@deepseek-ai/dsh-llm';
import type { ToolExecution } from '@deepseek-ai/dsh-tools';
import type { Library } from '../project/store.js';
import type { review } from '../application/tasks.js';
declare module '@deepseek-ai/dsh-llm' {
    interface MessageSourceMap {
        'world-progress': {
            kind: 'world-progress';
        } & ContextFormed;
    }
}
type Agent = NonNullable<ToolExecution['agent']>;
type Report = ReturnType<typeof review>;
export declare function trackJourney(ctx: Context, db: Library): (agent: Agent | undefined, book: string, r?: Report) => void;
export {};
