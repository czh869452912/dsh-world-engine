import { z } from 'zod';
import type { Context } from '@deepseek-ai/cordis';
import type { Library } from '../project/store.js';
declare const binding: z.ZodObject<{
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
} & {
    session: z.ZodString;
}, "strict", z.ZodTypeAny, {
    unit: string;
    work: string;
    request: string;
    session: string;
    draft?: {
        step: number;
        task: string;
    } | undefined;
}, {
    unit: string;
    request: string;
    session: string;
    draft?: {
        step: number;
        task: string;
    } | undefined;
    work?: string | undefined;
}>;
export type WriterBinding = z.input<typeof binding>;
/** Trusted fixed-book configuration for a clean, separate DSH context.
 * The host must not install author tools or pass earlier author messages to it. */
export declare function registerWriter(ctx: Context, db: Library, book: string, config: WriterBinding): void;
export {};
