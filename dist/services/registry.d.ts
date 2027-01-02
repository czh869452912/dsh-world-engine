import type { AuthorInput, Fragment, assemble } from './context.js';
import { z } from 'zod';
import type { Beat, Project, compiledActions } from '../project/model.js';
import type { View } from '../knowledge/graph.js';
import type { WorkModule } from './outputs.js';
import type { ScriptIndex } from '../project/script.js';
export interface GraphWriter {
    add(type: string, id: string, title?: string, data?: unknown, summary?: string, time?: number, state?: string): string;
    edge(from: string, to: string, kind: string, source?: string): void;
}
export type Verdict = {
    ok: boolean;
    reason?: string;
    [key: string]: unknown;
};
export type Command = {
    op: string;
    [key: string]: unknown;
};
export type Check = {
    kind: string;
    [key: string]: unknown;
};
export type EditContext = {
    registry: Registry;
    script(): ScriptIndex;
    digest(input: unknown): string;
    stepVersions: WeakMap<Beat, string>;
};
export declare function operation<T extends Command>(schema: z.ZodType<T, z.ZodTypeDef, unknown>, help: string, apply: (p: Project, input: T, version: string, context?: EditContext) => void, options?: {
    preserveHistory?: boolean;
}): {
    schema: z.ZodType<T, z.ZodTypeDef, unknown>;
    help: string;
    preserveHistory: boolean;
    run: (p: Project, input: unknown, version: string, context?: EditContext) => void;
};
export declare function condition<T extends Check>(schema: z.ZodType<T, z.ZodTypeDef, unknown>, help: string, test: (v: View, input: T, registry?: Registry) => Verdict): {
    schema: z.ZodType<T, z.ZodTypeDef, unknown>;
    help: string;
    run: (v: View, input: unknown, registry?: Registry) => Verdict;
};
export type PanelRow = {
    title: string;
    detail: string;
    ref?: string;
    event?: string;
};
export type Panel = {
    placement?: 'attention' | 'timeline' | 'catalog' | 'diagnostics';
    id: string;
    title: string;
    order: number;
    rows?: (view: View, context: ReturnType<typeof assemble>) => PanelRow[];
};
export type EntityLink = (kind: string, id: string | undefined, source: string, field: string) => void;
export type SimulationInput = Readonly<Pick<Project, 'world' | 'branch' | 'horizon' | 'domains' | 'actions' | 'goals' | 'rules' | 'extensions' | 'entities' | 'relations'>>;
export interface Domain {
    /** Cheap invalidation hint only. Domain checks must still verify content. */
    resourceRevision?: () => string;
    /** Opt-in, author-only descriptions of resources for a named capability. */
    resources?: () => readonly Record<string, string | number | boolean | undefined>[];
    workModules?: WorkModule[];
    /** Limit projections to relevant projects. Commands and replay stay available. */
    appliesTo?: (view: View, at: number) => boolean;
    nodes?: string[];
    panels?: Panel[];
    id: string;
    removals?: Record<string, (project: Project, id: string) => void>;
    entityLinks?: (project: Project, link: EntityLink) => void;
    commands?: Record<string, ReturnType<typeof operation>>;
    checks?: Record<string, ReturnType<typeof condition>>;
    simulation?: {
        version: string;
        compile: (data: unknown, project: SimulationInput) => z.infer<typeof compiledActions>;
    };
    context?: (input: AuthorInput) => Fragment[];
    graph?: (view: View, at: number, writer: GraphWriter) => void;
}
export declare class Registry {
    private resourcesInUse?;
    get resourceScope(): {
        readonly purpose: "restore" | "review";
    } | undefined;
    withResources<T>(purpose: 'restore' | 'review', work: () => T): T;
    private revision;
    get generation(): number;
    private entries;
    constructor(domains?: readonly Domain[]);
    get domains(): Domain[];
    forView(view: View, at?: number): Domain[];
    register(domain: Domain): () => void;
    get workModules(): WorkModule[];
    get currentWorkModules(): WorkModule[];
    workModule(id: string, version?: string): WorkModule;
    private find;
    private lookup;
    command(key: string): {
        schema: z.ZodType<Command, z.ZodTypeDef, unknown>;
        help: string;
        preserveHistory: boolean;
        run: (p: Project, input: unknown, version: string, context?: EditContext) => void;
    } | {
        schema: z.ZodType<{
            id: string;
            type: string;
            op: "remove";
        }, z.ZodTypeDef, unknown>;
        help: string;
        preserveHistory: boolean;
        run: (p: Project, input: unknown, version: string, context?: EditContext) => void;
    };
    check(key: string): {
        run: (view: View, input: unknown) => Verdict;
        schema: z.ZodType<Check, z.ZodTypeDef, unknown>;
        help: string;
    };
    parser<K extends 'op' | 'kind'>(type: K): z.ZodEffects<z.ZodObject<{
        [type]: z.ZodString;
    }, "passthrough", z.ZodTypeAny, z.objectOutputType<{
        [type]: z.ZodString;
    }, z.ZodTypeAny, "passthrough">, z.objectInputType<{
        [type]: z.ZodString;
    }, z.ZodTypeAny, "passthrough">>, K extends "op" ? Command : Check, z.objectInputType<{
        [type]: z.ZodString;
    }, z.ZodTypeAny, "passthrough">>;
    panels(view: View, context: ReturnType<typeof assemble>): {
        rows: {
            detail: string;
            title: string;
            ref?: string | undefined;
            event?: string | undefined;
        }[] | undefined;
        source: string;
        placement: string;
        id: string;
        title: string;
        order: number;
    }[];
    describe(): {
        nodeTypes: string[];
        plugins: string[];
        operations: string[];
        checks: string[];
    };
}
