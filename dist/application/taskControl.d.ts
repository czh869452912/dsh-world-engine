import type { Library } from '../project/store.js';
export type Control = 'select' | 'pause' | 'resume' | 'copy' | 'draft' | 'review';
export declare function taskControl(db: Library, session: string, book: string, task: string, step: number, command: Control): {
    task: string;
    step: number;
    command: "copy";
} | {
    task: string;
    step: number;
    command: "draft" | "review" | "pause" | "resume" | "select";
};
