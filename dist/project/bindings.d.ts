import type { Project, Work, Unit } from './model.js';
import { unitSources, type ScriptIndex } from './script.js';
export declare function bindingIndex(p: Project, work: Work): (u: Unit, event: string, anchor: ReturnType<typeof unitSources>["anchor"]) => {
    id: string;
    event: string;
    version: string;
    text: string;
    reveals: string[];
    chapter?: string | undefined;
    outcome?: "failed" | "expired" | undefined;
}[];
export declare function bindingQueue(p: Project, index: ScriptIndex, scenes?: {
    event: string;
    first: string;
    count: number;
}[]): {
    state: string;
    beat: string;
    unit: string | undefined;
    reason: string | undefined;
    event: string;
    first: string;
    count: number;
}[];
