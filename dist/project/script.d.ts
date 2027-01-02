import type { Beat, Project, Unit, Work } from './model.js';
import type { Blocks } from '../services/outputs.js';
import type { View } from '../knowledge/graph.js';
export { unboundScenes } from './coverage.js';
export declare function checkStructure(p: Project, known: Set<string>): void;
export declare function matchesPages(u: Unit, versions: ReadonlyMap<string, string>): boolean;
export declare function scriptIndex(v: View, at?: number): {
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
    inspect: (b: Beat) => {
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
};
export type ScriptIndex = ReturnType<typeof scriptIndex>;
export declare function scriptTimeline(index: ScriptIndex): {
    beat: {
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
}[];
export declare function scriptPage(v: View, { thread, limit, offset, query }: {
    thread?: string;
    limit?: number;
    offset?: number;
    query?: string;
}): {
    unbound?: {
        total: number;
        scenes: {
            event: string;
            first: string;
            count: number;
        }[];
        next: string;
    } | undefined;
    nextOffset?: number | undefined;
    coverage?: {
        unbound: number;
        missing: number;
        summaries: number;
        deferred: number;
    } | undefined;
    through: number;
    offset: number;
    total: number;
    beats: {
        more?: string | undefined;
        stakes: string;
        state: string;
        sources: {
            id: string;
            status: string;
        }[];
        works: {
            work: string;
            unit: string;
            ready: boolean;
        }[];
        history?: {
            gaps: string[];
            kind: "note" | "scene";
            act: string | undefined;
            order: number | undefined;
            state: string;
        } | undefined;
        ref: string;
        at: number | undefined;
        title: string | undefined;
        threads: string[];
        story: string;
    }[];
};
export declare function unitSources(u: Unit, index: ScriptIndex): {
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
    events: import("../engine/model.js").Outcome[];
    anchor: import("../engine/model.js").Outcome;
    at: number;
    reports: {
        at: number;
        via: string;
        believes: import("../engine/model.js").Facts | undefined;
        note: string | undefined;
        detail: string | undefined;
    }[];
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
    selection: string | undefined;
};
export declare function pinSelection(u: Unit, index: ScriptIndex): void;
export declare function mainPageId(unit: string, position: number, digest: (input: unknown) => string): string;
export declare function unitById(p: Project, workId: string, id: string): {
    work: {
        id: string;
        title: string;
        module: string;
        moduleVersion: string;
        units: {
            id: string;
            goal: string;
            version: string;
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
            result?: {
                version: string;
                basis: string;
                uses?: {
                    quote: string;
                    pick: number;
                    row: number;
                    shot?: string | undefined;
                }[] | undefined;
                sources?: {
                    version: string;
                    beat: string;
                }[] | undefined;
                evidence?: {
                    picks: {
                        step: string;
                        beat: string;
                        facet: string;
                    }[];
                    plan: string;
                } | undefined;
                draft?: true | undefined;
                styleVersion?: string | undefined;
                disclosed?: number[] | undefined;
                pageVersions?: string[] | undefined;
                pages?: string[] | undefined;
                blocks?: {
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
                }[] | undefined;
                notes?: string[] | undefined;
            } | undefined;
            selection?: string | undefined;
        }[];
        prose?: boolean | undefined;
        style?: {
            version: string;
            guide: string;
            examples?: string[] | undefined;
            avoid?: string[] | undefined;
            voices?: {
                actor: string;
                voice: string;
            }[] | undefined;
        } | undefined;
    };
    unit: {
        id: string;
        goal: string;
        version: string;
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
        result?: {
            version: string;
            basis: string;
            uses?: {
                quote: string;
                pick: number;
                row: number;
                shot?: string | undefined;
            }[] | undefined;
            sources?: {
                version: string;
                beat: string;
            }[] | undefined;
            evidence?: {
                picks: {
                    step: string;
                    beat: string;
                    facet: string;
                }[];
                plan: string;
            } | undefined;
            draft?: true | undefined;
            styleVersion?: string | undefined;
            disclosed?: number[] | undefined;
            pageVersions?: string[] | undefined;
            pages?: string[] | undefined;
            blocks?: {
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
            }[] | undefined;
            notes?: string[] | undefined;
        } | undefined;
        selection?: string | undefined;
    };
};
export declare function readableBlocks(p: Project, w: Work, u: Unit): Blocks;
