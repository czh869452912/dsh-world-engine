import { z } from 'zod';
import type { Library } from '../project/store.js';
export declare const writingSource: z.ZodObject<{
    request: z.ZodString;
    work: z.ZodDefault<z.ZodString>;
    unit: z.ZodString;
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
}, "strict", z.ZodTypeAny, {
    unit: string;
    work: string;
    request: string;
    draft?: {
        step: number;
        task: string;
    } | undefined;
}, {
    unit: string;
    request: string;
    draft?: {
        step: number;
        task: string;
    } | undefined;
    work?: string | undefined;
}>;
type Source = z.infer<typeof writingSource>;
export declare function writingScope(book: string, target: Source): string;
export declare function previewWriting(db: Library, book: string, target: Source): {
    brief: {
        scene: import("../services/outputs.js").VisibleScene;
        instructions: string;
        format: string;
    };
    token: string;
    allowed: boolean;
    base: number;
};
export declare function approveWriting(db: Library, session: string, book: string, target: Source, token: string, allow: boolean): {
    allowed: boolean;
};
export {};
