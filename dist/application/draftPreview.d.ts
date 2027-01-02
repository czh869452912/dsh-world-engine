import { z } from 'zod';
import type { View } from '../knowledge/graph.js';
import type { Command } from './operations.js';
import type { ViewWrite, ViewResearch } from './tasks.js';
export declare const previewRequest: z.ZodObject<{
    op: z.ZodLiteral<"draftPreview">;
    book: z.ZodString;
    base: z.ZodNumber;
    task: z.ZodString;
    step: z.ZodNumber;
    section: z.ZodEnum<["script", "manuscript", "settings", "timeline"]>;
    work: z.ZodOptional<z.ZodString>;
    key: z.ZodOptional<z.ZodString>;
    offset: z.ZodOptional<z.ZodNumber>;
    prior: z.ZodOptional<z.ZodBoolean>;
}, "strict", z.ZodTypeAny, {
    step: number;
    base: number;
    task: string;
    op: "draftPreview";
    book: string;
    section: "settings" | "timeline" | "script" | "manuscript";
    key?: string | undefined;
    work?: string | undefined;
    prior?: boolean | undefined;
    offset?: number | undefined;
}, {
    step: number;
    base: number;
    task: string;
    op: "draftPreview";
    book: string;
    section: "settings" | "timeline" | "script" | "manuscript";
    key?: string | undefined;
    work?: string | undefined;
    prior?: boolean | undefined;
    offset?: number | undefined;
}>;
export declare function draftPreview(before: View, after: View, ops: Command[], query: z.infer<typeof previewRequest>, writes?: ViewWrite[]): {
    names?: {
        kind: "object" | "thread" | "character" | "faction" | "location" | "lore";
        id: string;
        name: string;
    }[] | undefined;
    next?: number | undefined;
    total: number;
    scenes: (string | {
        beat: {
            state: string;
            evidence: {
                considered?: string[] | undefined;
                id: string;
                at: number | undefined;
                actor: string | undefined;
                status: string;
                issues: import("../engine/model.js").Issue[];
                changes: import("../project/sourceIndex.js").Difference[];
                uses: import("../project/evidence.js").Consequence[];
                delivered: {
                    at: number;
                    to: string;
                    via: string;
                    index: number;
                }[];
                causes: string[];
                informedBy: string[];
            }[];
            works: {
                work: string;
                unit: string;
                ready: boolean;
            }[];
            id: string;
            sources: string[];
            choice: string;
            version: string;
            threads: string[];
            intent: string;
            stakes: string;
            title?: string | undefined;
            trigger?: string | undefined;
            story?: string | undefined;
            history?: {
                kind: "scene";
                format: 1;
                stage?: "draft" | undefined;
                steps?: {
                    id: string;
                    kind: "action" | "dialogue" | "sound" | "environment";
                    text: string;
                    actor?: string | undefined;
                    source?: string | undefined;
                    outcome?: "success" | "failed" | "expired" | undefined;
                    links?: {
                        ref: string;
                        role: string;
                        keys?: string[] | undefined;
                    }[] | undefined;
                    changes?: {
                        key: string;
                        to: string | number | boolean;
                        from?: string | number | boolean | undefined;
                    }[] | undefined;
                    facts?: {
                        key: string;
                        equals: string | number | boolean;
                    }[] | undefined;
                    facets?: {
                        id: string;
                        text: string;
                        via?: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
                        viewer?: string | undefined;
                        scope?: "narrator" | "external" | "global" | undefined;
                        verbatim?: true | undefined;
                        spokenBy?: "pov" | "other" | undefined;
                        pace?: "linger" | "brief" | undefined;
                        transition?: "continue" | "cut" | "return" | undefined;
                    }[] | undefined;
                }[] | undefined;
                end?: string | undefined;
                heading?: string | undefined;
                present?: string[] | undefined;
                start?: string | undefined;
                silent?: boolean | undefined;
                act?: string | undefined;
                order?: number | undefined;
            } | {
                kind: "note";
                format: 1;
                stage?: "draft" | undefined;
                text?: string | undefined;
                act?: string | undefined;
                order?: number | undefined;
            } | undefined;
            place?: string | undefined;
            cast?: {
                ref: string;
                role: string;
            }[] | undefined;
            turn?: {
                after: string;
                evidence: string;
                before: string;
            } | undefined;
        };
        at: number;
        info: {
            kind: "note" | "scene";
            act: string | undefined;
            order: number | undefined;
            state: string;
            gaps: string[];
        } | undefined;
        uses: {
            beat: string;
            step: string;
            w: {
                id: string;
                title: string;
                prose: boolean | undefined;
                module: string;
            };
            e: {
                page: string | undefined;
                shot: string | undefined;
                active: boolean;
                link: {
                    row: number;
                    quote: string;
                };
            };
            position: number | undefined;
        }[] | undefined;
    })[];
} | {
    item: {
        next?: number | undefined;
        text: string;
        offset: number;
        key: string;
        change: string;
        note: string;
        prior: boolean;
        research: ViewResearch | undefined;
    };
    previous: string;
    following: string;
    through: number;
    counts: {
        script: number;
        manuscript: number;
        settings: number;
        timeline: number;
    };
    volumes: {
        id: string;
        title: string;
        count: number;
    }[];
    total: number;
    pos: number;
    missing: boolean;
    menu: {
        key: string;
        title: string;
        at: number | undefined;
        work: string | undefined;
    }[];
};
