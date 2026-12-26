import type { View } from '../knowledge/graph.js';
export declare function scriptEdits(before: View, after: View): Set<string>;
export declare function scriptPreview(before: View, after: View, offset?: number): {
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
                id: string;
                at: number | undefined;
                actor: string | undefined;
                status: string;
                issues: import("../engine/model.js").Issue[];
                changes: import("../project/evidence.js").Difference[];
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
            place?: string | undefined;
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
                    source?: string | undefined;
                    actor?: string | undefined;
                    outcome?: "success" | "failed" | "expired" | undefined;
                    links?: {
                        ref: string;
                        role: string;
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
};
