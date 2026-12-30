import { z } from 'zod';
import type { Library } from '../project/store.js';
export declare const syncAction: z.ZodObject<{
    op: z.ZodLiteral<"sync">;
    sync: z.ZodDiscriminatedUnion<"kind", [z.ZodObject<{
        kind: z.ZodLiteral<"recent">;
    }, "strict", z.ZodTypeAny, {
        kind: "recent";
    }, {
        kind: "recent";
    }>, z.ZodObject<{
        kind: z.ZodLiteral<"subscribe">;
        url: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        kind: "subscribe";
        url: string;
    }, {
        kind: "subscribe";
        url: string;
    }>, z.ZodObject<{
        kind: z.ZodLiteral<"status">;
        book: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        kind: "status";
        book: string;
    }, {
        kind: "status";
        book: string;
    }>, z.ZodObject<{
        kind: z.ZodLiteral<"check">;
        book: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        kind: "check";
        book: string;
    }, {
        kind: "check";
        book: string;
    }>, z.ZodObject<{
        kind: z.ZodLiteral<"disconnect">;
        book: z.ZodString;
        tip: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        kind: "disconnect";
        book: string;
        tip: string;
    }, {
        kind: "disconnect";
        book: string;
        tip: string;
    }>, z.ZodObject<{
        url: z.ZodString;
        tip: z.ZodOptional<z.ZodString>;
        book: z.ZodString;
        request: z.ZodString;
        kind: z.ZodLiteral<"publish">;
    }, "strict", z.ZodTypeAny, {
        kind: "publish";
        request: string;
        url: string;
        book: string;
        tip?: string | undefined;
    }, {
        kind: "publish";
        request: string;
        url: string;
        book: string;
        tip?: string | undefined;
    }>, z.ZodObject<{
        kind: z.ZodLiteral<"subscribeBranch">;
        url: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        kind: "subscribeBranch";
        url: string;
    }, {
        kind: "subscribeBranch";
        url: string;
    }>, z.ZodObject<{
        kind: z.ZodLiteral<"cancelBranch">;
        token: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        kind: "cancelBranch";
        token: string;
    }, {
        kind: "cancelBranch";
        token: string;
    }>, z.ZodObject<{
        url: z.ZodString;
        push: z.ZodBoolean;
        cursor: z.ZodString;
        book: z.ZodString;
        request: z.ZodString;
        kind: z.ZodLiteral<"branch">;
    }, "strict", z.ZodTypeAny, {
        push: boolean;
        kind: "branch";
        request: string;
        url: string;
        book: string;
        cursor: string;
    }, {
        push: boolean;
        kind: "branch";
        request: string;
        url: string;
        book: string;
        cursor: string;
    }>, z.ZodObject<{
        book: z.ZodString;
        request: z.ZodString;
        kind: z.ZodLiteral<"disconnectBranch">;
    }, "strict", z.ZodTypeAny, {
        kind: "disconnectBranch";
        request: string;
        book: string;
    }, {
        kind: "disconnectBranch";
        request: string;
        book: string;
    }>]>;
}, "strict", z.ZodTypeAny, {
    op: "sync";
    sync: {
        kind: "recent";
    } | {
        kind: "subscribe";
        url: string;
    } | {
        kind: "status";
        book: string;
    } | {
        kind: "check";
        book: string;
    } | {
        kind: "disconnect";
        book: string;
        tip: string;
    } | {
        kind: "publish";
        request: string;
        url: string;
        book: string;
        tip?: string | undefined;
    } | {
        kind: "subscribeBranch";
        url: string;
    } | {
        kind: "cancelBranch";
        token: string;
    } | {
        push: boolean;
        kind: "branch";
        request: string;
        url: string;
        book: string;
        cursor: string;
    } | {
        kind: "disconnectBranch";
        request: string;
        book: string;
    };
}, {
    op: "sync";
    sync: {
        kind: "recent";
    } | {
        kind: "subscribe";
        url: string;
    } | {
        kind: "status";
        book: string;
    } | {
        kind: "check";
        book: string;
    } | {
        kind: "disconnect";
        book: string;
        tip: string;
    } | {
        kind: "publish";
        request: string;
        url: string;
        book: string;
        tip?: string | undefined;
    } | {
        kind: "subscribeBranch";
        url: string;
    } | {
        kind: "cancelBranch";
        token: string;
    } | {
        push: boolean;
        kind: "branch";
        request: string;
        url: string;
        book: string;
        cursor: string;
    } | {
        kind: "disconnectBranch";
        request: string;
        book: string;
    };
}>;
export declare function sync(db: Library, session: string, a: z.infer<typeof syncAction>['sync']): Promise<{
    branch: string;
    commit: string;
    link: string;
    pushed: boolean;
    integrated: boolean | "" | undefined;
} | {
    tip: string;
    changed: boolean;
} | {
    disconnected: boolean;
} | {
    url: string;
    tip: string;
    unchanged: boolean;
} | {
    url: string;
    tip: string;
    unchanged?: undefined;
} | {
    recent: string[];
    link?: undefined;
    cancelled?: undefined;
} | {
    link: import("../project/subscriptions.js").Subscription | undefined;
    recent?: undefined;
    cancelled?: undefined;
} | {
    link: {
        url: string;
        tip: string;
    };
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
    recent?: undefined;
    cancelled?: undefined;
} | {
    cancelled: boolean;
    recent?: undefined;
    link?: undefined;
}>;
