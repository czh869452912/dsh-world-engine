import { z } from 'zod';
import type { Library } from './store.js';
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
        key: string;
        at: number;
        title: string;
        strength: "locked" | "guided" | "preferred" | "exploratory";
        actor?: string | undefined;
        after?: string | undefined;
        parent?: string | undefined;
    }, {
        key: string;
        at: number;
        title: string;
        strength: "locked" | "guided" | "preferred" | "exploratory";
        actor?: string | undefined;
        after?: string | undefined;
        parent?: string | undefined;
    }>, "many">;
}, "strict", z.ZodTypeAny, {
    source: string;
    intent: string;
    nodes: {
        key: string;
        at: number;
        title: string;
        strength: "locked" | "guided" | "preferred" | "exploratory";
        actor?: string | undefined;
        after?: string | undefined;
        parent?: string | undefined;
    }[];
}, {
    source: string;
    intent: string;
    nodes: {
        key: string;
        at: number;
        title: string;
        strength: "locked" | "guided" | "preferred" | "exploratory";
        actor?: string | undefined;
        after?: string | undefined;
        parent?: string | undefined;
    }[];
}>;
export declare function sketchPlan(head: ReturnType<Library['read']>, plan: z.infer<typeof sketchInput>, task: string): {
    anchors: {
        id: string;
        title: string;
        strength: "locked" | "guided" | "preferred" | "exploratory";
        origin: string;
        after: string | undefined;
        condition: {
            kind: string;
            from: number;
            before: number;
            event: string;
            actor: string | undefined;
        };
    }[];
    base: number;
    saved: {
        prompt: string;
        until: number;
        anchors: string[];
        source: string;
        intent: string;
        nodes: {
            key: string;
            at: number;
            title: string;
            strength: "locked" | "guided" | "preferred" | "exploratory";
            actor?: string | undefined;
            after?: string | undefined;
            parent?: string | undefined;
        }[];
    };
};
