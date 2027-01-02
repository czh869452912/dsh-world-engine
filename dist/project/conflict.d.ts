import type { Project } from './model.js';
export declare function difference(base: unknown, local: unknown, incoming: unknown): {
    field: string[];
    offset: number;
    base: string | undefined;
    local: string | undefined;
    incoming: string | undefined;
    marks: {
        local: {
            start: number;
            end: number;
        } | undefined;
        incoming: {
            start: number;
            end: number;
        } | undefined;
    };
    change: string;
};
export type ConflictRequest = {
    key: string;
    page: number;
};
export declare function conflictPage(request: ConflictRequest, values: unknown[]): {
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
};
export declare function directImpact(project: Project): ([kind, id, part, unit]: string[]) => {
    count: number;
    items: string[];
} | undefined;
