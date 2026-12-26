export * from './context.js';
import { type Domain } from './registry.js';
import { builtin } from '../plugins/index.js';
export * from './registry.js';
export type { WorkModule, VisibleScene, Blocks } from './outputs.js';
export { builtin };
export type { Project } from '../project/model.js';
export type { View } from '../knowledge/graph.js';
export declare function selectDomains(disabled?: readonly string[]): Domain[];
import { Context, Service } from '@deepseek-ai/cordis';
import { Library } from '../project/store.js';
declare module '@deepseek-ai/cordis' {
    interface Context {
        worldProject: WorldProject;
    }
}
export declare class WorldProject extends Service {
    readonly db: Library;
    constructor(ctx: Context, config: {
        file: string;
    });
}
export declare function domainPlugin(domain: Domain): {
    name: string;
    inject: string[];
    apply(ctx: Context): void;
};
export declare function mountWorld(ctx: Context, file: string, domains?: readonly Domain[]): Promise<void>;
export declare function openWorld(file: string, domains?: readonly Domain[]): Promise<{
    ctx: Context;
    db: Library;
    close: () => Promise<void>;
}>;
