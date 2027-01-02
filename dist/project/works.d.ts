import type { Project, Unit, Work } from './model.js';
import type { View } from '../knowledge/graph.js';
import type { Registry } from '../services/registry.js';
import { type ScriptIndex } from './script.js';
export { material, visibleScene } from './material.js';
export declare function currentBasis(w: Work, u: Unit, index: ScriptIndex): boolean;
export declare function checkPrerequisites(p: Project, w: Work, u: Unit, index?: ScriptIndex): void;
export declare function writingBrief(v: View, registry: Registry, workId: string, id: string, index?: {
    beats: Map<string, {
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
    }>;
    events: Map<string, import("../engine/model.js").Outcome>;
    actions: Map<string, {
        at: number;
        id: string;
        actor?: string | undefined;
        needs?: Record<string, string | number | boolean> | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        uses?: string[] | undefined;
        messages?: {
            via: string;
            to: string;
            fragment?: {
                detail: string;
                track: string;
                title: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
            citation?: string | undefined;
            memory?: {
                note: string;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
            } | undefined;
            delay?: number | undefined;
        }[] | undefined;
        fragment?: {
            detail: string;
            track: string;
            title: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        } | undefined;
        onFailure?: {
            sets?: Record<string, string | number | boolean> | undefined;
            messages?: {
                via: string;
                to: string;
                fragment?: {
                    detail: string;
                    track: string;
                    title: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
                believes?: Record<string, string | number | boolean> | undefined;
                citation?: string | undefined;
                memory?: {
                    note: string;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                } | undefined;
                delay?: number | undefined;
            }[] | undefined;
        } | undefined;
        response?: {
            source: string;
            delivered: number;
            via: string;
            reason: string;
            index?: number | undefined;
        } | undefined;
        until?: number | undefined;
        after?: string[] | undefined;
        goal?: string | undefined;
        priority?: number | undefined;
        choice?: string | undefined;
        expects?: Record<string, string | number | boolean> | undefined;
        produce?: Record<string, number> | undefined;
        interruptWhen?: Record<string, string | number | boolean> | undefined;
        consume?: Record<string, number> | undefined;
        duration?: number | undefined;
    }>;
    evidence: Map<string, {
        changes: import("./sourceIndex.js").Difference[];
        uses: import("./evidence.js").Consequence[];
    }>;
    inspect: (b: import("./model.js").Beat) => {
        state: string;
        evidence: {
            considered?: string[] | undefined;
            id: string;
            at: number | undefined;
            actor: string | undefined;
            status: string;
            issues: import("../engine/model.js").Issue[];
            changes: import("./sourceIndex.js").Difference[];
            uses: import("./evidence.js").Consequence[];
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
    pages: Map<string, {
        id: string;
        event: string;
        version: string;
        text: string;
        reveals: string[];
        chapter?: string | undefined;
        outcome?: "failed" | "expired" | undefined;
    }>;
    pageVersions: Map<string, string>;
    factAt: (key: string, at: number) => unknown;
    through: number;
}): {
    scene: import("../services/outputs.js").VisibleScene;
    instructions: string;
    format: string;
};
export declare function authorManuscript(p: Project, workId: string, id: string, shot?: string, offset?: number): {
    nextOffset?: number | undefined;
    module: string;
    version: string;
    beats: string[];
    total: number;
    blocks: ({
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
        covers?: number[] | undefined;
    } | {
        shot: string;
        sound: string | undefined;
        seconds: number | undefined;
        covers: number[] | undefined;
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
    })[];
};
export declare function exportWork(p: Project, registry: Registry, id: string): string;
