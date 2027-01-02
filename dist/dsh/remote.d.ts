import type { TaskContext } from '../project/taskRows.js';
import type { Context } from '@deepseek-ai/cordis';
import { TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol';
import { Library } from '../project/store.js';
export declare function dispatch(db: Library, input: unknown, returnWorkspace?: boolean, context?: TaskContext): any;
export declare class WorldRemote extends TypertRemoteService {
    static inject: string[];
    private readonly db;
    constructor(ctx: Context);
    dispatch(request: string): Promise<string>;
}
