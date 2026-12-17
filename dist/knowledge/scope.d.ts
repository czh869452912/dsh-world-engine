import { z } from 'zod';
import type { Library } from '../project/store.js';
export declare const observation: z.ZodObject<{
    request: z.ZodString;
    at: z.ZodNumber;
    cut: z.ZodNumber;
    mode: z.ZodEnum<["reader", "author", "character"]>;
    actor: z.ZodOptional<z.ZodString>;
    query: z.ZodOptional<z.ZodString>;
}, "strict", z.ZodTypeAny, {
    at: number;
    request: string;
    cut: number;
    mode: "author" | "character" | "reader";
    actor?: string | undefined;
    query?: string | undefined;
}, {
    at: number;
    request: string;
    cut: number;
    mode: "author" | "character" | "reader";
    actor?: string | undefined;
    query?: string | undefined;
}>;
export declare function scopedRead(db: Library, book: string, input: unknown): {
    passages: {
        number: number;
        chapter: string | undefined;
        text: string;
        at: number;
    }[];
    line: string;
    revision: number;
    at: number;
    cut: number;
    mode: "author" | "character" | "reader";
} | {
    actor: string;
    mind: {
        beliefs: {
            [k: string]: import("../engine/model.js").Value;
        };
        trust: {
            person: string;
            score: number;
        }[];
        memories: {
            trust?: {
                person: string;
                delta: number;
            } | undefined;
            attitude?: {
                person: string;
                aspects: {
                    [x: string]: import("../engine/model.js").Value;
                };
            } | undefined;
            note: string;
            at: number;
            via: string;
        }[];
        relations?: {
            person: string;
            aspect: string;
            value: string | number | boolean;
            at: number;
        }[] | undefined;
    };
    observations: {
        fragment?: import("../engine/model.js").Fragment | undefined;
        memory?: {
            trust?: {
                person: string;
                delta: number;
            } | undefined;
            attitude?: {
                person: string;
                aspects: {
                    [x: string]: import("../engine/model.js").Value;
                };
            } | undefined;
            note: string;
        } | undefined;
        at: number;
        via: string;
        beliefs: {
            [x: string]: import("../engine/model.js").Value;
        };
    }[];
    line: string;
    revision: number;
    at: number;
    cut: number;
    mode: "author" | "character" | "reader";
} | {
    passages: {
        number: number;
        chapter: string | undefined;
        text: string;
        at: number;
    }[];
    events: {
        at: number;
        title: string;
        actor: string | undefined;
        text: string;
        track: string;
    }[];
    facts: {
        [k: string]: import("../engine/model.js").Value;
    };
    promises: {
        title: string;
        state: string;
        anchors: string[];
        overdue: boolean;
    }[];
    line: string;
    revision: number;
    at: number;
    cut: number;
    mode: "author" | "character" | "reader";
};
