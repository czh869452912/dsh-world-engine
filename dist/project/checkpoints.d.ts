import { z } from 'zod';
export declare const checkpoint: z.ZodEffects<z.ZodObject<{
    next: z.ZodOptional<z.ZodString>;
    open: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    done: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    refs: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    reviewed: z.ZodOptional<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        reason: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        id: string;
        reason: string;
    }, {
        id: string;
        reason: string;
    }>, "many">>;
    stage: z.ZodOptional<z.ZodString>;
}, "strict", z.ZodTypeAny, {
    stage?: string | undefined;
    refs?: string[] | undefined;
    next?: string | undefined;
    open?: string[] | undefined;
    done?: string[] | undefined;
    reviewed?: {
        id: string;
        reason: string;
    }[] | undefined;
}, {
    stage?: string | undefined;
    refs?: string[] | undefined;
    next?: string | undefined;
    open?: string[] | undefined;
    done?: string[] | undefined;
    reviewed?: {
        id: string;
        reason: string;
    }[] | undefined;
}>, {
    stage?: string | undefined;
    refs?: string[] | undefined;
    next?: string | undefined;
    open?: string[] | undefined;
    done?: string[] | undefined;
    reviewed?: {
        id: string;
        reason: string;
    }[] | undefined;
}, {
    stage?: string | undefined;
    refs?: string[] | undefined;
    next?: string | undefined;
    open?: string[] | undefined;
    done?: string[] | undefined;
    reviewed?: {
        id: string;
        reason: string;
    }[] | undefined;
}>;
export type Checkpoint = z.infer<typeof checkpoint>;
export declare const checkpointInput: z.ZodEffects<z.ZodEffects<z.ZodObject<{
    next: z.ZodOptional<z.ZodString>;
    open: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    done: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    refs: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    reviewed: z.ZodOptional<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        reason: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        id: string;
        reason: string;
    }, {
        id: string;
        reason: string;
    }>, "many">>;
    stage: z.ZodOptional<z.ZodString>;
}, "strict", z.ZodTypeAny, {
    stage?: string | undefined;
    refs?: string[] | undefined;
    next?: string | undefined;
    open?: string[] | undefined;
    done?: string[] | undefined;
    reviewed?: {
        id: string;
        reason: string;
    }[] | undefined;
}, {
    stage?: string | undefined;
    refs?: string[] | undefined;
    next?: string | undefined;
    open?: string[] | undefined;
    done?: string[] | undefined;
    reviewed?: {
        id: string;
        reason: string;
    }[] | undefined;
}>, {
    stage?: string | undefined;
    refs?: string[] | undefined;
    next?: string | undefined;
    open?: string[] | undefined;
    done?: string[] | undefined;
    reviewed?: {
        id: string;
        reason: string;
    }[] | undefined;
}, {
    stage?: string | undefined;
    refs?: string[] | undefined;
    next?: string | undefined;
    open?: string[] | undefined;
    done?: string[] | undefined;
    reviewed?: {
        id: string;
        reason: string;
    }[] | undefined;
}>, {
    stage?: string | undefined;
    refs?: string[] | undefined;
    next?: string | undefined;
    open?: string[] | undefined;
    done?: string[] | undefined;
    reviewed?: {
        id: string;
        reason: string;
    }[] | undefined;
}, {
    stage?: string | undefined;
    refs?: string[] | undefined;
    next?: string | undefined;
    open?: string[] | undefined;
    done?: string[] | undefined;
    reviewed?: {
        id: string;
        reason: string;
    }[] | undefined;
}>;
export declare function checkpointSummary(notes?: Checkpoint): {
    stage?: string | undefined;
    refs?: string[] | undefined;
    next?: string | undefined;
    open?: string[] | undefined;
    done?: string[] | undefined;
} | undefined;
export declare const draftStep: z.ZodObject<{
    task: z.ZodString;
    step: z.ZodNumber;
}, "strict", z.ZodTypeAny, {
    step: number;
    task: string;
}, {
    step: number;
    task: string;
}>;
export declare const draftOrigin: z.ZodObject<{
    task: z.ZodString;
    step: z.ZodNumber;
} & {
    base: z.ZodNumber;
    objective: z.ZodString;
    checks: z.ZodNumber;
}, "strict", z.ZodTypeAny, {
    step: number;
    base: number;
    task: string;
    checks: number;
    objective: string;
}, {
    step: number;
    base: number;
    task: string;
    checks: number;
    objective: string;
}>;
export type DraftOrigin = z.infer<typeof draftOrigin>;
