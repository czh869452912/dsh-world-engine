import { z } from 'zod';
import type { Library } from '../project/store.js';
import type { Subscription } from '../project/subscriptions.js';
export declare const projectFile: z.ZodObject<{
    op: z.ZodLiteral<"projectFile">;
    transfer: z.ZodDiscriminatedUnion<"kind", [z.ZodObject<{
        kind: z.ZodLiteral<"export">;
        book: z.ZodString;
        request: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        kind: "export";
        request: string;
        book: string;
    }, {
        kind: "export";
        request: string;
        book: string;
    }>, z.ZodObject<{
        kind: z.ZodLiteral<"read">;
        token: z.ZodString;
        offset: z.ZodNumber;
    }, "strict", z.ZodTypeAny, {
        kind: "read";
        offset: number;
        token: string;
    }, {
        kind: "read";
        offset: number;
        token: string;
    }>, z.ZodObject<{
        kind: z.ZodLiteral<"upload">;
        token: z.ZodOptional<z.ZodString>;
        offset: z.ZodNumber;
        size: z.ZodNumber;
        data: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        kind: "upload";
        data: string;
        size: number;
        offset: number;
        token?: string | undefined;
    }, {
        kind: "upload";
        data: string;
        size: number;
        offset: number;
        token?: string | undefined;
    }>, z.ZodObject<{
        kind: z.ZodLiteral<"cancel">;
        token: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        kind: "cancel";
        token: string;
    }, {
        kind: "cancel";
        token: string;
    }>]>;
}, "strict", z.ZodTypeAny, {
    op: "projectFile";
    transfer: {
        kind: "export";
        request: string;
        book: string;
    } | {
        kind: "read";
        offset: number;
        token: string;
    } | {
        kind: "upload";
        data: string;
        size: number;
        offset: number;
        token?: string | undefined;
    } | {
        kind: "cancel";
        token: string;
    };
}, {
    op: "projectFile";
    transfer: {
        kind: "export";
        request: string;
        book: string;
    } | {
        kind: "read";
        offset: number;
        token: string;
    } | {
        kind: "upload";
        data: string;
        size: number;
        offset: number;
        token?: string | undefined;
    } | {
        kind: "cancel";
        token: string;
    };
}>;
export declare const projectImport: z.ZodObject<{
    op: z.ZodLiteral<"projectImport">;
    token: z.ZodString;
    title: z.ZodString;
}, "strict", z.ZodTypeAny, {
    title: string;
    op: "projectImport";
    token: string;
}, {
    title: string;
    op: "projectImport";
    token: string;
}>;
export declare function transferProject(db: Library, session: string, action: z.infer<typeof projectFile>['transfer']): {
    data: string;
    offset: number;
    size: number;
} | {
    title: string;
    token: `${string}-${string}-${string}-${string}-${string}` | undefined;
    data: string;
    offset: number;
    size: number;
    cancelled?: undefined;
    preview?: undefined;
} | {
    cancelled: boolean;
    token?: undefined;
    offset?: undefined;
    preview?: undefined;
    title?: undefined;
} | {
    token: string;
    offset: number;
    cancelled?: undefined;
    preview?: undefined;
    title?: undefined;
} | {
    token: string;
    offset: number;
    preview: {
        media: number;
        settings: boolean;
        sources?: {
            source: string;
            version: string;
        }[] | undefined;
        moreSources?: boolean | undefined;
        title: string;
        exportedAt: string;
        world: string;
        branch: string;
        revision: number;
        entities: number;
        beats: number;
        works: number;
        passages: number;
        lines: number;
        accepted: number;
        pending: number;
        rejected: number;
        tasks: number;
        steps: number;
    };
    title: string;
    cancelled?: undefined;
};
export declare function stageProject(db: Library, session: string, file: Buffer, link?: Subscription): {
    preview: {
        media: number;
        settings: boolean;
        sources?: {
            source: string;
            version: string;
        }[] | undefined;
        moreSources?: boolean | undefined;
        title: string;
        exportedAt: string;
        world: string;
        branch: string;
        revision: number;
        entities: number;
        beats: number;
        works: number;
        passages: number;
        lines: number;
        accepted: number;
        pending: number;
        rejected: number;
        tasks: number;
        steps: number;
    };
    token: `${string}-${string}-${string}-${string}-${string}`;
    title: string;
};
export declare function confirmProject(db: Library, session: string, action: z.infer<typeof projectImport>): void;
