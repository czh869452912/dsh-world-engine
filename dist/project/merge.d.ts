import { difference, type ConflictRequest } from './conflict.js';
import type { Project } from './model.js';
type Choice = 'local' | 'incoming';
export type Resolutions = Record<string, Choice>;
export type MergeConflict = {
    key: string;
    path: string[];
    choice?: Choice;
} & ReturnType<typeof difference>;
export declare function mergeProjects(base: Project, local: Project, incoming: Project, choices?: Resolutions, read?: ConflictRequest): {
    project: Project;
    conflicts: MergeConflict[];
    detail: {
        pages: number;
        base: {
            content: string;
            pages: number;
        } | undefined;
        local: {
            content: string;
            pages: number;
        } | undefined;
        incoming: {
            content: string;
            pages: number;
        } | undefined;
        key: string;
        page: number;
    } | undefined;
    changed: string[][];
    unresolved: number;
};
export {};
