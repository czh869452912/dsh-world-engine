import { z } from 'zod';
export declare const authorSettings: z.ZodObject<{
    offstage: z.ZodOptional<z.ZodBoolean>;
    complete: z.ZodOptional<z.ZodBoolean>;
    follow: z.ZodBoolean;
    perspective: z.ZodEnum<["character", "external", "narrator", "global"]>;
    actor: z.ZodOptional<z.ZodString>;
    primary: z.ZodOptional<z.ZodString>;
    views: z.ZodOptional<z.ZodArray<z.ZodObject<{
        work: z.ZodString;
        title: z.ZodOptional<z.ZodString>;
        perspective: z.ZodEnum<["character", "external", "narrator", "global"]>;
        actor: z.ZodOptional<z.ZodString>;
        isolated: z.ZodOptional<z.ZodBoolean>;
        paused: z.ZodOptional<z.ZodBoolean>;
        includeSide: z.ZodOptional<z.ZodBoolean>;
        voice: z.ZodOptional<z.ZodString>;
        references: z.ZodOptional<z.ZodArray<z.ZodObject<{
            ref: z.ZodString;
            field: z.ZodOptional<z.ZodString>;
            related: z.ZodOptional<z.ZodLiteral<true>>;
            from: z.ZodNumber;
            until: z.ZodOptional<z.ZodNumber>;
            stamp: z.ZodOptional<z.ZodString>;
        }, "strict", z.ZodTypeAny, {
            from: number;
            ref: string;
            until?: number | undefined;
            field?: string | undefined;
            stamp?: string | undefined;
            related?: true | undefined;
        }, {
            from: number;
            ref: string;
            until?: number | undefined;
            field?: string | undefined;
            stamp?: string | undefined;
            related?: true | undefined;
        }>, "many">>;
        range: z.ZodOptional<z.ZodLiteral<"new">>;
        since: z.ZodOptional<z.ZodNumber>;
    }, "strict", z.ZodTypeAny, {
        work: string;
        perspective: "character" | "narrator" | "external" | "global";
        actor?: string | undefined;
        paused?: boolean | undefined;
        title?: string | undefined;
        voice?: string | undefined;
        isolated?: boolean | undefined;
        includeSide?: boolean | undefined;
        references?: {
            from: number;
            ref: string;
            until?: number | undefined;
            field?: string | undefined;
            stamp?: string | undefined;
            related?: true | undefined;
        }[] | undefined;
        range?: "new" | undefined;
        since?: number | undefined;
    }, {
        work: string;
        perspective: "character" | "narrator" | "external" | "global";
        actor?: string | undefined;
        paused?: boolean | undefined;
        title?: string | undefined;
        voice?: string | undefined;
        isolated?: boolean | undefined;
        includeSide?: boolean | undefined;
        references?: {
            from: number;
            ref: string;
            until?: number | undefined;
            field?: string | undefined;
            stamp?: string | undefined;
            related?: true | undefined;
        }[] | undefined;
        range?: "new" | undefined;
        since?: number | undefined;
    }>, "many">>;
}, "strict", z.ZodTypeAny, {
    follow: boolean;
    perspective: "character" | "narrator" | "external" | "global";
    actor?: string | undefined;
    offstage?: boolean | undefined;
    complete?: boolean | undefined;
    primary?: string | undefined;
    views?: {
        work: string;
        perspective: "character" | "narrator" | "external" | "global";
        actor?: string | undefined;
        paused?: boolean | undefined;
        title?: string | undefined;
        voice?: string | undefined;
        isolated?: boolean | undefined;
        includeSide?: boolean | undefined;
        references?: {
            from: number;
            ref: string;
            until?: number | undefined;
            field?: string | undefined;
            stamp?: string | undefined;
            related?: true | undefined;
        }[] | undefined;
        range?: "new" | undefined;
        since?: number | undefined;
    }[] | undefined;
}, {
    follow: boolean;
    perspective: "character" | "narrator" | "external" | "global";
    actor?: string | undefined;
    offstage?: boolean | undefined;
    complete?: boolean | undefined;
    primary?: string | undefined;
    views?: {
        work: string;
        perspective: "character" | "narrator" | "external" | "global";
        actor?: string | undefined;
        paused?: boolean | undefined;
        title?: string | undefined;
        voice?: string | undefined;
        isolated?: boolean | undefined;
        includeSide?: boolean | undefined;
        references?: {
            from: number;
            ref: string;
            until?: number | undefined;
            field?: string | undefined;
            stamp?: string | undefined;
            related?: true | undefined;
        }[] | undefined;
        range?: "new" | undefined;
        since?: number | undefined;
    }[] | undefined;
}>;
