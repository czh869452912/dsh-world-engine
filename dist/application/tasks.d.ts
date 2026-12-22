import type { Library } from '../project/store.js';
import { type Check } from './operations.js';
export declare function editTask(db: Library, book: string, input: unknown, automatic?: boolean, session?: string): {
    changes: {
        fields: string[];
        events: {
            id: string;
            status: string;
            issues: import("../engine/model.js").Issue[] | undefined;
        }[];
        passages: string[];
        totalEvents: number;
        planned?: {
            id: string;
            at: number;
            title: string;
            actor: string | undefined;
        }[] | undefined;
        totalPlanned?: number | undefined;
        lastPlanned?: number | undefined;
        mail?: {
            at: number;
            actor: string;
            state: string;
        }[] | undefined;
        totalMail?: number | undefined;
        scenes?: {
            detail: string;
            event: string;
            at: number;
            check?: number;
        }[] | undefined;
        earlyQuotes?: {
            passage: string;
            position: number;
            at: number;
            delivered: number;
        }[] | undefined;
        paragraphTimes?: {
            at: number;
            from: number;
            to: number;
        }[] | undefined;
        removed: {
            total: number;
            refs: string[];
        } | undefined;
        stepRemoved: {
            total: number;
            refs: string[];
        } | undefined;
        from: number;
        to: number;
        incomplete?: {
            ref: string;
            fields: ("性别" | "身份" | "性质" | "目标" | "类型" | "方位" | "类别" | "用途" | "核心问题" | "阶段" | "范围" | "内容")[];
        }[] | undefined;
        totalIncomplete?: number | undefined;
        hint?: string | undefined;
        unlinked?: {
            total: number;
            refs: string[];
            hint: string;
        } | undefined;
    };
    historyChange?: {
        through: number;
        count: number;
        events: string[];
        hint: string;
    } | undefined;
    preserveHistory?: boolean | undefined;
    passageChanges?: {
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
        } | undefined;
        after?: {
            id: string;
            event: string;
            version: string;
            text: string;
            reveals: string[];
            chapter?: string | undefined;
        } | undefined;
    }[] | undefined;
    movement?: {
        from: number;
        to: number;
        nodes: {
            ref: string;
            name: string;
            change: string | undefined;
            existed: boolean;
            oldName: string | undefined;
            previous: string | undefined;
            detail: string | undefined;
            fields: {
                key: string;
                before: string | number | boolean | undefined;
                after: string | number | boolean | undefined;
            }[] | undefined;
        }[];
        links: {
            change: string;
            key: string;
            from: string;
            to: string;
            layer: "关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与" | "素材";
            before: (Pick<{
                id?: string;
                from: string;
                to: string;
                at: number;
                label: string;
                source: string;
                layer: "\u5173\u7CFB" | "\u4EFB\u804C" | "\u63D0\u53CA" | "\u4FE1\u4EFB" | "\u6001\u5EA6" | "\u4F4D\u7F6E" | "\u6301\u6709" | "\u53C2\u4E0E";
                fact?: string;
                ended?: boolean;
                membership?: boolean;
                event?: string;
                passage?: string;
                detail?: string;
                delta?: number;
                aspect?: string;
                value?: string | number | boolean;
                conflict?: boolean;
            }, "at" | "id" | "label" | "event" | "ended" | "detail" | "source" | "conflict"> & {
                layer: ("关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
            after: (Pick<{
                id?: string;
                from: string;
                to: string;
                at: number;
                label: string;
                source: string;
                layer: "\u5173\u7CFB" | "\u4EFB\u804C" | "\u63D0\u53CA" | "\u4FE1\u4EFB" | "\u6001\u5EA6" | "\u4F4D\u7F6E" | "\u6301\u6709" | "\u53C2\u4E0E";
                fact?: string;
                ended?: boolean;
                membership?: boolean;
                event?: string;
                passage?: string;
                detail?: string;
                delta?: number;
                aspect?: string;
                value?: string | number | boolean;
                conflict?: boolean;
            }, "at" | "id" | "label" | "event" | "ended" | "detail" | "source" | "conflict"> & {
                layer: ("关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
            end: (Pick<{
                id?: string;
                from: string;
                to: string;
                at: number;
                label: string;
                source: string;
                layer: "\u5173\u7CFB" | "\u4EFB\u804C" | "\u63D0\u53CA" | "\u4FE1\u4EFB" | "\u6001\u5EA6" | "\u4F4D\u7F6E" | "\u6301\u6709" | "\u53C2\u4E0E";
                fact?: string;
                ended?: boolean;
                membership?: boolean;
                event?: string;
                passage?: string;
                detail?: string;
                delta?: number;
                aspect?: string;
                value?: string | number | boolean;
                conflict?: boolean;
            }, "at" | "id" | "label" | "event" | "ended" | "detail" | "source" | "conflict"> & {
                layer: ("关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
        }[];
        context: {
            key: string;
            from: string;
            to: string;
            layer: "关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与" | "素材";
            before: (Pick<{
                id?: string;
                from: string;
                to: string;
                at: number;
                label: string;
                source: string;
                layer: "\u5173\u7CFB" | "\u4EFB\u804C" | "\u63D0\u53CA" | "\u4FE1\u4EFB" | "\u6001\u5EA6" | "\u4F4D\u7F6E" | "\u6301\u6709" | "\u53C2\u4E0E";
                fact?: string;
                ended?: boolean;
                membership?: boolean;
                event?: string;
                passage?: string;
                detail?: string;
                delta?: number;
                aspect?: string;
                value?: string | number | boolean;
                conflict?: boolean;
            }, "at" | "id" | "label" | "event" | "ended" | "detail" | "source" | "conflict"> & {
                layer: ("关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
            after: (Pick<{
                id?: string;
                from: string;
                to: string;
                at: number;
                label: string;
                source: string;
                layer: "\u5173\u7CFB" | "\u4EFB\u804C" | "\u63D0\u53CA" | "\u4FE1\u4EFB" | "\u6001\u5EA6" | "\u4F4D\u7F6E" | "\u6301\u6709" | "\u53C2\u4E0E";
                fact?: string;
                ended?: boolean;
                membership?: boolean;
                event?: string;
                passage?: string;
                detail?: string;
                delta?: number;
                aspect?: string;
                value?: string | number | boolean;
                conflict?: boolean;
            }, "at" | "id" | "label" | "event" | "ended" | "detail" | "source" | "conflict"> & {
                layer: ("关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
            end: (Pick<{
                id?: string;
                from: string;
                to: string;
                at: number;
                label: string;
                source: string;
                layer: "\u5173\u7CFB" | "\u4EFB\u804C" | "\u63D0\u53CA" | "\u4FE1\u4EFB" | "\u6001\u5EA6" | "\u4F4D\u7F6E" | "\u6301\u6709" | "\u53C2\u4E0E";
                fact?: string;
                ended?: boolean;
                membership?: boolean;
                event?: string;
                passage?: string;
                detail?: string;
                delta?: number;
                aspect?: string;
                value?: string | number | boolean;
                conflict?: boolean;
            }, "at" | "id" | "label" | "event" | "ended" | "detail" | "source" | "conflict"> & {
                layer: ("关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
        }[];
        moments: {
            id: string;
            change: string;
            before: {
                at: number;
                title: string;
                actor: string | undefined;
                actorId: string | undefined;
                status: "success" | "failed" | "expired";
                detail: string | undefined;
                lane: string;
                laneId: string;
                hidden: boolean;
                origin: string | undefined;
                scene: string | undefined;
                passages: number[] | undefined;
            } | undefined;
            after: {
                at: number;
                title: string;
                actor: string | undefined;
                actorId: string | undefined;
                status: "success" | "failed" | "expired";
                detail: string | undefined;
                lane: string;
                laneId: string;
                hidden: boolean;
                origin: string | undefined;
                scene: string | undefined;
                passages: number[] | undefined;
            } | undefined;
            prose: boolean;
            event: boolean;
        }[];
    } | undefined;
    writing: {
        promises?: ({
            evidenceCount: number;
            title: string;
            state: string;
            overdue: boolean;
            seed: {
                truncated?: boolean | undefined;
                passage: string;
                chapter: string | undefined;
                position: number;
                at: number | undefined;
                quote: string;
            } | undefined;
            payoff: {
                truncated?: boolean | undefined;
                passage: string;
                chapter: string | undefined;
                position: number;
                at: number | undefined;
                quote: string;
            } | undefined;
            id: string;
            before: string | undefined;
        } | {
            evidenceCount: number;
            title: string;
            state: string;
            id: string;
            before: string | undefined;
        })[] | undefined;
        morePromises?: number | undefined;
        ending?: {
            id: string;
            text: string;
        } | undefined;
        revised: number;
        relinked: number;
        removed: number;
        characters: number;
        chapters: string[];
        scenes?: number | undefined;
        currentChapter?: {
            title: string;
            characters: number;
            paragraphs: number;
        } | undefined;
        added: number;
    } | undefined;
    evolution?: {
        pause: string | undefined;
        threads: number;
        candidates: {
            id: string;
            name: string;
            last: number | undefined;
            next: number | undefined;
            summary: string | undefined;
        }[];
        progressed: number;
        remaining: number;
        advanced: number;
        unlinked: number;
        events: {
            id: string;
            at: number;
            track: string;
            origin: string | undefined;
            status: "success" | "failed" | "expired";
        }[];
        check: boolean;
    } | undefined;
    objective: string;
    step: number;
    base: number;
    head: number;
    status: string;
    request: string | null;
    feedback: string | undefined;
    committed: number | undefined;
    next: string;
    validation: {
        ok: boolean;
        stale: string[];
        results: {
            ok: boolean;
            reason?: string;
            check: Check;
        }[];
        anchors?: {
            remaining?: number | undefined;
            id: string;
            title: string;
            strength: "locked" | "guided" | "preferred" | "exploratory";
            state: import("../project/anchors.js").AnchorState;
            end: number;
            evidence: string | undefined;
            when: number | undefined;
            blocked: boolean;
        }[] | undefined;
        responses?: {
            id: string;
            actor: string | undefined;
            source: string;
            issues: import("../engine/model.js").Issue[];
        }[] | undefined;
    };
    latestStep?: number | undefined;
    task: string;
};
export declare function candidate(db: Library, book: string, task: string, step?: number): {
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
};
export declare function review(db: Library, book: string, task: string, step?: number, authorDetails?: boolean): {
    changes: {
        fields: string[];
        events: {
            id: string;
            status: string;
            issues: import("../engine/model.js").Issue[] | undefined;
        }[];
        passages: string[];
        totalEvents: number;
        planned?: {
            id: string;
            at: number;
            title: string;
            actor: string | undefined;
        }[] | undefined;
        totalPlanned?: number | undefined;
        lastPlanned?: number | undefined;
        mail?: {
            at: number;
            actor: string;
            state: string;
        }[] | undefined;
        totalMail?: number | undefined;
        scenes?: {
            detail: string;
            event: string;
            at: number;
            check?: number;
        }[] | undefined;
        earlyQuotes?: {
            passage: string;
            position: number;
            at: number;
            delivered: number;
        }[] | undefined;
        paragraphTimes?: {
            at: number;
            from: number;
            to: number;
        }[] | undefined;
        removed: {
            total: number;
            refs: string[];
        } | undefined;
        stepRemoved: {
            total: number;
            refs: string[];
        } | undefined;
        from: number;
        to: number;
        incomplete?: {
            ref: string;
            fields: ("性别" | "身份" | "性质" | "目标" | "类型" | "方位" | "类别" | "用途" | "核心问题" | "阶段" | "范围" | "内容")[];
        }[] | undefined;
        totalIncomplete?: number | undefined;
        hint?: string | undefined;
        unlinked?: {
            total: number;
            refs: string[];
            hint: string;
        } | undefined;
    };
    historyChange?: {
        through: number;
        count: number;
        events: string[];
        hint: string;
    } | undefined;
    preserveHistory?: boolean | undefined;
    passageChanges?: {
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
        } | undefined;
        after?: {
            id: string;
            event: string;
            version: string;
            text: string;
            reveals: string[];
            chapter?: string | undefined;
        } | undefined;
    }[] | undefined;
    movement?: {
        from: number;
        to: number;
        nodes: {
            ref: string;
            name: string;
            change: string | undefined;
            existed: boolean;
            oldName: string | undefined;
            previous: string | undefined;
            detail: string | undefined;
            fields: {
                key: string;
                before: string | number | boolean | undefined;
                after: string | number | boolean | undefined;
            }[] | undefined;
        }[];
        links: {
            change: string;
            key: string;
            from: string;
            to: string;
            layer: "关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与" | "素材";
            before: (Pick<{
                id?: string;
                from: string;
                to: string;
                at: number;
                label: string;
                source: string;
                layer: "\u5173\u7CFB" | "\u4EFB\u804C" | "\u63D0\u53CA" | "\u4FE1\u4EFB" | "\u6001\u5EA6" | "\u4F4D\u7F6E" | "\u6301\u6709" | "\u53C2\u4E0E";
                fact?: string;
                ended?: boolean;
                membership?: boolean;
                event?: string;
                passage?: string;
                detail?: string;
                delta?: number;
                aspect?: string;
                value?: string | number | boolean;
                conflict?: boolean;
            }, "at" | "id" | "label" | "event" | "ended" | "detail" | "source" | "conflict"> & {
                layer: ("关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
            after: (Pick<{
                id?: string;
                from: string;
                to: string;
                at: number;
                label: string;
                source: string;
                layer: "\u5173\u7CFB" | "\u4EFB\u804C" | "\u63D0\u53CA" | "\u4FE1\u4EFB" | "\u6001\u5EA6" | "\u4F4D\u7F6E" | "\u6301\u6709" | "\u53C2\u4E0E";
                fact?: string;
                ended?: boolean;
                membership?: boolean;
                event?: string;
                passage?: string;
                detail?: string;
                delta?: number;
                aspect?: string;
                value?: string | number | boolean;
                conflict?: boolean;
            }, "at" | "id" | "label" | "event" | "ended" | "detail" | "source" | "conflict"> & {
                layer: ("关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
            end: (Pick<{
                id?: string;
                from: string;
                to: string;
                at: number;
                label: string;
                source: string;
                layer: "\u5173\u7CFB" | "\u4EFB\u804C" | "\u63D0\u53CA" | "\u4FE1\u4EFB" | "\u6001\u5EA6" | "\u4F4D\u7F6E" | "\u6301\u6709" | "\u53C2\u4E0E";
                fact?: string;
                ended?: boolean;
                membership?: boolean;
                event?: string;
                passage?: string;
                detail?: string;
                delta?: number;
                aspect?: string;
                value?: string | number | boolean;
                conflict?: boolean;
            }, "at" | "id" | "label" | "event" | "ended" | "detail" | "source" | "conflict"> & {
                layer: ("关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
        }[];
        context: {
            key: string;
            from: string;
            to: string;
            layer: "关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与" | "素材";
            before: (Pick<{
                id?: string;
                from: string;
                to: string;
                at: number;
                label: string;
                source: string;
                layer: "\u5173\u7CFB" | "\u4EFB\u804C" | "\u63D0\u53CA" | "\u4FE1\u4EFB" | "\u6001\u5EA6" | "\u4F4D\u7F6E" | "\u6301\u6709" | "\u53C2\u4E0E";
                fact?: string;
                ended?: boolean;
                membership?: boolean;
                event?: string;
                passage?: string;
                detail?: string;
                delta?: number;
                aspect?: string;
                value?: string | number | boolean;
                conflict?: boolean;
            }, "at" | "id" | "label" | "event" | "ended" | "detail" | "source" | "conflict"> & {
                layer: ("关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
            after: (Pick<{
                id?: string;
                from: string;
                to: string;
                at: number;
                label: string;
                source: string;
                layer: "\u5173\u7CFB" | "\u4EFB\u804C" | "\u63D0\u53CA" | "\u4FE1\u4EFB" | "\u6001\u5EA6" | "\u4F4D\u7F6E" | "\u6301\u6709" | "\u53C2\u4E0E";
                fact?: string;
                ended?: boolean;
                membership?: boolean;
                event?: string;
                passage?: string;
                detail?: string;
                delta?: number;
                aspect?: string;
                value?: string | number | boolean;
                conflict?: boolean;
            }, "at" | "id" | "label" | "event" | "ended" | "detail" | "source" | "conflict"> & {
                layer: ("关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
            end: (Pick<{
                id?: string;
                from: string;
                to: string;
                at: number;
                label: string;
                source: string;
                layer: "\u5173\u7CFB" | "\u4EFB\u804C" | "\u63D0\u53CA" | "\u4FE1\u4EFB" | "\u6001\u5EA6" | "\u4F4D\u7F6E" | "\u6301\u6709" | "\u53C2\u4E0E";
                fact?: string;
                ended?: boolean;
                membership?: boolean;
                event?: string;
                passage?: string;
                detail?: string;
                delta?: number;
                aspect?: string;
                value?: string | number | boolean;
                conflict?: boolean;
            }, "at" | "id" | "label" | "event" | "ended" | "detail" | "source" | "conflict"> & {
                layer: ("关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
        }[];
        moments: {
            id: string;
            change: string;
            before: {
                at: number;
                title: string;
                actor: string | undefined;
                actorId: string | undefined;
                status: "success" | "failed" | "expired";
                detail: string | undefined;
                lane: string;
                laneId: string;
                hidden: boolean;
                origin: string | undefined;
                scene: string | undefined;
                passages: number[] | undefined;
            } | undefined;
            after: {
                at: number;
                title: string;
                actor: string | undefined;
                actorId: string | undefined;
                status: "success" | "failed" | "expired";
                detail: string | undefined;
                lane: string;
                laneId: string;
                hidden: boolean;
                origin: string | undefined;
                scene: string | undefined;
                passages: number[] | undefined;
            } | undefined;
            prose: boolean;
            event: boolean;
        }[];
    } | undefined;
    writing: {
        promises?: ({
            evidenceCount: number;
            title: string;
            state: string;
            overdue: boolean;
            seed: {
                truncated?: boolean | undefined;
                passage: string;
                chapter: string | undefined;
                position: number;
                at: number | undefined;
                quote: string;
            } | undefined;
            payoff: {
                truncated?: boolean | undefined;
                passage: string;
                chapter: string | undefined;
                position: number;
                at: number | undefined;
                quote: string;
            } | undefined;
            id: string;
            before: string | undefined;
        } | {
            evidenceCount: number;
            title: string;
            state: string;
            id: string;
            before: string | undefined;
        })[] | undefined;
        morePromises?: number | undefined;
        ending?: {
            id: string;
            text: string;
        } | undefined;
        revised: number;
        relinked: number;
        removed: number;
        characters: number;
        chapters: string[];
        scenes?: number | undefined;
        currentChapter?: {
            title: string;
            characters: number;
            paragraphs: number;
        } | undefined;
        added: number;
    } | undefined;
    evolution?: {
        pause: string | undefined;
        threads: number;
        candidates: {
            id: string;
            name: string;
            last: number | undefined;
            next: number | undefined;
            summary: string | undefined;
        }[];
        progressed: number;
        remaining: number;
        advanced: number;
        unlinked: number;
        events: {
            id: string;
            at: number;
            track: string;
            origin: string | undefined;
            status: "success" | "failed" | "expired";
        }[];
        check: boolean;
    } | undefined;
    objective: string;
    step: number;
    base: number;
    head: number;
    status: string;
    request: string | null;
    feedback: string | undefined;
    committed: number | undefined;
    next: string;
    validation: {
        ok: boolean;
        stale: string[];
        results: {
            ok: boolean;
            reason?: string;
            check: Check;
        }[];
        anchors?: {
            remaining?: number | undefined;
            id: string;
            title: string;
            strength: "locked" | "guided" | "preferred" | "exploratory";
            state: import("../project/anchors.js").AnchorState;
            end: number;
            evidence: string | undefined;
            when: number | undefined;
            blocked: boolean;
        }[] | undefined;
        responses?: {
            id: string;
            actor: string | undefined;
            source: string;
            issues: import("../engine/model.js").Issue[];
        }[] | undefined;
    };
    latestStep?: number | undefined;
    task: string;
};
export declare function submit(db: Library, book: string, task: string, step: number, pause?: string): {
    changes: {
        fields: string[];
        events: {
            id: string;
            status: string;
            issues: import("../engine/model.js").Issue[] | undefined;
        }[];
        passages: string[];
        totalEvents: number;
        planned?: {
            id: string;
            at: number;
            title: string;
            actor: string | undefined;
        }[] | undefined;
        totalPlanned?: number | undefined;
        lastPlanned?: number | undefined;
        mail?: {
            at: number;
            actor: string;
            state: string;
        }[] | undefined;
        totalMail?: number | undefined;
        scenes?: {
            detail: string;
            event: string;
            at: number;
            check?: number;
        }[] | undefined;
        earlyQuotes?: {
            passage: string;
            position: number;
            at: number;
            delivered: number;
        }[] | undefined;
        paragraphTimes?: {
            at: number;
            from: number;
            to: number;
        }[] | undefined;
        removed: {
            total: number;
            refs: string[];
        } | undefined;
        stepRemoved: {
            total: number;
            refs: string[];
        } | undefined;
        from: number;
        to: number;
        incomplete?: {
            ref: string;
            fields: ("性别" | "身份" | "性质" | "目标" | "类型" | "方位" | "类别" | "用途" | "核心问题" | "阶段" | "范围" | "内容")[];
        }[] | undefined;
        totalIncomplete?: number | undefined;
        hint?: string | undefined;
        unlinked?: {
            total: number;
            refs: string[];
            hint: string;
        } | undefined;
    };
    historyChange?: {
        through: number;
        count: number;
        events: string[];
        hint: string;
    } | undefined;
    preserveHistory?: boolean | undefined;
    passageChanges?: {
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
        } | undefined;
        after?: {
            id: string;
            event: string;
            version: string;
            text: string;
            reveals: string[];
            chapter?: string | undefined;
        } | undefined;
    }[] | undefined;
    movement?: {
        from: number;
        to: number;
        nodes: {
            ref: string;
            name: string;
            change: string | undefined;
            existed: boolean;
            oldName: string | undefined;
            previous: string | undefined;
            detail: string | undefined;
            fields: {
                key: string;
                before: string | number | boolean | undefined;
                after: string | number | boolean | undefined;
            }[] | undefined;
        }[];
        links: {
            change: string;
            key: string;
            from: string;
            to: string;
            layer: "关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与" | "素材";
            before: (Pick<{
                id?: string;
                from: string;
                to: string;
                at: number;
                label: string;
                source: string;
                layer: "\u5173\u7CFB" | "\u4EFB\u804C" | "\u63D0\u53CA" | "\u4FE1\u4EFB" | "\u6001\u5EA6" | "\u4F4D\u7F6E" | "\u6301\u6709" | "\u53C2\u4E0E";
                fact?: string;
                ended?: boolean;
                membership?: boolean;
                event?: string;
                passage?: string;
                detail?: string;
                delta?: number;
                aspect?: string;
                value?: string | number | boolean;
                conflict?: boolean;
            }, "at" | "id" | "label" | "event" | "ended" | "detail" | "source" | "conflict"> & {
                layer: ("关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
            after: (Pick<{
                id?: string;
                from: string;
                to: string;
                at: number;
                label: string;
                source: string;
                layer: "\u5173\u7CFB" | "\u4EFB\u804C" | "\u63D0\u53CA" | "\u4FE1\u4EFB" | "\u6001\u5EA6" | "\u4F4D\u7F6E" | "\u6301\u6709" | "\u53C2\u4E0E";
                fact?: string;
                ended?: boolean;
                membership?: boolean;
                event?: string;
                passage?: string;
                detail?: string;
                delta?: number;
                aspect?: string;
                value?: string | number | boolean;
                conflict?: boolean;
            }, "at" | "id" | "label" | "event" | "ended" | "detail" | "source" | "conflict"> & {
                layer: ("关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
            end: (Pick<{
                id?: string;
                from: string;
                to: string;
                at: number;
                label: string;
                source: string;
                layer: "\u5173\u7CFB" | "\u4EFB\u804C" | "\u63D0\u53CA" | "\u4FE1\u4EFB" | "\u6001\u5EA6" | "\u4F4D\u7F6E" | "\u6301\u6709" | "\u53C2\u4E0E";
                fact?: string;
                ended?: boolean;
                membership?: boolean;
                event?: string;
                passage?: string;
                detail?: string;
                delta?: number;
                aspect?: string;
                value?: string | number | boolean;
                conflict?: boolean;
            }, "at" | "id" | "label" | "event" | "ended" | "detail" | "source" | "conflict"> & {
                layer: ("关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
        }[];
        context: {
            key: string;
            from: string;
            to: string;
            layer: "关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与" | "素材";
            before: (Pick<{
                id?: string;
                from: string;
                to: string;
                at: number;
                label: string;
                source: string;
                layer: "\u5173\u7CFB" | "\u4EFB\u804C" | "\u63D0\u53CA" | "\u4FE1\u4EFB" | "\u6001\u5EA6" | "\u4F4D\u7F6E" | "\u6301\u6709" | "\u53C2\u4E0E";
                fact?: string;
                ended?: boolean;
                membership?: boolean;
                event?: string;
                passage?: string;
                detail?: string;
                delta?: number;
                aspect?: string;
                value?: string | number | boolean;
                conflict?: boolean;
            }, "at" | "id" | "label" | "event" | "ended" | "detail" | "source" | "conflict"> & {
                layer: ("关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
            after: (Pick<{
                id?: string;
                from: string;
                to: string;
                at: number;
                label: string;
                source: string;
                layer: "\u5173\u7CFB" | "\u4EFB\u804C" | "\u63D0\u53CA" | "\u4FE1\u4EFB" | "\u6001\u5EA6" | "\u4F4D\u7F6E" | "\u6301\u6709" | "\u53C2\u4E0E";
                fact?: string;
                ended?: boolean;
                membership?: boolean;
                event?: string;
                passage?: string;
                detail?: string;
                delta?: number;
                aspect?: string;
                value?: string | number | boolean;
                conflict?: boolean;
            }, "at" | "id" | "label" | "event" | "ended" | "detail" | "source" | "conflict"> & {
                layer: ("关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
            end: (Pick<{
                id?: string;
                from: string;
                to: string;
                at: number;
                label: string;
                source: string;
                layer: "\u5173\u7CFB" | "\u4EFB\u804C" | "\u63D0\u53CA" | "\u4FE1\u4EFB" | "\u6001\u5EA6" | "\u4F4D\u7F6E" | "\u6301\u6709" | "\u53C2\u4E0E";
                fact?: string;
                ended?: boolean;
                membership?: boolean;
                event?: string;
                passage?: string;
                detail?: string;
                delta?: number;
                aspect?: string;
                value?: string | number | boolean;
                conflict?: boolean;
            }, "at" | "id" | "label" | "event" | "ended" | "detail" | "source" | "conflict"> & {
                layer: ("关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
        }[];
        moments: {
            id: string;
            change: string;
            before: {
                at: number;
                title: string;
                actor: string | undefined;
                actorId: string | undefined;
                status: "success" | "failed" | "expired";
                detail: string | undefined;
                lane: string;
                laneId: string;
                hidden: boolean;
                origin: string | undefined;
                scene: string | undefined;
                passages: number[] | undefined;
            } | undefined;
            after: {
                at: number;
                title: string;
                actor: string | undefined;
                actorId: string | undefined;
                status: "success" | "failed" | "expired";
                detail: string | undefined;
                lane: string;
                laneId: string;
                hidden: boolean;
                origin: string | undefined;
                scene: string | undefined;
                passages: number[] | undefined;
            } | undefined;
            prose: boolean;
            event: boolean;
        }[];
    } | undefined;
    writing: {
        promises?: ({
            evidenceCount: number;
            title: string;
            state: string;
            overdue: boolean;
            seed: {
                truncated?: boolean | undefined;
                passage: string;
                chapter: string | undefined;
                position: number;
                at: number | undefined;
                quote: string;
            } | undefined;
            payoff: {
                truncated?: boolean | undefined;
                passage: string;
                chapter: string | undefined;
                position: number;
                at: number | undefined;
                quote: string;
            } | undefined;
            id: string;
            before: string | undefined;
        } | {
            evidenceCount: number;
            title: string;
            state: string;
            id: string;
            before: string | undefined;
        })[] | undefined;
        morePromises?: number | undefined;
        ending?: {
            id: string;
            text: string;
        } | undefined;
        revised: number;
        relinked: number;
        removed: number;
        characters: number;
        chapters: string[];
        scenes?: number | undefined;
        currentChapter?: {
            title: string;
            characters: number;
            paragraphs: number;
        } | undefined;
        added: number;
    } | undefined;
    evolution?: {
        pause: string | undefined;
        threads: number;
        candidates: {
            id: string;
            name: string;
            last: number | undefined;
            next: number | undefined;
            summary: string | undefined;
        }[];
        progressed: number;
        remaining: number;
        advanced: number;
        unlinked: number;
        events: {
            id: string;
            at: number;
            track: string;
            origin: string | undefined;
            status: "success" | "failed" | "expired";
        }[];
        check: boolean;
    } | undefined;
    objective: string;
    step: number;
    base: number;
    head: number;
    status: string;
    request: string | null;
    feedback: string | undefined;
    committed: number | undefined;
    next: string;
    validation: {
        ok: boolean;
        stale: string[];
        results: {
            ok: boolean;
            reason?: string;
            check: Check;
        }[];
        anchors?: {
            remaining?: number | undefined;
            id: string;
            title: string;
            strength: "locked" | "guided" | "preferred" | "exploratory";
            state: import("../project/anchors.js").AnchorState;
            end: number;
            evidence: string | undefined;
            when: number | undefined;
            blocked: boolean;
        }[] | undefined;
        responses?: {
            id: string;
            actor: string | undefined;
            source: string;
            issues: import("../engine/model.js").Issue[];
        }[] | undefined;
    };
    latestStep?: number | undefined;
    task: string;
};
export declare function changesSince(db: Library, book: string, since: number): {
    from: number;
    to: number;
    head: number;
    more: boolean;
    request: string;
    fields: string[];
    removed: {
        total: number;
        refs: string[];
    } | undefined;
    events: string[];
    eventCount: number;
    passages: string[];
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
    promises: string[];
};
