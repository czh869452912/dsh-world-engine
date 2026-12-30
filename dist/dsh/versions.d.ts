import { z } from 'zod';
import type { Library } from '../project/store.js';
export declare const versionAction: z.ZodObject<{
    op: z.ZodLiteral<"versions">;
    version: z.ZodDiscriminatedUnion<"kind", [z.ZodObject<{
        kind: z.ZodLiteral<"catalog">;
    }, "strict", z.ZodTypeAny, {
        kind: "catalog";
    }, {
        kind: "catalog";
    }>, z.ZodObject<{
        kind: z.ZodLiteral<"history">;
        repository: z.ZodString;
        branch: z.ZodEffects<z.ZodString, string, string>;
        tip: z.ZodString;
        token: z.ZodOptional<z.ZodString>;
        offset: z.ZodOptional<z.ZodNumber>;
    }, "strict", z.ZodTypeAny, {
        kind: "history";
        branch: string;
        repository: string;
        tip: string;
        offset?: number | undefined;
        token?: string | undefined;
    }, {
        kind: "history";
        branch: string;
        repository: string;
        tip: string;
        offset?: number | undefined;
        token?: string | undefined;
    }>, z.ZodObject<{
        repository: z.ZodString;
        branch: z.ZodEffects<z.ZodString, string, string>;
        commit: z.ZodString;
        tip: z.ZodOptional<z.ZodString>;
        token: z.ZodOptional<z.ZodString>;
        kind: z.ZodLiteral<"inspect">;
    }, "strict", z.ZodTypeAny, {
        kind: "inspect";
        branch: string;
        commit: string;
        repository: string;
        tip?: string | undefined;
        token?: string | undefined;
    }, {
        kind: "inspect";
        branch: string;
        commit: string;
        repository: string;
        tip?: string | undefined;
        token?: string | undefined;
    }>, z.ZodObject<{
        book: z.ZodString;
        request: z.ZodString;
        kind: z.ZodLiteral<"status">;
    }, "strict", z.ZodTypeAny, {
        kind: "status";
        request: string;
        book: string;
    }, {
        kind: "status";
        request: string;
        book: string;
    }>, z.ZodObject<{
        message: z.ZodOptional<z.ZodString>;
        book: z.ZodString;
        request: z.ZodString;
        kind: z.ZodLiteral<"save">;
    }, "strict", z.ZodTypeAny, {
        kind: "save";
        request: string;
        book: string;
        message?: string | undefined;
    }, {
        kind: "save";
        request: string;
        book: string;
        message?: string | undefined;
    }>, z.ZodObject<{
        name: z.ZodEffects<z.ZodString, string, string>;
        draft: z.ZodOptional<z.ZodObject<{
            task: z.ZodString;
            step: z.ZodNumber;
        }, "strict", z.ZodTypeAny, {
            step: number;
            task: string;
        }, {
            step: number;
            task: string;
        }>>;
        book: z.ZodString;
        request: z.ZodString;
        kind: z.ZodLiteral<"fork">;
    }, "strict", z.ZodTypeAny, {
        name: string;
        kind: "fork";
        request: string;
        book: string;
        draft?: {
            step: number;
            task: string;
        } | undefined;
    }, {
        name: string;
        kind: "fork";
        request: string;
        book: string;
        draft?: {
            step: number;
            task: string;
        } | undefined;
    }>, z.ZodObject<{
        branch: z.ZodEffects<z.ZodString, string, string>;
        commit: z.ZodString;
        choices: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodEnum<["local", "incoming"]>>>;
        book: z.ZodString;
        request: z.ZodString;
        kind: z.ZodLiteral<"compare">;
    }, "strict", z.ZodTypeAny, {
        kind: "compare";
        branch: string;
        request: string;
        commit: string;
        book: string;
        choices?: Record<string, "local" | "incoming"> | undefined;
    }, {
        kind: "compare";
        branch: string;
        request: string;
        commit: string;
        book: string;
        choices?: Record<string, "local" | "incoming"> | undefined;
    }>, z.ZodObject<{
        branch: z.ZodEffects<z.ZodString, string, string>;
        commit: z.ZodString;
        stamp: z.ZodString;
        key: z.ZodString;
        page: z.ZodNumber;
        book: z.ZodString;
        request: z.ZodString;
        kind: z.ZodLiteral<"conflict">;
    }, "strict", z.ZodTypeAny, {
        key: string;
        kind: "conflict";
        branch: string;
        request: string;
        page: number;
        stamp: string;
        commit: string;
        book: string;
    }, {
        key: string;
        kind: "conflict";
        branch: string;
        request: string;
        page: number;
        stamp: string;
        commit: string;
        book: string;
    }>, z.ZodObject<{
        proof: z.ZodString;
        branch: z.ZodEffects<z.ZodString, string, string>;
        commit: z.ZodString;
        choices: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodEnum<["local", "incoming"]>>>;
        book: z.ZodString;
        request: z.ZodString;
        kind: z.ZodLiteral<"propose">;
    }, "strict", z.ZodTypeAny, {
        kind: "propose";
        branch: string;
        request: string;
        commit: string;
        book: string;
        proof: string;
        choices?: Record<string, "local" | "incoming"> | undefined;
    }, {
        kind: "propose";
        branch: string;
        request: string;
        commit: string;
        book: string;
        proof: string;
        choices?: Record<string, "local" | "incoming"> | undefined;
    }>]>;
}, "strict", z.ZodTypeAny, {
    version: {
        kind: "catalog";
    } | {
        kind: "history";
        branch: string;
        repository: string;
        tip: string;
        offset?: number | undefined;
        token?: string | undefined;
    } | {
        kind: "inspect";
        branch: string;
        commit: string;
        repository: string;
        tip?: string | undefined;
        token?: string | undefined;
    } | {
        kind: "status";
        request: string;
        book: string;
    } | {
        kind: "save";
        request: string;
        book: string;
        message?: string | undefined;
    } | {
        name: string;
        kind: "fork";
        request: string;
        book: string;
        draft?: {
            step: number;
            task: string;
        } | undefined;
    } | {
        kind: "compare";
        branch: string;
        request: string;
        commit: string;
        book: string;
        choices?: Record<string, "local" | "incoming"> | undefined;
    } | {
        key: string;
        kind: "conflict";
        branch: string;
        request: string;
        page: number;
        stamp: string;
        commit: string;
        book: string;
    } | {
        kind: "propose";
        branch: string;
        request: string;
        commit: string;
        book: string;
        proof: string;
        choices?: Record<string, "local" | "incoming"> | undefined;
    };
    op: "versions";
}, {
    version: {
        kind: "catalog";
    } | {
        kind: "history";
        branch: string;
        repository: string;
        tip: string;
        offset?: number | undefined;
        token?: string | undefined;
    } | {
        kind: "inspect";
        branch: string;
        commit: string;
        repository: string;
        tip?: string | undefined;
        token?: string | undefined;
    } | {
        kind: "status";
        request: string;
        book: string;
    } | {
        kind: "save";
        request: string;
        book: string;
        message?: string | undefined;
    } | {
        name: string;
        kind: "fork";
        request: string;
        book: string;
        draft?: {
            step: number;
            task: string;
        } | undefined;
    } | {
        kind: "compare";
        branch: string;
        request: string;
        commit: string;
        book: string;
        choices?: Record<string, "local" | "incoming"> | undefined;
    } | {
        key: string;
        kind: "conflict";
        branch: string;
        request: string;
        page: number;
        stamp: string;
        commit: string;
        book: string;
    } | {
        kind: "propose";
        branch: string;
        request: string;
        commit: string;
        book: string;
        proof: string;
        choices?: Record<string, "local" | "incoming"> | undefined;
    };
    op: "versions";
}>;
export declare const versionOpen: z.ZodObject<{
    localBranch: z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>;
    title: z.ZodOptional<z.ZodString>;
    repository: z.ZodString;
    branch: z.ZodEffects<z.ZodString, string, string>;
    commit: z.ZodString;
    tip: z.ZodOptional<z.ZodString>;
    token: z.ZodOptional<z.ZodString>;
    op: z.ZodLiteral<"versionOpen">;
}, "strict", z.ZodTypeAny, {
    branch: string;
    op: "versionOpen";
    commit: string;
    repository: string;
    title?: string | undefined;
    tip?: string | undefined;
    token?: string | undefined;
    localBranch?: string | undefined;
}, {
    branch: string;
    op: "versionOpen";
    commit: string;
    repository: string;
    title?: string | undefined;
    tip?: string | undefined;
    token?: string | undefined;
    localBranch?: string | undefined;
}>;
export declare function versions(db: Library, session: string, a: z.infer<typeof versionAction>['version']): {
    pages: number;
    base: {
        content: string;
        pages: number;
    } | undefined;
    local: {
        content: string;
        pages: number;
    } | undefined;
    incoming: {
        content: string;
        pages: number;
    } | undefined;
    key: string;
    page: number;
} | {
    rows: {
        commit: string;
        time: number | undefined;
        message: string;
    }[];
    nextOffset: number | null;
} | {
    branch: string;
    commit: string;
} | {
    canPropose: boolean;
    conflicts: {
        localImpact: 0 | {
            count: number;
            items: string[];
        } | undefined;
        incomingImpact: 0 | {
            count: number;
            items: string[];
        } | undefined;
        key: string;
        path: string[];
        choice?: "local" | "incoming";
        field: string[];
        offset: number;
        base: string | undefined;
        local: string | undefined;
        incoming: string | undefined;
        marks: {
            local: {
                start: number;
                end: number;
            } | undefined;
            incoming: {
                start: number;
                end: number;
            } | undefined;
        };
        change: string;
    }[];
    unresolved: number;
    changes: string[][];
    total: number;
    detail?: {
        pages: number;
        base: {
            content: string;
            pages: number;
        } | undefined;
        local: {
            content: string;
            pages: number;
        } | undefined;
        incoming: {
            content: string;
            pages: number;
        } | undefined;
        key: string;
        page: number;
    } | undefined;
    stamp: string;
    proof: string;
    book: string;
    repository: string;
    branch: string;
    cursor: string;
    target: string;
    source: string;
    incoming: string;
    ancestor: string;
    baseRequest: string;
    checker: string;
} | {
    request: string;
} | {
    repositories: ({
        repository: string;
        title: string | undefined;
        branches: import("../project/gitRepository.js").Branch[];
        unavailable?: undefined;
    } | {
        repository: string;
        branches: never[];
        unavailable: boolean;
        title?: undefined;
    })[];
};
