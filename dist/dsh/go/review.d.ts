import type { Outcome } from '../../engine/index.js';
import type { View } from '../../knowledge/graph.js';
import { type Desk, type Page, type Screen } from './ui.js';
export declare function reviewRecord(s: Desk, request: string): string | undefined;
export declare function submission(s: Desk, request: string): {
    item: {
        project: {
            world: string;
            branch: string;
            horizon: number;
            domains: Record<string, (string | number | boolean)[]>;
            actions: {
                at: number;
                id: string;
                fragment?: {
                    detail: string;
                    track: string;
                    title: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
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
                    believes?: Record<string, string | number | boolean> | undefined;
                }[] | undefined;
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
                        believes?: Record<string, string | number | boolean> | undefined;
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
                duration?: number | undefined;
                consume?: Record<string, number> | undefined;
            }[];
            goals: {
                at: number;
                target: Record<string, string | number | boolean>;
                id: string;
                actor: string;
                until: number;
                trust?: {
                    person: string;
                    min: number;
                } | undefined;
                paused?: boolean | undefined;
                priority?: number | undefined;
                motive?: {
                    id: string;
                    stage: number;
                    thread: string;
                } | undefined;
                trigger?: {
                    via: string;
                    believes?: Record<string, string | number | boolean> | undefined;
                } | undefined;
                withdraw?: {
                    via: string;
                    believes?: Record<string, string | number | boolean> | undefined;
                } | undefined;
            }[];
            rules: {
                id: string;
                actor: string;
                needs: Record<string, string | number | boolean>;
                sets: Record<string, string | number | boolean>;
                trust?: {
                    person: string;
                    min: number;
                } | undefined;
                fragment?: {
                    detail: string;
                    track: string;
                    title: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
                cost?: number | undefined;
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
                    believes?: Record<string, string | number | boolean> | undefined;
                }[] | undefined;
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
                        believes?: Record<string, string | number | boolean> | undefined;
                    }[] | undefined;
                } | undefined;
                produce?: Record<string, number> | undefined;
                interruptWhen?: Record<string, string | number | boolean> | undefined;
                duration?: number | undefined;
                consume?: Record<string, number> | undefined;
            }[];
            passages: {
                id: string;
                event: string;
                version: string;
                text: string;
                reveals: string[];
                chapter?: string | undefined;
                outcome?: "failed" | "expired" | undefined;
            }[];
            promises: {
                question: string;
                seed: {
                    passage: string;
                    version: string;
                    quote: string;
                };
                evidence: ({
                    passage: string;
                    version: string;
                    quote: string;
                } | null)[];
                earliest: number;
                due: number;
                id?: string | undefined;
                payoff?: {
                    passage: string;
                    version: string;
                    quote: string;
                } | undefined;
            }[];
            assets: {
                target: string;
                kind: "image" | "audio" | "video" | "model3d" | "other";
                credit: string;
                uri: string;
                name: string;
                links?: {
                    id: string;
                    kind: "object" | "person" | "thread" | "event" | "passage" | "chapter" | "other" | "character" | "faction" | "location" | "lore";
                    version?: string | undefined;
                }[] | undefined;
                mediaId?: string | undefined;
                revision?: number | undefined;
            }[];
            beats?: {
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
            }[] | undefined;
            storyAnchors?: {
                id: string;
                title: string;
                origin: "source" | "author" | "suggestion";
                strength: "locked" | "guided" | "preferred" | "exploratory";
                condition: {
                    from: number;
                    kind: "event";
                    before: number;
                    actor?: string | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                    event?: string | undefined;
                    forbid?: boolean | undefined;
                } | {
                    key: string;
                    at: number;
                    kind: "fact";
                    equals: string | number | boolean;
                } | {
                    key: string;
                    at: number;
                    actor: string;
                    kind: "belief";
                    equals: string | number | boolean;
                };
                after?: string | undefined;
                tracks?: string[] | undefined;
            }[] | undefined;
            scriptDecisions?: {
                status: "deferred" | "uncertain" | "archived";
                reason: string;
                event: string;
            }[] | undefined;
            works?: {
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
                    reports?: {
                        source: string;
                        index: number;
                    }[] | undefined;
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
                                framing: string;
                                camera: string;
                                blocking: string;
                                cut: string;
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
                                time: string;
                                silent: boolean;
                                cast: string[];
                                setting: "内景" | "外景" | "内外景";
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
            }[] | undefined;
            relations?: {
                from: string;
                id: string;
                to: string;
                label: string;
                event?: string | undefined;
                membership?: boolean | undefined;
                ended?: boolean | undefined;
            }[] | undefined;
            extensions?: Record<string, {
                version: string;
                data?: unknown;
            }> | undefined;
            entities?: {
                id: string;
                kind: "object" | "thread" | "character" | "faction" | "location" | "lore";
                name: string;
                summary?: string | undefined;
                aliases?: string[] | undefined;
                profile?: Record<string, string | number | boolean> | undefined;
            }[] | undefined;
        };
        events: Outcome[];
        through: number;
        waiting: import("../../engine/model.js").Waiting[];
        review: {
            work: string;
            cut: number;
            stale: string[];
            disclosed: string[];
            promises: {
                title: string;
                state: string;
                anchors: string[];
                overdue: boolean;
            }[];
        };
    } & {
        book: string;
        base: number;
        request: string;
        status: string;
        label: string;
    };
    call: string | undefined;
    revision: {
        task: string;
        step: number;
    } | undefined;
} | undefined;
export declare function differences(before: View, after: View): {
    raw: {
        trust: {
            id: string;
            before?: {
                id: string;
                actor: string;
                person: string;
                score: number;
            } | undefined;
            after?: {
                id: string;
                actor: string;
                person: string;
                score: number;
            } | undefined;
        }[];
        production: import("../../project/productionChanges.js").ProductionChange[];
        passageOrder: {
            from: number;
            to: number;
            id: string;
        }[];
        impact: {
            before: {
                beats?: string[] | undefined;
                units?: {
                    links?: {
                        page: string | undefined;
                        shot: string | undefined;
                        row: number;
                        quote: string;
                        active: boolean;
                        step: string;
                        beat: string;
                        facet: string;
                    }[] | undefined;
                    work: string;
                    unit: string;
                    pages: string[];
                }[] | undefined;
                passages: {
                    passage: string;
                    position: number;
                    event: string;
                    evidence: boolean;
                    edited: boolean;
                }[];
                promises: {
                    index: number;
                    question: string;
                    anchors: {
                        passage: string;
                        quote: string;
                        role: string;
                    }[];
                }[];
                assets: {
                    name: string;
                    mediaId: string | undefined;
                    revision: number | undefined;
                    links: {
                        id: string;
                        kind: "object" | "person" | "thread" | "event" | "passage" | "chapter" | "other" | "character" | "faction" | "location" | "lore";
                        version?: string | undefined;
                    }[];
                }[];
                affected: string[];
                paths: {
                    from: string;
                    to: string;
                    type: "cause" | "observation";
                }[];
            };
            after: {
                beats?: string[] | undefined;
                units?: {
                    links?: {
                        page: string | undefined;
                        shot: string | undefined;
                        row: number;
                        quote: string;
                        active: boolean;
                        step: string;
                        beat: string;
                        facet: string;
                    }[] | undefined;
                    work: string;
                    unit: string;
                    pages: string[];
                }[] | undefined;
                passages: {
                    passage: string;
                    position: number;
                    event: string;
                    evidence: boolean;
                    edited: boolean;
                }[];
                promises: {
                    index: number;
                    question: string;
                    anchors: {
                        passage: string;
                        quote: string;
                        role: string;
                    }[];
                }[];
                assets: {
                    name: string;
                    mediaId: string | undefined;
                    revision: number | undefined;
                    links: {
                        id: string;
                        kind: "object" | "person" | "thread" | "event" | "passage" | "chapter" | "other" | "character" | "faction" | "location" | "lore";
                        version?: string | undefined;
                    }[];
                }[];
                affected: string[];
                paths: {
                    from: string;
                    to: string;
                    type: "cause" | "observation";
                }[];
            };
        };
        from: number;
        to: number;
        planned: {
            id: string;
            at: number;
            title: string;
            actor: string | undefined;
        }[];
        events: {
            id: string;
            before?: Outcome | undefined;
            after?: Outcome | undefined;
        }[];
        waiting: {
            id: string;
            before?: import("../../engine/model.js").Waiting | undefined;
            after?: import("../../engine/model.js").Waiting | undefined;
        }[];
        passages: {
            relink?: {
                before: {
                    at: number;
                    title: string;
                } | undefined;
                after: {
                    at: number;
                    title: string;
                } | undefined;
            } | undefined;
            id: string;
            before?: {
                id: string;
                event: string;
                version: string;
                text: string;
                reveals: string[];
                chapter?: string | undefined;
                outcome?: "failed" | "expired" | undefined;
            } | undefined;
            after?: {
                id: string;
                event: string;
                version: string;
                text: string;
                reveals: string[];
                chapter?: string | undefined;
                outcome?: "failed" | "expired" | undefined;
            } | undefined;
        }[];
        fields: string[];
        promises: {
            title: string;
            state: string;
            anchors: string[];
            overdue: boolean;
        }[];
        stale: string[];
    };
    rows: {
        kind: string;
        title: string;
        text: string;
    }[];
    fields: string[];
};
type ReviewPage = Extract<Page, {
    kind: 'review' | 'confirm';
}>;
export declare function review(s: Screen, page: ReviewPage): import("./ui.js").Node;
export {};
