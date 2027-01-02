import { z } from 'zod';
import { type Project } from '../project/model.js';
import type { WorkModule } from '../services/outputs.js';
import { type EditContext } from '../services/registry.js';
export declare const novel: WorkModule;
export declare const comic: WorkModule;
export declare const storyboard: WorkModule;
declare const plan: z.ZodObject<{
    beats: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>;
    pov: z.ZodOptional<z.ZodString>;
    view: z.ZodOptional<z.ZodEnum<["narrator", "external", "global"]>>;
    requires: z.ZodOptional<z.ZodArray<z.ZodObject<{
        beat: z.ZodString;
        step: z.ZodString;
        facet: z.ZodString;
    } & {
        unit: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        step: string;
        beat: string;
        facet: string;
        unit: string;
    }, {
        step: string;
        beat: string;
        facet: string;
        unit: string;
    }>, "many">>;
    tellingAt: z.ZodOptional<z.ZodNumber>;
    at: z.ZodOptional<z.ZodNumber>;
    entry: z.ZodOptional<z.ZodString>;
    show: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    reports: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodObject<{
        source: z.ZodString;
        index: z.ZodNumber;
    }, "strict", z.ZodTypeAny, {
        source: string;
        index: number;
    }, {
        source: string;
        index: number;
    }>, "many">, {
        source: string;
        index: number;
    }[], {
        source: string;
        index: number;
    }[]>>;
    direction: z.ZodOptional<z.ZodString>;
    spec: z.ZodOptional<z.ZodEffects<z.ZodObject<{
        seconds: z.ZodOptional<z.ZodNumber>;
        fps: z.ZodOptional<z.ZodNumber>;
        speech: z.ZodOptional<z.ZodEnum<["silent", "dialogue"]>>;
        keyPoses: z.ZodOptional<z.ZodBoolean>;
        cues: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    }, "strict", z.ZodTypeAny, {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    }, {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    }>, {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    }, {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    }>>;
} & {
    picks: z.ZodOptional<z.ZodArray<z.ZodEffects<z.ZodObject<{
        step: z.ZodOptional<z.ZodString>;
        beat: z.ZodOptional<z.ZodString>;
        facet: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        facet: string;
        step?: string | undefined;
        beat?: string | undefined;
    }, {
        facet: string;
        step?: string | undefined;
        beat?: string | undefined;
    }>, {
        facet: string;
        step?: string | undefined;
        beat?: string | undefined;
    }, unknown>, "many">>;
    goal: z.ZodDefault<z.ZodString>;
    stop: z.ZodDefault<z.ZodString>;
    work: z.ZodOptional<z.ZodString>;
    unit: z.ZodString;
    before: z.ZodOptional<z.ZodString>;
}, "strict", z.ZodTypeAny, {
    goal: string;
    beats: string[];
    unit: string;
    stop: string;
    at?: number | undefined;
    reports?: {
        source: string;
        index: number;
    }[] | undefined;
    before?: string | undefined;
    pov?: string | undefined;
    view?: "narrator" | "external" | "global" | undefined;
    picks?: {
        facet: string;
        step?: string | undefined;
        beat?: string | undefined;
    }[] | undefined;
    requires?: {
        step: string;
        beat: string;
        facet: string;
        unit: string;
    }[] | undefined;
    tellingAt?: number | undefined;
    entry?: string | undefined;
    show?: string[] | undefined;
    direction?: string | undefined;
    spec?: {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    } | undefined;
    work?: string | undefined;
}, {
    beats: string[];
    unit: string;
    at?: number | undefined;
    reports?: {
        source: string;
        index: number;
    }[] | undefined;
    goal?: string | undefined;
    before?: string | undefined;
    pov?: string | undefined;
    view?: "narrator" | "external" | "global" | undefined;
    picks?: unknown[] | undefined;
    requires?: {
        step: string;
        beat: string;
        facet: string;
        unit: string;
    }[] | undefined;
    tellingAt?: number | undefined;
    entry?: string | undefined;
    show?: string[] | undefined;
    stop?: string | undefined;
    direction?: string | undefined;
    spec?: {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    } | undefined;
    work?: string | undefined;
}>;
export declare const scene: z.ZodObject<Omit<{
    beats: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>;
    pov: z.ZodOptional<z.ZodString>;
    view: z.ZodOptional<z.ZodEnum<["narrator", "external", "global"]>>;
    requires: z.ZodOptional<z.ZodArray<z.ZodObject<{
        beat: z.ZodString;
        step: z.ZodString;
        facet: z.ZodString;
    } & {
        unit: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        step: string;
        beat: string;
        facet: string;
        unit: string;
    }, {
        step: string;
        beat: string;
        facet: string;
        unit: string;
    }>, "many">>;
    tellingAt: z.ZodOptional<z.ZodNumber>;
    at: z.ZodOptional<z.ZodNumber>;
    entry: z.ZodOptional<z.ZodString>;
    show: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    reports: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodObject<{
        source: z.ZodString;
        index: z.ZodNumber;
    }, "strict", z.ZodTypeAny, {
        source: string;
        index: number;
    }, {
        source: string;
        index: number;
    }>, "many">, {
        source: string;
        index: number;
    }[], {
        source: string;
        index: number;
    }[]>>;
    direction: z.ZodOptional<z.ZodString>;
    spec: z.ZodOptional<z.ZodEffects<z.ZodObject<{
        seconds: z.ZodOptional<z.ZodNumber>;
        fps: z.ZodOptional<z.ZodNumber>;
        speech: z.ZodOptional<z.ZodEnum<["silent", "dialogue"]>>;
        keyPoses: z.ZodOptional<z.ZodBoolean>;
        cues: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    }, "strict", z.ZodTypeAny, {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    }, {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    }>, {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    }, {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    }>>;
} & {
    picks: z.ZodOptional<z.ZodArray<z.ZodEffects<z.ZodObject<{
        step: z.ZodOptional<z.ZodString>;
        beat: z.ZodOptional<z.ZodString>;
        facet: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        facet: string;
        step?: string | undefined;
        beat?: string | undefined;
    }, {
        facet: string;
        step?: string | undefined;
        beat?: string | undefined;
    }>, {
        facet: string;
        step?: string | undefined;
        beat?: string | undefined;
    }, unknown>, "many">>;
    goal: z.ZodDefault<z.ZodString>;
    stop: z.ZodDefault<z.ZodString>;
    work: z.ZodOptional<z.ZodString>;
    unit: z.ZodString;
    before: z.ZodOptional<z.ZodString>;
}, "beats" | "unit"> & {
    unit: z.ZodOptional<z.ZodString>;
}, "strict", z.ZodTypeAny, {
    goal: string;
    stop: string;
    at?: number | undefined;
    reports?: {
        source: string;
        index: number;
    }[] | undefined;
    before?: string | undefined;
    pov?: string | undefined;
    view?: "narrator" | "external" | "global" | undefined;
    picks?: {
        facet: string;
        step?: string | undefined;
        beat?: string | undefined;
    }[] | undefined;
    unit?: string | undefined;
    requires?: {
        step: string;
        beat: string;
        facet: string;
        unit: string;
    }[] | undefined;
    tellingAt?: number | undefined;
    entry?: string | undefined;
    show?: string[] | undefined;
    direction?: string | undefined;
    spec?: {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    } | undefined;
    work?: string | undefined;
}, {
    at?: number | undefined;
    reports?: {
        source: string;
        index: number;
    }[] | undefined;
    goal?: string | undefined;
    before?: string | undefined;
    pov?: string | undefined;
    view?: "narrator" | "external" | "global" | undefined;
    picks?: unknown[] | undefined;
    unit?: string | undefined;
    requires?: {
        step: string;
        beat: string;
        facet: string;
        unit: string;
    }[] | undefined;
    tellingAt?: number | undefined;
    entry?: string | undefined;
    show?: string[] | undefined;
    stop?: string | undefined;
    direction?: string | undefined;
    spec?: {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    } | undefined;
    work?: string | undefined;
}>;
export declare function arrange(p: Project, input: z.infer<typeof plan>, version: string, ctx: EditContext): void;
export declare const workCommands: {
    'work.remove': {
        schema: z.ZodType<{
            unit: string;
            op: "work.remove";
            mode: "plan" | "result" | "unbind";
            work?: string | undefined;
        }, z.ZodTypeDef, unknown>;
        help: string;
        preserveHistory: boolean;
        run: (p: Project, input: unknown, version: string, context?: EditContext) => void;
    };
    'work.order': {
        schema: z.ZodType<{
            unit: string;
            op: "work.order";
            before?: string | undefined;
            work?: string | undefined;
        }, z.ZodTypeDef, unknown>;
        help: string;
        preserveHistory: boolean;
        run: (p: Project, input: unknown, version: string, context?: EditContext) => void;
    };
    'work.profile': {
        schema: z.ZodType<{
            op: "work.profile";
            title?: string | undefined;
            module?: string | undefined;
            style?: {
                guide: string;
                examples?: string[] | undefined;
                avoid?: string[] | undefined;
                voices?: {
                    actor: string;
                    voice: string;
                }[] | undefined;
            } | null | undefined;
            work?: string | undefined;
            styleFrom?: string | undefined;
        }, z.ZodTypeDef, unknown>;
        help: string;
        preserveHistory: boolean;
        run: (p: Project, input: unknown, version: string, context?: EditContext) => void;
    };
    'work.plan': {
        schema: z.ZodType<{
            goal: string;
            beats: string[];
            unit: string;
            stop: string;
            op: "work.plan";
            at?: number | undefined;
            reports?: {
                source: string;
                index: number;
            }[] | undefined;
            before?: string | undefined;
            pov?: string | undefined;
            view?: "narrator" | "external" | "global" | undefined;
            picks?: {
                facet: string;
                step?: string | undefined;
                beat?: string | undefined;
            }[] | undefined;
            requires?: {
                step: string;
                beat: string;
                facet: string;
                unit: string;
            }[] | undefined;
            tellingAt?: number | undefined;
            entry?: string | undefined;
            show?: string[] | undefined;
            direction?: string | undefined;
            spec?: {
                seconds?: number | undefined;
                fps?: number | undefined;
                speech?: "dialogue" | "silent" | undefined;
                keyPoses?: boolean | undefined;
                cues?: string[] | undefined;
            } | undefined;
            work?: string | undefined;
        }, z.ZodTypeDef, unknown>;
        help: string;
        preserveHistory: boolean;
        run: (p: Project, input: unknown, version: string, context?: EditContext) => void;
    };
    'work.bind': {
        schema: z.ZodType<{
            event: string;
            unit: string;
            op: "work.bind";
        }, z.ZodTypeDef, unknown>;
        help: string;
        preserveHistory: boolean;
        run: (p: Project, input: unknown, version: string, context?: EditContext) => void;
    };
    'work.write': {
        schema: z.ZodType<{
            unit: string;
            op: "work.write";
            uses?: {
                quote: string;
                pick?: number | undefined;
                row?: number | undefined;
                shot?: string | undefined;
            }[] | undefined;
            chapter?: string | undefined;
            draft?: true | undefined;
            disclosed?: number[] | undefined;
            work?: string | undefined;
            paragraphs?: string[] | undefined;
            append?: true | undefined;
            replaceShot?: string | undefined;
            output?: unknown;
        }, z.ZodTypeDef, unknown>;
        help: string;
        preserveHistory: boolean;
        run: (p: Project, input: unknown, version: string, context?: EditContext) => void;
    };
};
export {};
