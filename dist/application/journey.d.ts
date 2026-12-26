import { z } from 'zod';
import type { View } from '../knowledge/graph.js';
declare const reached: z.ZodEffects<z.ZodObject<{
    index: z.ZodNumber;
    beat: z.ZodString;
    step: z.ZodString;
    change: z.ZodEffects<z.ZodString, string, string>;
    parallel: z.ZodOptional<z.ZodString>;
    wait: z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>;
}, "strict", z.ZodTypeAny, {
    index: number;
    step: string;
    beat: string;
    change: string;
    parallel?: string | undefined;
    wait?: string | undefined;
}, {
    index: number;
    step: string;
    beat: string;
    change: string;
    parallel?: string | undefined;
    wait?: string | undefined;
}>, {
    index: number;
    step: string;
    beat: string;
    change: string;
    parallel?: string | undefined;
    wait?: string | undefined;
}, {
    index: number;
    step: string;
    beat: string;
    change: string;
    parallel?: string | undefined;
    wait?: string | undefined;
}>;
export declare const journeyFields: {
    milestones: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>>;
    reached: z.ZodOptional<z.ZodArray<z.ZodEffects<z.ZodObject<{
        index: z.ZodNumber;
        beat: z.ZodString;
        step: z.ZodString;
        change: z.ZodEffects<z.ZodString, string, string>;
        parallel: z.ZodOptional<z.ZodString>;
        wait: z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>;
    }, "strict", z.ZodTypeAny, {
        index: number;
        step: string;
        beat: string;
        change: string;
        parallel?: string | undefined;
        wait?: string | undefined;
    }, {
        index: number;
        step: string;
        beat: string;
        change: string;
        parallel?: string | undefined;
        wait?: string | undefined;
    }>, {
        index: number;
        step: string;
        beat: string;
        change: string;
        parallel?: string | undefined;
        wait?: string | undefined;
    }, {
        index: number;
        step: string;
        beat: string;
        change: string;
        parallel?: string | undefined;
        wait?: string | undefined;
    }>, "many">>;
    hold: z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>;
};
type Reach = z.infer<typeof reached>;
type Edit = {
    milestones?: string[];
    reached?: Reach[];
    hold?: string;
};
export type Journey = {
    milestones: string[];
    evidence: (Reach & {
        basis: string;
    })[];
    hold?: string;
};
export declare function updateJourney(before: View, after: View, old: Journey | undefined, auto: boolean, edit: Edit): {
    milestones: string[];
    evidence: ({
        index: number;
        step: string;
        beat: string;
        change: string;
        parallel?: string | undefined;
        wait?: string | undefined;
    } & {
        basis: string;
    })[];
    hold: string | undefined;
} | undefined;
export declare function journeyProgress(before: View, after: View, journey?: Journey): {
    done: number;
    total: number;
    complete: boolean;
    scenes: number;
    sideScenes: number;
    hold: string | undefined;
    reopened: boolean;
    current: string;
    destination: string | undefined;
    upcoming: string[];
    last: string | undefined;
    next: string;
    records: ({
        goal: string;
    } | {
        index: number;
        step: string;
        beat: string;
        change: string;
        parallel?: string | undefined;
        wait?: string | undefined;
        goal: string;
    })[];
} | undefined;
export declare function journeyLabels(v: View, route: Journey, done: number): {
    at: number | undefined;
    scene: string;
    actor: string | undefined;
    action: string;
    parallel: string | undefined;
}[];
export {};
