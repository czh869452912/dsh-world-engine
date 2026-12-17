import { z } from 'zod';
import { type View, type Edge } from './graph.js';
export declare const filters: z.ZodObject<{
    query: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodString>;
    state: z.ZodOptional<z.ZodString>;
    at: z.ZodOptional<z.ZodNumber>;
    offset: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    from: z.ZodOptional<z.ZodString>;
    to: z.ZodOptional<z.ZodString>;
    edges: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    direction: z.ZodDefault<z.ZodEnum<["in", "out", "both"]>>;
    depth: z.ZodDefault<z.ZodNumber>;
    belief: z.ZodOptional<z.ZodObject<{
        key: z.ZodString;
        state: z.ZodEnum<["unknown", "believed", "mistaken", "correct"]>;
        value: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean]>>;
    }, "strict", z.ZodTypeAny, {
        key: string;
        state: "unknown" | "believed" | "mistaken" | "correct";
        value?: string | number | boolean | undefined;
    }, {
        key: string;
        state: "unknown" | "believed" | "mistaken" | "correct";
        value?: string | number | boolean | undefined;
    }>>;
}, "strict", z.ZodTypeAny, {
    offset: number;
    limit: number;
    direction: "in" | "out" | "both";
    depth: number;
    at?: number | undefined;
    type?: string | undefined;
    from?: string | undefined;
    to?: string | undefined;
    belief?: {
        key: string;
        state: "unknown" | "believed" | "mistaken" | "correct";
        value?: string | number | boolean | undefined;
    } | undefined;
    state?: string | undefined;
    query?: string | undefined;
    edges?: string[] | undefined;
}, {
    at?: number | undefined;
    type?: string | undefined;
    from?: string | undefined;
    to?: string | undefined;
    belief?: {
        key: string;
        state: "unknown" | "believed" | "mistaken" | "correct";
        value?: string | number | boolean | undefined;
    } | undefined;
    state?: string | undefined;
    query?: string | undefined;
    offset?: number | undefined;
    limit?: number | undefined;
    edges?: string[] | undefined;
    direction?: "in" | "out" | "both" | undefined;
    depth?: number | undefined;
}>;
export declare function query(view: View, input: unknown, registry?: import("../services/registry.js").Registry, includeTypes?: boolean): {
    results: {
        summary: string;
        match: string | undefined;
        path: Edge[] | undefined;
        ref: string;
        title: string;
        type: string;
        state: string | undefined;
        at: number | undefined;
    }[];
    truncated: boolean;
    nextOffset: number | null;
    types?: string[] | undefined;
    at: number;
};
export declare function readNodes(view: View, refs: string[], at?: number, offset?: number, fields?: string[], registry?: import("../services/registry.js").Registry): ({
    ref: string;
    missing: boolean;
} | {
    edges: Edge[];
    degree: number;
    json: string;
    nextOffset: number | null;
    ref: string;
    title: string;
    type: string;
    state: string | undefined;
    at: number | undefined;
    summary: string;
    missing?: undefined;
} | {
    edges: Edge[];
    degree: number;
    data: unknown;
    ref: string;
    title: string;
    type: string;
    state: string | undefined;
    at: number | undefined;
    summary: string;
    missing?: undefined;
})[];
