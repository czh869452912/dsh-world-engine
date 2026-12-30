import type { Registry } from './registry.js';
import type { View } from '../knowledge/graph.js';
import type { Library } from '../project/store.js';
import { type WritingMode } from '../project/preferences.js';
export type AuthorInput = {
    view: View;
    base: number;
    selected: boolean;
    line?: string;
    node?: boolean;
    writingMode?: WritingMode;
    tasks: ReturnType<Library['tasks']>;
};
export type Fragment = {
    text: string;
    priority: number;
};
export declare function assemble(registry: Registry, input: AuthorInput, budget?: number): {
    text: string;
    budget: number;
    used: number;
    trace: {
        source: string;
        priority: number;
        size: number;
        result: string;
    }[];
    failed: string[];
};
export declare function authorContext(db: Library, head: NonNullable<ReturnType<Library['head']>>, session?: string, tasks?: Record<string, import("node:sqlite").SQLOutputValue>[]): {
    text: string;
    budget: number;
    used: number;
    trace: {
        source: string;
        priority: number;
        size: number;
        result: string;
    }[];
    failed: string[];
};
