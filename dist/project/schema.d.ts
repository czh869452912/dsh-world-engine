import type { Project } from './model.js';
export * from './model.js';
import { type Run } from '../engine/index.js';
export declare function scenario(project: Project, registry?: import("../services/registry.js").Registry): {
    world: string;
    branch: string;
    domains: Record<string, (string | number | boolean)[]>;
    actions: {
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
            exact?: {
                source: string;
                delivered: number;
                index: number;
                rule: string;
                proof: string;
                choices?: string[] | undefined;
                contextVersion?: 2 | undefined;
            } | undefined;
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
        produce?: Record<string, number> | undefined;
        interruptWhen?: Record<string, string | number | boolean> | undefined;
        consume?: Record<string, number> | undefined;
        duration?: number | undefined;
        offer?: {
            via: string;
            label: string;
            aim?: string | undefined;
        } | undefined;
    }[];
};
export declare function evaluate(input: unknown, registry?: import("../services/registry.js").Registry): {
    project: {
        world: string;
        branch: string;
        horizon: number;
        domains: Record<string, (string | number | boolean)[]>;
        actions: {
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
                exact?: {
                    source: string;
                    delivered: number;
                    index: number;
                    rule: string;
                    proof: string;
                    choices?: string[] | undefined;
                    contextVersion?: 2 | undefined;
                } | undefined;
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
            produce?: Record<string, number> | undefined;
            interruptWhen?: Record<string, string | number | boolean> | undefined;
            consume?: Record<string, number> | undefined;
            duration?: number | undefined;
            offer?: {
                via: string;
                label: string;
                aim?: string | undefined;
            } | undefined;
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
                version: string;
                passage: string;
                quote: string;
            };
            evidence: ({
                version: string;
                passage: string;
                quote: string;
            } | null)[];
            earliest: number;
            due: number;
            id?: string | undefined;
            payoff?: {
                version: string;
                passage: string;
                quote: string;
            } | undefined;
        }[];
        assets: {
            target: string;
            name: string;
            kind: "other" | "image" | "audio" | "video" | "model3d";
            uri: string;
            credit: string;
            links?: {
                id: string;
                kind: "object" | "thread" | "person" | "character" | "faction" | "location" | "lore" | "event" | "chapter" | "passage" | "other";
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
        }[] | undefined;
        claims?: {
            status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
            id: string;
            text: string;
            at?: number | undefined;
            tags?: string[] | undefined;
            about?: string[] | undefined;
            supports?: ({
                version: string;
                passage: string;
                quote: string;
            } | {
                source: string;
                version: string;
                locator: string;
                quote?: string | undefined;
            } | {
                ref: string;
            })[] | undefined;
            counters?: ({
                version: string;
                passage: string;
                quote: string;
            } | {
                source: string;
                version: string;
                locator: string;
                quote?: string | undefined;
            } | {
                ref: string;
            })[] | undefined;
            test?: {
                from: number;
                kind: "event";
                before: number;
                actor?: string | undefined;
                sets?: Record<string, string | number | boolean> | undefined;
                event?: string | undefined;
                forbid?: boolean | undefined;
            } | {
                at: number;
                key: string;
                kind: "fact";
                equals: string | number | boolean;
            } | {
                at: number;
                key: string;
                actor: string;
                kind: "belief";
                equals: string | number | boolean;
            } | undefined;
        }[] | undefined;
        gates?: {
            id: string;
            title: string;
            check: {
                kind: string;
            } & {
                [k: string]: unknown;
            };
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
                at: number;
                key: string;
                kind: "fact";
                equals: string | number | boolean;
            } | {
                at: number;
                key: string;
                actor: string;
                kind: "belief";
                equals: string | number | boolean;
            };
            after?: string | undefined;
            tracks?: string[] | undefined;
        }[] | undefined;
        scriptDecisions?: {
            status: "archived" | "deferred" | "uncertain";
            event: string;
            reason: string;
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
        }[] | undefined;
        relations?: {
            id: string;
            from: string;
            to: string;
            label: string;
            membership?: boolean | undefined;
            event?: string | undefined;
            ended?: boolean | undefined;
        }[] | undefined;
        extensions?: Record<string, {
            version: string;
            data?: unknown;
        }> | undefined;
        entities?: {
            id: string;
            name: string;
            kind: "object" | "thread" | "character" | "faction" | "location" | "lore";
            summary?: string | undefined;
            aliases?: string[] | undefined;
            profile?: Record<string, string | number | boolean> | undefined;
        }[] | undefined;
        stateBindings?: {
            key: string;
            ref: string;
            attribute: string;
            field: string;
            aliases?: string[] | undefined;
            ordered?: boolean | undefined;
            archived?: Record<string, string | number | boolean> | undefined;
        }[] | undefined;
    };
    events: import("../engine/model.js").Outcome[];
    through: number;
    waiting: import("../engine/model.js").Waiting[];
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
};
export declare function parseProject(input: unknown): {
    world: string;
    branch: string;
    horizon: number;
    domains: Record<string, (string | number | boolean)[]>;
    actions: {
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
            exact?: {
                source: string;
                delivered: number;
                index: number;
                rule: string;
                proof: string;
                choices?: string[] | undefined;
                contextVersion?: 2 | undefined;
            } | undefined;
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
        produce?: Record<string, number> | undefined;
        interruptWhen?: Record<string, string | number | boolean> | undefined;
        consume?: Record<string, number> | undefined;
        duration?: number | undefined;
        offer?: {
            via: string;
            label: string;
            aim?: string | undefined;
        } | undefined;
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
            version: string;
            passage: string;
            quote: string;
        };
        evidence: ({
            version: string;
            passage: string;
            quote: string;
        } | null)[];
        earliest: number;
        due: number;
        id?: string | undefined;
        payoff?: {
            version: string;
            passage: string;
            quote: string;
        } | undefined;
    }[];
    assets: {
        target: string;
        name: string;
        kind: "other" | "image" | "audio" | "video" | "model3d";
        uri: string;
        credit: string;
        links?: {
            id: string;
            kind: "object" | "thread" | "person" | "character" | "faction" | "location" | "lore" | "event" | "chapter" | "passage" | "other";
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
    }[] | undefined;
    claims?: {
        status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
        id: string;
        text: string;
        at?: number | undefined;
        tags?: string[] | undefined;
        about?: string[] | undefined;
        supports?: ({
            version: string;
            passage: string;
            quote: string;
        } | {
            source: string;
            version: string;
            locator: string;
            quote?: string | undefined;
        } | {
            ref: string;
        })[] | undefined;
        counters?: ({
            version: string;
            passage: string;
            quote: string;
        } | {
            source: string;
            version: string;
            locator: string;
            quote?: string | undefined;
        } | {
            ref: string;
        })[] | undefined;
        test?: {
            from: number;
            kind: "event";
            before: number;
            actor?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            event?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            actor: string;
            kind: "belief";
            equals: string | number | boolean;
        } | undefined;
    }[] | undefined;
    gates?: {
        id: string;
        title: string;
        check: {
            kind: string;
        } & {
            [k: string]: unknown;
        };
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
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            actor: string;
            kind: "belief";
            equals: string | number | boolean;
        };
        after?: string | undefined;
        tracks?: string[] | undefined;
    }[] | undefined;
    scriptDecisions?: {
        status: "archived" | "deferred" | "uncertain";
        event: string;
        reason: string;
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
    }[] | undefined;
    relations?: {
        id: string;
        from: string;
        to: string;
        label: string;
        membership?: boolean | undefined;
        event?: string | undefined;
        ended?: boolean | undefined;
    }[] | undefined;
    extensions?: Record<string, {
        version: string;
        data?: unknown;
    }> | undefined;
    entities?: {
        id: string;
        name: string;
        kind: "object" | "thread" | "character" | "faction" | "location" | "lore";
        summary?: string | undefined;
        aliases?: string[] | undefined;
        profile?: Record<string, string | number | boolean> | undefined;
    }[] | undefined;
    stateBindings?: {
        key: string;
        ref: string;
        attribute: string;
        field: string;
        aliases?: string[] | undefined;
        ordered?: boolean | undefined;
        archived?: Record<string, string | number | boolean> | undefined;
    }[] | undefined;
};
export declare function finishProject(project: Project, run: Run): {
    project: {
        world: string;
        branch: string;
        horizon: number;
        domains: Record<string, (string | number | boolean)[]>;
        actions: {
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
                exact?: {
                    source: string;
                    delivered: number;
                    index: number;
                    rule: string;
                    proof: string;
                    choices?: string[] | undefined;
                    contextVersion?: 2 | undefined;
                } | undefined;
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
            produce?: Record<string, number> | undefined;
            interruptWhen?: Record<string, string | number | boolean> | undefined;
            consume?: Record<string, number> | undefined;
            duration?: number | undefined;
            offer?: {
                via: string;
                label: string;
                aim?: string | undefined;
            } | undefined;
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
                version: string;
                passage: string;
                quote: string;
            };
            evidence: ({
                version: string;
                passage: string;
                quote: string;
            } | null)[];
            earliest: number;
            due: number;
            id?: string | undefined;
            payoff?: {
                version: string;
                passage: string;
                quote: string;
            } | undefined;
        }[];
        assets: {
            target: string;
            name: string;
            kind: "other" | "image" | "audio" | "video" | "model3d";
            uri: string;
            credit: string;
            links?: {
                id: string;
                kind: "object" | "thread" | "person" | "character" | "faction" | "location" | "lore" | "event" | "chapter" | "passage" | "other";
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
        }[] | undefined;
        claims?: {
            status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
            id: string;
            text: string;
            at?: number | undefined;
            tags?: string[] | undefined;
            about?: string[] | undefined;
            supports?: ({
                version: string;
                passage: string;
                quote: string;
            } | {
                source: string;
                version: string;
                locator: string;
                quote?: string | undefined;
            } | {
                ref: string;
            })[] | undefined;
            counters?: ({
                version: string;
                passage: string;
                quote: string;
            } | {
                source: string;
                version: string;
                locator: string;
                quote?: string | undefined;
            } | {
                ref: string;
            })[] | undefined;
            test?: {
                from: number;
                kind: "event";
                before: number;
                actor?: string | undefined;
                sets?: Record<string, string | number | boolean> | undefined;
                event?: string | undefined;
                forbid?: boolean | undefined;
            } | {
                at: number;
                key: string;
                kind: "fact";
                equals: string | number | boolean;
            } | {
                at: number;
                key: string;
                actor: string;
                kind: "belief";
                equals: string | number | boolean;
            } | undefined;
        }[] | undefined;
        gates?: {
            id: string;
            title: string;
            check: {
                kind: string;
            } & {
                [k: string]: unknown;
            };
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
                at: number;
                key: string;
                kind: "fact";
                equals: string | number | boolean;
            } | {
                at: number;
                key: string;
                actor: string;
                kind: "belief";
                equals: string | number | boolean;
            };
            after?: string | undefined;
            tracks?: string[] | undefined;
        }[] | undefined;
        scriptDecisions?: {
            status: "archived" | "deferred" | "uncertain";
            event: string;
            reason: string;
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
        }[] | undefined;
        relations?: {
            id: string;
            from: string;
            to: string;
            label: string;
            membership?: boolean | undefined;
            event?: string | undefined;
            ended?: boolean | undefined;
        }[] | undefined;
        extensions?: Record<string, {
            version: string;
            data?: unknown;
        }> | undefined;
        entities?: {
            id: string;
            name: string;
            kind: "object" | "thread" | "character" | "faction" | "location" | "lore";
            summary?: string | undefined;
            aliases?: string[] | undefined;
            profile?: Record<string, string | number | boolean> | undefined;
        }[] | undefined;
        stateBindings?: {
            key: string;
            ref: string;
            attribute: string;
            field: string;
            aliases?: string[] | undefined;
            ordered?: boolean | undefined;
            archived?: Record<string, string | number | boolean> | undefined;
        }[] | undefined;
    };
    events: import("../engine/model.js").Outcome[];
    through: number;
    waiting: import("../engine/model.js").Waiting[];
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
};
