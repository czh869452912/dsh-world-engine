import type { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';
import type { TaskContext } from './taskRows.js';
export declare const mandate: z.ZodObject<{
    mode: z.ZodEnum<["read", "draft", "review"]>;
    objective: z.ZodOptional<z.ZodString>;
    stop: z.ZodOptional<z.ZodString>;
    source: z.ZodOptional<z.ZodString>;
    rounds: z.ZodOptional<z.ZodNumber>;
}, "strict", z.ZodTypeAny, {
    mode: "draft" | "review" | "read";
    source?: string | undefined;
    stop?: string | undefined;
    objective?: string | undefined;
    rounds?: number | undefined;
}, {
    mode: "draft" | "review" | "read";
    source?: string | undefined;
    stop?: string | undefined;
    objective?: string | undefined;
    rounds?: number | undefined;
}>;
export type Mandate = z.infer<typeof mandate>;
export declare class TaskAccess {
    private db;
    constructor(db: DatabaseSync);
    decisions(book: string): {
        claim: string;
        version: string;
        note: string;
        revision: string;
        recorded: string;
    }[];
    note(book: string, session: string, claim: string, version: string, revision: string, note: string | null): void;
    shouldRecheck(book: string, task: string, step: number): boolean;
    own(book: string, task: string, session?: string): boolean;
    requireOwner(book: string, task: string, session?: string): void;
    private scope;
    choose(book: string, session: string, task: string): void;
    isSelected(book: string, session: string, task: string): boolean;
    selected(book: string, session: string, base: number, key?: string | null, objective?: string | null): string | undefined;
    preferred(book: string, session: string, base: number, context?: TaskContext): string | undefined;
    terms(book: string, session: string, task?: string): {
        mode: "draft" | "review" | "read";
        source?: string | undefined;
        stop?: string | undefined;
        objective?: string | undefined;
        rounds?: number | undefined;
    } | undefined;
    setTerms(book: string, session: string, task: string, value?: Mandate): void;
    pause(book: string, task: string, pause: boolean): void;
    paused(book: string, task: string): boolean;
    limits(book: string, session?: string, task?: string): {
        mode: "draft" | "review" | "read" | undefined;
        pinned: {
            mode: "draft" | "review" | "read";
            source?: string | undefined;
            stop?: string | undefined;
            objective?: string | undefined;
            rounds?: number | undefined;
        } | undefined;
        scope: {
            mode: "draft" | "review" | "read";
            source?: string | undefined;
            stop?: string | undefined;
            objective?: string | undefined;
            rounds?: number | undefined;
        } | undefined;
    };
    canRevise(book: string, session: string, task: string): boolean;
    requireWrite(book: string, session: string, task?: string, submit?: boolean): void;
}
