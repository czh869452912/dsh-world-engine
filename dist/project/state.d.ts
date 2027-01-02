export { projectState, stateAt } from '../knowledge/frame.js';
import type { Entity, Project, StateBinding } from './model.js';
import type { Outcome, Value } from '../engine/model.js';
export declare function assignmentSubject(key: string): string | undefined;
export declare function assignmentEndpoint(key: string, value: unknown): string | undefined;
export declare function checkBindings(p: Project): void;
export declare function bindState(p: Project, input: Omit<StateBinding, 'archived'>, values?: Value[]): void;
export declare function similarFields(before: Project, after: Project, edited: Set<string>): {
    items: {
        ref: string;
        field: string;
        similar: string;
        key: string | undefined;
    }[];
    hint: string;
} | undefined;
export declare function bindingChanges(before: Project, after: Project): {
    total: number;
    items: {
        legacyFields?: string[] | undefined;
        key: string;
        ref: string;
        field: string;
        change: string;
    }[];
    next: string;
} | undefined;
export declare function unbindState(p: Project, ref: string, key: string): void;
type Point = {
    at: number;
    source: string;
    value: Value;
};
export type StateSeries = Omit<StateBinding, 'archived'> & {
    points: Point[];
};
type Input = {
    project: Project;
    events: Outcome[];
    through: number;
};
export declare function stateSeries(view: Input): Map<string, StateSeries[]>;
export declare function stateReader(view: Input, at?: number): (e: Entity) => {
    id: string;
    name: string;
    kind: "object" | "thread" | "character" | "faction" | "location" | "lore";
    summary?: string | undefined;
    aliases?: string[] | undefined;
    profile?: Record<string, string | number | boolean> | undefined;
} & {
    state?: ReturnType<typeof import("../knowledge/frame.js").stateAt>;
};
