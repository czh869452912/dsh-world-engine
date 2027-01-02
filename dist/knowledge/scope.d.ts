import { z } from 'zod';
import type { Library } from '../project/store.js';
import type { View } from './graph.js';
export declare function resolveActor(v: View, value: string): string;
export declare const observation: z.ZodObject<{
    request: z.ZodString;
    at: z.ZodNumber;
    cut: z.ZodNumber;
    mode: z.ZodEnum<["reader", "author", "character"]>;
    actor: z.ZodOptional<z.ZodString>;
    work: z.ZodOptional<z.ZodString>;
    query: z.ZodOptional<z.ZodString>;
}, "strict", z.ZodTypeAny, {
    at: number;
    cut: number;
    request: string;
    mode: "character" | "author" | "reader";
    actor?: string | undefined;
    work?: string | undefined;
    query?: string | undefined;
}, {
    at: number;
    cut: number;
    request: string;
    mode: "character" | "author" | "reader";
    actor?: string | undefined;
    work?: string | undefined;
    query?: string | undefined;
}>;
export declare function scopedRead(db: Library, book: string, input: unknown): {
    units: {
        number: number;
        at: number;
        blocks: {
            text: string;
            seconds?: number | undefined;
            shot?: {
                id: string;
                cut: string;
                framing: string;
                camera: string;
                blocking: string;
                dialogue?: {
                    speaker: string;
                    line: string;
                    cue?: string | undefined;
                }[] | undefined;
                poses?: {
                    frame: number;
                    pose: string;
                }[] | undefined;
            } | undefined;
            caption?: string | undefined;
            part?: {
                type: "heading";
                scene: string;
                silent: boolean;
                cast: string[];
                setting: "内景" | "外景" | "内外景";
                time: string;
            } | {
                type: "action";
            } | {
                type: "dialogue";
                speaker: string;
                cue?: string | undefined;
            } | {
                type: "sound";
            } | {
                type: "end";
            } | undefined;
        }[];
    }[];
    line: string;
    revision: number;
    at: number;
    cut: number;
    mode: "character" | "author" | "reader";
} | {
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
        beliefs: {
            [x: string]: import("../engine/model.js").Value;
        };
        citation?: string | undefined;
        at: number;
        via: string;
    }[];
    facets?: undefined;
    actor: string | undefined;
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
        citations?: {
            at: number;
            via: string;
            citation: string;
            keys: string[];
        }[] | undefined;
        relations?: {
            person: string;
            aspect: string;
            value: string | number | boolean;
            at: number;
        }[] | undefined;
    };
    line: string;
    revision: number;
    at: number;
    cut: number;
    mode: "character" | "author" | "reader";
} | {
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
        beliefs: {
            [x: string]: import("../engine/model.js").Value;
        };
        citation?: string | undefined;
        at: number;
        via: string;
    }[];
    facets: {
        via: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
        text: string;
    }[];
    actor: string | undefined;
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
        citations?: {
            at: number;
            via: string;
            citation: string;
            keys: string[];
        }[] | undefined;
        relations?: {
            person: string;
            aspect: string;
            value: string | number | boolean;
            at: number;
        }[] | undefined;
    };
    line: string;
    revision: number;
    at: number;
    cut: number;
    mode: "character" | "author" | "reader";
} | {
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
    mode: "character" | "author" | "reader";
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
    mode: "character" | "author" | "reader";
};
