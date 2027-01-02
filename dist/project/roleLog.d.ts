import { z } from 'zod';
export declare const draftRoleLimit = 6;
export declare const roleLimits: {
    step: string;
    draft: string;
    operations: string;
    receipts: string;
    menu: string;
    input: string;
};
export type RoleLimit = keyof typeof roleLimits;
export declare const roleLog: z.ZodObject<{
    more: z.ZodBoolean;
    limits: z.ZodOptional<z.ZodArray<z.ZodEnum<["step", "draft", "operations", "receipts", "menu", "input"]>, "many">>;
    rows: z.ZodArray<z.ZodObject<{
        actor: z.ZodString;
        source: z.ZodString;
        via: z.ZodString;
        index: z.ZodNumber;
        at: z.ZodNumber;
        delivered: z.ZodNumber;
        basis: z.ZodString;
        choices: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>>;
        contextVersion: z.ZodOptional<z.ZodLiteral<2>>;
        state: z.ZodEnum<["selected", "wait", "review", "unavailable", "conflict"]>;
        rule: z.ZodOptional<z.ZodString>;
        goal: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
        at: number;
        actor: string;
        state: "conflict" | "selected" | "review" | "wait" | "unavailable";
        source: string;
        delivered: number;
        via: string;
        index: number;
        basis: string;
        rule?: string | undefined;
        goal?: string | undefined;
        choices?: string[] | undefined;
        contextVersion?: 2 | undefined;
    }, {
        at: number;
        actor: string;
        state: "conflict" | "selected" | "review" | "wait" | "unavailable";
        source: string;
        delivered: number;
        via: string;
        index: number;
        basis: string;
        rule?: string | undefined;
        goal?: string | undefined;
        choices?: string[] | undefined;
        contextVersion?: 2 | undefined;
    }>, "many">;
}, "strict", z.ZodTypeAny, {
    rows: {
        at: number;
        actor: string;
        state: "conflict" | "selected" | "review" | "wait" | "unavailable";
        source: string;
        delivered: number;
        via: string;
        index: number;
        basis: string;
        rule?: string | undefined;
        goal?: string | undefined;
        choices?: string[] | undefined;
        contextVersion?: 2 | undefined;
    }[];
    more: boolean;
    limits?: ("step" | "draft" | "operations" | "receipts" | "menu" | "input")[] | undefined;
}, {
    rows: {
        at: number;
        actor: string;
        state: "conflict" | "selected" | "review" | "wait" | "unavailable";
        source: string;
        delivered: number;
        via: string;
        index: number;
        basis: string;
        rule?: string | undefined;
        goal?: string | undefined;
        choices?: string[] | undefined;
        contextVersion?: 2 | undefined;
    }[];
    more: boolean;
    limits?: ("step" | "draft" | "operations" | "receipts" | "menu" | "input")[] | undefined;
}>;
export type RoleLog = z.infer<typeof roleLog>;
