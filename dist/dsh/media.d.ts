import { z } from 'zod';
import type { Library } from '../project/store.js';
export declare const importMedia: z.ZodObject<{
    op: z.ZodLiteral<"importMedia">;
    book: z.ZodString;
    source: z.ZodString;
    ref: z.ZodString;
    name: z.ZodString;
    credit: z.ZodString;
    target: z.ZodString;
    mediaId: z.ZodOptional<z.ZodString>;
    mime: z.ZodString;
    data: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    source: string;
    target: string;
    data: string;
    credit: string;
    mime: string;
    book: string;
    ref: string;
    op: "importMedia";
    mediaId?: string | undefined;
}, {
    name: string;
    source: string;
    target: string;
    data: string;
    credit: string;
    mime: string;
    book: string;
    ref: string;
    op: "importMedia";
    mediaId?: string | undefined;
}>;
export declare const previewMedia: z.ZodObject<{
    op: z.ZodLiteral<"previewMedia">;
    book: z.ZodString;
    request: z.ZodString;
    asset: z.ZodString;
}, "strip", z.ZodTypeAny, {
    asset: string;
    book: string;
    request: string;
    op: "previewMedia";
}, {
    asset: string;
    book: string;
    request: string;
    op: "previewMedia";
}>;
export declare function proposeMedia(db: Library, session: string, a: z.infer<typeof importMedia>): {
    request: string;
};
export declare function readMedia(db: Library, a: z.infer<typeof previewMedia>): {
    mime: string;
    data: string;
};
