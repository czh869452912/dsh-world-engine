import { z } from 'zod';
import { type Policy } from '../engine/index.js';
import type { View } from '../knowledge/graph.js';
import { type Domain, type SimulationInput } from '../services/registry.js';
export declare const tick: z.ZodNumber;
export declare const factors: z.ZodObject<{
    benefits: z.ZodArray<z.ZodString, "many">;
    risks: z.ZodArray<z.ZodString, "many">;
}, "strict", z.ZodTypeAny, {
    benefits: string[];
    risks: string[];
}, {
    benefits: string[];
    risks: string[];
}>;
declare const shape: z.ZodObject<{
    profiles: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        values: z.ZodRecord<z.ZodString, z.ZodNumber>;
        fears: z.ZodRecord<z.ZodString, z.ZodNumber>;
        limits: z.ZodArray<z.ZodString, "many">;
    }, "strict", z.ZodTypeAny, {
        values: Record<string, number>;
        fears: Record<string, number>;
        id: string;
        limits: string[];
    }, {
        values: Record<string, number>;
        fears: Record<string, number>;
        id: string;
        limits: string[];
    }>, "many">;
    drives: z.ZodArray<z.ZodObject<{
        benefits: z.ZodArray<z.ZodString, "many">;
        risks: z.ZodArray<z.ZodString, "many">;
    } & {
        id: z.ZodString;
        actor: z.ZodString;
        faction: z.ZodOptional<z.ZodString>;
        at: z.ZodNumber;
        until: z.ZodNumber;
        when: z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>;
        target: z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>;
        commitment: z.ZodOptional<z.ZodObject<{
            thread: z.ZodString;
            milestones: z.ZodArray<z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>, Record<string, string | number | boolean>, Record<string, string | number | boolean>>, "many">;
            withdrawVia: z.ZodOptional<z.ZodString>;
        }, "strict", z.ZodTypeAny, {
            thread: string;
            milestones: Record<string, string | number | boolean>[];
            withdrawVia?: string | undefined;
        }, {
            thread: string;
            milestones: Record<string, string | number | boolean>[];
            withdrawVia?: string | undefined;
        }>>;
        influences: z.ZodOptional<z.ZodArray<z.ZodObject<{
            person: z.ZodString;
            aspect: z.ZodString;
            value: z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>;
            weight: z.ZodNumber;
        }, "strict", z.ZodTypeAny, {
            value: string | number | boolean;
            person: string;
            aspect: string;
            weight: number;
        }, {
            value: string | number | boolean;
            person: string;
            aspect: string;
            weight: number;
        }>, "many">>;
        trust: z.ZodOptional<z.ZodObject<{
            person: z.ZodString;
            min: z.ZodNumber;
        }, "strict", z.ZodTypeAny, {
            person: string;
            min: number;
        }, {
            person: string;
            min: number;
        }>>;
    }, "strict", z.ZodTypeAny, {
        at: number;
        target: Record<string, string | number | boolean>;
        id: string;
        actor: string;
        until: number;
        benefits: string[];
        risks: string[];
        when: Record<string, string | number | boolean>;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        faction?: string | undefined;
        commitment?: {
            thread: string;
            milestones: Record<string, string | number | boolean>[];
            withdrawVia?: string | undefined;
        } | undefined;
        influences?: {
            value: string | number | boolean;
            person: string;
            aspect: string;
            weight: number;
        }[] | undefined;
    }, {
        at: number;
        target: Record<string, string | number | boolean>;
        id: string;
        actor: string;
        until: number;
        benefits: string[];
        risks: string[];
        when: Record<string, string | number | boolean>;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        faction?: string | undefined;
        commitment?: {
            thread: string;
            milestones: Record<string, string | number | boolean>[];
            withdrawVia?: string | undefined;
        } | undefined;
        influences?: {
            value: string | number | boolean;
            person: string;
            aspect: string;
            weight: number;
        }[] | undefined;
    }>, "many">;
}, "strict", z.ZodTypeAny, {
    profiles: {
        values: Record<string, number>;
        fears: Record<string, number>;
        id: string;
        limits: string[];
    }[];
    drives: {
        at: number;
        target: Record<string, string | number | boolean>;
        id: string;
        actor: string;
        until: number;
        benefits: string[];
        risks: string[];
        when: Record<string, string | number | boolean>;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        faction?: string | undefined;
        commitment?: {
            thread: string;
            milestones: Record<string, string | number | boolean>[];
            withdrawVia?: string | undefined;
        } | undefined;
        influences?: {
            value: string | number | boolean;
            person: string;
            aspect: string;
            weight: number;
        }[] | undefined;
    }[];
}, {
    profiles: {
        values: Record<string, number>;
        fears: Record<string, number>;
        id: string;
        limits: string[];
    }[];
    drives: {
        at: number;
        target: Record<string, string | number | boolean>;
        id: string;
        actor: string;
        until: number;
        benefits: string[];
        risks: string[];
        when: Record<string, string | number | boolean>;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        faction?: string | undefined;
        commitment?: {
            thread: string;
            milestones: Record<string, string | number | boolean>[];
            withdrawVia?: string | undefined;
        } | undefined;
        influences?: {
            value: string | number | boolean;
            person: string;
            aspect: string;
            weight: number;
        }[] | undefined;
    }[];
}>;
type Data = z.infer<typeof shape>;
export declare function agencyData(p: SimulationInput): {
    profiles: {
        values: Record<string, number>;
        fears: Record<string, number>;
        id: string;
        limits: string[];
    }[];
    drives: {
        at: number;
        target: Record<string, string | number | boolean>;
        id: string;
        actor: string;
        until: number;
        benefits: string[];
        risks: string[];
        when: Record<string, string | number | boolean>;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        faction?: string | undefined;
        commitment?: {
            thread: string;
            milestones: Record<string, string | number | boolean>[];
            withdrawVia?: string | undefined;
        } | undefined;
        influences?: {
            value: string | number | boolean;
            person: string;
            aspect: string;
            weight: number;
        }[] | undefined;
    }[];
};
export declare function weigh(data: Data, actor: string, faction: string | undefined, terms: z.infer<typeof factors>): Policy;
export declare function drivesAt(view: View, at?: number): {
    event: string | undefined;
    revision?: string | undefined;
    rule?: string | undefined;
    planTrust?: import("../engine/model.js").TrustCheck[] | undefined;
    state: string;
    steps: string[];
    assessment: {
        influences?: {
            source: string;
            person: string;
            aspect: string;
            value: import("../engine/model.js").Value;
            weight: number;
        }[] | undefined;
        gains: Record<string, number>;
        fears: Record<string, number>;
        score: number;
        sources: string[];
    };
    pursuit?: {
        thread: string;
        stage: number;
        total: number;
        target: import("../engine/model.js").Facts;
        previous: string | undefined;
        expected: string | undefined;
    } | undefined;
    score: number;
    checks: import("../engine/model.js").TrustCheck[];
    id: string;
    actor: string;
    policy: {
        commitment?: import("../engine/model.js").Commitment;
        influences?: import("../engine/model.js").Influence[];
        target: Record<string, string | number | boolean>;
        trust: {
            person: string;
            min: number;
        } | undefined;
        gains: Record<string, number>;
        fears: Record<string, number>;
        veto?: string;
        notice?: string;
    };
    when: Record<string, string | number | boolean>;
    until: number;
}[];
export declare const agency: Domain;
export {};
