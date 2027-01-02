import { z } from 'zod';
import { uses, type Project, type Unit } from './model.js';
import type { Blocks } from '../services/outputs.js';
export declare const pickInputs: z.ZodArray<z.ZodEffects<z.ZodObject<{
    step: z.ZodOptional<z.ZodString>;
    beat: z.ZodOptional<z.ZodString>;
    facet: z.ZodString;
}, "strict", z.ZodTypeAny, {
    facet: string;
    step?: string | undefined;
    beat?: string | undefined;
}, {
    facet: string;
    step?: string | undefined;
    beat?: string | undefined;
}>, {
    facet: string;
    step?: string | undefined;
    beat?: string | undefined;
}, unknown>, "many">;
export declare const useInputs: z.ZodArray<z.ZodEffects<z.ZodObject<{
    quote: z.ZodString;
    pick: z.ZodOptional<z.ZodNumber>;
    row: z.ZodOptional<z.ZodNumber>;
    shot: z.ZodOptional<z.ZodString>;
}, "strict", z.ZodTypeAny, {
    quote: string;
    pick?: number | undefined;
    row?: number | undefined;
    shot?: string | undefined;
}, {
    quote: string;
    pick?: number | undefined;
    row?: number | undefined;
    shot?: string | undefined;
}>, {
    quote: string;
    pick?: number | undefined;
    row?: number | undefined;
    shot?: string | undefined;
}, unknown>, "many">;
export declare const defaultDirection: {
    goal: string;
    stop: string;
};
type Location = {
    work: string;
    unit: string;
};
export declare class WorkReferenceError extends Error {
    readonly target: Location;
    readonly field: string;
    readonly candidates: unknown[];
    constructor(message: string, target: Location, field: string, candidates: unknown[]);
}
export declare function resolvePicks(p: Project, ids: string[], input: z.infer<typeof pickInputs>, target: Location): {
    facet: string;
    step?: string | undefined;
    beat?: string | undefined;
}[];
export declare function resolveUses(input: z.infer<typeof useInputs>, work: string, unit: Unit, content: Blocks): z.infer<typeof uses>;
export {};
