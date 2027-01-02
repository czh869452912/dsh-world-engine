import { TaskAccess } from './taskAccess.js';
import { WorldVersions } from './versions.js';
import { Subscriptions, type Subscription } from './subscriptions.js';
import { type NodeFocus } from '../knowledge/selection.js';
import { type RetainedQuote } from './retainedQuotes.js';
import { type TaskContext, type TaskSummary } from './taskRows.js';
import { Registry, type Check } from '../services/registry.js';
import { evaluate } from './schema.js';
import { type AuthorSettings, type WritingMode } from './preferences.js';
export interface LineOrigin {
    kind: 'fork' | 'trial' | 'meeting' | 'parallel';
    parents: string[];
    draft?: string;
    path?: string;
    anchors?: string[];
    note?: string;
    transfer?: unknown;
    event?: string;
}
export declare class Library {
    readonly registry: Registry;
    private db;
    readonly versions: WorldVersions;
    readonly subscriptions: Subscriptions;
    readonly access: TaskAccess;
    constructor(file: string, registry?: Registry, gitHome?: string);
    resourceStamp(): string | undefined;
    changeToken(stamp?: string | undefined): string;
    close(): void;
    approvedBrief(scope: string): string | undefined;
    decideBrief(session: string, book: string, scope: string, preview: string, allow: boolean): void;
    authorSettings(session: string | undefined, book: string): AuthorSettings;
    previewSettings(session: string, book: string, base: number, settings: AuthorSettings): AuthorSettings;
    setAuthorSettings(session: string, book: string, base: number, settings: AuthorSettings): void;
    requireScene(session: string, book: string, base: number, enabled: boolean): void;
    sceneRequired(session: string, book: string, base?: number): boolean;
    saveSample(session: string, book: string, source: {
        request: string;
        work: string;
        unit: string;
    }, payload: string): string;
    sampleCounts(book: string): {
        work: string;
        unit: string;
        count: number;
    }[];
    samples(book: string, work: string, unit: string, offset: number): {
        id: string;
        payload: string;
    }[];
    private tx;
    shelfName(book: string): string | undefined;
    availableTitle(title: string): string;
    prepareProject(session: string, book: string, request: string): {
        signature: string;
        pack(): Buffer<ArrayBuffer>;
        title: string;
    };
    exportProject(session: string, book: string, request: string): {
        title: string;
        signature: string;
        file: Buffer<ArrayBuffer>;
    };
    importProject(session: string, file: Buffer, title: string, link?: Subscription): string;
    proposeMedia(session: string, source: ReturnType<Library['read']>, file: {
        hash: string;
        mime: string;
        data: Buffer;
    }, label: string): {
        request: string;
    };
    media(book: string, hash: string): {
        mime: string;
        content: Uint8Array;
    } | undefined;
    saveSketch(session: string, book: string, source: string, task: string, plan: string, create: () => void): void;
    sketch(session: string, book: string, source: string, task?: string): any;
    sketchProgress(session: string, book: string, source: string, task: string, cursor?: string): any;
    startStream(session: string, book: string, source: string, task: string): {
        attempt: `${string}-${string}-${string}-${string}-${string}`;
        publish: (progress: unknown) => void;
        fail: (error: string) => import("node:sqlite").StatementResultingChanges;
        finish: (report: string, replay?: unknown) => void;
    };
    task(book: string, task: string, step?: number): {
        book: string;
        task: string;
        step: number;
        base: number;
        payload: string;
        proposal: string | null;
    } | undefined;
    taskState(book: string, task: string): {
        task: string;
        step: number;
        base: number;
        proposal: string | null;
    } | undefined;
    revisionTarget(book: string, request: string): {
        task: string;
        step: number;
    } | undefined;
    previousSubmission(book: string, ref: {
        task: string;
        step: number;
    } | {
        request: string;
    }): {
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
    } | undefined;
    liveDraft(book: string, session: string, base: number, scope?: 'session' | 'agent', context?: TaskContext): {
        task: string;
        step: number;
        status: string | null;
        proposal: string | null;
        passed: number;
    } | undefined;
    draftCount(book: string, base: number): number;
    tasks(book: string, page?: {
        base: number;
        filter: 'all' | 'past' | 'current' | 'tracked';
        query: string;
        offset: number;
    }, session?: string, context?: TaskContext): Record<string, import("node:sqlite").SQLOutputValue>[];
    sessionTasks(book: string, session: string, task?: string, step?: number): {
        task: string;
        step: number;
        base: number;
        latest: number;
        tracked: number | null;
        contextKey: string | null;
        contextObjective: string | null;
        contextRevision: number | null;
        origin: string | null;
        stage: string | null;
        planned: string | null;
        supersedes: string | null;
        objective: string;
        passed: number;
        status: "accepted" | "pending" | "rejected" | null;
        proposal: string | null;
    }[];
    taskHistory(book: string, task: string, step: number): Record<string, import("node:sqlite").SQLOutputValue>[];
    saveStep<T extends TaskSummary | string>(book: string, task: string, base: number, step: number, data: T, context?: TaskContext): void;
    reviewNotes(request: string): Record<string, string> | undefined;
    pauseReason(request: string): import("node:sqlite").SQLOutputValue | undefined;
    submitStep(book: string, task: string, step: number, label: string, project: unknown, pause?: string, review?: Record<string, string>): {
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
    } & {
        book: string;
        base: number;
        request: string;
        status: string;
        label: string;
    };
    list(): Record<string, import("node:sqlite").SQLOutputValue>[];
    snapshotBytes(request: string): number;
    read(request: string): ReturnType<typeof evaluate> & {
        book: string;
        base: number;
        request: string;
        status: string;
        label: string;
    };
    baseline({ book, base }: {
        book: string;
        base: number;
    }): {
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
    } & {
        book: string;
        base: number;
        request: string;
        status: string;
        label: string;
    };
    currentRevision(book: string): number | undefined;
    head(book: string): ({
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
    } & {
        book: string;
        base: number;
        request: string;
        status: string;
        label: string;
    }) | null;
    startingPoint(book: string): {
        book: string;
        base: number;
        request: string;
        label: string;
        status: string;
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
    } | null;
    workingHead(book: string): ({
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
    } & {
        book: string;
        base: number;
        request: string;
        status: string;
        label: string;
    }) | null;
    startDraft<T>(session: string, title: string, write: (book: string) => T): T;
    family(book: string): string;
    origin(book: string): LineOrigin | undefined;
    hasBranches(book: string): boolean;
    lines(book: string): {
        book: string;
        name: string;
        origin?: LineOrigin;
        versions: {
            revision: number;
            request: string;
            label: string;
            time: number;
            cut: number;
            authorCut?: number;
            events: number;
            entities: number;
        }[];
    }[];
    ancestor(book: string, request: string): {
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
    } & {
        book: string;
        base: number;
        request: string;
        status: string;
        label: string;
    };
    switchLine(session: string, book: string, target: string): void;
    private checkBranch;
    publishLines(session: string, book: string, lines: {
        name: string;
        origin: LineOrigin;
        project: ReturnType<typeof evaluate>['project'];
    }[]): `${string}-${string}-${string}-${string}-${string}`[];
    bound(session: string): string | undefined;
    createBound(session: string, project: unknown): void;
    bind(session: string, book: string): void;
    record(book: string, session: string, source: string, call?: string, request?: string, base?: number): void;
    trace(book: string): Record<string, import("node:sqlite").SQLOutputValue>[];
    sessionTrace(book: string, session: string, offset: number, withRequest?: boolean): {
        id: number;
        source: string;
        base: number | null;
        request: string | null;
    }[];
    submissions(book: string, session: string): {
        request: string;
        label: string;
        base: number;
        status: "accepted" | "pending" | "rejected";
        call: string | null;
    }[];
    sessionEntries(book: string, session: string, pending?: boolean, request?: string): {
        request: string;
        label: string;
        base: number;
        status: "accepted" | "pending" | "rejected";
        call: string | null;
    }[];
    submitted(book: string, session: string, call: string): string | undefined;
    writingMode(session?: string): WritingMode;
    setWritingMode(session: string, mode: WritingMode): void;
    summary(session: string): {
        token: string;
        writingMode: "story" | "setting" | "general" | "auto" | "analysis";
    } | {
        world: string | undefined;
        version: number;
        branch: string;
        token: string;
        writingMode: "story" | "setting" | "general" | "auto" | "analysis";
        book: string;
        pending: number;
        drafts: number;
    };
    nodeFocus(book: string, session?: string): (NodeFocus & {
        title: string;
    }) | undefined;
    setNodeFocus(book: string, session: string, focus: NodeFocus | null): void;
    focus(book: string, session?: string): {
        base: number;
        passage: string;
        actor: string | null;
        start: number;
        end: number;
    } | undefined;
    setFocus(book: string, target: {
        base: number;
        passage: string;
        actor?: string;
        start: number;
        end: number;
    } | null, session?: string): {
        base: number;
        passage: string;
        actor: string | null;
        start: number;
        end: number;
    } | null | undefined;
    private scriptIdentities;
    retainedQuotes(request: string): RetainedQuote[];
    retainedCount(request: string): number;
    quoteIssues(before: ReturnType<typeof evaluate> & {
        request: string;
    }, after: ReturnType<typeof evaluate>): import("./historyReview.js").ProductionIssue[];
    private checkQuotes;
    propose(book: string, base: number, label: string, input: unknown, request?: string, { requireScene }?: {
        requireScene: boolean;
    }): {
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
    } & {
        book: string;
        base: number;
        request: string;
        status: string;
        label: string;
    };
    feedback(request: string): string | undefined;
    proposalRequirements(book: string, request: string): {
        checks: Check[];
        needsScene: boolean;
    };
    deliveryChecks(item: ReturnType<Library['read']>): ((import("../services/registry.js").Verdict & {
        check: Check;
    }) | {
        gate: {
            id: string;
            title: string;
        };
        ok: boolean;
        reason?: string;
        check: Check;
    })[];
    decide(request: string, approve: boolean, note?: string, confirmLocks?: boolean): {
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
    } & {
        book: string;
        base: number;
        request: string;
        status: string;
        label: string;
    };
}
