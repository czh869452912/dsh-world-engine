import { z } from 'zod';
import { type View, type Edge } from './graph.js';
export declare const filters: z.ZodObject<{
    query: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodString>;
    types: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    refs: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    actor: z.ZodOptional<z.ZodString>;
    fields: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    where: z.ZodOptional<z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean]>>, Record<string, string | number | boolean>, Record<string, string | number | boolean>>>;
    start: z.ZodOptional<z.ZodNumber>;
    end: z.ZodOptional<z.ZodNumber>;
    sort: z.ZodDefault<z.ZodEnum<["relevance", "time", "title", "ref"]>>;
    order: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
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
    sort: "title" | "ref" | "time" | "relevance";
    order: "desc" | "asc";
    direction: "both" | "in" | "out";
    limit: number;
    offset: number;
    depth: number;
    at?: number | undefined;
    actor?: string | undefined;
    state?: string | undefined;
    belief?: {
        key: string;
        state: "unknown" | "believed" | "mistaken" | "correct";
        value?: string | number | boolean | undefined;
    } | undefined;
    from?: string | undefined;
    type?: string | undefined;
    refs?: string[] | undefined;
    to?: string | undefined;
    end?: number | undefined;
    start?: number | undefined;
    query?: string | undefined;
    fields?: string[] | undefined;
    edges?: string[] | undefined;
    types?: string[] | undefined;
    where?: Record<string, string | number | boolean> | undefined;
}, {
    sort?: "title" | "ref" | "time" | "relevance" | undefined;
    at?: number | undefined;
    actor?: string | undefined;
    state?: string | undefined;
    belief?: {
        key: string;
        state: "unknown" | "believed" | "mistaken" | "correct";
        value?: string | number | boolean | undefined;
    } | undefined;
    from?: string | undefined;
    type?: string | undefined;
    refs?: string[] | undefined;
    to?: string | undefined;
    end?: number | undefined;
    start?: number | undefined;
    order?: "desc" | "asc" | undefined;
    direction?: "both" | "in" | "out" | undefined;
    limit?: number | undefined;
    offset?: number | undefined;
    query?: string | undefined;
    fields?: string[] | undefined;
    edges?: string[] | undefined;
    types?: string[] | undefined;
    where?: Record<string, string | number | boolean> | undefined;
    depth?: number | undefined;
}>;
export declare function query(view: View, input: unknown, registry?: import("../services/registry.js").Registry, includeTypes?: boolean, dossiers?: 'all' | 'incomplete', prior?: View): {
    results: any[];
    truncated: boolean;
    nextOffset: number | null;
    types?: string[] | undefined;
    incomplete?: number | undefined;
    at: number;
    total: number;
};
export declare function readNodes(view: View, refs: string[], at?: number, offset?: number, fields?: string[], registry?: import("../services/registry.js").Registry, edgeOffset?: number, actor?: string, include?: string[]): ({
    ref: string;
    missing: boolean;
} | {
    degree: number;
    nextEdgeOffset?: number | undefined;
    edges: Edge[];
    json: string;
    nextOffset: number | null;
    neighbors?: {
        nextQuery?: {
            offset: number;
            from: string;
            types: string[];
            at: number;
            sort: string;
            order: string;
            limit: number;
        } | undefined;
        total: number;
        results: any[];
        truncated: boolean;
    } | undefined;
    ref: string;
    title: string;
    type: string;
    state: string | undefined;
    at: number | undefined;
    summary: string;
    missing?: undefined;
} | {
    degree: number;
    nextEdgeOffset?: number | undefined;
    edges: Edge[];
    data: unknown;
    neighbors?: {
        nextQuery?: {
            offset: number;
            from: string;
            types: string[];
            at: number;
            sort: string;
            order: string;
            limit: number;
        } | undefined;
        total: number;
        results: any[];
        truncated: boolean;
    } | undefined;
    ref: string;
    title: string;
    type: string;
    state: string | undefined;
    at: number | undefined;
    summary: string;
    missing?: undefined;
})[];
