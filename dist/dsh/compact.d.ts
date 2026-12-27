import type { Context } from '@deepseek-ai/cordis';
import type { Library } from '../project/store.js';
export declare function registerCompact(ctx: Context, db: Library, resolve: (exec: {
    agent?: {
        session: {
            id: string;
        };
    };
}) => string, sessions?: boolean): void;
