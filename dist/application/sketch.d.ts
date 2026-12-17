import { z } from 'zod';
import type { Library } from '../project/store.js';
export declare const sketchInput: z.ZodObject<{
    source: z.ZodString;
    intent: z.ZodString;
    nodes: z.ZodArray<z.ZodObject<{
        key: z.ZodString;
        title: z.ZodString;
        at: z.ZodNumber;
        actor: z.ZodOptional<z.ZodString>;
        strength: z.ZodEnum<["guided", "preferred", "exploratory", "locked"]>;
        parent: z.ZodOptional<z.ZodString>;
        after: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
        at: number;
        title: string;
        key: string;
        strength: "locked" | "guided" | "preferred" | "exploratory";
        after?: string | undefined;
        actor?: string | undefined;
        parent?: string | undefined;
    }, {
        at: number;
        title: string;
        key: string;
        strength: "locked" | "guided" | "preferred" | "exploratory";
        after?: string | undefined;
        actor?: string | undefined;
        parent?: string | undefined;
    }>, "many">;
}, "strict", z.ZodTypeAny, {
    source: string;
    nodes: {
        at: number;
        title: string;
        key: string;
        strength: "locked" | "guided" | "preferred" | "exploratory";
        after?: string | undefined;
        actor?: string | undefined;
        parent?: string | undefined;
    }[];
    intent: string;
}, {
    source: string;
    nodes: {
        at: number;
        title: string;
        key: string;
        strength: "locked" | "guided" | "preferred" | "exploratory";
        after?: string | undefined;
        actor?: string | undefined;
        parent?: string | undefined;
    }[];
    intent: string;
}>;
export declare function createSketch(db: Library, session: string, book: string, input: unknown): any;
