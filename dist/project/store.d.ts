import { type NodeFocus } from '../knowledge/selection.js';
import { Registry } from '../services/registry.js';
import { evaluate } from './schema.js';
import { type WritingMode } from './preferences.js';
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
    constructor(file: string, registry?: Registry);
    changeToken(): string;
    close(): void;
    private tx;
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
            fragment?: {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
            messages?: {
                to: string;
                via: string;
                memory?: {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                } | undefined;
                delay?: number | undefined;
                believes?: Record<string, string | number | boolean> | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
            }[] | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            response?: {
                via: string;
                source: string;
                delivered: number;
                reason: string;
                index?: number | undefined;
            } | undefined;
            goal?: string | undefined;
            choice?: string | undefined;
            expects?: Record<string, string | number | boolean> | undefined;
            after?: string[] | undefined;
            priority?: number | undefined;
            until?: number | undefined;
            produce?: Record<string, number> | undefined;
            interruptWhen?: Record<string, string | number | boolean> | undefined;
            consume?: Record<string, number> | undefined;
            duration?: number | undefined;
            actor?: string | undefined;
            needs?: Record<string, string | number | boolean> | undefined;
            uses?: string[] | undefined;
            onFailure?: {
                messages?: {
                    to: string;
                    via: string;
                    memory?: {
                        note: string;
                        attitude?: {
                            person: string;
                            aspects: Record<string, string | number | boolean>;
                        } | undefined;
                        trust?: {
                            person: string;
                            delta: number;
                        } | undefined;
                    } | undefined;
                    delay?: number | undefined;
                    believes?: Record<string, string | number | boolean> | undefined;
                    fragment?: {
                        track: string;
                        title: string;
                        detail: string;
                        relation?: [string, string, string] | undefined;
                        origin?: string | undefined;
                        offstage?: boolean | undefined;
                    } | undefined;
                }[] | undefined;
                sets?: Record<string, string | number | boolean> | undefined;
            } | undefined;
        }[];
        goals: {
            at: number;
            id: string;
            until: number;
            actor: string;
            target: Record<string, string | number | boolean>;
            trust?: {
                person: string;
                min: number;
            } | undefined;
            priority?: number | undefined;
            motive?: {
                thread: string;
                id: string;
                stage: number;
            } | undefined;
            paused?: boolean | undefined;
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
            sets: Record<string, string | number | boolean>;
            actor: string;
            needs: Record<string, string | number | boolean>;
            trust?: {
                person: string;
                min: number;
            } | undefined;
            fragment?: {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
            messages?: {
                to: string;
                via: string;
                memory?: {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                } | undefined;
                delay?: number | undefined;
                believes?: Record<string, string | number | boolean> | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
            }[] | undefined;
            produce?: Record<string, number> | undefined;
            interruptWhen?: Record<string, string | number | boolean> | undefined;
            consume?: Record<string, number> | undefined;
            duration?: number | undefined;
            uses?: string[] | undefined;
            onFailure?: {
                messages?: {
                    to: string;
                    via: string;
                    memory?: {
                        note: string;
                        attitude?: {
                            person: string;
                            aspects: Record<string, string | number | boolean>;
                        } | undefined;
                        trust?: {
                            person: string;
                            delta: number;
                        } | undefined;
                    } | undefined;
                    delay?: number | undefined;
                    believes?: Record<string, string | number | boolean> | undefined;
                    fragment?: {
                        track: string;
                        title: string;
                        detail: string;
                        relation?: [string, string, string] | undefined;
                        origin?: string | undefined;
                        offstage?: boolean | undefined;
                    } | undefined;
                }[] | undefined;
                sets?: Record<string, string | number | boolean> | undefined;
            } | undefined;
            cost?: number | undefined;
        }[];
        passages: {
            id: string;
            event: string;
            version: string;
            text: string;
            reveals: string[];
            chapter?: string | undefined;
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
            name: string;
            kind: "image" | "audio" | "video" | "model3d" | "other";
            target: string;
            uri: string;
            credit: string;
            mediaId?: string | undefined;
            revision?: number | undefined;
            links?: {
                id: string;
                kind: "object" | "character" | "faction" | "location" | "thread" | "lore" | "event" | "person" | "chapter" | "passage" | "other";
                version?: string | undefined;
            }[] | undefined;
        }[];
        storyAnchors?: {
            id: string;
            title: string;
            origin: "source" | "author" | "suggestion";
            strength: "locked" | "guided" | "preferred" | "exploratory";
            condition: {
                kind: "event";
                from: number;
                before: number;
                event?: string | undefined;
                sets?: Record<string, string | number | boolean> | undefined;
                actor?: string | undefined;
                forbid?: boolean | undefined;
            } | {
                at: number;
                key: string;
                kind: "fact";
                equals: string | number | boolean;
            } | {
                at: number;
                key: string;
                kind: "belief";
                actor: string;
                equals: string | number | boolean;
            };
            after?: string | undefined;
            tracks?: string[] | undefined;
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
            name: string;
            id: string;
            kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
            summary?: string | undefined;
            aliases?: string[] | undefined;
            profile?: Record<string, string | number | boolean> | undefined;
        }[] | undefined;
    } | undefined;
    liveDraft(book: string, session: string, base: number): {
        task: string;
        step: number;
        status: string | null;
        proposal: string | null;
        passed: number;
    } | undefined;
    tasks(book: string): Record<string, import("node:sqlite").SQLOutputValue>[];
    taskHistory(book: string, task: string, step: number): Record<string, import("node:sqlite").SQLOutputValue>[];
    saveStep(book: string, task: string, base: number, step: number, payload: string): void;
    pauseReason(request: string): import("node:sqlite").SQLOutputValue | undefined;
    submitStep(book: string, task: string, step: number, label: string, project: unknown, pause?: string): {
        project: {
            world: string;
            branch: string;
            horizon: number;
            domains: Record<string, (string | number | boolean)[]>;
            actions: {
                at: number;
                id: string;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
                messages?: {
                    to: string;
                    via: string;
                    memory?: {
                        note: string;
                        attitude?: {
                            person: string;
                            aspects: Record<string, string | number | boolean>;
                        } | undefined;
                        trust?: {
                            person: string;
                            delta: number;
                        } | undefined;
                    } | undefined;
                    delay?: number | undefined;
                    believes?: Record<string, string | number | boolean> | undefined;
                    fragment?: {
                        track: string;
                        title: string;
                        detail: string;
                        relation?: [string, string, string] | undefined;
                        origin?: string | undefined;
                        offstage?: boolean | undefined;
                    } | undefined;
                }[] | undefined;
                sets?: Record<string, string | number | boolean> | undefined;
                response?: {
                    via: string;
                    source: string;
                    delivered: number;
                    reason: string;
                    index?: number | undefined;
                } | undefined;
                goal?: string | undefined;
                choice?: string | undefined;
                expects?: Record<string, string | number | boolean> | undefined;
                after?: string[] | undefined;
                priority?: number | undefined;
                until?: number | undefined;
                produce?: Record<string, number> | undefined;
                interruptWhen?: Record<string, string | number | boolean> | undefined;
                consume?: Record<string, number> | undefined;
                duration?: number | undefined;
                actor?: string | undefined;
                needs?: Record<string, string | number | boolean> | undefined;
                uses?: string[] | undefined;
                onFailure?: {
                    messages?: {
                        to: string;
                        via: string;
                        memory?: {
                            note: string;
                            attitude?: {
                                person: string;
                                aspects: Record<string, string | number | boolean>;
                            } | undefined;
                            trust?: {
                                person: string;
                                delta: number;
                            } | undefined;
                        } | undefined;
                        delay?: number | undefined;
                        believes?: Record<string, string | number | boolean> | undefined;
                        fragment?: {
                            track: string;
                            title: string;
                            detail: string;
                            relation?: [string, string, string] | undefined;
                            origin?: string | undefined;
                            offstage?: boolean | undefined;
                        } | undefined;
                    }[] | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                } | undefined;
            }[];
            goals: {
                at: number;
                id: string;
                until: number;
                actor: string;
                target: Record<string, string | number | boolean>;
                trust?: {
                    person: string;
                    min: number;
                } | undefined;
                priority?: number | undefined;
                motive?: {
                    thread: string;
                    id: string;
                    stage: number;
                } | undefined;
                paused?: boolean | undefined;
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
                sets: Record<string, string | number | boolean>;
                actor: string;
                needs: Record<string, string | number | boolean>;
                trust?: {
                    person: string;
                    min: number;
                } | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
                messages?: {
                    to: string;
                    via: string;
                    memory?: {
                        note: string;
                        attitude?: {
                            person: string;
                            aspects: Record<string, string | number | boolean>;
                        } | undefined;
                        trust?: {
                            person: string;
                            delta: number;
                        } | undefined;
                    } | undefined;
                    delay?: number | undefined;
                    believes?: Record<string, string | number | boolean> | undefined;
                    fragment?: {
                        track: string;
                        title: string;
                        detail: string;
                        relation?: [string, string, string] | undefined;
                        origin?: string | undefined;
                        offstage?: boolean | undefined;
                    } | undefined;
                }[] | undefined;
                produce?: Record<string, number> | undefined;
                interruptWhen?: Record<string, string | number | boolean> | undefined;
                consume?: Record<string, number> | undefined;
                duration?: number | undefined;
                uses?: string[] | undefined;
                onFailure?: {
                    messages?: {
                        to: string;
                        via: string;
                        memory?: {
                            note: string;
                            attitude?: {
                                person: string;
                                aspects: Record<string, string | number | boolean>;
                            } | undefined;
                            trust?: {
                                person: string;
                                delta: number;
                            } | undefined;
                        } | undefined;
                        delay?: number | undefined;
                        believes?: Record<string, string | number | boolean> | undefined;
                        fragment?: {
                            track: string;
                            title: string;
                            detail: string;
                            relation?: [string, string, string] | undefined;
                            origin?: string | undefined;
                            offstage?: boolean | undefined;
                        } | undefined;
                    }[] | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                } | undefined;
                cost?: number | undefined;
            }[];
            passages: {
                id: string;
                event: string;
                version: string;
                text: string;
                reveals: string[];
                chapter?: string | undefined;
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
                name: string;
                kind: "image" | "audio" | "video" | "model3d" | "other";
                target: string;
                uri: string;
                credit: string;
                mediaId?: string | undefined;
                revision?: number | undefined;
                links?: {
                    id: string;
                    kind: "object" | "character" | "faction" | "location" | "thread" | "lore" | "event" | "person" | "chapter" | "passage" | "other";
                    version?: string | undefined;
                }[] | undefined;
            }[];
            storyAnchors?: {
                id: string;
                title: string;
                origin: "source" | "author" | "suggestion";
                strength: "locked" | "guided" | "preferred" | "exploratory";
                condition: {
                    kind: "event";
                    from: number;
                    before: number;
                    event?: string | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                    actor?: string | undefined;
                    forbid?: boolean | undefined;
                } | {
                    at: number;
                    key: string;
                    kind: "fact";
                    equals: string | number | boolean;
                } | {
                    at: number;
                    key: string;
                    kind: "belief";
                    actor: string;
                    equals: string | number | boolean;
                };
                after?: string | undefined;
                tracks?: string[] | undefined;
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
                name: string;
                id: string;
                kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
                summary?: string | undefined;
                aliases?: string[] | undefined;
                profile?: Record<string, string | number | boolean> | undefined;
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
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
                messages?: {
                    to: string;
                    via: string;
                    memory?: {
                        note: string;
                        attitude?: {
                            person: string;
                            aspects: Record<string, string | number | boolean>;
                        } | undefined;
                        trust?: {
                            person: string;
                            delta: number;
                        } | undefined;
                    } | undefined;
                    delay?: number | undefined;
                    believes?: Record<string, string | number | boolean> | undefined;
                    fragment?: {
                        track: string;
                        title: string;
                        detail: string;
                        relation?: [string, string, string] | undefined;
                        origin?: string | undefined;
                        offstage?: boolean | undefined;
                    } | undefined;
                }[] | undefined;
                sets?: Record<string, string | number | boolean> | undefined;
                response?: {
                    via: string;
                    source: string;
                    delivered: number;
                    reason: string;
                    index?: number | undefined;
                } | undefined;
                goal?: string | undefined;
                choice?: string | undefined;
                expects?: Record<string, string | number | boolean> | undefined;
                after?: string[] | undefined;
                priority?: number | undefined;
                until?: number | undefined;
                produce?: Record<string, number> | undefined;
                interruptWhen?: Record<string, string | number | boolean> | undefined;
                consume?: Record<string, number> | undefined;
                duration?: number | undefined;
                actor?: string | undefined;
                needs?: Record<string, string | number | boolean> | undefined;
                uses?: string[] | undefined;
                onFailure?: {
                    messages?: {
                        to: string;
                        via: string;
                        memory?: {
                            note: string;
                            attitude?: {
                                person: string;
                                aspects: Record<string, string | number | boolean>;
                            } | undefined;
                            trust?: {
                                person: string;
                                delta: number;
                            } | undefined;
                        } | undefined;
                        delay?: number | undefined;
                        believes?: Record<string, string | number | boolean> | undefined;
                        fragment?: {
                            track: string;
                            title: string;
                            detail: string;
                            relation?: [string, string, string] | undefined;
                            origin?: string | undefined;
                            offstage?: boolean | undefined;
                        } | undefined;
                    }[] | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                } | undefined;
            }[];
            goals: {
                at: number;
                id: string;
                until: number;
                actor: string;
                target: Record<string, string | number | boolean>;
                trust?: {
                    person: string;
                    min: number;
                } | undefined;
                priority?: number | undefined;
                motive?: {
                    thread: string;
                    id: string;
                    stage: number;
                } | undefined;
                paused?: boolean | undefined;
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
                sets: Record<string, string | number | boolean>;
                actor: string;
                needs: Record<string, string | number | boolean>;
                trust?: {
                    person: string;
                    min: number;
                } | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
                messages?: {
                    to: string;
                    via: string;
                    memory?: {
                        note: string;
                        attitude?: {
                            person: string;
                            aspects: Record<string, string | number | boolean>;
                        } | undefined;
                        trust?: {
                            person: string;
                            delta: number;
                        } | undefined;
                    } | undefined;
                    delay?: number | undefined;
                    believes?: Record<string, string | number | boolean> | undefined;
                    fragment?: {
                        track: string;
                        title: string;
                        detail: string;
                        relation?: [string, string, string] | undefined;
                        origin?: string | undefined;
                        offstage?: boolean | undefined;
                    } | undefined;
                }[] | undefined;
                produce?: Record<string, number> | undefined;
                interruptWhen?: Record<string, string | number | boolean> | undefined;
                consume?: Record<string, number> | undefined;
                duration?: number | undefined;
                uses?: string[] | undefined;
                onFailure?: {
                    messages?: {
                        to: string;
                        via: string;
                        memory?: {
                            note: string;
                            attitude?: {
                                person: string;
                                aspects: Record<string, string | number | boolean>;
                            } | undefined;
                            trust?: {
                                person: string;
                                delta: number;
                            } | undefined;
                        } | undefined;
                        delay?: number | undefined;
                        believes?: Record<string, string | number | boolean> | undefined;
                        fragment?: {
                            track: string;
                            title: string;
                            detail: string;
                            relation?: [string, string, string] | undefined;
                            origin?: string | undefined;
                            offstage?: boolean | undefined;
                        } | undefined;
                    }[] | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                } | undefined;
                cost?: number | undefined;
            }[];
            passages: {
                id: string;
                event: string;
                version: string;
                text: string;
                reveals: string[];
                chapter?: string | undefined;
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
                name: string;
                kind: "image" | "audio" | "video" | "model3d" | "other";
                target: string;
                uri: string;
                credit: string;
                mediaId?: string | undefined;
                revision?: number | undefined;
                links?: {
                    id: string;
                    kind: "object" | "character" | "faction" | "location" | "thread" | "lore" | "event" | "person" | "chapter" | "passage" | "other";
                    version?: string | undefined;
                }[] | undefined;
            }[];
            storyAnchors?: {
                id: string;
                title: string;
                origin: "source" | "author" | "suggestion";
                strength: "locked" | "guided" | "preferred" | "exploratory";
                condition: {
                    kind: "event";
                    from: number;
                    before: number;
                    event?: string | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                    actor?: string | undefined;
                    forbid?: boolean | undefined;
                } | {
                    at: number;
                    key: string;
                    kind: "fact";
                    equals: string | number | boolean;
                } | {
                    at: number;
                    key: string;
                    kind: "belief";
                    actor: string;
                    equals: string | number | boolean;
                };
                after?: string | undefined;
                tracks?: string[] | undefined;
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
                name: string;
                id: string;
                kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
                summary?: string | undefined;
                aliases?: string[] | undefined;
                profile?: Record<string, string | number | boolean> | undefined;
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
    head(book: string): ({
        project: {
            world: string;
            branch: string;
            horizon: number;
            domains: Record<string, (string | number | boolean)[]>;
            actions: {
                at: number;
                id: string;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
                messages?: {
                    to: string;
                    via: string;
                    memory?: {
                        note: string;
                        attitude?: {
                            person: string;
                            aspects: Record<string, string | number | boolean>;
                        } | undefined;
                        trust?: {
                            person: string;
                            delta: number;
                        } | undefined;
                    } | undefined;
                    delay?: number | undefined;
                    believes?: Record<string, string | number | boolean> | undefined;
                    fragment?: {
                        track: string;
                        title: string;
                        detail: string;
                        relation?: [string, string, string] | undefined;
                        origin?: string | undefined;
                        offstage?: boolean | undefined;
                    } | undefined;
                }[] | undefined;
                sets?: Record<string, string | number | boolean> | undefined;
                response?: {
                    via: string;
                    source: string;
                    delivered: number;
                    reason: string;
                    index?: number | undefined;
                } | undefined;
                goal?: string | undefined;
                choice?: string | undefined;
                expects?: Record<string, string | number | boolean> | undefined;
                after?: string[] | undefined;
                priority?: number | undefined;
                until?: number | undefined;
                produce?: Record<string, number> | undefined;
                interruptWhen?: Record<string, string | number | boolean> | undefined;
                consume?: Record<string, number> | undefined;
                duration?: number | undefined;
                actor?: string | undefined;
                needs?: Record<string, string | number | boolean> | undefined;
                uses?: string[] | undefined;
                onFailure?: {
                    messages?: {
                        to: string;
                        via: string;
                        memory?: {
                            note: string;
                            attitude?: {
                                person: string;
                                aspects: Record<string, string | number | boolean>;
                            } | undefined;
                            trust?: {
                                person: string;
                                delta: number;
                            } | undefined;
                        } | undefined;
                        delay?: number | undefined;
                        believes?: Record<string, string | number | boolean> | undefined;
                        fragment?: {
                            track: string;
                            title: string;
                            detail: string;
                            relation?: [string, string, string] | undefined;
                            origin?: string | undefined;
                            offstage?: boolean | undefined;
                        } | undefined;
                    }[] | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                } | undefined;
            }[];
            goals: {
                at: number;
                id: string;
                until: number;
                actor: string;
                target: Record<string, string | number | boolean>;
                trust?: {
                    person: string;
                    min: number;
                } | undefined;
                priority?: number | undefined;
                motive?: {
                    thread: string;
                    id: string;
                    stage: number;
                } | undefined;
                paused?: boolean | undefined;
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
                sets: Record<string, string | number | boolean>;
                actor: string;
                needs: Record<string, string | number | boolean>;
                trust?: {
                    person: string;
                    min: number;
                } | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
                messages?: {
                    to: string;
                    via: string;
                    memory?: {
                        note: string;
                        attitude?: {
                            person: string;
                            aspects: Record<string, string | number | boolean>;
                        } | undefined;
                        trust?: {
                            person: string;
                            delta: number;
                        } | undefined;
                    } | undefined;
                    delay?: number | undefined;
                    believes?: Record<string, string | number | boolean> | undefined;
                    fragment?: {
                        track: string;
                        title: string;
                        detail: string;
                        relation?: [string, string, string] | undefined;
                        origin?: string | undefined;
                        offstage?: boolean | undefined;
                    } | undefined;
                }[] | undefined;
                produce?: Record<string, number> | undefined;
                interruptWhen?: Record<string, string | number | boolean> | undefined;
                consume?: Record<string, number> | undefined;
                duration?: number | undefined;
                uses?: string[] | undefined;
                onFailure?: {
                    messages?: {
                        to: string;
                        via: string;
                        memory?: {
                            note: string;
                            attitude?: {
                                person: string;
                                aspects: Record<string, string | number | boolean>;
                            } | undefined;
                            trust?: {
                                person: string;
                                delta: number;
                            } | undefined;
                        } | undefined;
                        delay?: number | undefined;
                        believes?: Record<string, string | number | boolean> | undefined;
                        fragment?: {
                            track: string;
                            title: string;
                            detail: string;
                            relation?: [string, string, string] | undefined;
                            origin?: string | undefined;
                            offstage?: boolean | undefined;
                        } | undefined;
                    }[] | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                } | undefined;
                cost?: number | undefined;
            }[];
            passages: {
                id: string;
                event: string;
                version: string;
                text: string;
                reveals: string[];
                chapter?: string | undefined;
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
                name: string;
                kind: "image" | "audio" | "video" | "model3d" | "other";
                target: string;
                uri: string;
                credit: string;
                mediaId?: string | undefined;
                revision?: number | undefined;
                links?: {
                    id: string;
                    kind: "object" | "character" | "faction" | "location" | "thread" | "lore" | "event" | "person" | "chapter" | "passage" | "other";
                    version?: string | undefined;
                }[] | undefined;
            }[];
            storyAnchors?: {
                id: string;
                title: string;
                origin: "source" | "author" | "suggestion";
                strength: "locked" | "guided" | "preferred" | "exploratory";
                condition: {
                    kind: "event";
                    from: number;
                    before: number;
                    event?: string | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                    actor?: string | undefined;
                    forbid?: boolean | undefined;
                } | {
                    at: number;
                    key: string;
                    kind: "fact";
                    equals: string | number | boolean;
                } | {
                    at: number;
                    key: string;
                    kind: "belief";
                    actor: string;
                    equals: string | number | boolean;
                };
                after?: string | undefined;
                tracks?: string[] | undefined;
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
                name: string;
                id: string;
                kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
                summary?: string | undefined;
                aliases?: string[] | undefined;
                profile?: Record<string, string | number | boolean> | undefined;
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
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
                messages?: {
                    to: string;
                    via: string;
                    memory?: {
                        note: string;
                        attitude?: {
                            person: string;
                            aspects: Record<string, string | number | boolean>;
                        } | undefined;
                        trust?: {
                            person: string;
                            delta: number;
                        } | undefined;
                    } | undefined;
                    delay?: number | undefined;
                    believes?: Record<string, string | number | boolean> | undefined;
                    fragment?: {
                        track: string;
                        title: string;
                        detail: string;
                        relation?: [string, string, string] | undefined;
                        origin?: string | undefined;
                        offstage?: boolean | undefined;
                    } | undefined;
                }[] | undefined;
                sets?: Record<string, string | number | boolean> | undefined;
                response?: {
                    via: string;
                    source: string;
                    delivered: number;
                    reason: string;
                    index?: number | undefined;
                } | undefined;
                goal?: string | undefined;
                choice?: string | undefined;
                expects?: Record<string, string | number | boolean> | undefined;
                after?: string[] | undefined;
                priority?: number | undefined;
                until?: number | undefined;
                produce?: Record<string, number> | undefined;
                interruptWhen?: Record<string, string | number | boolean> | undefined;
                consume?: Record<string, number> | undefined;
                duration?: number | undefined;
                actor?: string | undefined;
                needs?: Record<string, string | number | boolean> | undefined;
                uses?: string[] | undefined;
                onFailure?: {
                    messages?: {
                        to: string;
                        via: string;
                        memory?: {
                            note: string;
                            attitude?: {
                                person: string;
                                aspects: Record<string, string | number | boolean>;
                            } | undefined;
                            trust?: {
                                person: string;
                                delta: number;
                            } | undefined;
                        } | undefined;
                        delay?: number | undefined;
                        believes?: Record<string, string | number | boolean> | undefined;
                        fragment?: {
                            track: string;
                            title: string;
                            detail: string;
                            relation?: [string, string, string] | undefined;
                            origin?: string | undefined;
                            offstage?: boolean | undefined;
                        } | undefined;
                    }[] | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                } | undefined;
            }[];
            goals: {
                at: number;
                id: string;
                until: number;
                actor: string;
                target: Record<string, string | number | boolean>;
                trust?: {
                    person: string;
                    min: number;
                } | undefined;
                priority?: number | undefined;
                motive?: {
                    thread: string;
                    id: string;
                    stage: number;
                } | undefined;
                paused?: boolean | undefined;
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
                sets: Record<string, string | number | boolean>;
                actor: string;
                needs: Record<string, string | number | boolean>;
                trust?: {
                    person: string;
                    min: number;
                } | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
                messages?: {
                    to: string;
                    via: string;
                    memory?: {
                        note: string;
                        attitude?: {
                            person: string;
                            aspects: Record<string, string | number | boolean>;
                        } | undefined;
                        trust?: {
                            person: string;
                            delta: number;
                        } | undefined;
                    } | undefined;
                    delay?: number | undefined;
                    believes?: Record<string, string | number | boolean> | undefined;
                    fragment?: {
                        track: string;
                        title: string;
                        detail: string;
                        relation?: [string, string, string] | undefined;
                        origin?: string | undefined;
                        offstage?: boolean | undefined;
                    } | undefined;
                }[] | undefined;
                produce?: Record<string, number> | undefined;
                interruptWhen?: Record<string, string | number | boolean> | undefined;
                consume?: Record<string, number> | undefined;
                duration?: number | undefined;
                uses?: string[] | undefined;
                onFailure?: {
                    messages?: {
                        to: string;
                        via: string;
                        memory?: {
                            note: string;
                            attitude?: {
                                person: string;
                                aspects: Record<string, string | number | boolean>;
                            } | undefined;
                            trust?: {
                                person: string;
                                delta: number;
                            } | undefined;
                        } | undefined;
                        delay?: number | undefined;
                        believes?: Record<string, string | number | boolean> | undefined;
                        fragment?: {
                            track: string;
                            title: string;
                            detail: string;
                            relation?: [string, string, string] | undefined;
                            origin?: string | undefined;
                            offstage?: boolean | undefined;
                        } | undefined;
                    }[] | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                } | undefined;
                cost?: number | undefined;
            }[];
            passages: {
                id: string;
                event: string;
                version: string;
                text: string;
                reveals: string[];
                chapter?: string | undefined;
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
                name: string;
                kind: "image" | "audio" | "video" | "model3d" | "other";
                target: string;
                uri: string;
                credit: string;
                mediaId?: string | undefined;
                revision?: number | undefined;
                links?: {
                    id: string;
                    kind: "object" | "character" | "faction" | "location" | "thread" | "lore" | "event" | "person" | "chapter" | "passage" | "other";
                    version?: string | undefined;
                }[] | undefined;
            }[];
            storyAnchors?: {
                id: string;
                title: string;
                origin: "source" | "author" | "suggestion";
                strength: "locked" | "guided" | "preferred" | "exploratory";
                condition: {
                    kind: "event";
                    from: number;
                    before: number;
                    event?: string | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                    actor?: string | undefined;
                    forbid?: boolean | undefined;
                } | {
                    at: number;
                    key: string;
                    kind: "fact";
                    equals: string | number | boolean;
                } | {
                    at: number;
                    key: string;
                    kind: "belief";
                    actor: string;
                    equals: string | number | boolean;
                };
                after?: string | undefined;
                tracks?: string[] | undefined;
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
                name: string;
                id: string;
                kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
                summary?: string | undefined;
                aliases?: string[] | undefined;
                profile?: Record<string, string | number | boolean> | undefined;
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
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
                messages?: {
                    to: string;
                    via: string;
                    memory?: {
                        note: string;
                        attitude?: {
                            person: string;
                            aspects: Record<string, string | number | boolean>;
                        } | undefined;
                        trust?: {
                            person: string;
                            delta: number;
                        } | undefined;
                    } | undefined;
                    delay?: number | undefined;
                    believes?: Record<string, string | number | boolean> | undefined;
                    fragment?: {
                        track: string;
                        title: string;
                        detail: string;
                        relation?: [string, string, string] | undefined;
                        origin?: string | undefined;
                        offstage?: boolean | undefined;
                    } | undefined;
                }[] | undefined;
                sets?: Record<string, string | number | boolean> | undefined;
                response?: {
                    via: string;
                    source: string;
                    delivered: number;
                    reason: string;
                    index?: number | undefined;
                } | undefined;
                goal?: string | undefined;
                choice?: string | undefined;
                expects?: Record<string, string | number | boolean> | undefined;
                after?: string[] | undefined;
                priority?: number | undefined;
                until?: number | undefined;
                produce?: Record<string, number> | undefined;
                interruptWhen?: Record<string, string | number | boolean> | undefined;
                consume?: Record<string, number> | undefined;
                duration?: number | undefined;
                actor?: string | undefined;
                needs?: Record<string, string | number | boolean> | undefined;
                uses?: string[] | undefined;
                onFailure?: {
                    messages?: {
                        to: string;
                        via: string;
                        memory?: {
                            note: string;
                            attitude?: {
                                person: string;
                                aspects: Record<string, string | number | boolean>;
                            } | undefined;
                            trust?: {
                                person: string;
                                delta: number;
                            } | undefined;
                        } | undefined;
                        delay?: number | undefined;
                        believes?: Record<string, string | number | boolean> | undefined;
                        fragment?: {
                            track: string;
                            title: string;
                            detail: string;
                            relation?: [string, string, string] | undefined;
                            origin?: string | undefined;
                            offstage?: boolean | undefined;
                        } | undefined;
                    }[] | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                } | undefined;
            }[];
            goals: {
                at: number;
                id: string;
                until: number;
                actor: string;
                target: Record<string, string | number | boolean>;
                trust?: {
                    person: string;
                    min: number;
                } | undefined;
                priority?: number | undefined;
                motive?: {
                    thread: string;
                    id: string;
                    stage: number;
                } | undefined;
                paused?: boolean | undefined;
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
                sets: Record<string, string | number | boolean>;
                actor: string;
                needs: Record<string, string | number | boolean>;
                trust?: {
                    person: string;
                    min: number;
                } | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
                messages?: {
                    to: string;
                    via: string;
                    memory?: {
                        note: string;
                        attitude?: {
                            person: string;
                            aspects: Record<string, string | number | boolean>;
                        } | undefined;
                        trust?: {
                            person: string;
                            delta: number;
                        } | undefined;
                    } | undefined;
                    delay?: number | undefined;
                    believes?: Record<string, string | number | boolean> | undefined;
                    fragment?: {
                        track: string;
                        title: string;
                        detail: string;
                        relation?: [string, string, string] | undefined;
                        origin?: string | undefined;
                        offstage?: boolean | undefined;
                    } | undefined;
                }[] | undefined;
                produce?: Record<string, number> | undefined;
                interruptWhen?: Record<string, string | number | boolean> | undefined;
                consume?: Record<string, number> | undefined;
                duration?: number | undefined;
                uses?: string[] | undefined;
                onFailure?: {
                    messages?: {
                        to: string;
                        via: string;
                        memory?: {
                            note: string;
                            attitude?: {
                                person: string;
                                aspects: Record<string, string | number | boolean>;
                            } | undefined;
                            trust?: {
                                person: string;
                                delta: number;
                            } | undefined;
                        } | undefined;
                        delay?: number | undefined;
                        believes?: Record<string, string | number | boolean> | undefined;
                        fragment?: {
                            track: string;
                            title: string;
                            detail: string;
                            relation?: [string, string, string] | undefined;
                            origin?: string | undefined;
                            offstage?: boolean | undefined;
                        } | undefined;
                    }[] | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                } | undefined;
                cost?: number | undefined;
            }[];
            passages: {
                id: string;
                event: string;
                version: string;
                text: string;
                reveals: string[];
                chapter?: string | undefined;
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
                name: string;
                kind: "image" | "audio" | "video" | "model3d" | "other";
                target: string;
                uri: string;
                credit: string;
                mediaId?: string | undefined;
                revision?: number | undefined;
                links?: {
                    id: string;
                    kind: "object" | "character" | "faction" | "location" | "thread" | "lore" | "event" | "person" | "chapter" | "passage" | "other";
                    version?: string | undefined;
                }[] | undefined;
            }[];
            storyAnchors?: {
                id: string;
                title: string;
                origin: "source" | "author" | "suggestion";
                strength: "locked" | "guided" | "preferred" | "exploratory";
                condition: {
                    kind: "event";
                    from: number;
                    before: number;
                    event?: string | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                    actor?: string | undefined;
                    forbid?: boolean | undefined;
                } | {
                    at: number;
                    key: string;
                    kind: "fact";
                    equals: string | number | boolean;
                } | {
                    at: number;
                    key: string;
                    kind: "belief";
                    actor: string;
                    equals: string | number | boolean;
                };
                after?: string | undefined;
                tracks?: string[] | undefined;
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
                name: string;
                id: string;
                kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
                summary?: string | undefined;
                aliases?: string[] | undefined;
                profile?: Record<string, string | number | boolean> | undefined;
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
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
                messages?: {
                    to: string;
                    via: string;
                    memory?: {
                        note: string;
                        attitude?: {
                            person: string;
                            aspects: Record<string, string | number | boolean>;
                        } | undefined;
                        trust?: {
                            person: string;
                            delta: number;
                        } | undefined;
                    } | undefined;
                    delay?: number | undefined;
                    believes?: Record<string, string | number | boolean> | undefined;
                    fragment?: {
                        track: string;
                        title: string;
                        detail: string;
                        relation?: [string, string, string] | undefined;
                        origin?: string | undefined;
                        offstage?: boolean | undefined;
                    } | undefined;
                }[] | undefined;
                sets?: Record<string, string | number | boolean> | undefined;
                response?: {
                    via: string;
                    source: string;
                    delivered: number;
                    reason: string;
                    index?: number | undefined;
                } | undefined;
                goal?: string | undefined;
                choice?: string | undefined;
                expects?: Record<string, string | number | boolean> | undefined;
                after?: string[] | undefined;
                priority?: number | undefined;
                until?: number | undefined;
                produce?: Record<string, number> | undefined;
                interruptWhen?: Record<string, string | number | boolean> | undefined;
                consume?: Record<string, number> | undefined;
                duration?: number | undefined;
                actor?: string | undefined;
                needs?: Record<string, string | number | boolean> | undefined;
                uses?: string[] | undefined;
                onFailure?: {
                    messages?: {
                        to: string;
                        via: string;
                        memory?: {
                            note: string;
                            attitude?: {
                                person: string;
                                aspects: Record<string, string | number | boolean>;
                            } | undefined;
                            trust?: {
                                person: string;
                                delta: number;
                            } | undefined;
                        } | undefined;
                        delay?: number | undefined;
                        believes?: Record<string, string | number | boolean> | undefined;
                        fragment?: {
                            track: string;
                            title: string;
                            detail: string;
                            relation?: [string, string, string] | undefined;
                            origin?: string | undefined;
                            offstage?: boolean | undefined;
                        } | undefined;
                    }[] | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                } | undefined;
            }[];
            goals: {
                at: number;
                id: string;
                until: number;
                actor: string;
                target: Record<string, string | number | boolean>;
                trust?: {
                    person: string;
                    min: number;
                } | undefined;
                priority?: number | undefined;
                motive?: {
                    thread: string;
                    id: string;
                    stage: number;
                } | undefined;
                paused?: boolean | undefined;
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
                sets: Record<string, string | number | boolean>;
                actor: string;
                needs: Record<string, string | number | boolean>;
                trust?: {
                    person: string;
                    min: number;
                } | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
                messages?: {
                    to: string;
                    via: string;
                    memory?: {
                        note: string;
                        attitude?: {
                            person: string;
                            aspects: Record<string, string | number | boolean>;
                        } | undefined;
                        trust?: {
                            person: string;
                            delta: number;
                        } | undefined;
                    } | undefined;
                    delay?: number | undefined;
                    believes?: Record<string, string | number | boolean> | undefined;
                    fragment?: {
                        track: string;
                        title: string;
                        detail: string;
                        relation?: [string, string, string] | undefined;
                        origin?: string | undefined;
                        offstage?: boolean | undefined;
                    } | undefined;
                }[] | undefined;
                produce?: Record<string, number> | undefined;
                interruptWhen?: Record<string, string | number | boolean> | undefined;
                consume?: Record<string, number> | undefined;
                duration?: number | undefined;
                uses?: string[] | undefined;
                onFailure?: {
                    messages?: {
                        to: string;
                        via: string;
                        memory?: {
                            note: string;
                            attitude?: {
                                person: string;
                                aspects: Record<string, string | number | boolean>;
                            } | undefined;
                            trust?: {
                                person: string;
                                delta: number;
                            } | undefined;
                        } | undefined;
                        delay?: number | undefined;
                        believes?: Record<string, string | number | boolean> | undefined;
                        fragment?: {
                            track: string;
                            title: string;
                            detail: string;
                            relation?: [string, string, string] | undefined;
                            origin?: string | undefined;
                            offstage?: boolean | undefined;
                        } | undefined;
                    }[] | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                } | undefined;
                cost?: number | undefined;
            }[];
            passages: {
                id: string;
                event: string;
                version: string;
                text: string;
                reveals: string[];
                chapter?: string | undefined;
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
                name: string;
                kind: "image" | "audio" | "video" | "model3d" | "other";
                target: string;
                uri: string;
                credit: string;
                mediaId?: string | undefined;
                revision?: number | undefined;
                links?: {
                    id: string;
                    kind: "object" | "character" | "faction" | "location" | "thread" | "lore" | "event" | "person" | "chapter" | "passage" | "other";
                    version?: string | undefined;
                }[] | undefined;
            }[];
            storyAnchors?: {
                id: string;
                title: string;
                origin: "source" | "author" | "suggestion";
                strength: "locked" | "guided" | "preferred" | "exploratory";
                condition: {
                    kind: "event";
                    from: number;
                    before: number;
                    event?: string | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                    actor?: string | undefined;
                    forbid?: boolean | undefined;
                } | {
                    at: number;
                    key: string;
                    kind: "fact";
                    equals: string | number | boolean;
                } | {
                    at: number;
                    key: string;
                    kind: "belief";
                    actor: string;
                    equals: string | number | boolean;
                };
                after?: string | undefined;
                tracks?: string[] | undefined;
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
                name: string;
                id: string;
                kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
                summary?: string | undefined;
                aliases?: string[] | undefined;
                profile?: Record<string, string | number | boolean> | undefined;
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
    submitted(book: string, session: string, call: string): string | undefined;
    writingMode(session?: string): WritingMode;
    setWritingMode(session: string, mode: WritingMode): void;
    summary(session: string): {
        token: string;
        writingMode: "general" | "setting" | "story" | "auto";
    } | {
        token: string;
        writingMode: "general" | "setting" | "story" | "auto";
        book: string;
        pending: number;
    } | {
        version: number;
        world: string | undefined;
        branch: string;
        token: string;
        writingMode: "general" | "setting" | "story" | "auto";
        book: string;
        pending: number;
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
    propose(book: string, base: number, label: string, input: unknown, request?: string): {
        project: {
            world: string;
            branch: string;
            horizon: number;
            domains: Record<string, (string | number | boolean)[]>;
            actions: {
                at: number;
                id: string;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
                messages?: {
                    to: string;
                    via: string;
                    memory?: {
                        note: string;
                        attitude?: {
                            person: string;
                            aspects: Record<string, string | number | boolean>;
                        } | undefined;
                        trust?: {
                            person: string;
                            delta: number;
                        } | undefined;
                    } | undefined;
                    delay?: number | undefined;
                    believes?: Record<string, string | number | boolean> | undefined;
                    fragment?: {
                        track: string;
                        title: string;
                        detail: string;
                        relation?: [string, string, string] | undefined;
                        origin?: string | undefined;
                        offstage?: boolean | undefined;
                    } | undefined;
                }[] | undefined;
                sets?: Record<string, string | number | boolean> | undefined;
                response?: {
                    via: string;
                    source: string;
                    delivered: number;
                    reason: string;
                    index?: number | undefined;
                } | undefined;
                goal?: string | undefined;
                choice?: string | undefined;
                expects?: Record<string, string | number | boolean> | undefined;
                after?: string[] | undefined;
                priority?: number | undefined;
                until?: number | undefined;
                produce?: Record<string, number> | undefined;
                interruptWhen?: Record<string, string | number | boolean> | undefined;
                consume?: Record<string, number> | undefined;
                duration?: number | undefined;
                actor?: string | undefined;
                needs?: Record<string, string | number | boolean> | undefined;
                uses?: string[] | undefined;
                onFailure?: {
                    messages?: {
                        to: string;
                        via: string;
                        memory?: {
                            note: string;
                            attitude?: {
                                person: string;
                                aspects: Record<string, string | number | boolean>;
                            } | undefined;
                            trust?: {
                                person: string;
                                delta: number;
                            } | undefined;
                        } | undefined;
                        delay?: number | undefined;
                        believes?: Record<string, string | number | boolean> | undefined;
                        fragment?: {
                            track: string;
                            title: string;
                            detail: string;
                            relation?: [string, string, string] | undefined;
                            origin?: string | undefined;
                            offstage?: boolean | undefined;
                        } | undefined;
                    }[] | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                } | undefined;
            }[];
            goals: {
                at: number;
                id: string;
                until: number;
                actor: string;
                target: Record<string, string | number | boolean>;
                trust?: {
                    person: string;
                    min: number;
                } | undefined;
                priority?: number | undefined;
                motive?: {
                    thread: string;
                    id: string;
                    stage: number;
                } | undefined;
                paused?: boolean | undefined;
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
                sets: Record<string, string | number | boolean>;
                actor: string;
                needs: Record<string, string | number | boolean>;
                trust?: {
                    person: string;
                    min: number;
                } | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
                messages?: {
                    to: string;
                    via: string;
                    memory?: {
                        note: string;
                        attitude?: {
                            person: string;
                            aspects: Record<string, string | number | boolean>;
                        } | undefined;
                        trust?: {
                            person: string;
                            delta: number;
                        } | undefined;
                    } | undefined;
                    delay?: number | undefined;
                    believes?: Record<string, string | number | boolean> | undefined;
                    fragment?: {
                        track: string;
                        title: string;
                        detail: string;
                        relation?: [string, string, string] | undefined;
                        origin?: string | undefined;
                        offstage?: boolean | undefined;
                    } | undefined;
                }[] | undefined;
                produce?: Record<string, number> | undefined;
                interruptWhen?: Record<string, string | number | boolean> | undefined;
                consume?: Record<string, number> | undefined;
                duration?: number | undefined;
                uses?: string[] | undefined;
                onFailure?: {
                    messages?: {
                        to: string;
                        via: string;
                        memory?: {
                            note: string;
                            attitude?: {
                                person: string;
                                aspects: Record<string, string | number | boolean>;
                            } | undefined;
                            trust?: {
                                person: string;
                                delta: number;
                            } | undefined;
                        } | undefined;
                        delay?: number | undefined;
                        believes?: Record<string, string | number | boolean> | undefined;
                        fragment?: {
                            track: string;
                            title: string;
                            detail: string;
                            relation?: [string, string, string] | undefined;
                            origin?: string | undefined;
                            offstage?: boolean | undefined;
                        } | undefined;
                    }[] | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                } | undefined;
                cost?: number | undefined;
            }[];
            passages: {
                id: string;
                event: string;
                version: string;
                text: string;
                reveals: string[];
                chapter?: string | undefined;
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
                name: string;
                kind: "image" | "audio" | "video" | "model3d" | "other";
                target: string;
                uri: string;
                credit: string;
                mediaId?: string | undefined;
                revision?: number | undefined;
                links?: {
                    id: string;
                    kind: "object" | "character" | "faction" | "location" | "thread" | "lore" | "event" | "person" | "chapter" | "passage" | "other";
                    version?: string | undefined;
                }[] | undefined;
            }[];
            storyAnchors?: {
                id: string;
                title: string;
                origin: "source" | "author" | "suggestion";
                strength: "locked" | "guided" | "preferred" | "exploratory";
                condition: {
                    kind: "event";
                    from: number;
                    before: number;
                    event?: string | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                    actor?: string | undefined;
                    forbid?: boolean | undefined;
                } | {
                    at: number;
                    key: string;
                    kind: "fact";
                    equals: string | number | boolean;
                } | {
                    at: number;
                    key: string;
                    kind: "belief";
                    actor: string;
                    equals: string | number | boolean;
                };
                after?: string | undefined;
                tracks?: string[] | undefined;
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
                name: string;
                id: string;
                kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
                summary?: string | undefined;
                aliases?: string[] | undefined;
                profile?: Record<string, string | number | boolean> | undefined;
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
    decide(request: string, approve: boolean, note?: string, confirmLocks?: boolean): {
        project: {
            world: string;
            branch: string;
            horizon: number;
            domains: Record<string, (string | number | boolean)[]>;
            actions: {
                at: number;
                id: string;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
                messages?: {
                    to: string;
                    via: string;
                    memory?: {
                        note: string;
                        attitude?: {
                            person: string;
                            aspects: Record<string, string | number | boolean>;
                        } | undefined;
                        trust?: {
                            person: string;
                            delta: number;
                        } | undefined;
                    } | undefined;
                    delay?: number | undefined;
                    believes?: Record<string, string | number | boolean> | undefined;
                    fragment?: {
                        track: string;
                        title: string;
                        detail: string;
                        relation?: [string, string, string] | undefined;
                        origin?: string | undefined;
                        offstage?: boolean | undefined;
                    } | undefined;
                }[] | undefined;
                sets?: Record<string, string | number | boolean> | undefined;
                response?: {
                    via: string;
                    source: string;
                    delivered: number;
                    reason: string;
                    index?: number | undefined;
                } | undefined;
                goal?: string | undefined;
                choice?: string | undefined;
                expects?: Record<string, string | number | boolean> | undefined;
                after?: string[] | undefined;
                priority?: number | undefined;
                until?: number | undefined;
                produce?: Record<string, number> | undefined;
                interruptWhen?: Record<string, string | number | boolean> | undefined;
                consume?: Record<string, number> | undefined;
                duration?: number | undefined;
                actor?: string | undefined;
                needs?: Record<string, string | number | boolean> | undefined;
                uses?: string[] | undefined;
                onFailure?: {
                    messages?: {
                        to: string;
                        via: string;
                        memory?: {
                            note: string;
                            attitude?: {
                                person: string;
                                aspects: Record<string, string | number | boolean>;
                            } | undefined;
                            trust?: {
                                person: string;
                                delta: number;
                            } | undefined;
                        } | undefined;
                        delay?: number | undefined;
                        believes?: Record<string, string | number | boolean> | undefined;
                        fragment?: {
                            track: string;
                            title: string;
                            detail: string;
                            relation?: [string, string, string] | undefined;
                            origin?: string | undefined;
                            offstage?: boolean | undefined;
                        } | undefined;
                    }[] | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                } | undefined;
            }[];
            goals: {
                at: number;
                id: string;
                until: number;
                actor: string;
                target: Record<string, string | number | boolean>;
                trust?: {
                    person: string;
                    min: number;
                } | undefined;
                priority?: number | undefined;
                motive?: {
                    thread: string;
                    id: string;
                    stage: number;
                } | undefined;
                paused?: boolean | undefined;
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
                sets: Record<string, string | number | boolean>;
                actor: string;
                needs: Record<string, string | number | boolean>;
                trust?: {
                    person: string;
                    min: number;
                } | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
                messages?: {
                    to: string;
                    via: string;
                    memory?: {
                        note: string;
                        attitude?: {
                            person: string;
                            aspects: Record<string, string | number | boolean>;
                        } | undefined;
                        trust?: {
                            person: string;
                            delta: number;
                        } | undefined;
                    } | undefined;
                    delay?: number | undefined;
                    believes?: Record<string, string | number | boolean> | undefined;
                    fragment?: {
                        track: string;
                        title: string;
                        detail: string;
                        relation?: [string, string, string] | undefined;
                        origin?: string | undefined;
                        offstage?: boolean | undefined;
                    } | undefined;
                }[] | undefined;
                produce?: Record<string, number> | undefined;
                interruptWhen?: Record<string, string | number | boolean> | undefined;
                consume?: Record<string, number> | undefined;
                duration?: number | undefined;
                uses?: string[] | undefined;
                onFailure?: {
                    messages?: {
                        to: string;
                        via: string;
                        memory?: {
                            note: string;
                            attitude?: {
                                person: string;
                                aspects: Record<string, string | number | boolean>;
                            } | undefined;
                            trust?: {
                                person: string;
                                delta: number;
                            } | undefined;
                        } | undefined;
                        delay?: number | undefined;
                        believes?: Record<string, string | number | boolean> | undefined;
                        fragment?: {
                            track: string;
                            title: string;
                            detail: string;
                            relation?: [string, string, string] | undefined;
                            origin?: string | undefined;
                            offstage?: boolean | undefined;
                        } | undefined;
                    }[] | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                } | undefined;
                cost?: number | undefined;
            }[];
            passages: {
                id: string;
                event: string;
                version: string;
                text: string;
                reveals: string[];
                chapter?: string | undefined;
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
                name: string;
                kind: "image" | "audio" | "video" | "model3d" | "other";
                target: string;
                uri: string;
                credit: string;
                mediaId?: string | undefined;
                revision?: number | undefined;
                links?: {
                    id: string;
                    kind: "object" | "character" | "faction" | "location" | "thread" | "lore" | "event" | "person" | "chapter" | "passage" | "other";
                    version?: string | undefined;
                }[] | undefined;
            }[];
            storyAnchors?: {
                id: string;
                title: string;
                origin: "source" | "author" | "suggestion";
                strength: "locked" | "guided" | "preferred" | "exploratory";
                condition: {
                    kind: "event";
                    from: number;
                    before: number;
                    event?: string | undefined;
                    sets?: Record<string, string | number | boolean> | undefined;
                    actor?: string | undefined;
                    forbid?: boolean | undefined;
                } | {
                    at: number;
                    key: string;
                    kind: "fact";
                    equals: string | number | boolean;
                } | {
                    at: number;
                    key: string;
                    kind: "belief";
                    actor: string;
                    equals: string | number | boolean;
                };
                after?: string | undefined;
                tracks?: string[] | undefined;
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
                name: string;
                id: string;
                kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
                summary?: string | undefined;
                aliases?: string[] | undefined;
                profile?: Record<string, string | number | boolean> | undefined;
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
