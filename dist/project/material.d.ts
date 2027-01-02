import type { Project, Unit, Work } from './model.js';
import type { VisibleScene } from '../services/outputs.js';
import { type ScriptIndex } from './script.js';
export declare function material(work: Work, unit: Unit, index: ScriptIndex, through: number): {
    anchor: import("../engine/model.js").Outcome;
    at: number;
    reports: {
        at: number;
        via: string;
        believes: import("../engine/model.js").Facts | undefined;
        note: string | undefined;
        detail: string | undefined;
    }[];
    basis: {
        work: string;
        module: string;
        moduleVersion: string;
        unit: string;
        planVersion: string;
        plan: {
            goal: string;
            beats: string[];
            stop: string;
            at?: number | undefined;
            reports?: {
                source: string;
                index: number;
            }[] | undefined;
            pov?: string | undefined;
            view?: "narrator" | "external" | "global" | undefined;
            picks?: {
                step: string;
                beat: string;
                facet: string;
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
            selection?: string | undefined;
        };
        beats: {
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
        }[];
        events: {
            id: string;
            at: number;
            actor: string | undefined;
            status: "success" | "failed" | "expired";
            issues: import("../engine/model.js").Issue[];
            causes: string[];
            informedBy: string[];
            sets: import("../engine/model.js").Facts;
            changes: import("./sourceIndex.js").Difference[] | undefined;
        }[];
        reports: {
            at: number;
            via: string;
            believes: import("../engine/model.js").Facts | undefined;
            note: string | undefined;
            detail: string | undefined;
        }[];
    };
    facets: {
        source: string;
        at: number;
        facet: {
            id: string;
            text: string;
            via?: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
            viewer?: string | undefined;
            scope?: "narrator" | "external" | "global" | undefined;
            verbatim?: true | undefined;
            spokenBy?: "pov" | "other" | undefined;
            pace?: "linger" | "brief" | undefined;
            transition?: "continue" | "cut" | "return" | undefined;
        };
    }[];
};
export declare function visibleScene(p: Project, work: Work, u: Unit, source: ReturnType<typeof material>): VisibleScene;
