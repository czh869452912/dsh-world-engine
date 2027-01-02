import { prepareSuggestions, type WriterSuggestions } from './quoteSuggestions.js';
import type { Library } from '../project/store.js';
import { type Project } from '../project/schema.js';
import { type Unit } from '../project/model.js';
import { type Check, type Command } from './operations.js';
import { type AuthorSettings } from '../project/preferences.js';
import { type Journey } from './journey.js';
import { type ReviewNotes, type ReviewInput } from './preflight.js';
import { type Checkpoint, type DraftOrigin } from '../project/checkpoints.js';
import type { TaskContext } from '../project/taskRows.js';
import type { RoleLog } from '../project/roleLog.js';
export type ViewResearch = {
    byKind?: Record<string, {
        searches: number;
        hits: number;
    }>;
    supplied: string[];
    settings: number;
    perceptions: number;
    memories: number;
    facts: number;
    excerpts: number;
    manuscript: number;
    searches: number;
    hits: number;
};
export type ViewWrite = {
    research?: ViewResearch;
    work: string;
    unit: string;
    proof: string;
    unheard?: string;
    scope?: string;
    action?: 'write' | 'refresh' | 'revise';
    child?: string;
};
export declare function viewProof(u: Unit, revisions: Map<string, string>): string;
export type Draft = {
    derivedFrom?: DraftOrigin;
    reverted?: number;
    rebasedFrom?: {
        task: string;
        step: number;
        base: number;
    };
    checkpoint?: Checkpoint;
    settings?: AuthorSettings;
    roles?: RoleLog;
    viewWrites?: ViewWrite[];
    followVersion?: 2;
    auto?: boolean;
    journey?: Journey;
    catchUp?: boolean;
    followPause?: string;
    review?: ReviewNotes;
    suggestions?: ReturnType<typeof prepareSuggestions>;
    requireScene?: boolean;
    session?: string;
    confirmed?: {
        work: string;
        unit: string;
    }[];
    objective: string;
    checks: Check[];
    operations: Command[];
    project: Project;
    passed: boolean;
    preserveHistory?: boolean;
    pause?: string;
    input: string;
    removed?: ReturnType<typeof removedReferences>;
};
declare function removedReferences(before: Project, after: Project): {
    total: number;
    refs: string[];
} | undefined;
declare function load(db: Library, book: string, task: string, step?: number): {
    row: {
        book: string;
        task: string;
        step: number;
        base: number;
        payload: string;
        proposal: string | null;
    };
    data: Draft;
};
type Caller = string | {
    id: string;
    context?: TaskContext;
    trialProof?: string;
};
export declare function editTask(db: Library, book: string, input: unknown, automatic?: boolean, caller?: Caller, writer?: WriterSuggestions, written?: Omit<ViewWrite, 'proof'>): {
    changes: {
        fields: string[];
        events: {
            id: string;
            status: string;
            issues: import("../engine/model.js").Issue[] | undefined;
        }[];
        passages: string[];
        totalPassages: number;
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
            title?: string | undefined;
            at: number;
            from: number;
            to: number;
        }[] | undefined;
        insertion?: {
            retained: number;
            inserted: number;
            appended: number;
            gaps: number;
            anchors: {
                from: number;
                to: number;
                was: number;
                now: number;
                passage: string;
                at?: number;
                title?: string;
            }[];
        } | undefined;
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
        entities?: string[] | undefined;
        totalEntities?: number | undefined;
        relations?: string[] | undefined;
        totalRelations?: number | undefined;
        gates?: {
            current: string[];
            confirm: string[];
        } | undefined;
        bindings?: {
            total: number;
            items: {
                legacyFields?: string[] | undefined;
                key: string;
                ref: string;
                field: string;
                change: string;
            }[];
            next: string;
        } | undefined;
        fieldReview: {
            items: {
                ref: string;
                field: string;
                similar: string;
                key: string | undefined;
            }[];
            hint: string;
        } | undefined;
    };
    historyChange?: {
        through: number;
        impact: {
            before: {
                count: number;
                events: string[];
                paths: {
                    from: string;
                    to: string;
                    type: "cause" | "observation";
                }[];
                passages: string[];
                beats: string[] | undefined;
                units: {
                    work: string;
                    unit: string;
                }[] | undefined;
                promises: string[];
                assets: string[];
            };
            after: {
                count: number;
                events: string[];
                paths: {
                    from: string;
                    to: string;
                    type: "cause" | "observation";
                }[];
                passages: string[];
                beats: string[] | undefined;
                units: {
                    work: string;
                    unit: string;
                }[] | undefined;
                promises: string[];
                assets: string[];
            };
        };
        count: number;
        events: string[];
        hint: string;
    } | undefined;
    preserveHistory?: boolean | undefined;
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
            layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
        }[];
        context: {
            key: string;
            from: string;
            to: string;
            layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                pageRange: string | undefined;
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
                pageRange: string | undefined;
            } | undefined;
            prose: boolean;
            proseChanges: {
                added: number;
                removed: number;
                revised: number;
                linked: number;
            } | undefined;
            event: boolean;
        }[];
    } | undefined;
    filmScenes?: {
        work: string;
        title: string;
        unit: string;
        number: number;
        written: boolean;
    }[] | undefined;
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
    }[] | undefined;
    timeline?: {
        warnings: {
            passage: string;
            position: number;
            at: number;
            delivered: number;
        }[];
        scenes: {
            event: string;
            at: number;
            detail: string;
            check?: number;
        }[];
        insertion?: {
            retained: number;
            inserted: number;
            appended: number;
            gaps: number;
            anchors: {
                from: number;
                to: number;
                was: number;
                now: number;
                passage: string;
                at?: number;
                title?: string;
            }[];
        } | undefined;
        groups: {
            checkDialogue?: {
                beat: string;
                count: number;
            };
            first: string;
            at: number;
            from: number;
            to: number;
            title: string;
            sourceAt?: number;
        }[];
    } | undefined;
    dialogueNotes?: {
        work: string;
        scene: string | undefined;
        unheard: string;
    }[] | undefined;
    writingTargets?: {
        title: string;
        work: string;
        unit: string;
        request: string;
        draft: {
            task: string;
            step: number;
        };
    }[] | undefined;
    confirmed?: {
        work: string;
        unit: string;
    }[] | undefined;
    research?: {
        volume: string;
        scene: string | undefined;
        info: ViewResearch;
    }[] | undefined;
    viewReviews?: {
        work: string;
        scene: string | undefined;
        action: "refresh" | "revise";
    }[] | undefined;
    followLabels?: {
        work: string;
        primary: boolean;
        title: string | undefined;
    }[] | undefined;
    journeyLabels?: {
        at: number | undefined;
        scene: string;
        actor: string | undefined;
        action: string;
        parallel: string | undefined;
    }[] | undefined;
    confirmation?: {
        changes: {
            id: string;
            title: string;
            fields: {
                label: string;
                before: string;
                after: string;
            }[];
        }[] | undefined;
        units: {
            title: string | undefined;
            number: number | undefined;
            work: string;
            unit: string;
        }[];
        token: string;
    } | undefined;
    hasClaims?: boolean | undefined;
    checkpoint?: {
        stage?: string | undefined;
        refs?: string[] | undefined;
        next?: string | undefined;
        open?: string[] | undefined;
        done?: string[] | undefined;
    } | undefined;
    scriptEnding?: {
        beat: string;
        at: number;
        review: boolean;
        last?: undefined;
        end?: undefined;
    } | {
        beat: string;
        at: number;
        last: {
            step: string;
            actor: string | undefined;
            kind: "action" | "dialogue" | "sound" | "environment";
            text: string;
        }[];
        end: string;
        review?: undefined;
    } | undefined;
    offstage?: {
        next: string;
        attention?: string | undefined;
        read: {
            draft: string;
            offstage: boolean;
        };
        moreMain?: number | undefined;
        main?: {
            event: string;
            at: number;
            status: string;
        }[] | undefined;
        details?: {
            names: {
                unit: string | undefined;
                row: number | undefined;
                person: string | undefined;
            }[];
            choices: {
                label?: string | undefined;
                result?: "success" | "failed" | "expired" | undefined;
                at: number | undefined;
                person: string | undefined;
                state: string;
            }[];
            recent: {
                at: number;
                status: string;
                title: string;
            }[];
            messages?: {
                beat: string | undefined;
                step: string | undefined;
                unit: string | undefined;
                row: number | undefined;
            }[] | undefined;
        } | undefined;
        nameReview?: {
            count: number;
            unit: string | undefined;
            row: number | undefined;
            hint: string;
        } | undefined;
        messageReview?: {
            hint: string;
            readManuscript?: {
                offset?: number | undefined;
                draft: string;
                scene: {
                    work: string;
                    unit: string | undefined;
                };
                manuscript: boolean;
            } | undefined;
            readLine?: {
                draft: string;
                script: boolean;
                beat: string | undefined;
                step: string | undefined;
            } | undefined;
            beat?: string | undefined;
            step?: string | undefined;
            unit?: string | undefined;
            row?: number | undefined;
            count: number;
        } | undefined;
        unconfigured: number;
        decisions?: {
            limits?: string[] | undefined;
            asked: number;
            selected: number;
            waiting: number;
            review: number;
            unavailable: number;
            conflict: number;
            invalidated: number;
            more: boolean;
        } | undefined;
        from: number;
        to: number;
        deliveries: number;
        open: number;
        actions: number;
        autonomous: number;
        routines: number;
        affected: number;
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
        newChapters?: number | undefined;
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
        changedThreads: number;
        usedThreads: number;
        recordedOnly: number;
        candidates: {
            id: string;
            name: string;
            last: number | undefined;
            next: number | undefined;
            question: string | undefined;
            stage: string | undefined;
            change: {
                at: number;
                event: string;
                effect: string;
                usedBy?: string;
            } | undefined;
            signal: {
                at: number;
                actor: string;
                via: string;
                source: string;
                index: number;
            } | undefined;
            stakes: string | undefined;
            summary: string | undefined;
        }[];
        successfulThreads: number;
        progressed: number;
        remaining: number;
        advanced: number;
        unlinked: number;
        events: {
            effect: string | undefined;
            usedBy: {
                moreKeys?: number | undefined;
                keys: string[];
                at: number;
                status: "success" | "failed" | "expired";
                id: string;
                actor?: string | undefined;
                via: "cause" | "observation";
            }[] | undefined;
            recordOnly: boolean;
            threads?: string[] | undefined;
            id: string;
            at: number;
            track: string;
            origin: string | undefined;
            status: "success" | "failed" | "expired";
        }[];
        check: boolean;
    } | undefined;
    production?: {
        remaining: number;
        changedRemaining: number;
        next: {
            brief?: {
                scene: import("../services/outputs.js").VisibleScene;
                instructions: string;
                format: string;
            } | undefined;
            work: string;
            unit: string;
            reason?: undefined;
        } | {
            work: string;
            unit: string;
            reason: string;
        } | undefined;
        omitted?: {
            beats: number;
            works: number;
            units: number;
        } | undefined;
        diff?: {
            losses?: number | undefined;
            changes: import("../project/productionChanges.js").ProductionChange[];
            total: number;
            omitted: number;
        } | undefined;
        totalBeats: number;
        beats: ({
            id: string;
            state: string;
        } | {
            state: string;
            stakes: string;
            sources: {
                id: string;
                at: number | undefined;
                status: string;
                effect: string | undefined;
                delivered: {
                    at: number;
                    to: string;
                    via: string;
                    index: number;
                }[] | undefined;
                usedBy: string;
                issue: string;
            }[];
            intent?: string | undefined;
            choice?: string | undefined;
            history?: {
                kind: "note" | "scene";
                act: string | undefined;
                order: number | undefined;
                state: string;
                gaps: string[];
            } | undefined;
            id: string;
            title: string | undefined;
            threads: string[];
            story: string;
        })[];
        works: {
            order?: string[] | undefined;
            style: string | undefined;
            seconds?: number | undefined;
            shots?: number | undefined;
            reader?: {
                before: number;
                after: number;
            } | undefined;
            id: string;
            title: string | undefined;
            module: string | undefined;
            total: number | undefined;
            written: number | undefined;
            ready: number | undefined;
        }[];
        units: {
            notes: string[] | undefined;
            style: string | undefined;
            gaps?: string[] | undefined;
            ready: boolean;
            draft?: boolean | undefined;
            written: boolean;
            number?: number | undefined;
            title?: string | undefined;
            work: string;
            unit: string;
        }[];
    } | undefined;
    suggestions?: {
        unit: string;
        work: string;
        title: string;
        rows: {
            link: {
                shot?: string | undefined;
                pick: number;
                row: number;
                quote: string;
            };
            at: number;
            via: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
            scope: "narrator" | "external" | "global" | undefined;
            source: string;
        }[];
    } | undefined;
    suggestedQuotes?: number | undefined;
    step: number;
    base: number;
    head: number;
    status: string;
    request: string | null;
    feedback: string | undefined;
    committed: number | undefined;
    next: string;
    validation: {
        follow: ((({
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            pov: string;
            view?: undefined;
            work: string;
        } | {
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            view: "narrator" | "external" | "global";
            pov?: undefined;
            work: string;
        }) & {
            total: number;
            remaining: number;
            backlog: number;
        }) & {
            volumes: (({
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                pov: string;
                view?: undefined;
                work: string;
            } | {
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                view: "narrator" | "external" | "global";
                pov?: undefined;
                work: string;
            }) & {
                total: number;
                remaining: number;
                backlog: number;
            })[];
            reviews?: number;
            repair?: {
                work: string;
                unit: string;
                beat: string;
            };
            blocked?: string;
            missing: string[];
            beat?: string;
            scene?: {
                title: string;
                at: number;
            };
            timeReview?: {
                work: string;
                context: boolean;
                steps: string[];
            }[];
            dialogueReview?: {
                work: string;
                pov: string;
                other: number;
                selected: number;
                needsReview: boolean;
            }[];
            speechReview?: {
                work: string;
                count: number;
                steps: string[];
            }[];
            unit?: string;
            plan?: {
                op: "work.plan";
                work?: string;
                unit: string;
                beats: string[];
                at: number;
                before?: string;
                pov?: string;
                view?: "external" | "narrator" | "global";
                picks: NonNullable<Unit["picks"]>;
                goal: string;
                stop: string;
            };
            next?: string;
            checkPerceptions?: {
                pov: string;
                unmarked: number;
                available: number;
            }[];
            profile?: {
                op: "work.profile";
                work: string;
                title: string;
                module: "novel";
            };
            isolated?: boolean;
            order?: {
                op: "work.order";
                work: string;
                unit: string;
                before?: string;
            };
        }) | undefined;
        journey: {
            done: number;
            total: number;
            complete: boolean;
            scenes: number;
            sideScenes: number;
            hold: string | undefined;
            reopened: boolean;
            current: string;
            destination: string | undefined;
            upcoming: string[];
            last: string | undefined;
            next: string;
            records: ({
                goal: string;
            } | {
                index: number;
                step: string;
                beat: string;
                change: string;
                parallel?: string | undefined;
                wait?: string | undefined;
                goal: string;
            })[];
        } | undefined;
        historyIssue: string | undefined;
        ok: boolean;
        stale: string[];
        results: ((import("../services/registry.js").Verdict & {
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
        production?: {
            beat?: string;
            work?: string;
            unit?: string;
            reason: string;
        }[] | undefined;
        totalProduction?: number | undefined;
        claims?: {
            total: number;
            items: {
                review: boolean;
                evidenceVersion?: string | undefined;
                decision?: import("../project/claims.js").Resolution;
                alternativeCount?: number | undefined;
                id: string;
                status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                citations: ({
                    field: "supports" | "counters";
                    index: number;
                    state: "linked";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "external";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "verified" | "stale";
                    passage: string;
                    current: string | undefined;
                })[];
                result: {
                    remaining?: number | undefined;
                    id: string;
                    title: string;
                    strength: "locked" | "guided" | "preferred" | "exploratory";
                    state: import("../project/anchors.js").AnchorState;
                    end: number;
                    evidence: string | undefined;
                    when: number | undefined;
                    blocked: boolean;
                } | undefined;
                alternatives: string[];
            }[];
        } | undefined;
        receipt?: {
            version: string;
            candidate: string;
            rules: string;
        } | undefined;
    } | {
        follow: ((({
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            pov: string;
            view?: undefined;
            work: string;
        } | {
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            view: "narrator" | "external" | "global";
            pov?: undefined;
            work: string;
        }) & {
            total: number;
            remaining: number;
            backlog: number;
        }) & {
            volumes: (({
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                pov: string;
                view?: undefined;
                work: string;
            } | {
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                view: "narrator" | "external" | "global";
                pov?: undefined;
                work: string;
            }) & {
                total: number;
                remaining: number;
                backlog: number;
            })[];
            reviews?: number;
            repair?: {
                work: string;
                unit: string;
                beat: string;
            };
            blocked?: string;
            missing: string[];
            beat?: string;
            scene?: {
                title: string;
                at: number;
            };
            timeReview?: {
                work: string;
                context: boolean;
                steps: string[];
            }[];
            dialogueReview?: {
                work: string;
                pov: string;
                other: number;
                selected: number;
                needsReview: boolean;
            }[];
            speechReview?: {
                work: string;
                count: number;
                steps: string[];
            }[];
            unit?: string;
            plan?: {
                op: "work.plan";
                work?: string;
                unit: string;
                beats: string[];
                at: number;
                before?: string;
                pov?: string;
                view?: "external" | "narrator" | "global";
                picks: NonNullable<Unit["picks"]>;
                goal: string;
                stop: string;
            };
            next?: string;
            checkPerceptions?: {
                pov: string;
                unmarked: number;
                available: number;
            }[];
            profile?: {
                op: "work.profile";
                work: string;
                title: string;
                module: "novel";
            };
            isolated?: boolean;
            order?: {
                op: "work.order";
                work: string;
                unit: string;
                before?: string;
            };
        }) | undefined;
        historyIssue: string | undefined;
        journey: {
            done: number;
            total: number;
            complete: boolean;
            scenes: number;
            sideScenes: number;
            hold: string | undefined;
            reopened: boolean;
            current: string;
            destination: string | undefined;
            upcoming: string[];
            last: string | undefined;
            next: string;
            records: ({
                goal: string;
            } | {
                index: number;
                step: string;
                beat: string;
                change: string;
                parallel?: string | undefined;
                wait?: string | undefined;
                goal: string;
            })[];
        } | undefined;
        ok: boolean;
        production: (import("../project/historyReview.js").ProductionIssue | {
            beat: string;
            reason: string;
        })[];
        totalProduction: number;
        stale: string[];
        results: ((import("../services/registry.js").Verdict & {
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
        claims?: {
            total: number;
            items: {
                review: boolean;
                evidenceVersion?: string | undefined;
                decision?: import("../project/claims.js").Resolution;
                alternativeCount?: number | undefined;
                id: string;
                status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                citations: ({
                    field: "supports" | "counters";
                    index: number;
                    state: "linked";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "external";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "verified" | "stale";
                    passage: string;
                    current: string | undefined;
                })[];
                result: {
                    remaining?: number | undefined;
                    id: string;
                    title: string;
                    strength: "locked" | "guided" | "preferred" | "exploratory";
                    state: import("../project/anchors.js").AnchorState;
                    end: number;
                    evidence: string | undefined;
                    when: number | undefined;
                    blocked: boolean;
                } | undefined;
                alternatives: string[];
            }[];
        } | undefined;
        receipt?: {
            version: string;
            candidate: string;
            rules: string;
        } | undefined;
    };
    requireScene?: boolean | undefined;
    followPause?: string | undefined;
    catchUp?: boolean | undefined;
    reverted?: number | undefined;
    rebasedFrom?: {
        task: string;
        step: number;
        base: number;
    } | undefined;
    derivedFrom?: {
        step: number;
        base: number;
        task: string;
        checks: number;
        objective: string;
    } | undefined;
    objective: string;
    latestStep?: number | undefined;
    review: Partial<Record<"offstage" | "relations" | "effects", string>> | undefined;
    preflightTicket?: string | undefined;
    task: string;
    acceptance: {
        submission: string;
        guidance: string;
        mandate?: {
            mode: "draft" | "review" | "read";
            source?: string | undefined;
            stop?: string | undefined;
            objective?: string | undefined;
            rounds?: number | undefined;
        } | undefined;
        paused?: boolean | undefined;
        open?: number | undefined;
        checked: number;
        passed: number;
        coverage: string;
        literaryJudgment: string;
        pendingReview: number;
        mode: "draft" | "review" | "read" | undefined;
        readOnly: boolean;
    };
    consequences: {
        read: {
            draft: string;
            consequences: boolean;
        };
        samples?: {
            target?: {
                op: string;
                event: string;
            } | undefined;
            field?: string | undefined;
            prior?: {
                key: string;
                value: string | number | boolean | null;
                from: number | undefined;
            } | undefined;
            previousValue?: string | number | boolean | null | undefined;
            recorded?: string[] | undefined;
            id: string | undefined;
            beat: string | undefined;
            event: string;
            at: number;
            step: string | undefined;
            ref: string | undefined;
            name: string | undefined;
            role: string;
            key: string | undefined;
            text: string | undefined;
            reason: string;
        }[] | undefined;
        next?: string | undefined;
        dependencies: number;
        reviewed?: number | undefined;
        reviewedRead?: {
            draft: string;
            consequences: boolean;
            reviewed: boolean;
        } | undefined;
        unlinkedActions?: number | undefined;
        actionHint?: string | undefined;
        entities: number;
        pending: number;
    } | undefined;
    preflight: {
        from: number;
        to: number;
        events: number;
        offstage: number;
        progressed: number;
        idle: number;
        relations: number;
        untimed: number;
        effects: number;
        delivered: number;
        recordOnly: number;
        required: ("offstage" | "relations" | "effects")[];
        details: {
            evidence: {
                event: string;
                at: number;
                detail: string;
            }[];
            deliveries: {
                event: string;
                at: number;
                to: string;
                name: string;
                via: string;
            }[];
            recordOnly: string[];
            offstage: string[];
            progressed: string[];
            threads: {
                id: string;
                name: string;
                question: string | undefined;
                last: number | undefined;
                next: number | undefined;
                stakes: string | undefined;
            }[];
            outside: {
                id: string;
                name: string;
                lastSeen: number | undefined;
                goal: string;
            }[];
            moments: {
                id: string;
                at: number;
                actor?: string;
                title: string;
                status: string;
            }[];
            goals: {
                actor: string;
                id: string;
                at: number;
                until: number;
                name: string;
                target: string[];
            }[];
            signals: {
                actor: string;
                name: string;
                basis: {
                    source: string;
                    via: string;
                    delivered: number;
                    index: number;
                };
                summary: string;
            }[];
            promises: string[];
            untimed: {
                id: string;
                from: string;
                to: string;
                label: string;
                source: string;
                target: string;
            }[];
        };
    } | undefined;
} | {
    preflightTicket: undefined;
    consequences: undefined;
    readOnly: boolean;
    next: string;
    acceptance: {
        mode: string;
        readOnly: boolean;
        submission: string;
        guidance: string;
        paused?: boolean | undefined;
        open?: number | undefined;
        checked: number;
        passed: number;
        coverage: string;
        literaryJudgment: string;
        pendingReview: number;
    };
    changes: {
        fields: string[];
        events: {
            id: string;
            status: string;
            issues: import("../engine/model.js").Issue[] | undefined;
        }[];
        passages: string[];
        totalPassages: number;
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
            title?: string | undefined;
            at: number;
            from: number;
            to: number;
        }[] | undefined;
        insertion?: {
            retained: number;
            inserted: number;
            appended: number;
            gaps: number;
            anchors: {
                from: number;
                to: number;
                was: number;
                now: number;
                passage: string;
                at?: number;
                title?: string;
            }[];
        } | undefined;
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
        entities?: string[] | undefined;
        totalEntities?: number | undefined;
        relations?: string[] | undefined;
        totalRelations?: number | undefined;
        gates?: {
            current: string[];
            confirm: string[];
        } | undefined;
        bindings?: {
            total: number;
            items: {
                legacyFields?: string[] | undefined;
                key: string;
                ref: string;
                field: string;
                change: string;
            }[];
            next: string;
        } | undefined;
        fieldReview: {
            items: {
                ref: string;
                field: string;
                similar: string;
                key: string | undefined;
            }[];
            hint: string;
        } | undefined;
    };
    historyChange?: {
        through: number;
        impact: {
            before: {
                count: number;
                events: string[];
                paths: {
                    from: string;
                    to: string;
                    type: "cause" | "observation";
                }[];
                passages: string[];
                beats: string[] | undefined;
                units: {
                    work: string;
                    unit: string;
                }[] | undefined;
                promises: string[];
                assets: string[];
            };
            after: {
                count: number;
                events: string[];
                paths: {
                    from: string;
                    to: string;
                    type: "cause" | "observation";
                }[];
                passages: string[];
                beats: string[] | undefined;
                units: {
                    work: string;
                    unit: string;
                }[] | undefined;
                promises: string[];
                assets: string[];
            };
        };
        count: number;
        events: string[];
        hint: string;
    } | undefined;
    preserveHistory?: boolean | undefined;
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
            layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
        }[];
        context: {
            key: string;
            from: string;
            to: string;
            layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                pageRange: string | undefined;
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
                pageRange: string | undefined;
            } | undefined;
            prose: boolean;
            proseChanges: {
                added: number;
                removed: number;
                revised: number;
                linked: number;
            } | undefined;
            event: boolean;
        }[];
    } | undefined;
    filmScenes?: {
        work: string;
        title: string;
        unit: string;
        number: number;
        written: boolean;
    }[] | undefined;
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
    }[] | undefined;
    timeline?: {
        warnings: {
            passage: string;
            position: number;
            at: number;
            delivered: number;
        }[];
        scenes: {
            event: string;
            at: number;
            detail: string;
            check?: number;
        }[];
        insertion?: {
            retained: number;
            inserted: number;
            appended: number;
            gaps: number;
            anchors: {
                from: number;
                to: number;
                was: number;
                now: number;
                passage: string;
                at?: number;
                title?: string;
            }[];
        } | undefined;
        groups: {
            checkDialogue?: {
                beat: string;
                count: number;
            };
            first: string;
            at: number;
            from: number;
            to: number;
            title: string;
            sourceAt?: number;
        }[];
    } | undefined;
    dialogueNotes?: {
        work: string;
        scene: string | undefined;
        unheard: string;
    }[] | undefined;
    writingTargets?: {
        title: string;
        work: string;
        unit: string;
        request: string;
        draft: {
            task: string;
            step: number;
        };
    }[] | undefined;
    confirmed?: {
        work: string;
        unit: string;
    }[] | undefined;
    research?: {
        volume: string;
        scene: string | undefined;
        info: ViewResearch;
    }[] | undefined;
    viewReviews?: {
        work: string;
        scene: string | undefined;
        action: "refresh" | "revise";
    }[] | undefined;
    followLabels?: {
        work: string;
        primary: boolean;
        title: string | undefined;
    }[] | undefined;
    journeyLabels?: {
        at: number | undefined;
        scene: string;
        actor: string | undefined;
        action: string;
        parallel: string | undefined;
    }[] | undefined;
    confirmation?: {
        changes: {
            id: string;
            title: string;
            fields: {
                label: string;
                before: string;
                after: string;
            }[];
        }[] | undefined;
        units: {
            title: string | undefined;
            number: number | undefined;
            work: string;
            unit: string;
        }[];
        token: string;
    } | undefined;
    hasClaims?: boolean | undefined;
    checkpoint?: {
        stage?: string | undefined;
        refs?: string[] | undefined;
        next?: string | undefined;
        open?: string[] | undefined;
        done?: string[] | undefined;
    } | undefined;
    scriptEnding?: {
        beat: string;
        at: number;
        review: boolean;
        last?: undefined;
        end?: undefined;
    } | {
        beat: string;
        at: number;
        last: {
            step: string;
            actor: string | undefined;
            kind: "action" | "dialogue" | "sound" | "environment";
            text: string;
        }[];
        end: string;
        review?: undefined;
    } | undefined;
    offstage?: {
        next: string;
        attention?: string | undefined;
        read: {
            draft: string;
            offstage: boolean;
        };
        moreMain?: number | undefined;
        main?: {
            event: string;
            at: number;
            status: string;
        }[] | undefined;
        details?: {
            names: {
                unit: string | undefined;
                row: number | undefined;
                person: string | undefined;
            }[];
            choices: {
                label?: string | undefined;
                result?: "success" | "failed" | "expired" | undefined;
                at: number | undefined;
                person: string | undefined;
                state: string;
            }[];
            recent: {
                at: number;
                status: string;
                title: string;
            }[];
            messages?: {
                beat: string | undefined;
                step: string | undefined;
                unit: string | undefined;
                row: number | undefined;
            }[] | undefined;
        } | undefined;
        nameReview?: {
            count: number;
            unit: string | undefined;
            row: number | undefined;
            hint: string;
        } | undefined;
        messageReview?: {
            hint: string;
            readManuscript?: {
                offset?: number | undefined;
                draft: string;
                scene: {
                    work: string;
                    unit: string | undefined;
                };
                manuscript: boolean;
            } | undefined;
            readLine?: {
                draft: string;
                script: boolean;
                beat: string | undefined;
                step: string | undefined;
            } | undefined;
            beat?: string | undefined;
            step?: string | undefined;
            unit?: string | undefined;
            row?: number | undefined;
            count: number;
        } | undefined;
        unconfigured: number;
        decisions?: {
            limits?: string[] | undefined;
            asked: number;
            selected: number;
            waiting: number;
            review: number;
            unavailable: number;
            conflict: number;
            invalidated: number;
            more: boolean;
        } | undefined;
        from: number;
        to: number;
        deliveries: number;
        open: number;
        actions: number;
        autonomous: number;
        routines: number;
        affected: number;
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
        newChapters?: number | undefined;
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
        changedThreads: number;
        usedThreads: number;
        recordedOnly: number;
        candidates: {
            id: string;
            name: string;
            last: number | undefined;
            next: number | undefined;
            question: string | undefined;
            stage: string | undefined;
            change: {
                at: number;
                event: string;
                effect: string;
                usedBy?: string;
            } | undefined;
            signal: {
                at: number;
                actor: string;
                via: string;
                source: string;
                index: number;
            } | undefined;
            stakes: string | undefined;
            summary: string | undefined;
        }[];
        successfulThreads: number;
        progressed: number;
        remaining: number;
        advanced: number;
        unlinked: number;
        events: {
            effect: string | undefined;
            usedBy: {
                moreKeys?: number | undefined;
                keys: string[];
                at: number;
                status: "success" | "failed" | "expired";
                id: string;
                actor?: string | undefined;
                via: "cause" | "observation";
            }[] | undefined;
            recordOnly: boolean;
            threads?: string[] | undefined;
            id: string;
            at: number;
            track: string;
            origin: string | undefined;
            status: "success" | "failed" | "expired";
        }[];
        check: boolean;
    } | undefined;
    production?: {
        remaining: number;
        changedRemaining: number;
        next: {
            brief?: {
                scene: import("../services/outputs.js").VisibleScene;
                instructions: string;
                format: string;
            } | undefined;
            work: string;
            unit: string;
            reason?: undefined;
        } | {
            work: string;
            unit: string;
            reason: string;
        } | undefined;
        omitted?: {
            beats: number;
            works: number;
            units: number;
        } | undefined;
        diff?: {
            losses?: number | undefined;
            changes: import("../project/productionChanges.js").ProductionChange[];
            total: number;
            omitted: number;
        } | undefined;
        totalBeats: number;
        beats: ({
            id: string;
            state: string;
        } | {
            state: string;
            stakes: string;
            sources: {
                id: string;
                at: number | undefined;
                status: string;
                effect: string | undefined;
                delivered: {
                    at: number;
                    to: string;
                    via: string;
                    index: number;
                }[] | undefined;
                usedBy: string;
                issue: string;
            }[];
            intent?: string | undefined;
            choice?: string | undefined;
            history?: {
                kind: "note" | "scene";
                act: string | undefined;
                order: number | undefined;
                state: string;
                gaps: string[];
            } | undefined;
            id: string;
            title: string | undefined;
            threads: string[];
            story: string;
        })[];
        works: {
            order?: string[] | undefined;
            style: string | undefined;
            seconds?: number | undefined;
            shots?: number | undefined;
            reader?: {
                before: number;
                after: number;
            } | undefined;
            id: string;
            title: string | undefined;
            module: string | undefined;
            total: number | undefined;
            written: number | undefined;
            ready: number | undefined;
        }[];
        units: {
            notes: string[] | undefined;
            style: string | undefined;
            gaps?: string[] | undefined;
            ready: boolean;
            draft?: boolean | undefined;
            written: boolean;
            number?: number | undefined;
            title?: string | undefined;
            work: string;
            unit: string;
        }[];
    } | undefined;
    suggestions?: {
        unit: string;
        work: string;
        title: string;
        rows: {
            link: {
                shot?: string | undefined;
                pick: number;
                row: number;
                quote: string;
            };
            at: number;
            via: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
            scope: "narrator" | "external" | "global" | undefined;
            source: string;
        }[];
    } | undefined;
    suggestedQuotes?: number | undefined;
    step: number;
    base: number;
    head: number;
    status: string;
    request: string | null;
    feedback: string | undefined;
    committed: number | undefined;
    validation: {
        follow: ((({
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            pov: string;
            view?: undefined;
            work: string;
        } | {
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            view: "narrator" | "external" | "global";
            pov?: undefined;
            work: string;
        }) & {
            total: number;
            remaining: number;
            backlog: number;
        }) & {
            volumes: (({
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                pov: string;
                view?: undefined;
                work: string;
            } | {
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                view: "narrator" | "external" | "global";
                pov?: undefined;
                work: string;
            }) & {
                total: number;
                remaining: number;
                backlog: number;
            })[];
            reviews?: number;
            repair?: {
                work: string;
                unit: string;
                beat: string;
            };
            blocked?: string;
            missing: string[];
            beat?: string;
            scene?: {
                title: string;
                at: number;
            };
            timeReview?: {
                work: string;
                context: boolean;
                steps: string[];
            }[];
            dialogueReview?: {
                work: string;
                pov: string;
                other: number;
                selected: number;
                needsReview: boolean;
            }[];
            speechReview?: {
                work: string;
                count: number;
                steps: string[];
            }[];
            unit?: string;
            plan?: {
                op: "work.plan";
                work?: string;
                unit: string;
                beats: string[];
                at: number;
                before?: string;
                pov?: string;
                view?: "external" | "narrator" | "global";
                picks: NonNullable<Unit["picks"]>;
                goal: string;
                stop: string;
            };
            next?: string;
            checkPerceptions?: {
                pov: string;
                unmarked: number;
                available: number;
            }[];
            profile?: {
                op: "work.profile";
                work: string;
                title: string;
                module: "novel";
            };
            isolated?: boolean;
            order?: {
                op: "work.order";
                work: string;
                unit: string;
                before?: string;
            };
        }) | undefined;
        journey: {
            done: number;
            total: number;
            complete: boolean;
            scenes: number;
            sideScenes: number;
            hold: string | undefined;
            reopened: boolean;
            current: string;
            destination: string | undefined;
            upcoming: string[];
            last: string | undefined;
            next: string;
            records: ({
                goal: string;
            } | {
                index: number;
                step: string;
                beat: string;
                change: string;
                parallel?: string | undefined;
                wait?: string | undefined;
                goal: string;
            })[];
        } | undefined;
        historyIssue: string | undefined;
        ok: boolean;
        stale: string[];
        results: ((import("../services/registry.js").Verdict & {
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
        production?: {
            beat?: string;
            work?: string;
            unit?: string;
            reason: string;
        }[] | undefined;
        totalProduction?: number | undefined;
        claims?: {
            total: number;
            items: {
                review: boolean;
                evidenceVersion?: string | undefined;
                decision?: import("../project/claims.js").Resolution;
                alternativeCount?: number | undefined;
                id: string;
                status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                citations: ({
                    field: "supports" | "counters";
                    index: number;
                    state: "linked";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "external";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "verified" | "stale";
                    passage: string;
                    current: string | undefined;
                })[];
                result: {
                    remaining?: number | undefined;
                    id: string;
                    title: string;
                    strength: "locked" | "guided" | "preferred" | "exploratory";
                    state: import("../project/anchors.js").AnchorState;
                    end: number;
                    evidence: string | undefined;
                    when: number | undefined;
                    blocked: boolean;
                } | undefined;
                alternatives: string[];
            }[];
        } | undefined;
        receipt?: {
            version: string;
            candidate: string;
            rules: string;
        } | undefined;
    } | {
        follow: ((({
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            pov: string;
            view?: undefined;
            work: string;
        } | {
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            view: "narrator" | "external" | "global";
            pov?: undefined;
            work: string;
        }) & {
            total: number;
            remaining: number;
            backlog: number;
        }) & {
            volumes: (({
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                pov: string;
                view?: undefined;
                work: string;
            } | {
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                view: "narrator" | "external" | "global";
                pov?: undefined;
                work: string;
            }) & {
                total: number;
                remaining: number;
                backlog: number;
            })[];
            reviews?: number;
            repair?: {
                work: string;
                unit: string;
                beat: string;
            };
            blocked?: string;
            missing: string[];
            beat?: string;
            scene?: {
                title: string;
                at: number;
            };
            timeReview?: {
                work: string;
                context: boolean;
                steps: string[];
            }[];
            dialogueReview?: {
                work: string;
                pov: string;
                other: number;
                selected: number;
                needsReview: boolean;
            }[];
            speechReview?: {
                work: string;
                count: number;
                steps: string[];
            }[];
            unit?: string;
            plan?: {
                op: "work.plan";
                work?: string;
                unit: string;
                beats: string[];
                at: number;
                before?: string;
                pov?: string;
                view?: "external" | "narrator" | "global";
                picks: NonNullable<Unit["picks"]>;
                goal: string;
                stop: string;
            };
            next?: string;
            checkPerceptions?: {
                pov: string;
                unmarked: number;
                available: number;
            }[];
            profile?: {
                op: "work.profile";
                work: string;
                title: string;
                module: "novel";
            };
            isolated?: boolean;
            order?: {
                op: "work.order";
                work: string;
                unit: string;
                before?: string;
            };
        }) | undefined;
        historyIssue: string | undefined;
        journey: {
            done: number;
            total: number;
            complete: boolean;
            scenes: number;
            sideScenes: number;
            hold: string | undefined;
            reopened: boolean;
            current: string;
            destination: string | undefined;
            upcoming: string[];
            last: string | undefined;
            next: string;
            records: ({
                goal: string;
            } | {
                index: number;
                step: string;
                beat: string;
                change: string;
                parallel?: string | undefined;
                wait?: string | undefined;
                goal: string;
            })[];
        } | undefined;
        ok: boolean;
        production: (import("../project/historyReview.js").ProductionIssue | {
            beat: string;
            reason: string;
        })[];
        totalProduction: number;
        stale: string[];
        results: ((import("../services/registry.js").Verdict & {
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
        claims?: {
            total: number;
            items: {
                review: boolean;
                evidenceVersion?: string | undefined;
                decision?: import("../project/claims.js").Resolution;
                alternativeCount?: number | undefined;
                id: string;
                status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                citations: ({
                    field: "supports" | "counters";
                    index: number;
                    state: "linked";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "external";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "verified" | "stale";
                    passage: string;
                    current: string | undefined;
                })[];
                result: {
                    remaining?: number | undefined;
                    id: string;
                    title: string;
                    strength: "locked" | "guided" | "preferred" | "exploratory";
                    state: import("../project/anchors.js").AnchorState;
                    end: number;
                    evidence: string | undefined;
                    when: number | undefined;
                    blocked: boolean;
                } | undefined;
                alternatives: string[];
            }[];
        } | undefined;
        receipt?: {
            version: string;
            candidate: string;
            rules: string;
        } | undefined;
    };
    requireScene?: boolean | undefined;
    followPause?: string | undefined;
    catchUp?: boolean | undefined;
    reverted?: number | undefined;
    rebasedFrom?: {
        task: string;
        step: number;
        base: number;
    } | undefined;
    derivedFrom?: {
        step: number;
        base: number;
        task: string;
        checks: number;
        objective: string;
    } | undefined;
    objective: string;
    latestStep?: number | undefined;
    review: Partial<Record<"offstage" | "relations" | "effects", string>> | undefined;
    task: string;
    preflight: {
        from: number;
        to: number;
        events: number;
        offstage: number;
        progressed: number;
        idle: number;
        relations: number;
        untimed: number;
        effects: number;
        delivered: number;
        recordOnly: number;
        required: ("offstage" | "relations" | "effects")[];
        details: {
            evidence: {
                event: string;
                at: number;
                detail: string;
            }[];
            deliveries: {
                event: string;
                at: number;
                to: string;
                name: string;
                via: string;
            }[];
            recordOnly: string[];
            offstage: string[];
            progressed: string[];
            threads: {
                id: string;
                name: string;
                question: string | undefined;
                last: number | undefined;
                next: number | undefined;
                stakes: string | undefined;
            }[];
            outside: {
                id: string;
                name: string;
                lastSeen: number | undefined;
                goal: string;
            }[];
            moments: {
                id: string;
                at: number;
                actor?: string;
                title: string;
                status: string;
            }[];
            goals: {
                actor: string;
                id: string;
                at: number;
                until: number;
                name: string;
                target: string[];
            }[];
            signals: {
                actor: string;
                name: string;
                basis: {
                    source: string;
                    via: string;
                    delivered: number;
                    index: number;
                };
                summary: string;
            }[];
            promises: string[];
            untimed: {
                id: string;
                from: string;
                to: string;
                label: string;
                source: string;
                target: string;
            }[];
        };
    } | undefined;
};
export declare function stageTask(db: Library, book: string, input: unknown, automatic?: boolean, caller?: Caller, writer?: WriterSuggestions, written?: Omit<ViewWrite, 'proof'>, additions?: {
    operations: Command[];
    log: RoleLog;
    version: string;
}): {
    commit: () => {
        changes: {
            fields: string[];
            events: {
                id: string;
                status: string;
                issues: import("../engine/model.js").Issue[] | undefined;
            }[];
            passages: string[];
            totalPassages: number;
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
                title?: string | undefined;
                at: number;
                from: number;
                to: number;
            }[] | undefined;
            insertion?: {
                retained: number;
                inserted: number;
                appended: number;
                gaps: number;
                anchors: {
                    from: number;
                    to: number;
                    was: number;
                    now: number;
                    passage: string;
                    at?: number;
                    title?: string;
                }[];
            } | undefined;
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
            entities?: string[] | undefined;
            totalEntities?: number | undefined;
            relations?: string[] | undefined;
            totalRelations?: number | undefined;
            gates?: {
                current: string[];
                confirm: string[];
            } | undefined;
            bindings?: {
                total: number;
                items: {
                    legacyFields?: string[] | undefined;
                    key: string;
                    ref: string;
                    field: string;
                    change: string;
                }[];
                next: string;
            } | undefined;
            fieldReview: {
                items: {
                    ref: string;
                    field: string;
                    similar: string;
                    key: string | undefined;
                }[];
                hint: string;
            } | undefined;
        };
        historyChange?: {
            through: number;
            impact: {
                before: {
                    count: number;
                    events: string[];
                    paths: {
                        from: string;
                        to: string;
                        type: "cause" | "observation";
                    }[];
                    passages: string[];
                    beats: string[] | undefined;
                    units: {
                        work: string;
                        unit: string;
                    }[] | undefined;
                    promises: string[];
                    assets: string[];
                };
                after: {
                    count: number;
                    events: string[];
                    paths: {
                        from: string;
                        to: string;
                        type: "cause" | "observation";
                    }[];
                    passages: string[];
                    beats: string[] | undefined;
                    units: {
                        work: string;
                        unit: string;
                    }[] | undefined;
                    promises: string[];
                    assets: string[];
                };
            };
            count: number;
            events: string[];
            hint: string;
        } | undefined;
        preserveHistory?: boolean | undefined;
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
                layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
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
                }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                    layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                    layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                    layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                    from: string;
                    to: string;
                }) | undefined;
            }[];
            context: {
                key: string;
                from: string;
                to: string;
                layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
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
                }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                    layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                    layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                    layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                    pageRange: string | undefined;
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
                    pageRange: string | undefined;
                } | undefined;
                prose: boolean;
                proseChanges: {
                    added: number;
                    removed: number;
                    revised: number;
                    linked: number;
                } | undefined;
                event: boolean;
            }[];
        } | undefined;
        filmScenes?: {
            work: string;
            title: string;
            unit: string;
            number: number;
            written: boolean;
        }[] | undefined;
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
        }[] | undefined;
        timeline?: {
            warnings: {
                passage: string;
                position: number;
                at: number;
                delivered: number;
            }[];
            scenes: {
                event: string;
                at: number;
                detail: string;
                check?: number;
            }[];
            insertion?: {
                retained: number;
                inserted: number;
                appended: number;
                gaps: number;
                anchors: {
                    from: number;
                    to: number;
                    was: number;
                    now: number;
                    passage: string;
                    at?: number;
                    title?: string;
                }[];
            } | undefined;
            groups: {
                checkDialogue?: {
                    beat: string;
                    count: number;
                };
                first: string;
                at: number;
                from: number;
                to: number;
                title: string;
                sourceAt?: number;
            }[];
        } | undefined;
        dialogueNotes?: {
            work: string;
            scene: string | undefined;
            unheard: string;
        }[] | undefined;
        writingTargets?: {
            title: string;
            work: string;
            unit: string;
            request: string;
            draft: {
                task: string;
                step: number;
            };
        }[] | undefined;
        confirmed?: {
            work: string;
            unit: string;
        }[] | undefined;
        research?: {
            volume: string;
            scene: string | undefined;
            info: ViewResearch;
        }[] | undefined;
        viewReviews?: {
            work: string;
            scene: string | undefined;
            action: "refresh" | "revise";
        }[] | undefined;
        followLabels?: {
            work: string;
            primary: boolean;
            title: string | undefined;
        }[] | undefined;
        journeyLabels?: {
            at: number | undefined;
            scene: string;
            actor: string | undefined;
            action: string;
            parallel: string | undefined;
        }[] | undefined;
        confirmation?: {
            changes: {
                id: string;
                title: string;
                fields: {
                    label: string;
                    before: string;
                    after: string;
                }[];
            }[] | undefined;
            units: {
                title: string | undefined;
                number: number | undefined;
                work: string;
                unit: string;
            }[];
            token: string;
        } | undefined;
        hasClaims?: boolean | undefined;
        checkpoint?: {
            stage?: string | undefined;
            refs?: string[] | undefined;
            next?: string | undefined;
            open?: string[] | undefined;
            done?: string[] | undefined;
        } | undefined;
        scriptEnding?: {
            beat: string;
            at: number;
            review: boolean;
            last?: undefined;
            end?: undefined;
        } | {
            beat: string;
            at: number;
            last: {
                step: string;
                actor: string | undefined;
                kind: "action" | "dialogue" | "sound" | "environment";
                text: string;
            }[];
            end: string;
            review?: undefined;
        } | undefined;
        offstage?: {
            next: string;
            attention?: string | undefined;
            read: {
                draft: string;
                offstage: boolean;
            };
            moreMain?: number | undefined;
            main?: {
                event: string;
                at: number;
                status: string;
            }[] | undefined;
            details?: {
                names: {
                    unit: string | undefined;
                    row: number | undefined;
                    person: string | undefined;
                }[];
                choices: {
                    label?: string | undefined;
                    result?: "success" | "failed" | "expired" | undefined;
                    at: number | undefined;
                    person: string | undefined;
                    state: string;
                }[];
                recent: {
                    at: number;
                    status: string;
                    title: string;
                }[];
                messages?: {
                    beat: string | undefined;
                    step: string | undefined;
                    unit: string | undefined;
                    row: number | undefined;
                }[] | undefined;
            } | undefined;
            nameReview?: {
                count: number;
                unit: string | undefined;
                row: number | undefined;
                hint: string;
            } | undefined;
            messageReview?: {
                hint: string;
                readManuscript?: {
                    offset?: number | undefined;
                    draft: string;
                    scene: {
                        work: string;
                        unit: string | undefined;
                    };
                    manuscript: boolean;
                } | undefined;
                readLine?: {
                    draft: string;
                    script: boolean;
                    beat: string | undefined;
                    step: string | undefined;
                } | undefined;
                beat?: string | undefined;
                step?: string | undefined;
                unit?: string | undefined;
                row?: number | undefined;
                count: number;
            } | undefined;
            unconfigured: number;
            decisions?: {
                limits?: string[] | undefined;
                asked: number;
                selected: number;
                waiting: number;
                review: number;
                unavailable: number;
                conflict: number;
                invalidated: number;
                more: boolean;
            } | undefined;
            from: number;
            to: number;
            deliveries: number;
            open: number;
            actions: number;
            autonomous: number;
            routines: number;
            affected: number;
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
            newChapters?: number | undefined;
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
            changedThreads: number;
            usedThreads: number;
            recordedOnly: number;
            candidates: {
                id: string;
                name: string;
                last: number | undefined;
                next: number | undefined;
                question: string | undefined;
                stage: string | undefined;
                change: {
                    at: number;
                    event: string;
                    effect: string;
                    usedBy?: string;
                } | undefined;
                signal: {
                    at: number;
                    actor: string;
                    via: string;
                    source: string;
                    index: number;
                } | undefined;
                stakes: string | undefined;
                summary: string | undefined;
            }[];
            successfulThreads: number;
            progressed: number;
            remaining: number;
            advanced: number;
            unlinked: number;
            events: {
                effect: string | undefined;
                usedBy: {
                    moreKeys?: number | undefined;
                    keys: string[];
                    at: number;
                    status: "success" | "failed" | "expired";
                    id: string;
                    actor?: string | undefined;
                    via: "cause" | "observation";
                }[] | undefined;
                recordOnly: boolean;
                threads?: string[] | undefined;
                id: string;
                at: number;
                track: string;
                origin: string | undefined;
                status: "success" | "failed" | "expired";
            }[];
            check: boolean;
        } | undefined;
        production?: {
            remaining: number;
            changedRemaining: number;
            next: {
                brief?: {
                    scene: import("../services/outputs.js").VisibleScene;
                    instructions: string;
                    format: string;
                } | undefined;
                work: string;
                unit: string;
                reason?: undefined;
            } | {
                work: string;
                unit: string;
                reason: string;
            } | undefined;
            omitted?: {
                beats: number;
                works: number;
                units: number;
            } | undefined;
            diff?: {
                losses?: number | undefined;
                changes: import("../project/productionChanges.js").ProductionChange[];
                total: number;
                omitted: number;
            } | undefined;
            totalBeats: number;
            beats: ({
                id: string;
                state: string;
            } | {
                state: string;
                stakes: string;
                sources: {
                    id: string;
                    at: number | undefined;
                    status: string;
                    effect: string | undefined;
                    delivered: {
                        at: number;
                        to: string;
                        via: string;
                        index: number;
                    }[] | undefined;
                    usedBy: string;
                    issue: string;
                }[];
                intent?: string | undefined;
                choice?: string | undefined;
                history?: {
                    kind: "note" | "scene";
                    act: string | undefined;
                    order: number | undefined;
                    state: string;
                    gaps: string[];
                } | undefined;
                id: string;
                title: string | undefined;
                threads: string[];
                story: string;
            })[];
            works: {
                order?: string[] | undefined;
                style: string | undefined;
                seconds?: number | undefined;
                shots?: number | undefined;
                reader?: {
                    before: number;
                    after: number;
                } | undefined;
                id: string;
                title: string | undefined;
                module: string | undefined;
                total: number | undefined;
                written: number | undefined;
                ready: number | undefined;
            }[];
            units: {
                notes: string[] | undefined;
                style: string | undefined;
                gaps?: string[] | undefined;
                ready: boolean;
                draft?: boolean | undefined;
                written: boolean;
                number?: number | undefined;
                title?: string | undefined;
                work: string;
                unit: string;
            }[];
        } | undefined;
        suggestions?: {
            unit: string;
            work: string;
            title: string;
            rows: {
                link: {
                    shot?: string | undefined;
                    pick: number;
                    row: number;
                    quote: string;
                };
                at: number;
                via: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
                scope: "narrator" | "external" | "global" | undefined;
                source: string;
            }[];
        } | undefined;
        suggestedQuotes?: number | undefined;
        step: number;
        base: number;
        head: number;
        status: string;
        request: string | null;
        feedback: string | undefined;
        committed: number | undefined;
        next: string;
        validation: {
            follow: ((({
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                pov: string;
                view?: undefined;
                work: string;
            } | {
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                view: "narrator" | "external" | "global";
                pov?: undefined;
                work: string;
            }) & {
                total: number;
                remaining: number;
                backlog: number;
            }) & {
                volumes: (({
                    since?: number | undefined;
                    isolated?: boolean | undefined;
                    includeSide?: boolean | undefined;
                    pov: string;
                    view?: undefined;
                    work: string;
                } | {
                    since?: number | undefined;
                    isolated?: boolean | undefined;
                    includeSide?: boolean | undefined;
                    view: "narrator" | "external" | "global";
                    pov?: undefined;
                    work: string;
                }) & {
                    total: number;
                    remaining: number;
                    backlog: number;
                })[];
                reviews?: number;
                repair?: {
                    work: string;
                    unit: string;
                    beat: string;
                };
                blocked?: string;
                missing: string[];
                beat?: string;
                scene?: {
                    title: string;
                    at: number;
                };
                timeReview?: {
                    work: string;
                    context: boolean;
                    steps: string[];
                }[];
                dialogueReview?: {
                    work: string;
                    pov: string;
                    other: number;
                    selected: number;
                    needsReview: boolean;
                }[];
                speechReview?: {
                    work: string;
                    count: number;
                    steps: string[];
                }[];
                unit?: string;
                plan?: {
                    op: "work.plan";
                    work?: string;
                    unit: string;
                    beats: string[];
                    at: number;
                    before?: string;
                    pov?: string;
                    view?: "external" | "narrator" | "global";
                    picks: NonNullable<Unit["picks"]>;
                    goal: string;
                    stop: string;
                };
                next?: string;
                checkPerceptions?: {
                    pov: string;
                    unmarked: number;
                    available: number;
                }[];
                profile?: {
                    op: "work.profile";
                    work: string;
                    title: string;
                    module: "novel";
                };
                isolated?: boolean;
                order?: {
                    op: "work.order";
                    work: string;
                    unit: string;
                    before?: string;
                };
            }) | undefined;
            journey: {
                done: number;
                total: number;
                complete: boolean;
                scenes: number;
                sideScenes: number;
                hold: string | undefined;
                reopened: boolean;
                current: string;
                destination: string | undefined;
                upcoming: string[];
                last: string | undefined;
                next: string;
                records: ({
                    goal: string;
                } | {
                    index: number;
                    step: string;
                    beat: string;
                    change: string;
                    parallel?: string | undefined;
                    wait?: string | undefined;
                    goal: string;
                })[];
            } | undefined;
            historyIssue: string | undefined;
            ok: boolean;
            stale: string[];
            results: ((import("../services/registry.js").Verdict & {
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
            production?: {
                beat?: string;
                work?: string;
                unit?: string;
                reason: string;
            }[] | undefined;
            totalProduction?: number | undefined;
            claims?: {
                total: number;
                items: {
                    review: boolean;
                    evidenceVersion?: string | undefined;
                    decision?: import("../project/claims.js").Resolution;
                    alternativeCount?: number | undefined;
                    id: string;
                    status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                    citations: ({
                        field: "supports" | "counters";
                        index: number;
                        state: "linked";
                        passage?: undefined;
                        current?: undefined;
                    } | {
                        field: "supports" | "counters";
                        index: number;
                        state: "external";
                        passage?: undefined;
                        current?: undefined;
                    } | {
                        field: "supports" | "counters";
                        index: number;
                        state: "verified" | "stale";
                        passage: string;
                        current: string | undefined;
                    })[];
                    result: {
                        remaining?: number | undefined;
                        id: string;
                        title: string;
                        strength: "locked" | "guided" | "preferred" | "exploratory";
                        state: import("../project/anchors.js").AnchorState;
                        end: number;
                        evidence: string | undefined;
                        when: number | undefined;
                        blocked: boolean;
                    } | undefined;
                    alternatives: string[];
                }[];
            } | undefined;
            receipt?: {
                version: string;
                candidate: string;
                rules: string;
            } | undefined;
        } | {
            follow: ((({
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                pov: string;
                view?: undefined;
                work: string;
            } | {
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                view: "narrator" | "external" | "global";
                pov?: undefined;
                work: string;
            }) & {
                total: number;
                remaining: number;
                backlog: number;
            }) & {
                volumes: (({
                    since?: number | undefined;
                    isolated?: boolean | undefined;
                    includeSide?: boolean | undefined;
                    pov: string;
                    view?: undefined;
                    work: string;
                } | {
                    since?: number | undefined;
                    isolated?: boolean | undefined;
                    includeSide?: boolean | undefined;
                    view: "narrator" | "external" | "global";
                    pov?: undefined;
                    work: string;
                }) & {
                    total: number;
                    remaining: number;
                    backlog: number;
                })[];
                reviews?: number;
                repair?: {
                    work: string;
                    unit: string;
                    beat: string;
                };
                blocked?: string;
                missing: string[];
                beat?: string;
                scene?: {
                    title: string;
                    at: number;
                };
                timeReview?: {
                    work: string;
                    context: boolean;
                    steps: string[];
                }[];
                dialogueReview?: {
                    work: string;
                    pov: string;
                    other: number;
                    selected: number;
                    needsReview: boolean;
                }[];
                speechReview?: {
                    work: string;
                    count: number;
                    steps: string[];
                }[];
                unit?: string;
                plan?: {
                    op: "work.plan";
                    work?: string;
                    unit: string;
                    beats: string[];
                    at: number;
                    before?: string;
                    pov?: string;
                    view?: "external" | "narrator" | "global";
                    picks: NonNullable<Unit["picks"]>;
                    goal: string;
                    stop: string;
                };
                next?: string;
                checkPerceptions?: {
                    pov: string;
                    unmarked: number;
                    available: number;
                }[];
                profile?: {
                    op: "work.profile";
                    work: string;
                    title: string;
                    module: "novel";
                };
                isolated?: boolean;
                order?: {
                    op: "work.order";
                    work: string;
                    unit: string;
                    before?: string;
                };
            }) | undefined;
            historyIssue: string | undefined;
            journey: {
                done: number;
                total: number;
                complete: boolean;
                scenes: number;
                sideScenes: number;
                hold: string | undefined;
                reopened: boolean;
                current: string;
                destination: string | undefined;
                upcoming: string[];
                last: string | undefined;
                next: string;
                records: ({
                    goal: string;
                } | {
                    index: number;
                    step: string;
                    beat: string;
                    change: string;
                    parallel?: string | undefined;
                    wait?: string | undefined;
                    goal: string;
                })[];
            } | undefined;
            ok: boolean;
            production: (import("../project/historyReview.js").ProductionIssue | {
                beat: string;
                reason: string;
            })[];
            totalProduction: number;
            stale: string[];
            results: ((import("../services/registry.js").Verdict & {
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
            claims?: {
                total: number;
                items: {
                    review: boolean;
                    evidenceVersion?: string | undefined;
                    decision?: import("../project/claims.js").Resolution;
                    alternativeCount?: number | undefined;
                    id: string;
                    status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                    citations: ({
                        field: "supports" | "counters";
                        index: number;
                        state: "linked";
                        passage?: undefined;
                        current?: undefined;
                    } | {
                        field: "supports" | "counters";
                        index: number;
                        state: "external";
                        passage?: undefined;
                        current?: undefined;
                    } | {
                        field: "supports" | "counters";
                        index: number;
                        state: "verified" | "stale";
                        passage: string;
                        current: string | undefined;
                    })[];
                    result: {
                        remaining?: number | undefined;
                        id: string;
                        title: string;
                        strength: "locked" | "guided" | "preferred" | "exploratory";
                        state: import("../project/anchors.js").AnchorState;
                        end: number;
                        evidence: string | undefined;
                        when: number | undefined;
                        blocked: boolean;
                    } | undefined;
                    alternatives: string[];
                }[];
            } | undefined;
            receipt?: {
                version: string;
                candidate: string;
                rules: string;
            } | undefined;
        };
        requireScene?: boolean | undefined;
        followPause?: string | undefined;
        catchUp?: boolean | undefined;
        reverted?: number | undefined;
        rebasedFrom?: {
            task: string;
            step: number;
            base: number;
        } | undefined;
        derivedFrom?: {
            step: number;
            base: number;
            task: string;
            checks: number;
            objective: string;
        } | undefined;
        objective: string;
        latestStep?: number | undefined;
        review: Partial<Record<"offstage" | "relations" | "effects", string>> | undefined;
        preflightTicket?: string | undefined;
        task: string;
        acceptance: {
            submission: string;
            guidance: string;
            mandate?: {
                mode: "draft" | "review" | "read";
                source?: string | undefined;
                stop?: string | undefined;
                objective?: string | undefined;
                rounds?: number | undefined;
            } | undefined;
            paused?: boolean | undefined;
            open?: number | undefined;
            checked: number;
            passed: number;
            coverage: string;
            literaryJudgment: string;
            pendingReview: number;
            mode: "draft" | "review" | "read" | undefined;
            readOnly: boolean;
        };
        consequences: {
            read: {
                draft: string;
                consequences: boolean;
            };
            samples?: {
                target?: {
                    op: string;
                    event: string;
                } | undefined;
                field?: string | undefined;
                prior?: {
                    key: string;
                    value: string | number | boolean | null;
                    from: number | undefined;
                } | undefined;
                previousValue?: string | number | boolean | null | undefined;
                recorded?: string[] | undefined;
                id: string | undefined;
                beat: string | undefined;
                event: string;
                at: number;
                step: string | undefined;
                ref: string | undefined;
                name: string | undefined;
                role: string;
                key: string | undefined;
                text: string | undefined;
                reason: string;
            }[] | undefined;
            next?: string | undefined;
            dependencies: number;
            reviewed?: number | undefined;
            reviewedRead?: {
                draft: string;
                consequences: boolean;
                reviewed: boolean;
            } | undefined;
            unlinkedActions?: number | undefined;
            actionHint?: string | undefined;
            entities: number;
            pending: number;
        } | undefined;
        preflight: {
            from: number;
            to: number;
            events: number;
            offstage: number;
            progressed: number;
            idle: number;
            relations: number;
            untimed: number;
            effects: number;
            delivered: number;
            recordOnly: number;
            required: ("offstage" | "relations" | "effects")[];
            details: {
                evidence: {
                    event: string;
                    at: number;
                    detail: string;
                }[];
                deliveries: {
                    event: string;
                    at: number;
                    to: string;
                    name: string;
                    via: string;
                }[];
                recordOnly: string[];
                offstage: string[];
                progressed: string[];
                threads: {
                    id: string;
                    name: string;
                    question: string | undefined;
                    last: number | undefined;
                    next: number | undefined;
                    stakes: string | undefined;
                }[];
                outside: {
                    id: string;
                    name: string;
                    lastSeen: number | undefined;
                    goal: string;
                }[];
                moments: {
                    id: string;
                    at: number;
                    actor?: string;
                    title: string;
                    status: string;
                }[];
                goals: {
                    actor: string;
                    id: string;
                    at: number;
                    until: number;
                    name: string;
                    target: string[];
                }[];
                signals: {
                    actor: string;
                    name: string;
                    basis: {
                        source: string;
                        via: string;
                        delivered: number;
                        index: number;
                    };
                    summary: string;
                }[];
                promises: string[];
                untimed: {
                    id: string;
                    from: string;
                    to: string;
                    label: string;
                    source: string;
                    target: string;
                }[];
            };
        } | undefined;
    } | {
        preflightTicket: undefined;
        consequences: undefined;
        readOnly: boolean;
        next: string;
        acceptance: {
            mode: string;
            readOnly: boolean;
            submission: string;
            guidance: string;
            paused?: boolean | undefined;
            open?: number | undefined;
            checked: number;
            passed: number;
            coverage: string;
            literaryJudgment: string;
            pendingReview: number;
        };
        changes: {
            fields: string[];
            events: {
                id: string;
                status: string;
                issues: import("../engine/model.js").Issue[] | undefined;
            }[];
            passages: string[];
            totalPassages: number;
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
                title?: string | undefined;
                at: number;
                from: number;
                to: number;
            }[] | undefined;
            insertion?: {
                retained: number;
                inserted: number;
                appended: number;
                gaps: number;
                anchors: {
                    from: number;
                    to: number;
                    was: number;
                    now: number;
                    passage: string;
                    at?: number;
                    title?: string;
                }[];
            } | undefined;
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
            entities?: string[] | undefined;
            totalEntities?: number | undefined;
            relations?: string[] | undefined;
            totalRelations?: number | undefined;
            gates?: {
                current: string[];
                confirm: string[];
            } | undefined;
            bindings?: {
                total: number;
                items: {
                    legacyFields?: string[] | undefined;
                    key: string;
                    ref: string;
                    field: string;
                    change: string;
                }[];
                next: string;
            } | undefined;
            fieldReview: {
                items: {
                    ref: string;
                    field: string;
                    similar: string;
                    key: string | undefined;
                }[];
                hint: string;
            } | undefined;
        };
        historyChange?: {
            through: number;
            impact: {
                before: {
                    count: number;
                    events: string[];
                    paths: {
                        from: string;
                        to: string;
                        type: "cause" | "observation";
                    }[];
                    passages: string[];
                    beats: string[] | undefined;
                    units: {
                        work: string;
                        unit: string;
                    }[] | undefined;
                    promises: string[];
                    assets: string[];
                };
                after: {
                    count: number;
                    events: string[];
                    paths: {
                        from: string;
                        to: string;
                        type: "cause" | "observation";
                    }[];
                    passages: string[];
                    beats: string[] | undefined;
                    units: {
                        work: string;
                        unit: string;
                    }[] | undefined;
                    promises: string[];
                    assets: string[];
                };
            };
            count: number;
            events: string[];
            hint: string;
        } | undefined;
        preserveHistory?: boolean | undefined;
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
                layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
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
                }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                    layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                    layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                    layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                    from: string;
                    to: string;
                }) | undefined;
            }[];
            context: {
                key: string;
                from: string;
                to: string;
                layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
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
                }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                    layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                    layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                    layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                    pageRange: string | undefined;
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
                    pageRange: string | undefined;
                } | undefined;
                prose: boolean;
                proseChanges: {
                    added: number;
                    removed: number;
                    revised: number;
                    linked: number;
                } | undefined;
                event: boolean;
            }[];
        } | undefined;
        filmScenes?: {
            work: string;
            title: string;
            unit: string;
            number: number;
            written: boolean;
        }[] | undefined;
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
        }[] | undefined;
        timeline?: {
            warnings: {
                passage: string;
                position: number;
                at: number;
                delivered: number;
            }[];
            scenes: {
                event: string;
                at: number;
                detail: string;
                check?: number;
            }[];
            insertion?: {
                retained: number;
                inserted: number;
                appended: number;
                gaps: number;
                anchors: {
                    from: number;
                    to: number;
                    was: number;
                    now: number;
                    passage: string;
                    at?: number;
                    title?: string;
                }[];
            } | undefined;
            groups: {
                checkDialogue?: {
                    beat: string;
                    count: number;
                };
                first: string;
                at: number;
                from: number;
                to: number;
                title: string;
                sourceAt?: number;
            }[];
        } | undefined;
        dialogueNotes?: {
            work: string;
            scene: string | undefined;
            unheard: string;
        }[] | undefined;
        writingTargets?: {
            title: string;
            work: string;
            unit: string;
            request: string;
            draft: {
                task: string;
                step: number;
            };
        }[] | undefined;
        confirmed?: {
            work: string;
            unit: string;
        }[] | undefined;
        research?: {
            volume: string;
            scene: string | undefined;
            info: ViewResearch;
        }[] | undefined;
        viewReviews?: {
            work: string;
            scene: string | undefined;
            action: "refresh" | "revise";
        }[] | undefined;
        followLabels?: {
            work: string;
            primary: boolean;
            title: string | undefined;
        }[] | undefined;
        journeyLabels?: {
            at: number | undefined;
            scene: string;
            actor: string | undefined;
            action: string;
            parallel: string | undefined;
        }[] | undefined;
        confirmation?: {
            changes: {
                id: string;
                title: string;
                fields: {
                    label: string;
                    before: string;
                    after: string;
                }[];
            }[] | undefined;
            units: {
                title: string | undefined;
                number: number | undefined;
                work: string;
                unit: string;
            }[];
            token: string;
        } | undefined;
        hasClaims?: boolean | undefined;
        checkpoint?: {
            stage?: string | undefined;
            refs?: string[] | undefined;
            next?: string | undefined;
            open?: string[] | undefined;
            done?: string[] | undefined;
        } | undefined;
        scriptEnding?: {
            beat: string;
            at: number;
            review: boolean;
            last?: undefined;
            end?: undefined;
        } | {
            beat: string;
            at: number;
            last: {
                step: string;
                actor: string | undefined;
                kind: "action" | "dialogue" | "sound" | "environment";
                text: string;
            }[];
            end: string;
            review?: undefined;
        } | undefined;
        offstage?: {
            next: string;
            attention?: string | undefined;
            read: {
                draft: string;
                offstage: boolean;
            };
            moreMain?: number | undefined;
            main?: {
                event: string;
                at: number;
                status: string;
            }[] | undefined;
            details?: {
                names: {
                    unit: string | undefined;
                    row: number | undefined;
                    person: string | undefined;
                }[];
                choices: {
                    label?: string | undefined;
                    result?: "success" | "failed" | "expired" | undefined;
                    at: number | undefined;
                    person: string | undefined;
                    state: string;
                }[];
                recent: {
                    at: number;
                    status: string;
                    title: string;
                }[];
                messages?: {
                    beat: string | undefined;
                    step: string | undefined;
                    unit: string | undefined;
                    row: number | undefined;
                }[] | undefined;
            } | undefined;
            nameReview?: {
                count: number;
                unit: string | undefined;
                row: number | undefined;
                hint: string;
            } | undefined;
            messageReview?: {
                hint: string;
                readManuscript?: {
                    offset?: number | undefined;
                    draft: string;
                    scene: {
                        work: string;
                        unit: string | undefined;
                    };
                    manuscript: boolean;
                } | undefined;
                readLine?: {
                    draft: string;
                    script: boolean;
                    beat: string | undefined;
                    step: string | undefined;
                } | undefined;
                beat?: string | undefined;
                step?: string | undefined;
                unit?: string | undefined;
                row?: number | undefined;
                count: number;
            } | undefined;
            unconfigured: number;
            decisions?: {
                limits?: string[] | undefined;
                asked: number;
                selected: number;
                waiting: number;
                review: number;
                unavailable: number;
                conflict: number;
                invalidated: number;
                more: boolean;
            } | undefined;
            from: number;
            to: number;
            deliveries: number;
            open: number;
            actions: number;
            autonomous: number;
            routines: number;
            affected: number;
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
            newChapters?: number | undefined;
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
            changedThreads: number;
            usedThreads: number;
            recordedOnly: number;
            candidates: {
                id: string;
                name: string;
                last: number | undefined;
                next: number | undefined;
                question: string | undefined;
                stage: string | undefined;
                change: {
                    at: number;
                    event: string;
                    effect: string;
                    usedBy?: string;
                } | undefined;
                signal: {
                    at: number;
                    actor: string;
                    via: string;
                    source: string;
                    index: number;
                } | undefined;
                stakes: string | undefined;
                summary: string | undefined;
            }[];
            successfulThreads: number;
            progressed: number;
            remaining: number;
            advanced: number;
            unlinked: number;
            events: {
                effect: string | undefined;
                usedBy: {
                    moreKeys?: number | undefined;
                    keys: string[];
                    at: number;
                    status: "success" | "failed" | "expired";
                    id: string;
                    actor?: string | undefined;
                    via: "cause" | "observation";
                }[] | undefined;
                recordOnly: boolean;
                threads?: string[] | undefined;
                id: string;
                at: number;
                track: string;
                origin: string | undefined;
                status: "success" | "failed" | "expired";
            }[];
            check: boolean;
        } | undefined;
        production?: {
            remaining: number;
            changedRemaining: number;
            next: {
                brief?: {
                    scene: import("../services/outputs.js").VisibleScene;
                    instructions: string;
                    format: string;
                } | undefined;
                work: string;
                unit: string;
                reason?: undefined;
            } | {
                work: string;
                unit: string;
                reason: string;
            } | undefined;
            omitted?: {
                beats: number;
                works: number;
                units: number;
            } | undefined;
            diff?: {
                losses?: number | undefined;
                changes: import("../project/productionChanges.js").ProductionChange[];
                total: number;
                omitted: number;
            } | undefined;
            totalBeats: number;
            beats: ({
                id: string;
                state: string;
            } | {
                state: string;
                stakes: string;
                sources: {
                    id: string;
                    at: number | undefined;
                    status: string;
                    effect: string | undefined;
                    delivered: {
                        at: number;
                        to: string;
                        via: string;
                        index: number;
                    }[] | undefined;
                    usedBy: string;
                    issue: string;
                }[];
                intent?: string | undefined;
                choice?: string | undefined;
                history?: {
                    kind: "note" | "scene";
                    act: string | undefined;
                    order: number | undefined;
                    state: string;
                    gaps: string[];
                } | undefined;
                id: string;
                title: string | undefined;
                threads: string[];
                story: string;
            })[];
            works: {
                order?: string[] | undefined;
                style: string | undefined;
                seconds?: number | undefined;
                shots?: number | undefined;
                reader?: {
                    before: number;
                    after: number;
                } | undefined;
                id: string;
                title: string | undefined;
                module: string | undefined;
                total: number | undefined;
                written: number | undefined;
                ready: number | undefined;
            }[];
            units: {
                notes: string[] | undefined;
                style: string | undefined;
                gaps?: string[] | undefined;
                ready: boolean;
                draft?: boolean | undefined;
                written: boolean;
                number?: number | undefined;
                title?: string | undefined;
                work: string;
                unit: string;
            }[];
        } | undefined;
        suggestions?: {
            unit: string;
            work: string;
            title: string;
            rows: {
                link: {
                    shot?: string | undefined;
                    pick: number;
                    row: number;
                    quote: string;
                };
                at: number;
                via: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
                scope: "narrator" | "external" | "global" | undefined;
                source: string;
            }[];
        } | undefined;
        suggestedQuotes?: number | undefined;
        step: number;
        base: number;
        head: number;
        status: string;
        request: string | null;
        feedback: string | undefined;
        committed: number | undefined;
        validation: {
            follow: ((({
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                pov: string;
                view?: undefined;
                work: string;
            } | {
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                view: "narrator" | "external" | "global";
                pov?: undefined;
                work: string;
            }) & {
                total: number;
                remaining: number;
                backlog: number;
            }) & {
                volumes: (({
                    since?: number | undefined;
                    isolated?: boolean | undefined;
                    includeSide?: boolean | undefined;
                    pov: string;
                    view?: undefined;
                    work: string;
                } | {
                    since?: number | undefined;
                    isolated?: boolean | undefined;
                    includeSide?: boolean | undefined;
                    view: "narrator" | "external" | "global";
                    pov?: undefined;
                    work: string;
                }) & {
                    total: number;
                    remaining: number;
                    backlog: number;
                })[];
                reviews?: number;
                repair?: {
                    work: string;
                    unit: string;
                    beat: string;
                };
                blocked?: string;
                missing: string[];
                beat?: string;
                scene?: {
                    title: string;
                    at: number;
                };
                timeReview?: {
                    work: string;
                    context: boolean;
                    steps: string[];
                }[];
                dialogueReview?: {
                    work: string;
                    pov: string;
                    other: number;
                    selected: number;
                    needsReview: boolean;
                }[];
                speechReview?: {
                    work: string;
                    count: number;
                    steps: string[];
                }[];
                unit?: string;
                plan?: {
                    op: "work.plan";
                    work?: string;
                    unit: string;
                    beats: string[];
                    at: number;
                    before?: string;
                    pov?: string;
                    view?: "external" | "narrator" | "global";
                    picks: NonNullable<Unit["picks"]>;
                    goal: string;
                    stop: string;
                };
                next?: string;
                checkPerceptions?: {
                    pov: string;
                    unmarked: number;
                    available: number;
                }[];
                profile?: {
                    op: "work.profile";
                    work: string;
                    title: string;
                    module: "novel";
                };
                isolated?: boolean;
                order?: {
                    op: "work.order";
                    work: string;
                    unit: string;
                    before?: string;
                };
            }) | undefined;
            journey: {
                done: number;
                total: number;
                complete: boolean;
                scenes: number;
                sideScenes: number;
                hold: string | undefined;
                reopened: boolean;
                current: string;
                destination: string | undefined;
                upcoming: string[];
                last: string | undefined;
                next: string;
                records: ({
                    goal: string;
                } | {
                    index: number;
                    step: string;
                    beat: string;
                    change: string;
                    parallel?: string | undefined;
                    wait?: string | undefined;
                    goal: string;
                })[];
            } | undefined;
            historyIssue: string | undefined;
            ok: boolean;
            stale: string[];
            results: ((import("../services/registry.js").Verdict & {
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
            production?: {
                beat?: string;
                work?: string;
                unit?: string;
                reason: string;
            }[] | undefined;
            totalProduction?: number | undefined;
            claims?: {
                total: number;
                items: {
                    review: boolean;
                    evidenceVersion?: string | undefined;
                    decision?: import("../project/claims.js").Resolution;
                    alternativeCount?: number | undefined;
                    id: string;
                    status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                    citations: ({
                        field: "supports" | "counters";
                        index: number;
                        state: "linked";
                        passage?: undefined;
                        current?: undefined;
                    } | {
                        field: "supports" | "counters";
                        index: number;
                        state: "external";
                        passage?: undefined;
                        current?: undefined;
                    } | {
                        field: "supports" | "counters";
                        index: number;
                        state: "verified" | "stale";
                        passage: string;
                        current: string | undefined;
                    })[];
                    result: {
                        remaining?: number | undefined;
                        id: string;
                        title: string;
                        strength: "locked" | "guided" | "preferred" | "exploratory";
                        state: import("../project/anchors.js").AnchorState;
                        end: number;
                        evidence: string | undefined;
                        when: number | undefined;
                        blocked: boolean;
                    } | undefined;
                    alternatives: string[];
                }[];
            } | undefined;
            receipt?: {
                version: string;
                candidate: string;
                rules: string;
            } | undefined;
        } | {
            follow: ((({
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                pov: string;
                view?: undefined;
                work: string;
            } | {
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                view: "narrator" | "external" | "global";
                pov?: undefined;
                work: string;
            }) & {
                total: number;
                remaining: number;
                backlog: number;
            }) & {
                volumes: (({
                    since?: number | undefined;
                    isolated?: boolean | undefined;
                    includeSide?: boolean | undefined;
                    pov: string;
                    view?: undefined;
                    work: string;
                } | {
                    since?: number | undefined;
                    isolated?: boolean | undefined;
                    includeSide?: boolean | undefined;
                    view: "narrator" | "external" | "global";
                    pov?: undefined;
                    work: string;
                }) & {
                    total: number;
                    remaining: number;
                    backlog: number;
                })[];
                reviews?: number;
                repair?: {
                    work: string;
                    unit: string;
                    beat: string;
                };
                blocked?: string;
                missing: string[];
                beat?: string;
                scene?: {
                    title: string;
                    at: number;
                };
                timeReview?: {
                    work: string;
                    context: boolean;
                    steps: string[];
                }[];
                dialogueReview?: {
                    work: string;
                    pov: string;
                    other: number;
                    selected: number;
                    needsReview: boolean;
                }[];
                speechReview?: {
                    work: string;
                    count: number;
                    steps: string[];
                }[];
                unit?: string;
                plan?: {
                    op: "work.plan";
                    work?: string;
                    unit: string;
                    beats: string[];
                    at: number;
                    before?: string;
                    pov?: string;
                    view?: "external" | "narrator" | "global";
                    picks: NonNullable<Unit["picks"]>;
                    goal: string;
                    stop: string;
                };
                next?: string;
                checkPerceptions?: {
                    pov: string;
                    unmarked: number;
                    available: number;
                }[];
                profile?: {
                    op: "work.profile";
                    work: string;
                    title: string;
                    module: "novel";
                };
                isolated?: boolean;
                order?: {
                    op: "work.order";
                    work: string;
                    unit: string;
                    before?: string;
                };
            }) | undefined;
            historyIssue: string | undefined;
            journey: {
                done: number;
                total: number;
                complete: boolean;
                scenes: number;
                sideScenes: number;
                hold: string | undefined;
                reopened: boolean;
                current: string;
                destination: string | undefined;
                upcoming: string[];
                last: string | undefined;
                next: string;
                records: ({
                    goal: string;
                } | {
                    index: number;
                    step: string;
                    beat: string;
                    change: string;
                    parallel?: string | undefined;
                    wait?: string | undefined;
                    goal: string;
                })[];
            } | undefined;
            ok: boolean;
            production: (import("../project/historyReview.js").ProductionIssue | {
                beat: string;
                reason: string;
            })[];
            totalProduction: number;
            stale: string[];
            results: ((import("../services/registry.js").Verdict & {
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
            claims?: {
                total: number;
                items: {
                    review: boolean;
                    evidenceVersion?: string | undefined;
                    decision?: import("../project/claims.js").Resolution;
                    alternativeCount?: number | undefined;
                    id: string;
                    status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                    citations: ({
                        field: "supports" | "counters";
                        index: number;
                        state: "linked";
                        passage?: undefined;
                        current?: undefined;
                    } | {
                        field: "supports" | "counters";
                        index: number;
                        state: "external";
                        passage?: undefined;
                        current?: undefined;
                    } | {
                        field: "supports" | "counters";
                        index: number;
                        state: "verified" | "stale";
                        passage: string;
                        current: string | undefined;
                    })[];
                    result: {
                        remaining?: number | undefined;
                        id: string;
                        title: string;
                        strength: "locked" | "guided" | "preferred" | "exploratory";
                        state: import("../project/anchors.js").AnchorState;
                        end: number;
                        evidence: string | undefined;
                        when: number | undefined;
                        blocked: boolean;
                    } | undefined;
                    alternatives: string[];
                }[];
            } | undefined;
            receipt?: {
                version: string;
                candidate: string;
                rules: string;
            } | undefined;
        };
        requireScene?: boolean | undefined;
        followPause?: string | undefined;
        catchUp?: boolean | undefined;
        reverted?: number | undefined;
        rebasedFrom?: {
            task: string;
            step: number;
            base: number;
        } | undefined;
        derivedFrom?: {
            step: number;
            base: number;
            task: string;
            checks: number;
            objective: string;
        } | undefined;
        objective: string;
        latestStep?: number | undefined;
        review: Partial<Record<"offstage" | "relations" | "effects", string>> | undefined;
        task: string;
        preflight: {
            from: number;
            to: number;
            events: number;
            offstage: number;
            progressed: number;
            idle: number;
            relations: number;
            untimed: number;
            effects: number;
            delivered: number;
            recordOnly: number;
            required: ("offstage" | "relations" | "effects")[];
            details: {
                evidence: {
                    event: string;
                    at: number;
                    detail: string;
                }[];
                deliveries: {
                    event: string;
                    at: number;
                    to: string;
                    name: string;
                    via: string;
                }[];
                recordOnly: string[];
                offstage: string[];
                progressed: string[];
                threads: {
                    id: string;
                    name: string;
                    question: string | undefined;
                    last: number | undefined;
                    next: number | undefined;
                    stakes: string | undefined;
                }[];
                outside: {
                    id: string;
                    name: string;
                    lastSeen: number | undefined;
                    goal: string;
                }[];
                moments: {
                    id: string;
                    at: number;
                    actor?: string;
                    title: string;
                    status: string;
                }[];
                goals: {
                    actor: string;
                    id: string;
                    at: number;
                    until: number;
                    name: string;
                    target: string[];
                }[];
                signals: {
                    actor: string;
                    name: string;
                    basis: {
                        source: string;
                        via: string;
                        delivered: number;
                        index: number;
                    };
                    summary: string;
                }[];
                promises: string[];
                untimed: {
                    id: string;
                    from: string;
                    to: string;
                    label: string;
                    source: string;
                    target: string;
                }[];
            };
        } | undefined;
    };
    data?: undefined;
    view?: undefined;
    head?: undefined;
    previous?: undefined;
    version?: undefined;
} | {
    commit: () => {
        changes: {
            fields: string[];
            events: {
                id: string;
                status: string;
                issues: import("../engine/model.js").Issue[] | undefined;
            }[];
            passages: string[];
            totalPassages: number;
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
                title?: string | undefined;
                at: number;
                from: number;
                to: number;
            }[] | undefined;
            insertion?: {
                retained: number;
                inserted: number;
                appended: number;
                gaps: number;
                anchors: {
                    from: number;
                    to: number;
                    was: number;
                    now: number;
                    passage: string;
                    at?: number;
                    title?: string;
                }[];
            } | undefined;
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
            entities?: string[] | undefined;
            totalEntities?: number | undefined;
            relations?: string[] | undefined;
            totalRelations?: number | undefined;
            gates?: {
                current: string[];
                confirm: string[];
            } | undefined;
            bindings?: {
                total: number;
                items: {
                    legacyFields?: string[] | undefined;
                    key: string;
                    ref: string;
                    field: string;
                    change: string;
                }[];
                next: string;
            } | undefined;
            fieldReview: {
                items: {
                    ref: string;
                    field: string;
                    similar: string;
                    key: string | undefined;
                }[];
                hint: string;
            } | undefined;
        };
        historyChange?: {
            through: number;
            impact: {
                before: {
                    count: number;
                    events: string[];
                    paths: {
                        from: string;
                        to: string;
                        type: "cause" | "observation";
                    }[];
                    passages: string[];
                    beats: string[] | undefined;
                    units: {
                        work: string;
                        unit: string;
                    }[] | undefined;
                    promises: string[];
                    assets: string[];
                };
                after: {
                    count: number;
                    events: string[];
                    paths: {
                        from: string;
                        to: string;
                        type: "cause" | "observation";
                    }[];
                    passages: string[];
                    beats: string[] | undefined;
                    units: {
                        work: string;
                        unit: string;
                    }[] | undefined;
                    promises: string[];
                    assets: string[];
                };
            };
            count: number;
            events: string[];
            hint: string;
        } | undefined;
        preserveHistory?: boolean | undefined;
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
                layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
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
                }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                    layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                    layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                    layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                    from: string;
                    to: string;
                }) | undefined;
            }[];
            context: {
                key: string;
                from: string;
                to: string;
                layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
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
                }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                    layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                    layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                    layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                    pageRange: string | undefined;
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
                    pageRange: string | undefined;
                } | undefined;
                prose: boolean;
                proseChanges: {
                    added: number;
                    removed: number;
                    revised: number;
                    linked: number;
                } | undefined;
                event: boolean;
            }[];
        } | undefined;
        filmScenes?: {
            work: string;
            title: string;
            unit: string;
            number: number;
            written: boolean;
        }[] | undefined;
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
        }[] | undefined;
        timeline?: {
            warnings: {
                passage: string;
                position: number;
                at: number;
                delivered: number;
            }[];
            scenes: {
                event: string;
                at: number;
                detail: string;
                check?: number;
            }[];
            insertion?: {
                retained: number;
                inserted: number;
                appended: number;
                gaps: number;
                anchors: {
                    from: number;
                    to: number;
                    was: number;
                    now: number;
                    passage: string;
                    at?: number;
                    title?: string;
                }[];
            } | undefined;
            groups: {
                checkDialogue?: {
                    beat: string;
                    count: number;
                };
                first: string;
                at: number;
                from: number;
                to: number;
                title: string;
                sourceAt?: number;
            }[];
        } | undefined;
        dialogueNotes?: {
            work: string;
            scene: string | undefined;
            unheard: string;
        }[] | undefined;
        writingTargets?: {
            title: string;
            work: string;
            unit: string;
            request: string;
            draft: {
                task: string;
                step: number;
            };
        }[] | undefined;
        confirmed?: {
            work: string;
            unit: string;
        }[] | undefined;
        research?: {
            volume: string;
            scene: string | undefined;
            info: ViewResearch;
        }[] | undefined;
        viewReviews?: {
            work: string;
            scene: string | undefined;
            action: "refresh" | "revise";
        }[] | undefined;
        followLabels?: {
            work: string;
            primary: boolean;
            title: string | undefined;
        }[] | undefined;
        journeyLabels?: {
            at: number | undefined;
            scene: string;
            actor: string | undefined;
            action: string;
            parallel: string | undefined;
        }[] | undefined;
        confirmation?: {
            changes: {
                id: string;
                title: string;
                fields: {
                    label: string;
                    before: string;
                    after: string;
                }[];
            }[] | undefined;
            units: {
                title: string | undefined;
                number: number | undefined;
                work: string;
                unit: string;
            }[];
            token: string;
        } | undefined;
        hasClaims?: boolean | undefined;
        checkpoint?: {
            stage?: string | undefined;
            refs?: string[] | undefined;
            next?: string | undefined;
            open?: string[] | undefined;
            done?: string[] | undefined;
        } | undefined;
        scriptEnding?: {
            beat: string;
            at: number;
            review: boolean;
            last?: undefined;
            end?: undefined;
        } | {
            beat: string;
            at: number;
            last: {
                step: string;
                actor: string | undefined;
                kind: "action" | "dialogue" | "sound" | "environment";
                text: string;
            }[];
            end: string;
            review?: undefined;
        } | undefined;
        offstage?: {
            next: string;
            attention?: string | undefined;
            read: {
                draft: string;
                offstage: boolean;
            };
            moreMain?: number | undefined;
            main?: {
                event: string;
                at: number;
                status: string;
            }[] | undefined;
            details?: {
                names: {
                    unit: string | undefined;
                    row: number | undefined;
                    person: string | undefined;
                }[];
                choices: {
                    label?: string | undefined;
                    result?: "success" | "failed" | "expired" | undefined;
                    at: number | undefined;
                    person: string | undefined;
                    state: string;
                }[];
                recent: {
                    at: number;
                    status: string;
                    title: string;
                }[];
                messages?: {
                    beat: string | undefined;
                    step: string | undefined;
                    unit: string | undefined;
                    row: number | undefined;
                }[] | undefined;
            } | undefined;
            nameReview?: {
                count: number;
                unit: string | undefined;
                row: number | undefined;
                hint: string;
            } | undefined;
            messageReview?: {
                hint: string;
                readManuscript?: {
                    offset?: number | undefined;
                    draft: string;
                    scene: {
                        work: string;
                        unit: string | undefined;
                    };
                    manuscript: boolean;
                } | undefined;
                readLine?: {
                    draft: string;
                    script: boolean;
                    beat: string | undefined;
                    step: string | undefined;
                } | undefined;
                beat?: string | undefined;
                step?: string | undefined;
                unit?: string | undefined;
                row?: number | undefined;
                count: number;
            } | undefined;
            unconfigured: number;
            decisions?: {
                limits?: string[] | undefined;
                asked: number;
                selected: number;
                waiting: number;
                review: number;
                unavailable: number;
                conflict: number;
                invalidated: number;
                more: boolean;
            } | undefined;
            from: number;
            to: number;
            deliveries: number;
            open: number;
            actions: number;
            autonomous: number;
            routines: number;
            affected: number;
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
            newChapters?: number | undefined;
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
            changedThreads: number;
            usedThreads: number;
            recordedOnly: number;
            candidates: {
                id: string;
                name: string;
                last: number | undefined;
                next: number | undefined;
                question: string | undefined;
                stage: string | undefined;
                change: {
                    at: number;
                    event: string;
                    effect: string;
                    usedBy?: string;
                } | undefined;
                signal: {
                    at: number;
                    actor: string;
                    via: string;
                    source: string;
                    index: number;
                } | undefined;
                stakes: string | undefined;
                summary: string | undefined;
            }[];
            successfulThreads: number;
            progressed: number;
            remaining: number;
            advanced: number;
            unlinked: number;
            events: {
                effect: string | undefined;
                usedBy: {
                    moreKeys?: number | undefined;
                    keys: string[];
                    at: number;
                    status: "success" | "failed" | "expired";
                    id: string;
                    actor?: string | undefined;
                    via: "cause" | "observation";
                }[] | undefined;
                recordOnly: boolean;
                threads?: string[] | undefined;
                id: string;
                at: number;
                track: string;
                origin: string | undefined;
                status: "success" | "failed" | "expired";
            }[];
            check: boolean;
        } | undefined;
        production?: {
            remaining: number;
            changedRemaining: number;
            next: {
                brief?: {
                    scene: import("../services/outputs.js").VisibleScene;
                    instructions: string;
                    format: string;
                } | undefined;
                work: string;
                unit: string;
                reason?: undefined;
            } | {
                work: string;
                unit: string;
                reason: string;
            } | undefined;
            omitted?: {
                beats: number;
                works: number;
                units: number;
            } | undefined;
            diff?: {
                losses?: number | undefined;
                changes: import("../project/productionChanges.js").ProductionChange[];
                total: number;
                omitted: number;
            } | undefined;
            totalBeats: number;
            beats: ({
                id: string;
                state: string;
            } | {
                state: string;
                stakes: string;
                sources: {
                    id: string;
                    at: number | undefined;
                    status: string;
                    effect: string | undefined;
                    delivered: {
                        at: number;
                        to: string;
                        via: string;
                        index: number;
                    }[] | undefined;
                    usedBy: string;
                    issue: string;
                }[];
                intent?: string | undefined;
                choice?: string | undefined;
                history?: {
                    kind: "note" | "scene";
                    act: string | undefined;
                    order: number | undefined;
                    state: string;
                    gaps: string[];
                } | undefined;
                id: string;
                title: string | undefined;
                threads: string[];
                story: string;
            })[];
            works: {
                order?: string[] | undefined;
                style: string | undefined;
                seconds?: number | undefined;
                shots?: number | undefined;
                reader?: {
                    before: number;
                    after: number;
                } | undefined;
                id: string;
                title: string | undefined;
                module: string | undefined;
                total: number | undefined;
                written: number | undefined;
                ready: number | undefined;
            }[];
            units: {
                notes: string[] | undefined;
                style: string | undefined;
                gaps?: string[] | undefined;
                ready: boolean;
                draft?: boolean | undefined;
                written: boolean;
                number?: number | undefined;
                title?: string | undefined;
                work: string;
                unit: string;
            }[];
        } | undefined;
        suggestions?: {
            unit: string;
            work: string;
            title: string;
            rows: {
                link: {
                    shot?: string | undefined;
                    pick: number;
                    row: number;
                    quote: string;
                };
                at: number;
                via: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
                scope: "narrator" | "external" | "global" | undefined;
                source: string;
            }[];
        } | undefined;
        suggestedQuotes?: number | undefined;
        step: number;
        base: number;
        head: number;
        status: string;
        request: string | null;
        feedback: string | undefined;
        committed: number | undefined;
        next: string;
        validation: {
            follow: ((({
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                pov: string;
                view?: undefined;
                work: string;
            } | {
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                view: "narrator" | "external" | "global";
                pov?: undefined;
                work: string;
            }) & {
                total: number;
                remaining: number;
                backlog: number;
            }) & {
                volumes: (({
                    since?: number | undefined;
                    isolated?: boolean | undefined;
                    includeSide?: boolean | undefined;
                    pov: string;
                    view?: undefined;
                    work: string;
                } | {
                    since?: number | undefined;
                    isolated?: boolean | undefined;
                    includeSide?: boolean | undefined;
                    view: "narrator" | "external" | "global";
                    pov?: undefined;
                    work: string;
                }) & {
                    total: number;
                    remaining: number;
                    backlog: number;
                })[];
                reviews?: number;
                repair?: {
                    work: string;
                    unit: string;
                    beat: string;
                };
                blocked?: string;
                missing: string[];
                beat?: string;
                scene?: {
                    title: string;
                    at: number;
                };
                timeReview?: {
                    work: string;
                    context: boolean;
                    steps: string[];
                }[];
                dialogueReview?: {
                    work: string;
                    pov: string;
                    other: number;
                    selected: number;
                    needsReview: boolean;
                }[];
                speechReview?: {
                    work: string;
                    count: number;
                    steps: string[];
                }[];
                unit?: string;
                plan?: {
                    op: "work.plan";
                    work?: string;
                    unit: string;
                    beats: string[];
                    at: number;
                    before?: string;
                    pov?: string;
                    view?: "external" | "narrator" | "global";
                    picks: NonNullable<Unit["picks"]>;
                    goal: string;
                    stop: string;
                };
                next?: string;
                checkPerceptions?: {
                    pov: string;
                    unmarked: number;
                    available: number;
                }[];
                profile?: {
                    op: "work.profile";
                    work: string;
                    title: string;
                    module: "novel";
                };
                isolated?: boolean;
                order?: {
                    op: "work.order";
                    work: string;
                    unit: string;
                    before?: string;
                };
            }) | undefined;
            journey: {
                done: number;
                total: number;
                complete: boolean;
                scenes: number;
                sideScenes: number;
                hold: string | undefined;
                reopened: boolean;
                current: string;
                destination: string | undefined;
                upcoming: string[];
                last: string | undefined;
                next: string;
                records: ({
                    goal: string;
                } | {
                    index: number;
                    step: string;
                    beat: string;
                    change: string;
                    parallel?: string | undefined;
                    wait?: string | undefined;
                    goal: string;
                })[];
            } | undefined;
            historyIssue: string | undefined;
            ok: boolean;
            stale: string[];
            results: ((import("../services/registry.js").Verdict & {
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
            production?: {
                beat?: string;
                work?: string;
                unit?: string;
                reason: string;
            }[] | undefined;
            totalProduction?: number | undefined;
            claims?: {
                total: number;
                items: {
                    review: boolean;
                    evidenceVersion?: string | undefined;
                    decision?: import("../project/claims.js").Resolution;
                    alternativeCount?: number | undefined;
                    id: string;
                    status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                    citations: ({
                        field: "supports" | "counters";
                        index: number;
                        state: "linked";
                        passage?: undefined;
                        current?: undefined;
                    } | {
                        field: "supports" | "counters";
                        index: number;
                        state: "external";
                        passage?: undefined;
                        current?: undefined;
                    } | {
                        field: "supports" | "counters";
                        index: number;
                        state: "verified" | "stale";
                        passage: string;
                        current: string | undefined;
                    })[];
                    result: {
                        remaining?: number | undefined;
                        id: string;
                        title: string;
                        strength: "locked" | "guided" | "preferred" | "exploratory";
                        state: import("../project/anchors.js").AnchorState;
                        end: number;
                        evidence: string | undefined;
                        when: number | undefined;
                        blocked: boolean;
                    } | undefined;
                    alternatives: string[];
                }[];
            } | undefined;
            receipt?: {
                version: string;
                candidate: string;
                rules: string;
            } | undefined;
        } | {
            follow: ((({
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                pov: string;
                view?: undefined;
                work: string;
            } | {
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                view: "narrator" | "external" | "global";
                pov?: undefined;
                work: string;
            }) & {
                total: number;
                remaining: number;
                backlog: number;
            }) & {
                volumes: (({
                    since?: number | undefined;
                    isolated?: boolean | undefined;
                    includeSide?: boolean | undefined;
                    pov: string;
                    view?: undefined;
                    work: string;
                } | {
                    since?: number | undefined;
                    isolated?: boolean | undefined;
                    includeSide?: boolean | undefined;
                    view: "narrator" | "external" | "global";
                    pov?: undefined;
                    work: string;
                }) & {
                    total: number;
                    remaining: number;
                    backlog: number;
                })[];
                reviews?: number;
                repair?: {
                    work: string;
                    unit: string;
                    beat: string;
                };
                blocked?: string;
                missing: string[];
                beat?: string;
                scene?: {
                    title: string;
                    at: number;
                };
                timeReview?: {
                    work: string;
                    context: boolean;
                    steps: string[];
                }[];
                dialogueReview?: {
                    work: string;
                    pov: string;
                    other: number;
                    selected: number;
                    needsReview: boolean;
                }[];
                speechReview?: {
                    work: string;
                    count: number;
                    steps: string[];
                }[];
                unit?: string;
                plan?: {
                    op: "work.plan";
                    work?: string;
                    unit: string;
                    beats: string[];
                    at: number;
                    before?: string;
                    pov?: string;
                    view?: "external" | "narrator" | "global";
                    picks: NonNullable<Unit["picks"]>;
                    goal: string;
                    stop: string;
                };
                next?: string;
                checkPerceptions?: {
                    pov: string;
                    unmarked: number;
                    available: number;
                }[];
                profile?: {
                    op: "work.profile";
                    work: string;
                    title: string;
                    module: "novel";
                };
                isolated?: boolean;
                order?: {
                    op: "work.order";
                    work: string;
                    unit: string;
                    before?: string;
                };
            }) | undefined;
            historyIssue: string | undefined;
            journey: {
                done: number;
                total: number;
                complete: boolean;
                scenes: number;
                sideScenes: number;
                hold: string | undefined;
                reopened: boolean;
                current: string;
                destination: string | undefined;
                upcoming: string[];
                last: string | undefined;
                next: string;
                records: ({
                    goal: string;
                } | {
                    index: number;
                    step: string;
                    beat: string;
                    change: string;
                    parallel?: string | undefined;
                    wait?: string | undefined;
                    goal: string;
                })[];
            } | undefined;
            ok: boolean;
            production: (import("../project/historyReview.js").ProductionIssue | {
                beat: string;
                reason: string;
            })[];
            totalProduction: number;
            stale: string[];
            results: ((import("../services/registry.js").Verdict & {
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
            claims?: {
                total: number;
                items: {
                    review: boolean;
                    evidenceVersion?: string | undefined;
                    decision?: import("../project/claims.js").Resolution;
                    alternativeCount?: number | undefined;
                    id: string;
                    status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                    citations: ({
                        field: "supports" | "counters";
                        index: number;
                        state: "linked";
                        passage?: undefined;
                        current?: undefined;
                    } | {
                        field: "supports" | "counters";
                        index: number;
                        state: "external";
                        passage?: undefined;
                        current?: undefined;
                    } | {
                        field: "supports" | "counters";
                        index: number;
                        state: "verified" | "stale";
                        passage: string;
                        current: string | undefined;
                    })[];
                    result: {
                        remaining?: number | undefined;
                        id: string;
                        title: string;
                        strength: "locked" | "guided" | "preferred" | "exploratory";
                        state: import("../project/anchors.js").AnchorState;
                        end: number;
                        evidence: string | undefined;
                        when: number | undefined;
                        blocked: boolean;
                    } | undefined;
                    alternatives: string[];
                }[];
            } | undefined;
            receipt?: {
                version: string;
                candidate: string;
                rules: string;
            } | undefined;
        };
        requireScene?: boolean | undefined;
        followPause?: string | undefined;
        catchUp?: boolean | undefined;
        reverted?: number | undefined;
        rebasedFrom?: {
            task: string;
            step: number;
            base: number;
        } | undefined;
        derivedFrom?: {
            step: number;
            base: number;
            task: string;
            checks: number;
            objective: string;
        } | undefined;
        objective: string;
        latestStep?: number | undefined;
        review: Partial<Record<"offstage" | "relations" | "effects", string>> | undefined;
        preflightTicket?: string | undefined;
        task: string;
        acceptance: {
            submission: string;
            guidance: string;
            mandate?: {
                mode: "draft" | "review" | "read";
                source?: string | undefined;
                stop?: string | undefined;
                objective?: string | undefined;
                rounds?: number | undefined;
            } | undefined;
            paused?: boolean | undefined;
            open?: number | undefined;
            checked: number;
            passed: number;
            coverage: string;
            literaryJudgment: string;
            pendingReview: number;
            mode: "draft" | "review" | "read" | undefined;
            readOnly: boolean;
        };
        consequences: {
            read: {
                draft: string;
                consequences: boolean;
            };
            samples?: {
                target?: {
                    op: string;
                    event: string;
                } | undefined;
                field?: string | undefined;
                prior?: {
                    key: string;
                    value: string | number | boolean | null;
                    from: number | undefined;
                } | undefined;
                previousValue?: string | number | boolean | null | undefined;
                recorded?: string[] | undefined;
                id: string | undefined;
                beat: string | undefined;
                event: string;
                at: number;
                step: string | undefined;
                ref: string | undefined;
                name: string | undefined;
                role: string;
                key: string | undefined;
                text: string | undefined;
                reason: string;
            }[] | undefined;
            next?: string | undefined;
            dependencies: number;
            reviewed?: number | undefined;
            reviewedRead?: {
                draft: string;
                consequences: boolean;
                reviewed: boolean;
            } | undefined;
            unlinkedActions?: number | undefined;
            actionHint?: string | undefined;
            entities: number;
            pending: number;
        } | undefined;
        preflight: {
            from: number;
            to: number;
            events: number;
            offstage: number;
            progressed: number;
            idle: number;
            relations: number;
            untimed: number;
            effects: number;
            delivered: number;
            recordOnly: number;
            required: ("offstage" | "relations" | "effects")[];
            details: {
                evidence: {
                    event: string;
                    at: number;
                    detail: string;
                }[];
                deliveries: {
                    event: string;
                    at: number;
                    to: string;
                    name: string;
                    via: string;
                }[];
                recordOnly: string[];
                offstage: string[];
                progressed: string[];
                threads: {
                    id: string;
                    name: string;
                    question: string | undefined;
                    last: number | undefined;
                    next: number | undefined;
                    stakes: string | undefined;
                }[];
                outside: {
                    id: string;
                    name: string;
                    lastSeen: number | undefined;
                    goal: string;
                }[];
                moments: {
                    id: string;
                    at: number;
                    actor?: string;
                    title: string;
                    status: string;
                }[];
                goals: {
                    actor: string;
                    id: string;
                    at: number;
                    until: number;
                    name: string;
                    target: string[];
                }[];
                signals: {
                    actor: string;
                    name: string;
                    basis: {
                        source: string;
                        via: string;
                        delivered: number;
                        index: number;
                    };
                    summary: string;
                }[];
                promises: string[];
                untimed: {
                    id: string;
                    from: string;
                    to: string;
                    label: string;
                    source: string;
                    target: string;
                }[];
            };
        } | undefined;
    };
    data: Draft;
    view: {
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
    head: {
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
    previous: {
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
    version: string;
};
export declare function restoreWorkingDraft(db: Library, book: string, session: string, data: Draft, task?: string, expected?: string): string;
export { load as loadDraft };
export declare function savedStep(db: Library, book: string, task: string, step: number): {
    view: {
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
    ops: Command[];
    writes: ViewWrite[] | undefined;
    paused: boolean;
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
export declare function taskConsequences(db: Library, book: string, task: string, step: number, session?: string, base?: number): {
    rows: {
        event: string;
        at: number;
        beat?: string;
        beats?: string[];
        ref?: string;
        name?: string;
        role: string;
        step?: string;
        text?: string;
        key?: string;
        id?: string;
        reason?: string;
        reviewed?: string;
        optional?: boolean;
        source?: string;
        result?: {
            refs: string[];
            at: number;
            kind: "fact" | "relation" | "belief" | "trust" | "attitude" | "occupation";
            key: string;
            before?: import("../engine/model.js").Value;
            after?: import("../engine/model.js").Value;
            actor?: string;
            person?: string;
            conflict?: boolean;
        };
        previous?: {
            refs: string[];
            at: number;
            kind: "fact" | "relation" | "belief" | "trust" | "attitude" | "occupation";
            key: string;
            before?: import("../engine/model.js").Value;
            after?: import("../engine/model.js").Value;
            actor?: string;
            person?: string;
            conflict?: boolean;
        };
        linkedIn?: Map<string, Set<string>>;
        linked?: boolean;
        before?: ({
            value: import("../engine/model.js").Value;
            from: number;
            source: string;
            key: string;
            aliases?: string[] | undefined;
            attribute: string;
            field: string;
            ordered?: boolean | undefined;
        } | {
            unknown: boolean;
            key: string;
            aliases?: string[] | undefined;
            attribute: string;
            field: string;
            ordered?: boolean | undefined;
        } | ({
            key: string;
            linked: true;
        } & ({
            value: import("../engine/model.js").Value;
            from: number;
            source: string;
        } | {
            unknown: true;
        })))[];
        previousState?: ({
            value: import("../engine/model.js").Value;
            from: number;
            source: string;
            key: string;
            aliases?: string[] | undefined;
            attribute: string;
            field: string;
            ordered?: boolean | undefined;
        } | {
            unknown: boolean;
            key: string;
            aliases?: string[] | undefined;
            attribute: string;
            field: string;
            ordered?: boolean | undefined;
        } | ({
            key: string;
            linked: true;
        } & ({
            value: import("../engine/model.js").Value;
            from: number;
            source: string;
        } | {
            unknown: true;
        })))[];
        via?: string;
        staticNotes?: Record<string, string | boolean | number>;
        effectKeys?: string[];
        outcome?: import("../engine/model.js").Outcome["status"];
    }[];
    base: number;
    readOnly: boolean;
    latest: boolean;
};
export declare function taskReviewItems(db: Library, book: string, session: string, task: string, step: number, reviewed: boolean): {
    reviewed: string | undefined;
    target?: {
        op: string;
        event: string;
    } | undefined;
    field?: string | undefined;
    prior?: {
        key: string;
        value: string | number | boolean | null;
        from: number | undefined;
    } | undefined;
    previousValue?: string | number | boolean | null | undefined;
    recorded?: string[] | undefined;
    id: string | undefined;
    beat: string | undefined;
    event: string;
    at: number;
    step: string | undefined;
    ref: string | undefined;
    name: string | undefined;
    role: string;
    key: string | undefined;
    text: string | undefined;
    reason: string;
}[];
export declare function confirmSuggestions(db: Library, session: string, book: string, task: string, step: number, selected: number[]): {
    step: number;
    confirmed: number;
};
export declare function reaffirmTask(db: Library, session: string, book: string, task: string, step: number, token: string): {
    task: string;
    step: number;
    confirmed: number;
};
export declare function review(db: Library, book: string, task: string, step?: number, authorDetails?: boolean, viewer?: string): {
    changes: {
        fields: string[];
        events: {
            id: string;
            status: string;
            issues: import("../engine/model.js").Issue[] | undefined;
        }[];
        passages: string[];
        totalPassages: number;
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
            title?: string | undefined;
            at: number;
            from: number;
            to: number;
        }[] | undefined;
        insertion?: {
            retained: number;
            inserted: number;
            appended: number;
            gaps: number;
            anchors: {
                from: number;
                to: number;
                was: number;
                now: number;
                passage: string;
                at?: number;
                title?: string;
            }[];
        } | undefined;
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
        entities?: string[] | undefined;
        totalEntities?: number | undefined;
        relations?: string[] | undefined;
        totalRelations?: number | undefined;
        gates?: {
            current: string[];
            confirm: string[];
        } | undefined;
        bindings?: {
            total: number;
            items: {
                legacyFields?: string[] | undefined;
                key: string;
                ref: string;
                field: string;
                change: string;
            }[];
            next: string;
        } | undefined;
        fieldReview: {
            items: {
                ref: string;
                field: string;
                similar: string;
                key: string | undefined;
            }[];
            hint: string;
        } | undefined;
    };
    historyChange?: {
        through: number;
        impact: {
            before: {
                count: number;
                events: string[];
                paths: {
                    from: string;
                    to: string;
                    type: "cause" | "observation";
                }[];
                passages: string[];
                beats: string[] | undefined;
                units: {
                    work: string;
                    unit: string;
                }[] | undefined;
                promises: string[];
                assets: string[];
            };
            after: {
                count: number;
                events: string[];
                paths: {
                    from: string;
                    to: string;
                    type: "cause" | "observation";
                }[];
                passages: string[];
                beats: string[] | undefined;
                units: {
                    work: string;
                    unit: string;
                }[] | undefined;
                promises: string[];
                assets: string[];
            };
        };
        count: number;
        events: string[];
        hint: string;
    } | undefined;
    preserveHistory?: boolean | undefined;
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
            layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
        }[];
        context: {
            key: string;
            from: string;
            to: string;
            layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                pageRange: string | undefined;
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
                pageRange: string | undefined;
            } | undefined;
            prose: boolean;
            proseChanges: {
                added: number;
                removed: number;
                revised: number;
                linked: number;
            } | undefined;
            event: boolean;
        }[];
    } | undefined;
    filmScenes?: {
        work: string;
        title: string;
        unit: string;
        number: number;
        written: boolean;
    }[] | undefined;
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
    }[] | undefined;
    timeline?: {
        warnings: {
            passage: string;
            position: number;
            at: number;
            delivered: number;
        }[];
        scenes: {
            event: string;
            at: number;
            detail: string;
            check?: number;
        }[];
        insertion?: {
            retained: number;
            inserted: number;
            appended: number;
            gaps: number;
            anchors: {
                from: number;
                to: number;
                was: number;
                now: number;
                passage: string;
                at?: number;
                title?: string;
            }[];
        } | undefined;
        groups: {
            checkDialogue?: {
                beat: string;
                count: number;
            };
            first: string;
            at: number;
            from: number;
            to: number;
            title: string;
            sourceAt?: number;
        }[];
    } | undefined;
    dialogueNotes?: {
        work: string;
        scene: string | undefined;
        unheard: string;
    }[] | undefined;
    writingTargets?: {
        title: string;
        work: string;
        unit: string;
        request: string;
        draft: {
            task: string;
            step: number;
        };
    }[] | undefined;
    confirmed?: {
        work: string;
        unit: string;
    }[] | undefined;
    research?: {
        volume: string;
        scene: string | undefined;
        info: ViewResearch;
    }[] | undefined;
    viewReviews?: {
        work: string;
        scene: string | undefined;
        action: "refresh" | "revise";
    }[] | undefined;
    followLabels?: {
        work: string;
        primary: boolean;
        title: string | undefined;
    }[] | undefined;
    journeyLabels?: {
        at: number | undefined;
        scene: string;
        actor: string | undefined;
        action: string;
        parallel: string | undefined;
    }[] | undefined;
    confirmation?: {
        changes: {
            id: string;
            title: string;
            fields: {
                label: string;
                before: string;
                after: string;
            }[];
        }[] | undefined;
        units: {
            title: string | undefined;
            number: number | undefined;
            work: string;
            unit: string;
        }[];
        token: string;
    } | undefined;
    hasClaims?: boolean | undefined;
    checkpoint?: {
        stage?: string | undefined;
        refs?: string[] | undefined;
        next?: string | undefined;
        open?: string[] | undefined;
        done?: string[] | undefined;
    } | undefined;
    scriptEnding?: {
        beat: string;
        at: number;
        review: boolean;
        last?: undefined;
        end?: undefined;
    } | {
        beat: string;
        at: number;
        last: {
            step: string;
            actor: string | undefined;
            kind: "action" | "dialogue" | "sound" | "environment";
            text: string;
        }[];
        end: string;
        review?: undefined;
    } | undefined;
    offstage?: {
        next: string;
        attention?: string | undefined;
        read: {
            draft: string;
            offstage: boolean;
        };
        moreMain?: number | undefined;
        main?: {
            event: string;
            at: number;
            status: string;
        }[] | undefined;
        details?: {
            names: {
                unit: string | undefined;
                row: number | undefined;
                person: string | undefined;
            }[];
            choices: {
                label?: string | undefined;
                result?: "success" | "failed" | "expired" | undefined;
                at: number | undefined;
                person: string | undefined;
                state: string;
            }[];
            recent: {
                at: number;
                status: string;
                title: string;
            }[];
            messages?: {
                beat: string | undefined;
                step: string | undefined;
                unit: string | undefined;
                row: number | undefined;
            }[] | undefined;
        } | undefined;
        nameReview?: {
            count: number;
            unit: string | undefined;
            row: number | undefined;
            hint: string;
        } | undefined;
        messageReview?: {
            hint: string;
            readManuscript?: {
                offset?: number | undefined;
                draft: string;
                scene: {
                    work: string;
                    unit: string | undefined;
                };
                manuscript: boolean;
            } | undefined;
            readLine?: {
                draft: string;
                script: boolean;
                beat: string | undefined;
                step: string | undefined;
            } | undefined;
            beat?: string | undefined;
            step?: string | undefined;
            unit?: string | undefined;
            row?: number | undefined;
            count: number;
        } | undefined;
        unconfigured: number;
        decisions?: {
            limits?: string[] | undefined;
            asked: number;
            selected: number;
            waiting: number;
            review: number;
            unavailable: number;
            conflict: number;
            invalidated: number;
            more: boolean;
        } | undefined;
        from: number;
        to: number;
        deliveries: number;
        open: number;
        actions: number;
        autonomous: number;
        routines: number;
        affected: number;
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
        newChapters?: number | undefined;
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
        changedThreads: number;
        usedThreads: number;
        recordedOnly: number;
        candidates: {
            id: string;
            name: string;
            last: number | undefined;
            next: number | undefined;
            question: string | undefined;
            stage: string | undefined;
            change: {
                at: number;
                event: string;
                effect: string;
                usedBy?: string;
            } | undefined;
            signal: {
                at: number;
                actor: string;
                via: string;
                source: string;
                index: number;
            } | undefined;
            stakes: string | undefined;
            summary: string | undefined;
        }[];
        successfulThreads: number;
        progressed: number;
        remaining: number;
        advanced: number;
        unlinked: number;
        events: {
            effect: string | undefined;
            usedBy: {
                moreKeys?: number | undefined;
                keys: string[];
                at: number;
                status: "success" | "failed" | "expired";
                id: string;
                actor?: string | undefined;
                via: "cause" | "observation";
            }[] | undefined;
            recordOnly: boolean;
            threads?: string[] | undefined;
            id: string;
            at: number;
            track: string;
            origin: string | undefined;
            status: "success" | "failed" | "expired";
        }[];
        check: boolean;
    } | undefined;
    production?: {
        remaining: number;
        changedRemaining: number;
        next: {
            brief?: {
                scene: import("../services/outputs.js").VisibleScene;
                instructions: string;
                format: string;
            } | undefined;
            work: string;
            unit: string;
            reason?: undefined;
        } | {
            work: string;
            unit: string;
            reason: string;
        } | undefined;
        omitted?: {
            beats: number;
            works: number;
            units: number;
        } | undefined;
        diff?: {
            losses?: number | undefined;
            changes: import("../project/productionChanges.js").ProductionChange[];
            total: number;
            omitted: number;
        } | undefined;
        totalBeats: number;
        beats: ({
            id: string;
            state: string;
        } | {
            state: string;
            stakes: string;
            sources: {
                id: string;
                at: number | undefined;
                status: string;
                effect: string | undefined;
                delivered: {
                    at: number;
                    to: string;
                    via: string;
                    index: number;
                }[] | undefined;
                usedBy: string;
                issue: string;
            }[];
            intent?: string | undefined;
            choice?: string | undefined;
            history?: {
                kind: "note" | "scene";
                act: string | undefined;
                order: number | undefined;
                state: string;
                gaps: string[];
            } | undefined;
            id: string;
            title: string | undefined;
            threads: string[];
            story: string;
        })[];
        works: {
            order?: string[] | undefined;
            style: string | undefined;
            seconds?: number | undefined;
            shots?: number | undefined;
            reader?: {
                before: number;
                after: number;
            } | undefined;
            id: string;
            title: string | undefined;
            module: string | undefined;
            total: number | undefined;
            written: number | undefined;
            ready: number | undefined;
        }[];
        units: {
            notes: string[] | undefined;
            style: string | undefined;
            gaps?: string[] | undefined;
            ready: boolean;
            draft?: boolean | undefined;
            written: boolean;
            number?: number | undefined;
            title?: string | undefined;
            work: string;
            unit: string;
        }[];
    } | undefined;
    suggestions?: {
        unit: string;
        work: string;
        title: string;
        rows: {
            link: {
                shot?: string | undefined;
                pick: number;
                row: number;
                quote: string;
            };
            at: number;
            via: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
            scope: "narrator" | "external" | "global" | undefined;
            source: string;
        }[];
    } | undefined;
    suggestedQuotes?: number | undefined;
    step: number;
    base: number;
    head: number;
    status: string;
    request: string | null;
    feedback: string | undefined;
    committed: number | undefined;
    next: string;
    validation: {
        follow: ((({
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            pov: string;
            view?: undefined;
            work: string;
        } | {
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            view: "narrator" | "external" | "global";
            pov?: undefined;
            work: string;
        }) & {
            total: number;
            remaining: number;
            backlog: number;
        }) & {
            volumes: (({
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                pov: string;
                view?: undefined;
                work: string;
            } | {
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                view: "narrator" | "external" | "global";
                pov?: undefined;
                work: string;
            }) & {
                total: number;
                remaining: number;
                backlog: number;
            })[];
            reviews?: number;
            repair?: {
                work: string;
                unit: string;
                beat: string;
            };
            blocked?: string;
            missing: string[];
            beat?: string;
            scene?: {
                title: string;
                at: number;
            };
            timeReview?: {
                work: string;
                context: boolean;
                steps: string[];
            }[];
            dialogueReview?: {
                work: string;
                pov: string;
                other: number;
                selected: number;
                needsReview: boolean;
            }[];
            speechReview?: {
                work: string;
                count: number;
                steps: string[];
            }[];
            unit?: string;
            plan?: {
                op: "work.plan";
                work?: string;
                unit: string;
                beats: string[];
                at: number;
                before?: string;
                pov?: string;
                view?: "external" | "narrator" | "global";
                picks: NonNullable<Unit["picks"]>;
                goal: string;
                stop: string;
            };
            next?: string;
            checkPerceptions?: {
                pov: string;
                unmarked: number;
                available: number;
            }[];
            profile?: {
                op: "work.profile";
                work: string;
                title: string;
                module: "novel";
            };
            isolated?: boolean;
            order?: {
                op: "work.order";
                work: string;
                unit: string;
                before?: string;
            };
        }) | undefined;
        journey: {
            done: number;
            total: number;
            complete: boolean;
            scenes: number;
            sideScenes: number;
            hold: string | undefined;
            reopened: boolean;
            current: string;
            destination: string | undefined;
            upcoming: string[];
            last: string | undefined;
            next: string;
            records: ({
                goal: string;
            } | {
                index: number;
                step: string;
                beat: string;
                change: string;
                parallel?: string | undefined;
                wait?: string | undefined;
                goal: string;
            })[];
        } | undefined;
        historyIssue: string | undefined;
        ok: boolean;
        stale: string[];
        results: ((import("../services/registry.js").Verdict & {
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
        production?: {
            beat?: string;
            work?: string;
            unit?: string;
            reason: string;
        }[] | undefined;
        totalProduction?: number | undefined;
        claims?: {
            total: number;
            items: {
                review: boolean;
                evidenceVersion?: string | undefined;
                decision?: import("../project/claims.js").Resolution;
                alternativeCount?: number | undefined;
                id: string;
                status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                citations: ({
                    field: "supports" | "counters";
                    index: number;
                    state: "linked";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "external";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "verified" | "stale";
                    passage: string;
                    current: string | undefined;
                })[];
                result: {
                    remaining?: number | undefined;
                    id: string;
                    title: string;
                    strength: "locked" | "guided" | "preferred" | "exploratory";
                    state: import("../project/anchors.js").AnchorState;
                    end: number;
                    evidence: string | undefined;
                    when: number | undefined;
                    blocked: boolean;
                } | undefined;
                alternatives: string[];
            }[];
        } | undefined;
        receipt?: {
            version: string;
            candidate: string;
            rules: string;
        } | undefined;
    } | {
        follow: ((({
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            pov: string;
            view?: undefined;
            work: string;
        } | {
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            view: "narrator" | "external" | "global";
            pov?: undefined;
            work: string;
        }) & {
            total: number;
            remaining: number;
            backlog: number;
        }) & {
            volumes: (({
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                pov: string;
                view?: undefined;
                work: string;
            } | {
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                view: "narrator" | "external" | "global";
                pov?: undefined;
                work: string;
            }) & {
                total: number;
                remaining: number;
                backlog: number;
            })[];
            reviews?: number;
            repair?: {
                work: string;
                unit: string;
                beat: string;
            };
            blocked?: string;
            missing: string[];
            beat?: string;
            scene?: {
                title: string;
                at: number;
            };
            timeReview?: {
                work: string;
                context: boolean;
                steps: string[];
            }[];
            dialogueReview?: {
                work: string;
                pov: string;
                other: number;
                selected: number;
                needsReview: boolean;
            }[];
            speechReview?: {
                work: string;
                count: number;
                steps: string[];
            }[];
            unit?: string;
            plan?: {
                op: "work.plan";
                work?: string;
                unit: string;
                beats: string[];
                at: number;
                before?: string;
                pov?: string;
                view?: "external" | "narrator" | "global";
                picks: NonNullable<Unit["picks"]>;
                goal: string;
                stop: string;
            };
            next?: string;
            checkPerceptions?: {
                pov: string;
                unmarked: number;
                available: number;
            }[];
            profile?: {
                op: "work.profile";
                work: string;
                title: string;
                module: "novel";
            };
            isolated?: boolean;
            order?: {
                op: "work.order";
                work: string;
                unit: string;
                before?: string;
            };
        }) | undefined;
        historyIssue: string | undefined;
        journey: {
            done: number;
            total: number;
            complete: boolean;
            scenes: number;
            sideScenes: number;
            hold: string | undefined;
            reopened: boolean;
            current: string;
            destination: string | undefined;
            upcoming: string[];
            last: string | undefined;
            next: string;
            records: ({
                goal: string;
            } | {
                index: number;
                step: string;
                beat: string;
                change: string;
                parallel?: string | undefined;
                wait?: string | undefined;
                goal: string;
            })[];
        } | undefined;
        ok: boolean;
        production: (import("../project/historyReview.js").ProductionIssue | {
            beat: string;
            reason: string;
        })[];
        totalProduction: number;
        stale: string[];
        results: ((import("../services/registry.js").Verdict & {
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
        claims?: {
            total: number;
            items: {
                review: boolean;
                evidenceVersion?: string | undefined;
                decision?: import("../project/claims.js").Resolution;
                alternativeCount?: number | undefined;
                id: string;
                status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                citations: ({
                    field: "supports" | "counters";
                    index: number;
                    state: "linked";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "external";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "verified" | "stale";
                    passage: string;
                    current: string | undefined;
                })[];
                result: {
                    remaining?: number | undefined;
                    id: string;
                    title: string;
                    strength: "locked" | "guided" | "preferred" | "exploratory";
                    state: import("../project/anchors.js").AnchorState;
                    end: number;
                    evidence: string | undefined;
                    when: number | undefined;
                    blocked: boolean;
                } | undefined;
                alternatives: string[];
            }[];
        } | undefined;
        receipt?: {
            version: string;
            candidate: string;
            rules: string;
        } | undefined;
    };
    requireScene?: boolean | undefined;
    followPause?: string | undefined;
    catchUp?: boolean | undefined;
    reverted?: number | undefined;
    rebasedFrom?: {
        task: string;
        step: number;
        base: number;
    } | undefined;
    derivedFrom?: {
        step: number;
        base: number;
        task: string;
        checks: number;
        objective: string;
    } | undefined;
    objective: string;
    latestStep?: number | undefined;
    review: Partial<Record<"offstage" | "relations" | "effects", string>> | undefined;
    preflightTicket?: string | undefined;
    task: string;
    acceptance: {
        submission: string;
        guidance: string;
        mandate?: {
            mode: "draft" | "review" | "read";
            source?: string | undefined;
            stop?: string | undefined;
            objective?: string | undefined;
            rounds?: number | undefined;
        } | undefined;
        paused?: boolean | undefined;
        open?: number | undefined;
        checked: number;
        passed: number;
        coverage: string;
        literaryJudgment: string;
        pendingReview: number;
        mode: "draft" | "review" | "read" | undefined;
        readOnly: boolean;
    };
    consequences: {
        read: {
            draft: string;
            consequences: boolean;
        };
        samples?: {
            target?: {
                op: string;
                event: string;
            } | undefined;
            field?: string | undefined;
            prior?: {
                key: string;
                value: string | number | boolean | null;
                from: number | undefined;
            } | undefined;
            previousValue?: string | number | boolean | null | undefined;
            recorded?: string[] | undefined;
            id: string | undefined;
            beat: string | undefined;
            event: string;
            at: number;
            step: string | undefined;
            ref: string | undefined;
            name: string | undefined;
            role: string;
            key: string | undefined;
            text: string | undefined;
            reason: string;
        }[] | undefined;
        next?: string | undefined;
        dependencies: number;
        reviewed?: number | undefined;
        reviewedRead?: {
            draft: string;
            consequences: boolean;
            reviewed: boolean;
        } | undefined;
        unlinkedActions?: number | undefined;
        actionHint?: string | undefined;
        entities: number;
        pending: number;
    } | undefined;
    preflight: {
        from: number;
        to: number;
        events: number;
        offstage: number;
        progressed: number;
        idle: number;
        relations: number;
        untimed: number;
        effects: number;
        delivered: number;
        recordOnly: number;
        required: ("offstage" | "relations" | "effects")[];
        details: {
            evidence: {
                event: string;
                at: number;
                detail: string;
            }[];
            deliveries: {
                event: string;
                at: number;
                to: string;
                name: string;
                via: string;
            }[];
            recordOnly: string[];
            offstage: string[];
            progressed: string[];
            threads: {
                id: string;
                name: string;
                question: string | undefined;
                last: number | undefined;
                next: number | undefined;
                stakes: string | undefined;
            }[];
            outside: {
                id: string;
                name: string;
                lastSeen: number | undefined;
                goal: string;
            }[];
            moments: {
                id: string;
                at: number;
                actor?: string;
                title: string;
                status: string;
            }[];
            goals: {
                actor: string;
                id: string;
                at: number;
                until: number;
                name: string;
                target: string[];
            }[];
            signals: {
                actor: string;
                name: string;
                basis: {
                    source: string;
                    via: string;
                    delivered: number;
                    index: number;
                };
                summary: string;
            }[];
            promises: string[];
            untimed: {
                id: string;
                from: string;
                to: string;
                label: string;
                source: string;
                target: string;
            }[];
        };
    } | undefined;
} | {
    preflightTicket: undefined;
    consequences: undefined;
    readOnly: boolean;
    next: string;
    acceptance: {
        mode: string;
        readOnly: boolean;
        submission: string;
        guidance: string;
        paused?: boolean | undefined;
        open?: number | undefined;
        checked: number;
        passed: number;
        coverage: string;
        literaryJudgment: string;
        pendingReview: number;
    };
    changes: {
        fields: string[];
        events: {
            id: string;
            status: string;
            issues: import("../engine/model.js").Issue[] | undefined;
        }[];
        passages: string[];
        totalPassages: number;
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
            title?: string | undefined;
            at: number;
            from: number;
            to: number;
        }[] | undefined;
        insertion?: {
            retained: number;
            inserted: number;
            appended: number;
            gaps: number;
            anchors: {
                from: number;
                to: number;
                was: number;
                now: number;
                passage: string;
                at?: number;
                title?: string;
            }[];
        } | undefined;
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
        entities?: string[] | undefined;
        totalEntities?: number | undefined;
        relations?: string[] | undefined;
        totalRelations?: number | undefined;
        gates?: {
            current: string[];
            confirm: string[];
        } | undefined;
        bindings?: {
            total: number;
            items: {
                legacyFields?: string[] | undefined;
                key: string;
                ref: string;
                field: string;
                change: string;
            }[];
            next: string;
        } | undefined;
        fieldReview: {
            items: {
                ref: string;
                field: string;
                similar: string;
                key: string | undefined;
            }[];
            hint: string;
        } | undefined;
    };
    historyChange?: {
        through: number;
        impact: {
            before: {
                count: number;
                events: string[];
                paths: {
                    from: string;
                    to: string;
                    type: "cause" | "observation";
                }[];
                passages: string[];
                beats: string[] | undefined;
                units: {
                    work: string;
                    unit: string;
                }[] | undefined;
                promises: string[];
                assets: string[];
            };
            after: {
                count: number;
                events: string[];
                paths: {
                    from: string;
                    to: string;
                    type: "cause" | "observation";
                }[];
                passages: string[];
                beats: string[] | undefined;
                units: {
                    work: string;
                    unit: string;
                }[] | undefined;
                promises: string[];
                assets: string[];
            };
        };
        count: number;
        events: string[];
        hint: string;
    } | undefined;
    preserveHistory?: boolean | undefined;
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
            layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
        }[];
        context: {
            key: string;
            from: string;
            to: string;
            layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                pageRange: string | undefined;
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
                pageRange: string | undefined;
            } | undefined;
            prose: boolean;
            proseChanges: {
                added: number;
                removed: number;
                revised: number;
                linked: number;
            } | undefined;
            event: boolean;
        }[];
    } | undefined;
    filmScenes?: {
        work: string;
        title: string;
        unit: string;
        number: number;
        written: boolean;
    }[] | undefined;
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
    }[] | undefined;
    timeline?: {
        warnings: {
            passage: string;
            position: number;
            at: number;
            delivered: number;
        }[];
        scenes: {
            event: string;
            at: number;
            detail: string;
            check?: number;
        }[];
        insertion?: {
            retained: number;
            inserted: number;
            appended: number;
            gaps: number;
            anchors: {
                from: number;
                to: number;
                was: number;
                now: number;
                passage: string;
                at?: number;
                title?: string;
            }[];
        } | undefined;
        groups: {
            checkDialogue?: {
                beat: string;
                count: number;
            };
            first: string;
            at: number;
            from: number;
            to: number;
            title: string;
            sourceAt?: number;
        }[];
    } | undefined;
    dialogueNotes?: {
        work: string;
        scene: string | undefined;
        unheard: string;
    }[] | undefined;
    writingTargets?: {
        title: string;
        work: string;
        unit: string;
        request: string;
        draft: {
            task: string;
            step: number;
        };
    }[] | undefined;
    confirmed?: {
        work: string;
        unit: string;
    }[] | undefined;
    research?: {
        volume: string;
        scene: string | undefined;
        info: ViewResearch;
    }[] | undefined;
    viewReviews?: {
        work: string;
        scene: string | undefined;
        action: "refresh" | "revise";
    }[] | undefined;
    followLabels?: {
        work: string;
        primary: boolean;
        title: string | undefined;
    }[] | undefined;
    journeyLabels?: {
        at: number | undefined;
        scene: string;
        actor: string | undefined;
        action: string;
        parallel: string | undefined;
    }[] | undefined;
    confirmation?: {
        changes: {
            id: string;
            title: string;
            fields: {
                label: string;
                before: string;
                after: string;
            }[];
        }[] | undefined;
        units: {
            title: string | undefined;
            number: number | undefined;
            work: string;
            unit: string;
        }[];
        token: string;
    } | undefined;
    hasClaims?: boolean | undefined;
    checkpoint?: {
        stage?: string | undefined;
        refs?: string[] | undefined;
        next?: string | undefined;
        open?: string[] | undefined;
        done?: string[] | undefined;
    } | undefined;
    scriptEnding?: {
        beat: string;
        at: number;
        review: boolean;
        last?: undefined;
        end?: undefined;
    } | {
        beat: string;
        at: number;
        last: {
            step: string;
            actor: string | undefined;
            kind: "action" | "dialogue" | "sound" | "environment";
            text: string;
        }[];
        end: string;
        review?: undefined;
    } | undefined;
    offstage?: {
        next: string;
        attention?: string | undefined;
        read: {
            draft: string;
            offstage: boolean;
        };
        moreMain?: number | undefined;
        main?: {
            event: string;
            at: number;
            status: string;
        }[] | undefined;
        details?: {
            names: {
                unit: string | undefined;
                row: number | undefined;
                person: string | undefined;
            }[];
            choices: {
                label?: string | undefined;
                result?: "success" | "failed" | "expired" | undefined;
                at: number | undefined;
                person: string | undefined;
                state: string;
            }[];
            recent: {
                at: number;
                status: string;
                title: string;
            }[];
            messages?: {
                beat: string | undefined;
                step: string | undefined;
                unit: string | undefined;
                row: number | undefined;
            }[] | undefined;
        } | undefined;
        nameReview?: {
            count: number;
            unit: string | undefined;
            row: number | undefined;
            hint: string;
        } | undefined;
        messageReview?: {
            hint: string;
            readManuscript?: {
                offset?: number | undefined;
                draft: string;
                scene: {
                    work: string;
                    unit: string | undefined;
                };
                manuscript: boolean;
            } | undefined;
            readLine?: {
                draft: string;
                script: boolean;
                beat: string | undefined;
                step: string | undefined;
            } | undefined;
            beat?: string | undefined;
            step?: string | undefined;
            unit?: string | undefined;
            row?: number | undefined;
            count: number;
        } | undefined;
        unconfigured: number;
        decisions?: {
            limits?: string[] | undefined;
            asked: number;
            selected: number;
            waiting: number;
            review: number;
            unavailable: number;
            conflict: number;
            invalidated: number;
            more: boolean;
        } | undefined;
        from: number;
        to: number;
        deliveries: number;
        open: number;
        actions: number;
        autonomous: number;
        routines: number;
        affected: number;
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
        newChapters?: number | undefined;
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
        changedThreads: number;
        usedThreads: number;
        recordedOnly: number;
        candidates: {
            id: string;
            name: string;
            last: number | undefined;
            next: number | undefined;
            question: string | undefined;
            stage: string | undefined;
            change: {
                at: number;
                event: string;
                effect: string;
                usedBy?: string;
            } | undefined;
            signal: {
                at: number;
                actor: string;
                via: string;
                source: string;
                index: number;
            } | undefined;
            stakes: string | undefined;
            summary: string | undefined;
        }[];
        successfulThreads: number;
        progressed: number;
        remaining: number;
        advanced: number;
        unlinked: number;
        events: {
            effect: string | undefined;
            usedBy: {
                moreKeys?: number | undefined;
                keys: string[];
                at: number;
                status: "success" | "failed" | "expired";
                id: string;
                actor?: string | undefined;
                via: "cause" | "observation";
            }[] | undefined;
            recordOnly: boolean;
            threads?: string[] | undefined;
            id: string;
            at: number;
            track: string;
            origin: string | undefined;
            status: "success" | "failed" | "expired";
        }[];
        check: boolean;
    } | undefined;
    production?: {
        remaining: number;
        changedRemaining: number;
        next: {
            brief?: {
                scene: import("../services/outputs.js").VisibleScene;
                instructions: string;
                format: string;
            } | undefined;
            work: string;
            unit: string;
            reason?: undefined;
        } | {
            work: string;
            unit: string;
            reason: string;
        } | undefined;
        omitted?: {
            beats: number;
            works: number;
            units: number;
        } | undefined;
        diff?: {
            losses?: number | undefined;
            changes: import("../project/productionChanges.js").ProductionChange[];
            total: number;
            omitted: number;
        } | undefined;
        totalBeats: number;
        beats: ({
            id: string;
            state: string;
        } | {
            state: string;
            stakes: string;
            sources: {
                id: string;
                at: number | undefined;
                status: string;
                effect: string | undefined;
                delivered: {
                    at: number;
                    to: string;
                    via: string;
                    index: number;
                }[] | undefined;
                usedBy: string;
                issue: string;
            }[];
            intent?: string | undefined;
            choice?: string | undefined;
            history?: {
                kind: "note" | "scene";
                act: string | undefined;
                order: number | undefined;
                state: string;
                gaps: string[];
            } | undefined;
            id: string;
            title: string | undefined;
            threads: string[];
            story: string;
        })[];
        works: {
            order?: string[] | undefined;
            style: string | undefined;
            seconds?: number | undefined;
            shots?: number | undefined;
            reader?: {
                before: number;
                after: number;
            } | undefined;
            id: string;
            title: string | undefined;
            module: string | undefined;
            total: number | undefined;
            written: number | undefined;
            ready: number | undefined;
        }[];
        units: {
            notes: string[] | undefined;
            style: string | undefined;
            gaps?: string[] | undefined;
            ready: boolean;
            draft?: boolean | undefined;
            written: boolean;
            number?: number | undefined;
            title?: string | undefined;
            work: string;
            unit: string;
        }[];
    } | undefined;
    suggestions?: {
        unit: string;
        work: string;
        title: string;
        rows: {
            link: {
                shot?: string | undefined;
                pick: number;
                row: number;
                quote: string;
            };
            at: number;
            via: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
            scope: "narrator" | "external" | "global" | undefined;
            source: string;
        }[];
    } | undefined;
    suggestedQuotes?: number | undefined;
    step: number;
    base: number;
    head: number;
    status: string;
    request: string | null;
    feedback: string | undefined;
    committed: number | undefined;
    validation: {
        follow: ((({
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            pov: string;
            view?: undefined;
            work: string;
        } | {
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            view: "narrator" | "external" | "global";
            pov?: undefined;
            work: string;
        }) & {
            total: number;
            remaining: number;
            backlog: number;
        }) & {
            volumes: (({
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                pov: string;
                view?: undefined;
                work: string;
            } | {
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                view: "narrator" | "external" | "global";
                pov?: undefined;
                work: string;
            }) & {
                total: number;
                remaining: number;
                backlog: number;
            })[];
            reviews?: number;
            repair?: {
                work: string;
                unit: string;
                beat: string;
            };
            blocked?: string;
            missing: string[];
            beat?: string;
            scene?: {
                title: string;
                at: number;
            };
            timeReview?: {
                work: string;
                context: boolean;
                steps: string[];
            }[];
            dialogueReview?: {
                work: string;
                pov: string;
                other: number;
                selected: number;
                needsReview: boolean;
            }[];
            speechReview?: {
                work: string;
                count: number;
                steps: string[];
            }[];
            unit?: string;
            plan?: {
                op: "work.plan";
                work?: string;
                unit: string;
                beats: string[];
                at: number;
                before?: string;
                pov?: string;
                view?: "external" | "narrator" | "global";
                picks: NonNullable<Unit["picks"]>;
                goal: string;
                stop: string;
            };
            next?: string;
            checkPerceptions?: {
                pov: string;
                unmarked: number;
                available: number;
            }[];
            profile?: {
                op: "work.profile";
                work: string;
                title: string;
                module: "novel";
            };
            isolated?: boolean;
            order?: {
                op: "work.order";
                work: string;
                unit: string;
                before?: string;
            };
        }) | undefined;
        journey: {
            done: number;
            total: number;
            complete: boolean;
            scenes: number;
            sideScenes: number;
            hold: string | undefined;
            reopened: boolean;
            current: string;
            destination: string | undefined;
            upcoming: string[];
            last: string | undefined;
            next: string;
            records: ({
                goal: string;
            } | {
                index: number;
                step: string;
                beat: string;
                change: string;
                parallel?: string | undefined;
                wait?: string | undefined;
                goal: string;
            })[];
        } | undefined;
        historyIssue: string | undefined;
        ok: boolean;
        stale: string[];
        results: ((import("../services/registry.js").Verdict & {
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
        production?: {
            beat?: string;
            work?: string;
            unit?: string;
            reason: string;
        }[] | undefined;
        totalProduction?: number | undefined;
        claims?: {
            total: number;
            items: {
                review: boolean;
                evidenceVersion?: string | undefined;
                decision?: import("../project/claims.js").Resolution;
                alternativeCount?: number | undefined;
                id: string;
                status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                citations: ({
                    field: "supports" | "counters";
                    index: number;
                    state: "linked";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "external";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "verified" | "stale";
                    passage: string;
                    current: string | undefined;
                })[];
                result: {
                    remaining?: number | undefined;
                    id: string;
                    title: string;
                    strength: "locked" | "guided" | "preferred" | "exploratory";
                    state: import("../project/anchors.js").AnchorState;
                    end: number;
                    evidence: string | undefined;
                    when: number | undefined;
                    blocked: boolean;
                } | undefined;
                alternatives: string[];
            }[];
        } | undefined;
        receipt?: {
            version: string;
            candidate: string;
            rules: string;
        } | undefined;
    } | {
        follow: ((({
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            pov: string;
            view?: undefined;
            work: string;
        } | {
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            view: "narrator" | "external" | "global";
            pov?: undefined;
            work: string;
        }) & {
            total: number;
            remaining: number;
            backlog: number;
        }) & {
            volumes: (({
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                pov: string;
                view?: undefined;
                work: string;
            } | {
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                view: "narrator" | "external" | "global";
                pov?: undefined;
                work: string;
            }) & {
                total: number;
                remaining: number;
                backlog: number;
            })[];
            reviews?: number;
            repair?: {
                work: string;
                unit: string;
                beat: string;
            };
            blocked?: string;
            missing: string[];
            beat?: string;
            scene?: {
                title: string;
                at: number;
            };
            timeReview?: {
                work: string;
                context: boolean;
                steps: string[];
            }[];
            dialogueReview?: {
                work: string;
                pov: string;
                other: number;
                selected: number;
                needsReview: boolean;
            }[];
            speechReview?: {
                work: string;
                count: number;
                steps: string[];
            }[];
            unit?: string;
            plan?: {
                op: "work.plan";
                work?: string;
                unit: string;
                beats: string[];
                at: number;
                before?: string;
                pov?: string;
                view?: "external" | "narrator" | "global";
                picks: NonNullable<Unit["picks"]>;
                goal: string;
                stop: string;
            };
            next?: string;
            checkPerceptions?: {
                pov: string;
                unmarked: number;
                available: number;
            }[];
            profile?: {
                op: "work.profile";
                work: string;
                title: string;
                module: "novel";
            };
            isolated?: boolean;
            order?: {
                op: "work.order";
                work: string;
                unit: string;
                before?: string;
            };
        }) | undefined;
        historyIssue: string | undefined;
        journey: {
            done: number;
            total: number;
            complete: boolean;
            scenes: number;
            sideScenes: number;
            hold: string | undefined;
            reopened: boolean;
            current: string;
            destination: string | undefined;
            upcoming: string[];
            last: string | undefined;
            next: string;
            records: ({
                goal: string;
            } | {
                index: number;
                step: string;
                beat: string;
                change: string;
                parallel?: string | undefined;
                wait?: string | undefined;
                goal: string;
            })[];
        } | undefined;
        ok: boolean;
        production: (import("../project/historyReview.js").ProductionIssue | {
            beat: string;
            reason: string;
        })[];
        totalProduction: number;
        stale: string[];
        results: ((import("../services/registry.js").Verdict & {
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
        claims?: {
            total: number;
            items: {
                review: boolean;
                evidenceVersion?: string | undefined;
                decision?: import("../project/claims.js").Resolution;
                alternativeCount?: number | undefined;
                id: string;
                status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                citations: ({
                    field: "supports" | "counters";
                    index: number;
                    state: "linked";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "external";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "verified" | "stale";
                    passage: string;
                    current: string | undefined;
                })[];
                result: {
                    remaining?: number | undefined;
                    id: string;
                    title: string;
                    strength: "locked" | "guided" | "preferred" | "exploratory";
                    state: import("../project/anchors.js").AnchorState;
                    end: number;
                    evidence: string | undefined;
                    when: number | undefined;
                    blocked: boolean;
                } | undefined;
                alternatives: string[];
            }[];
        } | undefined;
        receipt?: {
            version: string;
            candidate: string;
            rules: string;
        } | undefined;
    };
    requireScene?: boolean | undefined;
    followPause?: string | undefined;
    catchUp?: boolean | undefined;
    reverted?: number | undefined;
    rebasedFrom?: {
        task: string;
        step: number;
        base: number;
    } | undefined;
    derivedFrom?: {
        step: number;
        base: number;
        task: string;
        checks: number;
        objective: string;
    } | undefined;
    objective: string;
    latestStep?: number | undefined;
    review: Partial<Record<"offstage" | "relations" | "effects", string>> | undefined;
    task: string;
    preflight: {
        from: number;
        to: number;
        events: number;
        offstage: number;
        progressed: number;
        idle: number;
        relations: number;
        untimed: number;
        effects: number;
        delivered: number;
        recordOnly: number;
        required: ("offstage" | "relations" | "effects")[];
        details: {
            evidence: {
                event: string;
                at: number;
                detail: string;
            }[];
            deliveries: {
                event: string;
                at: number;
                to: string;
                name: string;
                via: string;
            }[];
            recordOnly: string[];
            offstage: string[];
            progressed: string[];
            threads: {
                id: string;
                name: string;
                question: string | undefined;
                last: number | undefined;
                next: number | undefined;
                stakes: string | undefined;
            }[];
            outside: {
                id: string;
                name: string;
                lastSeen: number | undefined;
                goal: string;
            }[];
            moments: {
                id: string;
                at: number;
                actor?: string;
                title: string;
                status: string;
            }[];
            goals: {
                actor: string;
                id: string;
                at: number;
                until: number;
                name: string;
                target: string[];
            }[];
            signals: {
                actor: string;
                name: string;
                basis: {
                    source: string;
                    via: string;
                    delivered: number;
                    index: number;
                };
                summary: string;
            }[];
            promises: string[];
            untimed: {
                id: string;
                from: string;
                to: string;
                label: string;
                source: string;
                target: string;
            }[];
        };
    } | undefined;
};
export declare function verifySavedStep(db: Library, book: string, task: string, step: number): {
    status: string;
    verified: boolean;
};
export declare function historyRepair(issue: string): string;
export declare function preflightTask(db: Library, book: string, task: string, step: number, session?: string, call?: string): {
    consequences?: {
        read: {
            draft: string;
            consequences: boolean;
        };
        samples?: {
            target?: {
                op: string;
                event: string;
            } | undefined;
            field?: string | undefined;
            prior?: {
                key: string;
                value: string | number | boolean | null;
                from: number | undefined;
            } | undefined;
            previousValue?: string | number | boolean | null | undefined;
            recorded?: string[] | undefined;
            id: string | undefined;
            beat: string | undefined;
            event: string;
            at: number;
            step: string | undefined;
            ref: string | undefined;
            name: string | undefined;
            role: string;
            key: string | undefined;
            text: string | undefined;
            reason: string;
        }[] | undefined;
        next?: string | undefined;
        dependencies: number;
        reviewed?: number | undefined;
        reviewedRead?: {
            draft: string;
            consequences: boolean;
            reviewed: boolean;
        } | undefined;
        unlinkedActions?: number | undefined;
        actionHint?: string | undefined;
        entities: number;
        pending: number;
    } | undefined;
    from: number;
    to: number;
    events: number;
    offstage: number;
    progressed: number;
    idle: number;
    relations: number;
    untimed: number;
    effects: number;
    delivered: number;
    recordOnly: number;
    required: ("offstage" | "relations" | "effects")[];
    details: {
        evidence: {
            event: string;
            at: number;
            detail: string;
        }[];
        deliveries: {
            event: string;
            at: number;
            to: string;
            name: string;
            via: string;
        }[];
        recordOnly: string[];
        offstage: string[];
        progressed: string[];
        threads: {
            id: string;
            name: string;
            question: string | undefined;
            last: number | undefined;
            next: number | undefined;
            stakes: string | undefined;
        }[];
        outside: {
            id: string;
            name: string;
            lastSeen: number | undefined;
            goal: string;
        }[];
        moments: {
            id: string;
            at: number;
            actor?: string;
            title: string;
            status: string;
        }[];
        goals: {
            actor: string;
            id: string;
            at: number;
            until: number;
            name: string;
            target: string[];
        }[];
        signals: {
            actor: string;
            name: string;
            basis: {
                source: string;
                via: string;
                delivered: number;
                index: number;
            };
            summary: string;
        }[];
        promises: string[];
        untimed: {
            id: string;
            from: string;
            to: string;
            label: string;
            source: string;
            target: string;
        }[];
    };
    step: number;
    base: number;
    preflight: string;
};
export declare function submit(db: Library, book: string, task: string, step: number, pause?: string, input?: ReviewInput, agentSession?: string): {
    changes: {
        fields: string[];
        events: {
            id: string;
            status: string;
            issues: import("../engine/model.js").Issue[] | undefined;
        }[];
        passages: string[];
        totalPassages: number;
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
            title?: string | undefined;
            at: number;
            from: number;
            to: number;
        }[] | undefined;
        insertion?: {
            retained: number;
            inserted: number;
            appended: number;
            gaps: number;
            anchors: {
                from: number;
                to: number;
                was: number;
                now: number;
                passage: string;
                at?: number;
                title?: string;
            }[];
        } | undefined;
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
        entities?: string[] | undefined;
        totalEntities?: number | undefined;
        relations?: string[] | undefined;
        totalRelations?: number | undefined;
        gates?: {
            current: string[];
            confirm: string[];
        } | undefined;
        bindings?: {
            total: number;
            items: {
                legacyFields?: string[] | undefined;
                key: string;
                ref: string;
                field: string;
                change: string;
            }[];
            next: string;
        } | undefined;
        fieldReview: {
            items: {
                ref: string;
                field: string;
                similar: string;
                key: string | undefined;
            }[];
            hint: string;
        } | undefined;
    };
    historyChange?: {
        through: number;
        impact: {
            before: {
                count: number;
                events: string[];
                paths: {
                    from: string;
                    to: string;
                    type: "cause" | "observation";
                }[];
                passages: string[];
                beats: string[] | undefined;
                units: {
                    work: string;
                    unit: string;
                }[] | undefined;
                promises: string[];
                assets: string[];
            };
            after: {
                count: number;
                events: string[];
                paths: {
                    from: string;
                    to: string;
                    type: "cause" | "observation";
                }[];
                passages: string[];
                beats: string[] | undefined;
                units: {
                    work: string;
                    unit: string;
                }[] | undefined;
                promises: string[];
                assets: string[];
            };
        };
        count: number;
        events: string[];
        hint: string;
    } | undefined;
    preserveHistory?: boolean | undefined;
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
            layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
        }[];
        context: {
            key: string;
            from: string;
            to: string;
            layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                pageRange: string | undefined;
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
                pageRange: string | undefined;
            } | undefined;
            prose: boolean;
            proseChanges: {
                added: number;
                removed: number;
                revised: number;
                linked: number;
            } | undefined;
            event: boolean;
        }[];
    } | undefined;
    filmScenes?: {
        work: string;
        title: string;
        unit: string;
        number: number;
        written: boolean;
    }[] | undefined;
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
    }[] | undefined;
    timeline?: {
        warnings: {
            passage: string;
            position: number;
            at: number;
            delivered: number;
        }[];
        scenes: {
            event: string;
            at: number;
            detail: string;
            check?: number;
        }[];
        insertion?: {
            retained: number;
            inserted: number;
            appended: number;
            gaps: number;
            anchors: {
                from: number;
                to: number;
                was: number;
                now: number;
                passage: string;
                at?: number;
                title?: string;
            }[];
        } | undefined;
        groups: {
            checkDialogue?: {
                beat: string;
                count: number;
            };
            first: string;
            at: number;
            from: number;
            to: number;
            title: string;
            sourceAt?: number;
        }[];
    } | undefined;
    dialogueNotes?: {
        work: string;
        scene: string | undefined;
        unheard: string;
    }[] | undefined;
    writingTargets?: {
        title: string;
        work: string;
        unit: string;
        request: string;
        draft: {
            task: string;
            step: number;
        };
    }[] | undefined;
    confirmed?: {
        work: string;
        unit: string;
    }[] | undefined;
    research?: {
        volume: string;
        scene: string | undefined;
        info: ViewResearch;
    }[] | undefined;
    viewReviews?: {
        work: string;
        scene: string | undefined;
        action: "refresh" | "revise";
    }[] | undefined;
    followLabels?: {
        work: string;
        primary: boolean;
        title: string | undefined;
    }[] | undefined;
    journeyLabels?: {
        at: number | undefined;
        scene: string;
        actor: string | undefined;
        action: string;
        parallel: string | undefined;
    }[] | undefined;
    confirmation?: {
        changes: {
            id: string;
            title: string;
            fields: {
                label: string;
                before: string;
                after: string;
            }[];
        }[] | undefined;
        units: {
            title: string | undefined;
            number: number | undefined;
            work: string;
            unit: string;
        }[];
        token: string;
    } | undefined;
    hasClaims?: boolean | undefined;
    checkpoint?: {
        stage?: string | undefined;
        refs?: string[] | undefined;
        next?: string | undefined;
        open?: string[] | undefined;
        done?: string[] | undefined;
    } | undefined;
    scriptEnding?: {
        beat: string;
        at: number;
        review: boolean;
        last?: undefined;
        end?: undefined;
    } | {
        beat: string;
        at: number;
        last: {
            step: string;
            actor: string | undefined;
            kind: "action" | "dialogue" | "sound" | "environment";
            text: string;
        }[];
        end: string;
        review?: undefined;
    } | undefined;
    offstage?: {
        next: string;
        attention?: string | undefined;
        read: {
            draft: string;
            offstage: boolean;
        };
        moreMain?: number | undefined;
        main?: {
            event: string;
            at: number;
            status: string;
        }[] | undefined;
        details?: {
            names: {
                unit: string | undefined;
                row: number | undefined;
                person: string | undefined;
            }[];
            choices: {
                label?: string | undefined;
                result?: "success" | "failed" | "expired" | undefined;
                at: number | undefined;
                person: string | undefined;
                state: string;
            }[];
            recent: {
                at: number;
                status: string;
                title: string;
            }[];
            messages?: {
                beat: string | undefined;
                step: string | undefined;
                unit: string | undefined;
                row: number | undefined;
            }[] | undefined;
        } | undefined;
        nameReview?: {
            count: number;
            unit: string | undefined;
            row: number | undefined;
            hint: string;
        } | undefined;
        messageReview?: {
            hint: string;
            readManuscript?: {
                offset?: number | undefined;
                draft: string;
                scene: {
                    work: string;
                    unit: string | undefined;
                };
                manuscript: boolean;
            } | undefined;
            readLine?: {
                draft: string;
                script: boolean;
                beat: string | undefined;
                step: string | undefined;
            } | undefined;
            beat?: string | undefined;
            step?: string | undefined;
            unit?: string | undefined;
            row?: number | undefined;
            count: number;
        } | undefined;
        unconfigured: number;
        decisions?: {
            limits?: string[] | undefined;
            asked: number;
            selected: number;
            waiting: number;
            review: number;
            unavailable: number;
            conflict: number;
            invalidated: number;
            more: boolean;
        } | undefined;
        from: number;
        to: number;
        deliveries: number;
        open: number;
        actions: number;
        autonomous: number;
        routines: number;
        affected: number;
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
        newChapters?: number | undefined;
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
        changedThreads: number;
        usedThreads: number;
        recordedOnly: number;
        candidates: {
            id: string;
            name: string;
            last: number | undefined;
            next: number | undefined;
            question: string | undefined;
            stage: string | undefined;
            change: {
                at: number;
                event: string;
                effect: string;
                usedBy?: string;
            } | undefined;
            signal: {
                at: number;
                actor: string;
                via: string;
                source: string;
                index: number;
            } | undefined;
            stakes: string | undefined;
            summary: string | undefined;
        }[];
        successfulThreads: number;
        progressed: number;
        remaining: number;
        advanced: number;
        unlinked: number;
        events: {
            effect: string | undefined;
            usedBy: {
                moreKeys?: number | undefined;
                keys: string[];
                at: number;
                status: "success" | "failed" | "expired";
                id: string;
                actor?: string | undefined;
                via: "cause" | "observation";
            }[] | undefined;
            recordOnly: boolean;
            threads?: string[] | undefined;
            id: string;
            at: number;
            track: string;
            origin: string | undefined;
            status: "success" | "failed" | "expired";
        }[];
        check: boolean;
    } | undefined;
    production?: {
        remaining: number;
        changedRemaining: number;
        next: {
            brief?: {
                scene: import("../services/outputs.js").VisibleScene;
                instructions: string;
                format: string;
            } | undefined;
            work: string;
            unit: string;
            reason?: undefined;
        } | {
            work: string;
            unit: string;
            reason: string;
        } | undefined;
        omitted?: {
            beats: number;
            works: number;
            units: number;
        } | undefined;
        diff?: {
            losses?: number | undefined;
            changes: import("../project/productionChanges.js").ProductionChange[];
            total: number;
            omitted: number;
        } | undefined;
        totalBeats: number;
        beats: ({
            id: string;
            state: string;
        } | {
            state: string;
            stakes: string;
            sources: {
                id: string;
                at: number | undefined;
                status: string;
                effect: string | undefined;
                delivered: {
                    at: number;
                    to: string;
                    via: string;
                    index: number;
                }[] | undefined;
                usedBy: string;
                issue: string;
            }[];
            intent?: string | undefined;
            choice?: string | undefined;
            history?: {
                kind: "note" | "scene";
                act: string | undefined;
                order: number | undefined;
                state: string;
                gaps: string[];
            } | undefined;
            id: string;
            title: string | undefined;
            threads: string[];
            story: string;
        })[];
        works: {
            order?: string[] | undefined;
            style: string | undefined;
            seconds?: number | undefined;
            shots?: number | undefined;
            reader?: {
                before: number;
                after: number;
            } | undefined;
            id: string;
            title: string | undefined;
            module: string | undefined;
            total: number | undefined;
            written: number | undefined;
            ready: number | undefined;
        }[];
        units: {
            notes: string[] | undefined;
            style: string | undefined;
            gaps?: string[] | undefined;
            ready: boolean;
            draft?: boolean | undefined;
            written: boolean;
            number?: number | undefined;
            title?: string | undefined;
            work: string;
            unit: string;
        }[];
    } | undefined;
    suggestions?: {
        unit: string;
        work: string;
        title: string;
        rows: {
            link: {
                shot?: string | undefined;
                pick: number;
                row: number;
                quote: string;
            };
            at: number;
            via: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
            scope: "narrator" | "external" | "global" | undefined;
            source: string;
        }[];
    } | undefined;
    suggestedQuotes?: number | undefined;
    step: number;
    base: number;
    head: number;
    status: string;
    request: string | null;
    feedback: string | undefined;
    committed: number | undefined;
    next: string;
    validation: {
        follow: ((({
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            pov: string;
            view?: undefined;
            work: string;
        } | {
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            view: "narrator" | "external" | "global";
            pov?: undefined;
            work: string;
        }) & {
            total: number;
            remaining: number;
            backlog: number;
        }) & {
            volumes: (({
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                pov: string;
                view?: undefined;
                work: string;
            } | {
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                view: "narrator" | "external" | "global";
                pov?: undefined;
                work: string;
            }) & {
                total: number;
                remaining: number;
                backlog: number;
            })[];
            reviews?: number;
            repair?: {
                work: string;
                unit: string;
                beat: string;
            };
            blocked?: string;
            missing: string[];
            beat?: string;
            scene?: {
                title: string;
                at: number;
            };
            timeReview?: {
                work: string;
                context: boolean;
                steps: string[];
            }[];
            dialogueReview?: {
                work: string;
                pov: string;
                other: number;
                selected: number;
                needsReview: boolean;
            }[];
            speechReview?: {
                work: string;
                count: number;
                steps: string[];
            }[];
            unit?: string;
            plan?: {
                op: "work.plan";
                work?: string;
                unit: string;
                beats: string[];
                at: number;
                before?: string;
                pov?: string;
                view?: "external" | "narrator" | "global";
                picks: NonNullable<Unit["picks"]>;
                goal: string;
                stop: string;
            };
            next?: string;
            checkPerceptions?: {
                pov: string;
                unmarked: number;
                available: number;
            }[];
            profile?: {
                op: "work.profile";
                work: string;
                title: string;
                module: "novel";
            };
            isolated?: boolean;
            order?: {
                op: "work.order";
                work: string;
                unit: string;
                before?: string;
            };
        }) | undefined;
        journey: {
            done: number;
            total: number;
            complete: boolean;
            scenes: number;
            sideScenes: number;
            hold: string | undefined;
            reopened: boolean;
            current: string;
            destination: string | undefined;
            upcoming: string[];
            last: string | undefined;
            next: string;
            records: ({
                goal: string;
            } | {
                index: number;
                step: string;
                beat: string;
                change: string;
                parallel?: string | undefined;
                wait?: string | undefined;
                goal: string;
            })[];
        } | undefined;
        historyIssue: string | undefined;
        ok: boolean;
        stale: string[];
        results: ((import("../services/registry.js").Verdict & {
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
        production?: {
            beat?: string;
            work?: string;
            unit?: string;
            reason: string;
        }[] | undefined;
        totalProduction?: number | undefined;
        claims?: {
            total: number;
            items: {
                review: boolean;
                evidenceVersion?: string | undefined;
                decision?: import("../project/claims.js").Resolution;
                alternativeCount?: number | undefined;
                id: string;
                status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                citations: ({
                    field: "supports" | "counters";
                    index: number;
                    state: "linked";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "external";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "verified" | "stale";
                    passage: string;
                    current: string | undefined;
                })[];
                result: {
                    remaining?: number | undefined;
                    id: string;
                    title: string;
                    strength: "locked" | "guided" | "preferred" | "exploratory";
                    state: import("../project/anchors.js").AnchorState;
                    end: number;
                    evidence: string | undefined;
                    when: number | undefined;
                    blocked: boolean;
                } | undefined;
                alternatives: string[];
            }[];
        } | undefined;
        receipt?: {
            version: string;
            candidate: string;
            rules: string;
        } | undefined;
    } | {
        follow: ((({
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            pov: string;
            view?: undefined;
            work: string;
        } | {
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            view: "narrator" | "external" | "global";
            pov?: undefined;
            work: string;
        }) & {
            total: number;
            remaining: number;
            backlog: number;
        }) & {
            volumes: (({
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                pov: string;
                view?: undefined;
                work: string;
            } | {
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                view: "narrator" | "external" | "global";
                pov?: undefined;
                work: string;
            }) & {
                total: number;
                remaining: number;
                backlog: number;
            })[];
            reviews?: number;
            repair?: {
                work: string;
                unit: string;
                beat: string;
            };
            blocked?: string;
            missing: string[];
            beat?: string;
            scene?: {
                title: string;
                at: number;
            };
            timeReview?: {
                work: string;
                context: boolean;
                steps: string[];
            }[];
            dialogueReview?: {
                work: string;
                pov: string;
                other: number;
                selected: number;
                needsReview: boolean;
            }[];
            speechReview?: {
                work: string;
                count: number;
                steps: string[];
            }[];
            unit?: string;
            plan?: {
                op: "work.plan";
                work?: string;
                unit: string;
                beats: string[];
                at: number;
                before?: string;
                pov?: string;
                view?: "external" | "narrator" | "global";
                picks: NonNullable<Unit["picks"]>;
                goal: string;
                stop: string;
            };
            next?: string;
            checkPerceptions?: {
                pov: string;
                unmarked: number;
                available: number;
            }[];
            profile?: {
                op: "work.profile";
                work: string;
                title: string;
                module: "novel";
            };
            isolated?: boolean;
            order?: {
                op: "work.order";
                work: string;
                unit: string;
                before?: string;
            };
        }) | undefined;
        historyIssue: string | undefined;
        journey: {
            done: number;
            total: number;
            complete: boolean;
            scenes: number;
            sideScenes: number;
            hold: string | undefined;
            reopened: boolean;
            current: string;
            destination: string | undefined;
            upcoming: string[];
            last: string | undefined;
            next: string;
            records: ({
                goal: string;
            } | {
                index: number;
                step: string;
                beat: string;
                change: string;
                parallel?: string | undefined;
                wait?: string | undefined;
                goal: string;
            })[];
        } | undefined;
        ok: boolean;
        production: (import("../project/historyReview.js").ProductionIssue | {
            beat: string;
            reason: string;
        })[];
        totalProduction: number;
        stale: string[];
        results: ((import("../services/registry.js").Verdict & {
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
        claims?: {
            total: number;
            items: {
                review: boolean;
                evidenceVersion?: string | undefined;
                decision?: import("../project/claims.js").Resolution;
                alternativeCount?: number | undefined;
                id: string;
                status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                citations: ({
                    field: "supports" | "counters";
                    index: number;
                    state: "linked";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "external";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "verified" | "stale";
                    passage: string;
                    current: string | undefined;
                })[];
                result: {
                    remaining?: number | undefined;
                    id: string;
                    title: string;
                    strength: "locked" | "guided" | "preferred" | "exploratory";
                    state: import("../project/anchors.js").AnchorState;
                    end: number;
                    evidence: string | undefined;
                    when: number | undefined;
                    blocked: boolean;
                } | undefined;
                alternatives: string[];
            }[];
        } | undefined;
        receipt?: {
            version: string;
            candidate: string;
            rules: string;
        } | undefined;
    };
    requireScene?: boolean | undefined;
    followPause?: string | undefined;
    catchUp?: boolean | undefined;
    reverted?: number | undefined;
    rebasedFrom?: {
        task: string;
        step: number;
        base: number;
    } | undefined;
    derivedFrom?: {
        step: number;
        base: number;
        task: string;
        checks: number;
        objective: string;
    } | undefined;
    objective: string;
    latestStep?: number | undefined;
    review: Partial<Record<"offstage" | "relations" | "effects", string>> | undefined;
    preflightTicket?: string | undefined;
    task: string;
    acceptance: {
        submission: string;
        guidance: string;
        mandate?: {
            mode: "draft" | "review" | "read";
            source?: string | undefined;
            stop?: string | undefined;
            objective?: string | undefined;
            rounds?: number | undefined;
        } | undefined;
        paused?: boolean | undefined;
        open?: number | undefined;
        checked: number;
        passed: number;
        coverage: string;
        literaryJudgment: string;
        pendingReview: number;
        mode: "draft" | "review" | "read" | undefined;
        readOnly: boolean;
    };
    consequences: {
        read: {
            draft: string;
            consequences: boolean;
        };
        samples?: {
            target?: {
                op: string;
                event: string;
            } | undefined;
            field?: string | undefined;
            prior?: {
                key: string;
                value: string | number | boolean | null;
                from: number | undefined;
            } | undefined;
            previousValue?: string | number | boolean | null | undefined;
            recorded?: string[] | undefined;
            id: string | undefined;
            beat: string | undefined;
            event: string;
            at: number;
            step: string | undefined;
            ref: string | undefined;
            name: string | undefined;
            role: string;
            key: string | undefined;
            text: string | undefined;
            reason: string;
        }[] | undefined;
        next?: string | undefined;
        dependencies: number;
        reviewed?: number | undefined;
        reviewedRead?: {
            draft: string;
            consequences: boolean;
            reviewed: boolean;
        } | undefined;
        unlinkedActions?: number | undefined;
        actionHint?: string | undefined;
        entities: number;
        pending: number;
    } | undefined;
    preflight: {
        from: number;
        to: number;
        events: number;
        offstage: number;
        progressed: number;
        idle: number;
        relations: number;
        untimed: number;
        effects: number;
        delivered: number;
        recordOnly: number;
        required: ("offstage" | "relations" | "effects")[];
        details: {
            evidence: {
                event: string;
                at: number;
                detail: string;
            }[];
            deliveries: {
                event: string;
                at: number;
                to: string;
                name: string;
                via: string;
            }[];
            recordOnly: string[];
            offstage: string[];
            progressed: string[];
            threads: {
                id: string;
                name: string;
                question: string | undefined;
                last: number | undefined;
                next: number | undefined;
                stakes: string | undefined;
            }[];
            outside: {
                id: string;
                name: string;
                lastSeen: number | undefined;
                goal: string;
            }[];
            moments: {
                id: string;
                at: number;
                actor?: string;
                title: string;
                status: string;
            }[];
            goals: {
                actor: string;
                id: string;
                at: number;
                until: number;
                name: string;
                target: string[];
            }[];
            signals: {
                actor: string;
                name: string;
                basis: {
                    source: string;
                    via: string;
                    delivered: number;
                    index: number;
                };
                summary: string;
            }[];
            promises: string[];
            untimed: {
                id: string;
                from: string;
                to: string;
                label: string;
                source: string;
                target: string;
            }[];
        };
    } | undefined;
} | {
    preflightTicket: undefined;
    consequences: undefined;
    readOnly: boolean;
    next: string;
    acceptance: {
        mode: string;
        readOnly: boolean;
        submission: string;
        guidance: string;
        paused?: boolean | undefined;
        open?: number | undefined;
        checked: number;
        passed: number;
        coverage: string;
        literaryJudgment: string;
        pendingReview: number;
    };
    changes: {
        fields: string[];
        events: {
            id: string;
            status: string;
            issues: import("../engine/model.js").Issue[] | undefined;
        }[];
        passages: string[];
        totalPassages: number;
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
            title?: string | undefined;
            at: number;
            from: number;
            to: number;
        }[] | undefined;
        insertion?: {
            retained: number;
            inserted: number;
            appended: number;
            gaps: number;
            anchors: {
                from: number;
                to: number;
                was: number;
                now: number;
                passage: string;
                at?: number;
                title?: string;
            }[];
        } | undefined;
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
        entities?: string[] | undefined;
        totalEntities?: number | undefined;
        relations?: string[] | undefined;
        totalRelations?: number | undefined;
        gates?: {
            current: string[];
            confirm: string[];
        } | undefined;
        bindings?: {
            total: number;
            items: {
                legacyFields?: string[] | undefined;
                key: string;
                ref: string;
                field: string;
                change: string;
            }[];
            next: string;
        } | undefined;
        fieldReview: {
            items: {
                ref: string;
                field: string;
                similar: string;
                key: string | undefined;
            }[];
            hint: string;
        } | undefined;
    };
    historyChange?: {
        through: number;
        impact: {
            before: {
                count: number;
                events: string[];
                paths: {
                    from: string;
                    to: string;
                    type: "cause" | "observation";
                }[];
                passages: string[];
                beats: string[] | undefined;
                units: {
                    work: string;
                    unit: string;
                }[] | undefined;
                promises: string[];
                assets: string[];
            };
            after: {
                count: number;
                events: string[];
                paths: {
                    from: string;
                    to: string;
                    type: "cause" | "observation";
                }[];
                passages: string[];
                beats: string[] | undefined;
                units: {
                    work: string;
                    unit: string;
                }[] | undefined;
                promises: string[];
                assets: string[];
            };
        };
        count: number;
        events: string[];
        hint: string;
    } | undefined;
    preserveHistory?: boolean | undefined;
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
            layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
        }[];
        context: {
            key: string;
            from: string;
            to: string;
            layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                pageRange: string | undefined;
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
                pageRange: string | undefined;
            } | undefined;
            prose: boolean;
            proseChanges: {
                added: number;
                removed: number;
                revised: number;
                linked: number;
            } | undefined;
            event: boolean;
        }[];
    } | undefined;
    filmScenes?: {
        work: string;
        title: string;
        unit: string;
        number: number;
        written: boolean;
    }[] | undefined;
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
    }[] | undefined;
    timeline?: {
        warnings: {
            passage: string;
            position: number;
            at: number;
            delivered: number;
        }[];
        scenes: {
            event: string;
            at: number;
            detail: string;
            check?: number;
        }[];
        insertion?: {
            retained: number;
            inserted: number;
            appended: number;
            gaps: number;
            anchors: {
                from: number;
                to: number;
                was: number;
                now: number;
                passage: string;
                at?: number;
                title?: string;
            }[];
        } | undefined;
        groups: {
            checkDialogue?: {
                beat: string;
                count: number;
            };
            first: string;
            at: number;
            from: number;
            to: number;
            title: string;
            sourceAt?: number;
        }[];
    } | undefined;
    dialogueNotes?: {
        work: string;
        scene: string | undefined;
        unheard: string;
    }[] | undefined;
    writingTargets?: {
        title: string;
        work: string;
        unit: string;
        request: string;
        draft: {
            task: string;
            step: number;
        };
    }[] | undefined;
    confirmed?: {
        work: string;
        unit: string;
    }[] | undefined;
    research?: {
        volume: string;
        scene: string | undefined;
        info: ViewResearch;
    }[] | undefined;
    viewReviews?: {
        work: string;
        scene: string | undefined;
        action: "refresh" | "revise";
    }[] | undefined;
    followLabels?: {
        work: string;
        primary: boolean;
        title: string | undefined;
    }[] | undefined;
    journeyLabels?: {
        at: number | undefined;
        scene: string;
        actor: string | undefined;
        action: string;
        parallel: string | undefined;
    }[] | undefined;
    confirmation?: {
        changes: {
            id: string;
            title: string;
            fields: {
                label: string;
                before: string;
                after: string;
            }[];
        }[] | undefined;
        units: {
            title: string | undefined;
            number: number | undefined;
            work: string;
            unit: string;
        }[];
        token: string;
    } | undefined;
    hasClaims?: boolean | undefined;
    checkpoint?: {
        stage?: string | undefined;
        refs?: string[] | undefined;
        next?: string | undefined;
        open?: string[] | undefined;
        done?: string[] | undefined;
    } | undefined;
    scriptEnding?: {
        beat: string;
        at: number;
        review: boolean;
        last?: undefined;
        end?: undefined;
    } | {
        beat: string;
        at: number;
        last: {
            step: string;
            actor: string | undefined;
            kind: "action" | "dialogue" | "sound" | "environment";
            text: string;
        }[];
        end: string;
        review?: undefined;
    } | undefined;
    offstage?: {
        next: string;
        attention?: string | undefined;
        read: {
            draft: string;
            offstage: boolean;
        };
        moreMain?: number | undefined;
        main?: {
            event: string;
            at: number;
            status: string;
        }[] | undefined;
        details?: {
            names: {
                unit: string | undefined;
                row: number | undefined;
                person: string | undefined;
            }[];
            choices: {
                label?: string | undefined;
                result?: "success" | "failed" | "expired" | undefined;
                at: number | undefined;
                person: string | undefined;
                state: string;
            }[];
            recent: {
                at: number;
                status: string;
                title: string;
            }[];
            messages?: {
                beat: string | undefined;
                step: string | undefined;
                unit: string | undefined;
                row: number | undefined;
            }[] | undefined;
        } | undefined;
        nameReview?: {
            count: number;
            unit: string | undefined;
            row: number | undefined;
            hint: string;
        } | undefined;
        messageReview?: {
            hint: string;
            readManuscript?: {
                offset?: number | undefined;
                draft: string;
                scene: {
                    work: string;
                    unit: string | undefined;
                };
                manuscript: boolean;
            } | undefined;
            readLine?: {
                draft: string;
                script: boolean;
                beat: string | undefined;
                step: string | undefined;
            } | undefined;
            beat?: string | undefined;
            step?: string | undefined;
            unit?: string | undefined;
            row?: number | undefined;
            count: number;
        } | undefined;
        unconfigured: number;
        decisions?: {
            limits?: string[] | undefined;
            asked: number;
            selected: number;
            waiting: number;
            review: number;
            unavailable: number;
            conflict: number;
            invalidated: number;
            more: boolean;
        } | undefined;
        from: number;
        to: number;
        deliveries: number;
        open: number;
        actions: number;
        autonomous: number;
        routines: number;
        affected: number;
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
        newChapters?: number | undefined;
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
        changedThreads: number;
        usedThreads: number;
        recordedOnly: number;
        candidates: {
            id: string;
            name: string;
            last: number | undefined;
            next: number | undefined;
            question: string | undefined;
            stage: string | undefined;
            change: {
                at: number;
                event: string;
                effect: string;
                usedBy?: string;
            } | undefined;
            signal: {
                at: number;
                actor: string;
                via: string;
                source: string;
                index: number;
            } | undefined;
            stakes: string | undefined;
            summary: string | undefined;
        }[];
        successfulThreads: number;
        progressed: number;
        remaining: number;
        advanced: number;
        unlinked: number;
        events: {
            effect: string | undefined;
            usedBy: {
                moreKeys?: number | undefined;
                keys: string[];
                at: number;
                status: "success" | "failed" | "expired";
                id: string;
                actor?: string | undefined;
                via: "cause" | "observation";
            }[] | undefined;
            recordOnly: boolean;
            threads?: string[] | undefined;
            id: string;
            at: number;
            track: string;
            origin: string | undefined;
            status: "success" | "failed" | "expired";
        }[];
        check: boolean;
    } | undefined;
    production?: {
        remaining: number;
        changedRemaining: number;
        next: {
            brief?: {
                scene: import("../services/outputs.js").VisibleScene;
                instructions: string;
                format: string;
            } | undefined;
            work: string;
            unit: string;
            reason?: undefined;
        } | {
            work: string;
            unit: string;
            reason: string;
        } | undefined;
        omitted?: {
            beats: number;
            works: number;
            units: number;
        } | undefined;
        diff?: {
            losses?: number | undefined;
            changes: import("../project/productionChanges.js").ProductionChange[];
            total: number;
            omitted: number;
        } | undefined;
        totalBeats: number;
        beats: ({
            id: string;
            state: string;
        } | {
            state: string;
            stakes: string;
            sources: {
                id: string;
                at: number | undefined;
                status: string;
                effect: string | undefined;
                delivered: {
                    at: number;
                    to: string;
                    via: string;
                    index: number;
                }[] | undefined;
                usedBy: string;
                issue: string;
            }[];
            intent?: string | undefined;
            choice?: string | undefined;
            history?: {
                kind: "note" | "scene";
                act: string | undefined;
                order: number | undefined;
                state: string;
                gaps: string[];
            } | undefined;
            id: string;
            title: string | undefined;
            threads: string[];
            story: string;
        })[];
        works: {
            order?: string[] | undefined;
            style: string | undefined;
            seconds?: number | undefined;
            shots?: number | undefined;
            reader?: {
                before: number;
                after: number;
            } | undefined;
            id: string;
            title: string | undefined;
            module: string | undefined;
            total: number | undefined;
            written: number | undefined;
            ready: number | undefined;
        }[];
        units: {
            notes: string[] | undefined;
            style: string | undefined;
            gaps?: string[] | undefined;
            ready: boolean;
            draft?: boolean | undefined;
            written: boolean;
            number?: number | undefined;
            title?: string | undefined;
            work: string;
            unit: string;
        }[];
    } | undefined;
    suggestions?: {
        unit: string;
        work: string;
        title: string;
        rows: {
            link: {
                shot?: string | undefined;
                pick: number;
                row: number;
                quote: string;
            };
            at: number;
            via: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
            scope: "narrator" | "external" | "global" | undefined;
            source: string;
        }[];
    } | undefined;
    suggestedQuotes?: number | undefined;
    step: number;
    base: number;
    head: number;
    status: string;
    request: string | null;
    feedback: string | undefined;
    committed: number | undefined;
    validation: {
        follow: ((({
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            pov: string;
            view?: undefined;
            work: string;
        } | {
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            view: "narrator" | "external" | "global";
            pov?: undefined;
            work: string;
        }) & {
            total: number;
            remaining: number;
            backlog: number;
        }) & {
            volumes: (({
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                pov: string;
                view?: undefined;
                work: string;
            } | {
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                view: "narrator" | "external" | "global";
                pov?: undefined;
                work: string;
            }) & {
                total: number;
                remaining: number;
                backlog: number;
            })[];
            reviews?: number;
            repair?: {
                work: string;
                unit: string;
                beat: string;
            };
            blocked?: string;
            missing: string[];
            beat?: string;
            scene?: {
                title: string;
                at: number;
            };
            timeReview?: {
                work: string;
                context: boolean;
                steps: string[];
            }[];
            dialogueReview?: {
                work: string;
                pov: string;
                other: number;
                selected: number;
                needsReview: boolean;
            }[];
            speechReview?: {
                work: string;
                count: number;
                steps: string[];
            }[];
            unit?: string;
            plan?: {
                op: "work.plan";
                work?: string;
                unit: string;
                beats: string[];
                at: number;
                before?: string;
                pov?: string;
                view?: "external" | "narrator" | "global";
                picks: NonNullable<Unit["picks"]>;
                goal: string;
                stop: string;
            };
            next?: string;
            checkPerceptions?: {
                pov: string;
                unmarked: number;
                available: number;
            }[];
            profile?: {
                op: "work.profile";
                work: string;
                title: string;
                module: "novel";
            };
            isolated?: boolean;
            order?: {
                op: "work.order";
                work: string;
                unit: string;
                before?: string;
            };
        }) | undefined;
        journey: {
            done: number;
            total: number;
            complete: boolean;
            scenes: number;
            sideScenes: number;
            hold: string | undefined;
            reopened: boolean;
            current: string;
            destination: string | undefined;
            upcoming: string[];
            last: string | undefined;
            next: string;
            records: ({
                goal: string;
            } | {
                index: number;
                step: string;
                beat: string;
                change: string;
                parallel?: string | undefined;
                wait?: string | undefined;
                goal: string;
            })[];
        } | undefined;
        historyIssue: string | undefined;
        ok: boolean;
        stale: string[];
        results: ((import("../services/registry.js").Verdict & {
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
        production?: {
            beat?: string;
            work?: string;
            unit?: string;
            reason: string;
        }[] | undefined;
        totalProduction?: number | undefined;
        claims?: {
            total: number;
            items: {
                review: boolean;
                evidenceVersion?: string | undefined;
                decision?: import("../project/claims.js").Resolution;
                alternativeCount?: number | undefined;
                id: string;
                status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                citations: ({
                    field: "supports" | "counters";
                    index: number;
                    state: "linked";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "external";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "verified" | "stale";
                    passage: string;
                    current: string | undefined;
                })[];
                result: {
                    remaining?: number | undefined;
                    id: string;
                    title: string;
                    strength: "locked" | "guided" | "preferred" | "exploratory";
                    state: import("../project/anchors.js").AnchorState;
                    end: number;
                    evidence: string | undefined;
                    when: number | undefined;
                    blocked: boolean;
                } | undefined;
                alternatives: string[];
            }[];
        } | undefined;
        receipt?: {
            version: string;
            candidate: string;
            rules: string;
        } | undefined;
    } | {
        follow: ((({
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            pov: string;
            view?: undefined;
            work: string;
        } | {
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            view: "narrator" | "external" | "global";
            pov?: undefined;
            work: string;
        }) & {
            total: number;
            remaining: number;
            backlog: number;
        }) & {
            volumes: (({
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                pov: string;
                view?: undefined;
                work: string;
            } | {
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                view: "narrator" | "external" | "global";
                pov?: undefined;
                work: string;
            }) & {
                total: number;
                remaining: number;
                backlog: number;
            })[];
            reviews?: number;
            repair?: {
                work: string;
                unit: string;
                beat: string;
            };
            blocked?: string;
            missing: string[];
            beat?: string;
            scene?: {
                title: string;
                at: number;
            };
            timeReview?: {
                work: string;
                context: boolean;
                steps: string[];
            }[];
            dialogueReview?: {
                work: string;
                pov: string;
                other: number;
                selected: number;
                needsReview: boolean;
            }[];
            speechReview?: {
                work: string;
                count: number;
                steps: string[];
            }[];
            unit?: string;
            plan?: {
                op: "work.plan";
                work?: string;
                unit: string;
                beats: string[];
                at: number;
                before?: string;
                pov?: string;
                view?: "external" | "narrator" | "global";
                picks: NonNullable<Unit["picks"]>;
                goal: string;
                stop: string;
            };
            next?: string;
            checkPerceptions?: {
                pov: string;
                unmarked: number;
                available: number;
            }[];
            profile?: {
                op: "work.profile";
                work: string;
                title: string;
                module: "novel";
            };
            isolated?: boolean;
            order?: {
                op: "work.order";
                work: string;
                unit: string;
                before?: string;
            };
        }) | undefined;
        historyIssue: string | undefined;
        journey: {
            done: number;
            total: number;
            complete: boolean;
            scenes: number;
            sideScenes: number;
            hold: string | undefined;
            reopened: boolean;
            current: string;
            destination: string | undefined;
            upcoming: string[];
            last: string | undefined;
            next: string;
            records: ({
                goal: string;
            } | {
                index: number;
                step: string;
                beat: string;
                change: string;
                parallel?: string | undefined;
                wait?: string | undefined;
                goal: string;
            })[];
        } | undefined;
        ok: boolean;
        production: (import("../project/historyReview.js").ProductionIssue | {
            beat: string;
            reason: string;
        })[];
        totalProduction: number;
        stale: string[];
        results: ((import("../services/registry.js").Verdict & {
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
        claims?: {
            total: number;
            items: {
                review: boolean;
                evidenceVersion?: string | undefined;
                decision?: import("../project/claims.js").Resolution;
                alternativeCount?: number | undefined;
                id: string;
                status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                citations: ({
                    field: "supports" | "counters";
                    index: number;
                    state: "linked";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "external";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "verified" | "stale";
                    passage: string;
                    current: string | undefined;
                })[];
                result: {
                    remaining?: number | undefined;
                    id: string;
                    title: string;
                    strength: "locked" | "guided" | "preferred" | "exploratory";
                    state: import("../project/anchors.js").AnchorState;
                    end: number;
                    evidence: string | undefined;
                    when: number | undefined;
                    blocked: boolean;
                } | undefined;
                alternatives: string[];
            }[];
        } | undefined;
        receipt?: {
            version: string;
            candidate: string;
            rules: string;
        } | undefined;
    };
    requireScene?: boolean | undefined;
    followPause?: string | undefined;
    catchUp?: boolean | undefined;
    reverted?: number | undefined;
    rebasedFrom?: {
        task: string;
        step: number;
        base: number;
    } | undefined;
    derivedFrom?: {
        step: number;
        base: number;
        task: string;
        checks: number;
        objective: string;
    } | undefined;
    objective: string;
    latestStep?: number | undefined;
    review: Partial<Record<"offstage" | "relations" | "effects", string>> | undefined;
    task: string;
    preflight: {
        from: number;
        to: number;
        events: number;
        offstage: number;
        progressed: number;
        idle: number;
        relations: number;
        untimed: number;
        effects: number;
        delivered: number;
        recordOnly: number;
        required: ("offstage" | "relations" | "effects")[];
        details: {
            evidence: {
                event: string;
                at: number;
                detail: string;
            }[];
            deliveries: {
                event: string;
                at: number;
                to: string;
                name: string;
                via: string;
            }[];
            recordOnly: string[];
            offstage: string[];
            progressed: string[];
            threads: {
                id: string;
                name: string;
                question: string | undefined;
                last: number | undefined;
                next: number | undefined;
                stakes: string | undefined;
            }[];
            outside: {
                id: string;
                name: string;
                lastSeen: number | undefined;
                goal: string;
            }[];
            moments: {
                id: string;
                at: number;
                actor?: string;
                title: string;
                status: string;
            }[];
            goals: {
                actor: string;
                id: string;
                at: number;
                until: number;
                name: string;
                target: string[];
            }[];
            signals: {
                actor: string;
                name: string;
                basis: {
                    source: string;
                    via: string;
                    delivered: number;
                    index: number;
                };
                summary: string;
            }[];
            promises: string[];
            untimed: {
                id: string;
                from: string;
                to: string;
                label: string;
                source: string;
                target: string;
            }[];
        };
    } | undefined;
} | {
    status: string;
    next: string;
    reviewError: string;
    changes: {
        fields: string[];
        events: {
            id: string;
            status: string;
            issues: import("../engine/model.js").Issue[] | undefined;
        }[];
        passages: string[];
        totalPassages: number;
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
            title?: string | undefined;
            at: number;
            from: number;
            to: number;
        }[] | undefined;
        insertion?: {
            retained: number;
            inserted: number;
            appended: number;
            gaps: number;
            anchors: {
                from: number;
                to: number;
                was: number;
                now: number;
                passage: string;
                at?: number;
                title?: string;
            }[];
        } | undefined;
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
        entities?: string[] | undefined;
        totalEntities?: number | undefined;
        relations?: string[] | undefined;
        totalRelations?: number | undefined;
        gates?: {
            current: string[];
            confirm: string[];
        } | undefined;
        bindings?: {
            total: number;
            items: {
                legacyFields?: string[] | undefined;
                key: string;
                ref: string;
                field: string;
                change: string;
            }[];
            next: string;
        } | undefined;
        fieldReview: {
            items: {
                ref: string;
                field: string;
                similar: string;
                key: string | undefined;
            }[];
            hint: string;
        } | undefined;
    };
    historyChange?: {
        through: number;
        impact: {
            before: {
                count: number;
                events: string[];
                paths: {
                    from: string;
                    to: string;
                    type: "cause" | "observation";
                }[];
                passages: string[];
                beats: string[] | undefined;
                units: {
                    work: string;
                    unit: string;
                }[] | undefined;
                promises: string[];
                assets: string[];
            };
            after: {
                count: number;
                events: string[];
                paths: {
                    from: string;
                    to: string;
                    type: "cause" | "observation";
                }[];
                passages: string[];
                beats: string[] | undefined;
                units: {
                    work: string;
                    unit: string;
                }[] | undefined;
                promises: string[];
                assets: string[];
            };
        };
        count: number;
        events: string[];
        hint: string;
    } | undefined;
    preserveHistory?: boolean | undefined;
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
            layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
        }[];
        context: {
            key: string;
            from: string;
            to: string;
            layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                pageRange: string | undefined;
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
                pageRange: string | undefined;
            } | undefined;
            prose: boolean;
            proseChanges: {
                added: number;
                removed: number;
                revised: number;
                linked: number;
            } | undefined;
            event: boolean;
        }[];
    } | undefined;
    filmScenes?: {
        work: string;
        title: string;
        unit: string;
        number: number;
        written: boolean;
    }[] | undefined;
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
    }[] | undefined;
    timeline?: {
        warnings: {
            passage: string;
            position: number;
            at: number;
            delivered: number;
        }[];
        scenes: {
            event: string;
            at: number;
            detail: string;
            check?: number;
        }[];
        insertion?: {
            retained: number;
            inserted: number;
            appended: number;
            gaps: number;
            anchors: {
                from: number;
                to: number;
                was: number;
                now: number;
                passage: string;
                at?: number;
                title?: string;
            }[];
        } | undefined;
        groups: {
            checkDialogue?: {
                beat: string;
                count: number;
            };
            first: string;
            at: number;
            from: number;
            to: number;
            title: string;
            sourceAt?: number;
        }[];
    } | undefined;
    dialogueNotes?: {
        work: string;
        scene: string | undefined;
        unheard: string;
    }[] | undefined;
    writingTargets?: {
        title: string;
        work: string;
        unit: string;
        request: string;
        draft: {
            task: string;
            step: number;
        };
    }[] | undefined;
    confirmed?: {
        work: string;
        unit: string;
    }[] | undefined;
    research?: {
        volume: string;
        scene: string | undefined;
        info: ViewResearch;
    }[] | undefined;
    viewReviews?: {
        work: string;
        scene: string | undefined;
        action: "refresh" | "revise";
    }[] | undefined;
    followLabels?: {
        work: string;
        primary: boolean;
        title: string | undefined;
    }[] | undefined;
    journeyLabels?: {
        at: number | undefined;
        scene: string;
        actor: string | undefined;
        action: string;
        parallel: string | undefined;
    }[] | undefined;
    confirmation?: {
        changes: {
            id: string;
            title: string;
            fields: {
                label: string;
                before: string;
                after: string;
            }[];
        }[] | undefined;
        units: {
            title: string | undefined;
            number: number | undefined;
            work: string;
            unit: string;
        }[];
        token: string;
    } | undefined;
    hasClaims?: boolean | undefined;
    checkpoint?: {
        stage?: string | undefined;
        refs?: string[] | undefined;
        next?: string | undefined;
        open?: string[] | undefined;
        done?: string[] | undefined;
    } | undefined;
    scriptEnding?: {
        beat: string;
        at: number;
        review: boolean;
        last?: undefined;
        end?: undefined;
    } | {
        beat: string;
        at: number;
        last: {
            step: string;
            actor: string | undefined;
            kind: "action" | "dialogue" | "sound" | "environment";
            text: string;
        }[];
        end: string;
        review?: undefined;
    } | undefined;
    offstage?: {
        next: string;
        attention?: string | undefined;
        read: {
            draft: string;
            offstage: boolean;
        };
        moreMain?: number | undefined;
        main?: {
            event: string;
            at: number;
            status: string;
        }[] | undefined;
        details?: {
            names: {
                unit: string | undefined;
                row: number | undefined;
                person: string | undefined;
            }[];
            choices: {
                label?: string | undefined;
                result?: "success" | "failed" | "expired" | undefined;
                at: number | undefined;
                person: string | undefined;
                state: string;
            }[];
            recent: {
                at: number;
                status: string;
                title: string;
            }[];
            messages?: {
                beat: string | undefined;
                step: string | undefined;
                unit: string | undefined;
                row: number | undefined;
            }[] | undefined;
        } | undefined;
        nameReview?: {
            count: number;
            unit: string | undefined;
            row: number | undefined;
            hint: string;
        } | undefined;
        messageReview?: {
            hint: string;
            readManuscript?: {
                offset?: number | undefined;
                draft: string;
                scene: {
                    work: string;
                    unit: string | undefined;
                };
                manuscript: boolean;
            } | undefined;
            readLine?: {
                draft: string;
                script: boolean;
                beat: string | undefined;
                step: string | undefined;
            } | undefined;
            beat?: string | undefined;
            step?: string | undefined;
            unit?: string | undefined;
            row?: number | undefined;
            count: number;
        } | undefined;
        unconfigured: number;
        decisions?: {
            limits?: string[] | undefined;
            asked: number;
            selected: number;
            waiting: number;
            review: number;
            unavailable: number;
            conflict: number;
            invalidated: number;
            more: boolean;
        } | undefined;
        from: number;
        to: number;
        deliveries: number;
        open: number;
        actions: number;
        autonomous: number;
        routines: number;
        affected: number;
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
        newChapters?: number | undefined;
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
        changedThreads: number;
        usedThreads: number;
        recordedOnly: number;
        candidates: {
            id: string;
            name: string;
            last: number | undefined;
            next: number | undefined;
            question: string | undefined;
            stage: string | undefined;
            change: {
                at: number;
                event: string;
                effect: string;
                usedBy?: string;
            } | undefined;
            signal: {
                at: number;
                actor: string;
                via: string;
                source: string;
                index: number;
            } | undefined;
            stakes: string | undefined;
            summary: string | undefined;
        }[];
        successfulThreads: number;
        progressed: number;
        remaining: number;
        advanced: number;
        unlinked: number;
        events: {
            effect: string | undefined;
            usedBy: {
                moreKeys?: number | undefined;
                keys: string[];
                at: number;
                status: "success" | "failed" | "expired";
                id: string;
                actor?: string | undefined;
                via: "cause" | "observation";
            }[] | undefined;
            recordOnly: boolean;
            threads?: string[] | undefined;
            id: string;
            at: number;
            track: string;
            origin: string | undefined;
            status: "success" | "failed" | "expired";
        }[];
        check: boolean;
    } | undefined;
    production?: {
        remaining: number;
        changedRemaining: number;
        next: {
            brief?: {
                scene: import("../services/outputs.js").VisibleScene;
                instructions: string;
                format: string;
            } | undefined;
            work: string;
            unit: string;
            reason?: undefined;
        } | {
            work: string;
            unit: string;
            reason: string;
        } | undefined;
        omitted?: {
            beats: number;
            works: number;
            units: number;
        } | undefined;
        diff?: {
            losses?: number | undefined;
            changes: import("../project/productionChanges.js").ProductionChange[];
            total: number;
            omitted: number;
        } | undefined;
        totalBeats: number;
        beats: ({
            id: string;
            state: string;
        } | {
            state: string;
            stakes: string;
            sources: {
                id: string;
                at: number | undefined;
                status: string;
                effect: string | undefined;
                delivered: {
                    at: number;
                    to: string;
                    via: string;
                    index: number;
                }[] | undefined;
                usedBy: string;
                issue: string;
            }[];
            intent?: string | undefined;
            choice?: string | undefined;
            history?: {
                kind: "note" | "scene";
                act: string | undefined;
                order: number | undefined;
                state: string;
                gaps: string[];
            } | undefined;
            id: string;
            title: string | undefined;
            threads: string[];
            story: string;
        })[];
        works: {
            order?: string[] | undefined;
            style: string | undefined;
            seconds?: number | undefined;
            shots?: number | undefined;
            reader?: {
                before: number;
                after: number;
            } | undefined;
            id: string;
            title: string | undefined;
            module: string | undefined;
            total: number | undefined;
            written: number | undefined;
            ready: number | undefined;
        }[];
        units: {
            notes: string[] | undefined;
            style: string | undefined;
            gaps?: string[] | undefined;
            ready: boolean;
            draft?: boolean | undefined;
            written: boolean;
            number?: number | undefined;
            title?: string | undefined;
            work: string;
            unit: string;
        }[];
    } | undefined;
    suggestions?: {
        unit: string;
        work: string;
        title: string;
        rows: {
            link: {
                shot?: string | undefined;
                pick: number;
                row: number;
                quote: string;
            };
            at: number;
            via: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
            scope: "narrator" | "external" | "global" | undefined;
            source: string;
        }[];
    } | undefined;
    suggestedQuotes?: number | undefined;
    step: number;
    base: number;
    head: number;
    request: string | null;
    feedback: string | undefined;
    committed: number | undefined;
    validation: {
        follow: ((({
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            pov: string;
            view?: undefined;
            work: string;
        } | {
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            view: "narrator" | "external" | "global";
            pov?: undefined;
            work: string;
        }) & {
            total: number;
            remaining: number;
            backlog: number;
        }) & {
            volumes: (({
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                pov: string;
                view?: undefined;
                work: string;
            } | {
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                view: "narrator" | "external" | "global";
                pov?: undefined;
                work: string;
            }) & {
                total: number;
                remaining: number;
                backlog: number;
            })[];
            reviews?: number;
            repair?: {
                work: string;
                unit: string;
                beat: string;
            };
            blocked?: string;
            missing: string[];
            beat?: string;
            scene?: {
                title: string;
                at: number;
            };
            timeReview?: {
                work: string;
                context: boolean;
                steps: string[];
            }[];
            dialogueReview?: {
                work: string;
                pov: string;
                other: number;
                selected: number;
                needsReview: boolean;
            }[];
            speechReview?: {
                work: string;
                count: number;
                steps: string[];
            }[];
            unit?: string;
            plan?: {
                op: "work.plan";
                work?: string;
                unit: string;
                beats: string[];
                at: number;
                before?: string;
                pov?: string;
                view?: "external" | "narrator" | "global";
                picks: NonNullable<Unit["picks"]>;
                goal: string;
                stop: string;
            };
            next?: string;
            checkPerceptions?: {
                pov: string;
                unmarked: number;
                available: number;
            }[];
            profile?: {
                op: "work.profile";
                work: string;
                title: string;
                module: "novel";
            };
            isolated?: boolean;
            order?: {
                op: "work.order";
                work: string;
                unit: string;
                before?: string;
            };
        }) | undefined;
        journey: {
            done: number;
            total: number;
            complete: boolean;
            scenes: number;
            sideScenes: number;
            hold: string | undefined;
            reopened: boolean;
            current: string;
            destination: string | undefined;
            upcoming: string[];
            last: string | undefined;
            next: string;
            records: ({
                goal: string;
            } | {
                index: number;
                step: string;
                beat: string;
                change: string;
                parallel?: string | undefined;
                wait?: string | undefined;
                goal: string;
            })[];
        } | undefined;
        historyIssue: string | undefined;
        ok: boolean;
        stale: string[];
        results: ((import("../services/registry.js").Verdict & {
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
        production?: {
            beat?: string;
            work?: string;
            unit?: string;
            reason: string;
        }[] | undefined;
        totalProduction?: number | undefined;
        claims?: {
            total: number;
            items: {
                review: boolean;
                evidenceVersion?: string | undefined;
                decision?: import("../project/claims.js").Resolution;
                alternativeCount?: number | undefined;
                id: string;
                status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                citations: ({
                    field: "supports" | "counters";
                    index: number;
                    state: "linked";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "external";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "verified" | "stale";
                    passage: string;
                    current: string | undefined;
                })[];
                result: {
                    remaining?: number | undefined;
                    id: string;
                    title: string;
                    strength: "locked" | "guided" | "preferred" | "exploratory";
                    state: import("../project/anchors.js").AnchorState;
                    end: number;
                    evidence: string | undefined;
                    when: number | undefined;
                    blocked: boolean;
                } | undefined;
                alternatives: string[];
            }[];
        } | undefined;
        receipt?: {
            version: string;
            candidate: string;
            rules: string;
        } | undefined;
    } | {
        follow: ((({
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            pov: string;
            view?: undefined;
            work: string;
        } | {
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            view: "narrator" | "external" | "global";
            pov?: undefined;
            work: string;
        }) & {
            total: number;
            remaining: number;
            backlog: number;
        }) & {
            volumes: (({
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                pov: string;
                view?: undefined;
                work: string;
            } | {
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                view: "narrator" | "external" | "global";
                pov?: undefined;
                work: string;
            }) & {
                total: number;
                remaining: number;
                backlog: number;
            })[];
            reviews?: number;
            repair?: {
                work: string;
                unit: string;
                beat: string;
            };
            blocked?: string;
            missing: string[];
            beat?: string;
            scene?: {
                title: string;
                at: number;
            };
            timeReview?: {
                work: string;
                context: boolean;
                steps: string[];
            }[];
            dialogueReview?: {
                work: string;
                pov: string;
                other: number;
                selected: number;
                needsReview: boolean;
            }[];
            speechReview?: {
                work: string;
                count: number;
                steps: string[];
            }[];
            unit?: string;
            plan?: {
                op: "work.plan";
                work?: string;
                unit: string;
                beats: string[];
                at: number;
                before?: string;
                pov?: string;
                view?: "external" | "narrator" | "global";
                picks: NonNullable<Unit["picks"]>;
                goal: string;
                stop: string;
            };
            next?: string;
            checkPerceptions?: {
                pov: string;
                unmarked: number;
                available: number;
            }[];
            profile?: {
                op: "work.profile";
                work: string;
                title: string;
                module: "novel";
            };
            isolated?: boolean;
            order?: {
                op: "work.order";
                work: string;
                unit: string;
                before?: string;
            };
        }) | undefined;
        historyIssue: string | undefined;
        journey: {
            done: number;
            total: number;
            complete: boolean;
            scenes: number;
            sideScenes: number;
            hold: string | undefined;
            reopened: boolean;
            current: string;
            destination: string | undefined;
            upcoming: string[];
            last: string | undefined;
            next: string;
            records: ({
                goal: string;
            } | {
                index: number;
                step: string;
                beat: string;
                change: string;
                parallel?: string | undefined;
                wait?: string | undefined;
                goal: string;
            })[];
        } | undefined;
        ok: boolean;
        production: (import("../project/historyReview.js").ProductionIssue | {
            beat: string;
            reason: string;
        })[];
        totalProduction: number;
        stale: string[];
        results: ((import("../services/registry.js").Verdict & {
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
        claims?: {
            total: number;
            items: {
                review: boolean;
                evidenceVersion?: string | undefined;
                decision?: import("../project/claims.js").Resolution;
                alternativeCount?: number | undefined;
                id: string;
                status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                citations: ({
                    field: "supports" | "counters";
                    index: number;
                    state: "linked";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "external";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "verified" | "stale";
                    passage: string;
                    current: string | undefined;
                })[];
                result: {
                    remaining?: number | undefined;
                    id: string;
                    title: string;
                    strength: "locked" | "guided" | "preferred" | "exploratory";
                    state: import("../project/anchors.js").AnchorState;
                    end: number;
                    evidence: string | undefined;
                    when: number | undefined;
                    blocked: boolean;
                } | undefined;
                alternatives: string[];
            }[];
        } | undefined;
        receipt?: {
            version: string;
            candidate: string;
            rules: string;
        } | undefined;
    };
    requireScene?: boolean | undefined;
    followPause?: string | undefined;
    catchUp?: boolean | undefined;
    reverted?: number | undefined;
    rebasedFrom?: {
        task: string;
        step: number;
        base: number;
    } | undefined;
    derivedFrom?: {
        step: number;
        base: number;
        task: string;
        checks: number;
        objective: string;
    } | undefined;
    objective: string;
    latestStep?: number | undefined;
    review: Partial<Record<"offstage" | "relations" | "effects", string>> | undefined;
    preflightTicket?: string | undefined;
    task: string;
    acceptance: {
        submission: string;
        guidance: string;
        mandate?: {
            mode: "draft" | "review" | "read";
            source?: string | undefined;
            stop?: string | undefined;
            objective?: string | undefined;
            rounds?: number | undefined;
        } | undefined;
        paused?: boolean | undefined;
        open?: number | undefined;
        checked: number;
        passed: number;
        coverage: string;
        literaryJudgment: string;
        pendingReview: number;
        mode: "draft" | "review" | "read" | undefined;
        readOnly: boolean;
    };
    consequences: {
        read: {
            draft: string;
            consequences: boolean;
        };
        samples?: {
            target?: {
                op: string;
                event: string;
            } | undefined;
            field?: string | undefined;
            prior?: {
                key: string;
                value: string | number | boolean | null;
                from: number | undefined;
            } | undefined;
            previousValue?: string | number | boolean | null | undefined;
            recorded?: string[] | undefined;
            id: string | undefined;
            beat: string | undefined;
            event: string;
            at: number;
            step: string | undefined;
            ref: string | undefined;
            name: string | undefined;
            role: string;
            key: string | undefined;
            text: string | undefined;
            reason: string;
        }[] | undefined;
        next?: string | undefined;
        dependencies: number;
        reviewed?: number | undefined;
        reviewedRead?: {
            draft: string;
            consequences: boolean;
            reviewed: boolean;
        } | undefined;
        unlinkedActions?: number | undefined;
        actionHint?: string | undefined;
        entities: number;
        pending: number;
    } | undefined;
    preflight: {
        from: number;
        to: number;
        events: number;
        offstage: number;
        progressed: number;
        idle: number;
        relations: number;
        untimed: number;
        effects: number;
        delivered: number;
        recordOnly: number;
        required: ("offstage" | "relations" | "effects")[];
        details: {
            evidence: {
                event: string;
                at: number;
                detail: string;
            }[];
            deliveries: {
                event: string;
                at: number;
                to: string;
                name: string;
                via: string;
            }[];
            recordOnly: string[];
            offstage: string[];
            progressed: string[];
            threads: {
                id: string;
                name: string;
                question: string | undefined;
                last: number | undefined;
                next: number | undefined;
                stakes: string | undefined;
            }[];
            outside: {
                id: string;
                name: string;
                lastSeen: number | undefined;
                goal: string;
            }[];
            moments: {
                id: string;
                at: number;
                actor?: string;
                title: string;
                status: string;
            }[];
            goals: {
                actor: string;
                id: string;
                at: number;
                until: number;
                name: string;
                target: string[];
            }[];
            signals: {
                actor: string;
                name: string;
                basis: {
                    source: string;
                    via: string;
                    delivered: number;
                    index: number;
                };
                summary: string;
            }[];
            promises: string[];
            untimed: {
                id: string;
                from: string;
                to: string;
                label: string;
                source: string;
                target: string;
            }[];
        };
    } | undefined;
} | {
    status: string;
    next: string;
    reviewError: string;
    preflightTicket: undefined;
    consequences: undefined;
    readOnly: boolean;
    acceptance: {
        mode: string;
        readOnly: boolean;
        submission: string;
        guidance: string;
        paused?: boolean | undefined;
        open?: number | undefined;
        checked: number;
        passed: number;
        coverage: string;
        literaryJudgment: string;
        pendingReview: number;
    };
    changes: {
        fields: string[];
        events: {
            id: string;
            status: string;
            issues: import("../engine/model.js").Issue[] | undefined;
        }[];
        passages: string[];
        totalPassages: number;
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
            title?: string | undefined;
            at: number;
            from: number;
            to: number;
        }[] | undefined;
        insertion?: {
            retained: number;
            inserted: number;
            appended: number;
            gaps: number;
            anchors: {
                from: number;
                to: number;
                was: number;
                now: number;
                passage: string;
                at?: number;
                title?: string;
            }[];
        } | undefined;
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
        entities?: string[] | undefined;
        totalEntities?: number | undefined;
        relations?: string[] | undefined;
        totalRelations?: number | undefined;
        gates?: {
            current: string[];
            confirm: string[];
        } | undefined;
        bindings?: {
            total: number;
            items: {
                legacyFields?: string[] | undefined;
                key: string;
                ref: string;
                field: string;
                change: string;
            }[];
            next: string;
        } | undefined;
        fieldReview: {
            items: {
                ref: string;
                field: string;
                similar: string;
                key: string | undefined;
            }[];
            hint: string;
        } | undefined;
    };
    historyChange?: {
        through: number;
        impact: {
            before: {
                count: number;
                events: string[];
                paths: {
                    from: string;
                    to: string;
                    type: "cause" | "observation";
                }[];
                passages: string[];
                beats: string[] | undefined;
                units: {
                    work: string;
                    unit: string;
                }[] | undefined;
                promises: string[];
                assets: string[];
            };
            after: {
                count: number;
                events: string[];
                paths: {
                    from: string;
                    to: string;
                    type: "cause" | "observation";
                }[];
                passages: string[];
                beats: string[] | undefined;
                units: {
                    work: string;
                    unit: string;
                }[] | undefined;
                promises: string[];
                assets: string[];
            };
        };
        count: number;
        events: string[];
        hint: string;
    } | undefined;
    preserveHistory?: boolean | undefined;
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
            layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
                from: string;
                to: string;
            }) | undefined;
        }[];
        context: {
            key: string;
            from: string;
            to: string;
            layer: "信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与" | "素材";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
            }, "at" | "id" | "source" | "detail" | "conflict" | "label" | "event" | "ended"> & {
                layer: ("信任" | "关系" | "任职" | "提及" | "态度" | "位置" | "持有" | "参与") | "\u7D20\u6750";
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
                pageRange: string | undefined;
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
                pageRange: string | undefined;
            } | undefined;
            prose: boolean;
            proseChanges: {
                added: number;
                removed: number;
                revised: number;
                linked: number;
            } | undefined;
            event: boolean;
        }[];
    } | undefined;
    filmScenes?: {
        work: string;
        title: string;
        unit: string;
        number: number;
        written: boolean;
    }[] | undefined;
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
    }[] | undefined;
    timeline?: {
        warnings: {
            passage: string;
            position: number;
            at: number;
            delivered: number;
        }[];
        scenes: {
            event: string;
            at: number;
            detail: string;
            check?: number;
        }[];
        insertion?: {
            retained: number;
            inserted: number;
            appended: number;
            gaps: number;
            anchors: {
                from: number;
                to: number;
                was: number;
                now: number;
                passage: string;
                at?: number;
                title?: string;
            }[];
        } | undefined;
        groups: {
            checkDialogue?: {
                beat: string;
                count: number;
            };
            first: string;
            at: number;
            from: number;
            to: number;
            title: string;
            sourceAt?: number;
        }[];
    } | undefined;
    dialogueNotes?: {
        work: string;
        scene: string | undefined;
        unheard: string;
    }[] | undefined;
    writingTargets?: {
        title: string;
        work: string;
        unit: string;
        request: string;
        draft: {
            task: string;
            step: number;
        };
    }[] | undefined;
    confirmed?: {
        work: string;
        unit: string;
    }[] | undefined;
    research?: {
        volume: string;
        scene: string | undefined;
        info: ViewResearch;
    }[] | undefined;
    viewReviews?: {
        work: string;
        scene: string | undefined;
        action: "refresh" | "revise";
    }[] | undefined;
    followLabels?: {
        work: string;
        primary: boolean;
        title: string | undefined;
    }[] | undefined;
    journeyLabels?: {
        at: number | undefined;
        scene: string;
        actor: string | undefined;
        action: string;
        parallel: string | undefined;
    }[] | undefined;
    confirmation?: {
        changes: {
            id: string;
            title: string;
            fields: {
                label: string;
                before: string;
                after: string;
            }[];
        }[] | undefined;
        units: {
            title: string | undefined;
            number: number | undefined;
            work: string;
            unit: string;
        }[];
        token: string;
    } | undefined;
    hasClaims?: boolean | undefined;
    checkpoint?: {
        stage?: string | undefined;
        refs?: string[] | undefined;
        next?: string | undefined;
        open?: string[] | undefined;
        done?: string[] | undefined;
    } | undefined;
    scriptEnding?: {
        beat: string;
        at: number;
        review: boolean;
        last?: undefined;
        end?: undefined;
    } | {
        beat: string;
        at: number;
        last: {
            step: string;
            actor: string | undefined;
            kind: "action" | "dialogue" | "sound" | "environment";
            text: string;
        }[];
        end: string;
        review?: undefined;
    } | undefined;
    offstage?: {
        next: string;
        attention?: string | undefined;
        read: {
            draft: string;
            offstage: boolean;
        };
        moreMain?: number | undefined;
        main?: {
            event: string;
            at: number;
            status: string;
        }[] | undefined;
        details?: {
            names: {
                unit: string | undefined;
                row: number | undefined;
                person: string | undefined;
            }[];
            choices: {
                label?: string | undefined;
                result?: "success" | "failed" | "expired" | undefined;
                at: number | undefined;
                person: string | undefined;
                state: string;
            }[];
            recent: {
                at: number;
                status: string;
                title: string;
            }[];
            messages?: {
                beat: string | undefined;
                step: string | undefined;
                unit: string | undefined;
                row: number | undefined;
            }[] | undefined;
        } | undefined;
        nameReview?: {
            count: number;
            unit: string | undefined;
            row: number | undefined;
            hint: string;
        } | undefined;
        messageReview?: {
            hint: string;
            readManuscript?: {
                offset?: number | undefined;
                draft: string;
                scene: {
                    work: string;
                    unit: string | undefined;
                };
                manuscript: boolean;
            } | undefined;
            readLine?: {
                draft: string;
                script: boolean;
                beat: string | undefined;
                step: string | undefined;
            } | undefined;
            beat?: string | undefined;
            step?: string | undefined;
            unit?: string | undefined;
            row?: number | undefined;
            count: number;
        } | undefined;
        unconfigured: number;
        decisions?: {
            limits?: string[] | undefined;
            asked: number;
            selected: number;
            waiting: number;
            review: number;
            unavailable: number;
            conflict: number;
            invalidated: number;
            more: boolean;
        } | undefined;
        from: number;
        to: number;
        deliveries: number;
        open: number;
        actions: number;
        autonomous: number;
        routines: number;
        affected: number;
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
        newChapters?: number | undefined;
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
        changedThreads: number;
        usedThreads: number;
        recordedOnly: number;
        candidates: {
            id: string;
            name: string;
            last: number | undefined;
            next: number | undefined;
            question: string | undefined;
            stage: string | undefined;
            change: {
                at: number;
                event: string;
                effect: string;
                usedBy?: string;
            } | undefined;
            signal: {
                at: number;
                actor: string;
                via: string;
                source: string;
                index: number;
            } | undefined;
            stakes: string | undefined;
            summary: string | undefined;
        }[];
        successfulThreads: number;
        progressed: number;
        remaining: number;
        advanced: number;
        unlinked: number;
        events: {
            effect: string | undefined;
            usedBy: {
                moreKeys?: number | undefined;
                keys: string[];
                at: number;
                status: "success" | "failed" | "expired";
                id: string;
                actor?: string | undefined;
                via: "cause" | "observation";
            }[] | undefined;
            recordOnly: boolean;
            threads?: string[] | undefined;
            id: string;
            at: number;
            track: string;
            origin: string | undefined;
            status: "success" | "failed" | "expired";
        }[];
        check: boolean;
    } | undefined;
    production?: {
        remaining: number;
        changedRemaining: number;
        next: {
            brief?: {
                scene: import("../services/outputs.js").VisibleScene;
                instructions: string;
                format: string;
            } | undefined;
            work: string;
            unit: string;
            reason?: undefined;
        } | {
            work: string;
            unit: string;
            reason: string;
        } | undefined;
        omitted?: {
            beats: number;
            works: number;
            units: number;
        } | undefined;
        diff?: {
            losses?: number | undefined;
            changes: import("../project/productionChanges.js").ProductionChange[];
            total: number;
            omitted: number;
        } | undefined;
        totalBeats: number;
        beats: ({
            id: string;
            state: string;
        } | {
            state: string;
            stakes: string;
            sources: {
                id: string;
                at: number | undefined;
                status: string;
                effect: string | undefined;
                delivered: {
                    at: number;
                    to: string;
                    via: string;
                    index: number;
                }[] | undefined;
                usedBy: string;
                issue: string;
            }[];
            intent?: string | undefined;
            choice?: string | undefined;
            history?: {
                kind: "note" | "scene";
                act: string | undefined;
                order: number | undefined;
                state: string;
                gaps: string[];
            } | undefined;
            id: string;
            title: string | undefined;
            threads: string[];
            story: string;
        })[];
        works: {
            order?: string[] | undefined;
            style: string | undefined;
            seconds?: number | undefined;
            shots?: number | undefined;
            reader?: {
                before: number;
                after: number;
            } | undefined;
            id: string;
            title: string | undefined;
            module: string | undefined;
            total: number | undefined;
            written: number | undefined;
            ready: number | undefined;
        }[];
        units: {
            notes: string[] | undefined;
            style: string | undefined;
            gaps?: string[] | undefined;
            ready: boolean;
            draft?: boolean | undefined;
            written: boolean;
            number?: number | undefined;
            title?: string | undefined;
            work: string;
            unit: string;
        }[];
    } | undefined;
    suggestions?: {
        unit: string;
        work: string;
        title: string;
        rows: {
            link: {
                shot?: string | undefined;
                pick: number;
                row: number;
                quote: string;
            };
            at: number;
            via: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
            scope: "narrator" | "external" | "global" | undefined;
            source: string;
        }[];
    } | undefined;
    suggestedQuotes?: number | undefined;
    step: number;
    base: number;
    head: number;
    request: string | null;
    feedback: string | undefined;
    committed: number | undefined;
    validation: {
        follow: ((({
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            pov: string;
            view?: undefined;
            work: string;
        } | {
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            view: "narrator" | "external" | "global";
            pov?: undefined;
            work: string;
        }) & {
            total: number;
            remaining: number;
            backlog: number;
        }) & {
            volumes: (({
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                pov: string;
                view?: undefined;
                work: string;
            } | {
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                view: "narrator" | "external" | "global";
                pov?: undefined;
                work: string;
            }) & {
                total: number;
                remaining: number;
                backlog: number;
            })[];
            reviews?: number;
            repair?: {
                work: string;
                unit: string;
                beat: string;
            };
            blocked?: string;
            missing: string[];
            beat?: string;
            scene?: {
                title: string;
                at: number;
            };
            timeReview?: {
                work: string;
                context: boolean;
                steps: string[];
            }[];
            dialogueReview?: {
                work: string;
                pov: string;
                other: number;
                selected: number;
                needsReview: boolean;
            }[];
            speechReview?: {
                work: string;
                count: number;
                steps: string[];
            }[];
            unit?: string;
            plan?: {
                op: "work.plan";
                work?: string;
                unit: string;
                beats: string[];
                at: number;
                before?: string;
                pov?: string;
                view?: "external" | "narrator" | "global";
                picks: NonNullable<Unit["picks"]>;
                goal: string;
                stop: string;
            };
            next?: string;
            checkPerceptions?: {
                pov: string;
                unmarked: number;
                available: number;
            }[];
            profile?: {
                op: "work.profile";
                work: string;
                title: string;
                module: "novel";
            };
            isolated?: boolean;
            order?: {
                op: "work.order";
                work: string;
                unit: string;
                before?: string;
            };
        }) | undefined;
        journey: {
            done: number;
            total: number;
            complete: boolean;
            scenes: number;
            sideScenes: number;
            hold: string | undefined;
            reopened: boolean;
            current: string;
            destination: string | undefined;
            upcoming: string[];
            last: string | undefined;
            next: string;
            records: ({
                goal: string;
            } | {
                index: number;
                step: string;
                beat: string;
                change: string;
                parallel?: string | undefined;
                wait?: string | undefined;
                goal: string;
            })[];
        } | undefined;
        historyIssue: string | undefined;
        ok: boolean;
        stale: string[];
        results: ((import("../services/registry.js").Verdict & {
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
        production?: {
            beat?: string;
            work?: string;
            unit?: string;
            reason: string;
        }[] | undefined;
        totalProduction?: number | undefined;
        claims?: {
            total: number;
            items: {
                review: boolean;
                evidenceVersion?: string | undefined;
                decision?: import("../project/claims.js").Resolution;
                alternativeCount?: number | undefined;
                id: string;
                status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                citations: ({
                    field: "supports" | "counters";
                    index: number;
                    state: "linked";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "external";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "verified" | "stale";
                    passage: string;
                    current: string | undefined;
                })[];
                result: {
                    remaining?: number | undefined;
                    id: string;
                    title: string;
                    strength: "locked" | "guided" | "preferred" | "exploratory";
                    state: import("../project/anchors.js").AnchorState;
                    end: number;
                    evidence: string | undefined;
                    when: number | undefined;
                    blocked: boolean;
                } | undefined;
                alternatives: string[];
            }[];
        } | undefined;
        receipt?: {
            version: string;
            candidate: string;
            rules: string;
        } | undefined;
    } | {
        follow: ((({
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            pov: string;
            view?: undefined;
            work: string;
        } | {
            since?: number | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            view: "narrator" | "external" | "global";
            pov?: undefined;
            work: string;
        }) & {
            total: number;
            remaining: number;
            backlog: number;
        }) & {
            volumes: (({
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                pov: string;
                view?: undefined;
                work: string;
            } | {
                since?: number | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                view: "narrator" | "external" | "global";
                pov?: undefined;
                work: string;
            }) & {
                total: number;
                remaining: number;
                backlog: number;
            })[];
            reviews?: number;
            repair?: {
                work: string;
                unit: string;
                beat: string;
            };
            blocked?: string;
            missing: string[];
            beat?: string;
            scene?: {
                title: string;
                at: number;
            };
            timeReview?: {
                work: string;
                context: boolean;
                steps: string[];
            }[];
            dialogueReview?: {
                work: string;
                pov: string;
                other: number;
                selected: number;
                needsReview: boolean;
            }[];
            speechReview?: {
                work: string;
                count: number;
                steps: string[];
            }[];
            unit?: string;
            plan?: {
                op: "work.plan";
                work?: string;
                unit: string;
                beats: string[];
                at: number;
                before?: string;
                pov?: string;
                view?: "external" | "narrator" | "global";
                picks: NonNullable<Unit["picks"]>;
                goal: string;
                stop: string;
            };
            next?: string;
            checkPerceptions?: {
                pov: string;
                unmarked: number;
                available: number;
            }[];
            profile?: {
                op: "work.profile";
                work: string;
                title: string;
                module: "novel";
            };
            isolated?: boolean;
            order?: {
                op: "work.order";
                work: string;
                unit: string;
                before?: string;
            };
        }) | undefined;
        historyIssue: string | undefined;
        journey: {
            done: number;
            total: number;
            complete: boolean;
            scenes: number;
            sideScenes: number;
            hold: string | undefined;
            reopened: boolean;
            current: string;
            destination: string | undefined;
            upcoming: string[];
            last: string | undefined;
            next: string;
            records: ({
                goal: string;
            } | {
                index: number;
                step: string;
                beat: string;
                change: string;
                parallel?: string | undefined;
                wait?: string | undefined;
                goal: string;
            })[];
        } | undefined;
        ok: boolean;
        production: (import("../project/historyReview.js").ProductionIssue | {
            beat: string;
            reason: string;
        })[];
        totalProduction: number;
        stale: string[];
        results: ((import("../services/registry.js").Verdict & {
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
        claims?: {
            total: number;
            items: {
                review: boolean;
                evidenceVersion?: string | undefined;
                decision?: import("../project/claims.js").Resolution;
                alternativeCount?: number | undefined;
                id: string;
                status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                citations: ({
                    field: "supports" | "counters";
                    index: number;
                    state: "linked";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "external";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "verified" | "stale";
                    passage: string;
                    current: string | undefined;
                })[];
                result: {
                    remaining?: number | undefined;
                    id: string;
                    title: string;
                    strength: "locked" | "guided" | "preferred" | "exploratory";
                    state: import("../project/anchors.js").AnchorState;
                    end: number;
                    evidence: string | undefined;
                    when: number | undefined;
                    blocked: boolean;
                } | undefined;
                alternatives: string[];
            }[];
        } | undefined;
        receipt?: {
            version: string;
            candidate: string;
            rules: string;
        } | undefined;
    };
    requireScene?: boolean | undefined;
    followPause?: string | undefined;
    catchUp?: boolean | undefined;
    reverted?: number | undefined;
    rebasedFrom?: {
        task: string;
        step: number;
        base: number;
    } | undefined;
    derivedFrom?: {
        step: number;
        base: number;
        task: string;
        checks: number;
        objective: string;
    } | undefined;
    objective: string;
    latestStep?: number | undefined;
    review: Partial<Record<"offstage" | "relations" | "effects", string>> | undefined;
    task: string;
    preflight: {
        from: number;
        to: number;
        events: number;
        offstage: number;
        progressed: number;
        idle: number;
        relations: number;
        untimed: number;
        effects: number;
        delivered: number;
        recordOnly: number;
        required: ("offstage" | "relations" | "effects")[];
        details: {
            evidence: {
                event: string;
                at: number;
                detail: string;
            }[];
            deliveries: {
                event: string;
                at: number;
                to: string;
                name: string;
                via: string;
            }[];
            recordOnly: string[];
            offstage: string[];
            progressed: string[];
            threads: {
                id: string;
                name: string;
                question: string | undefined;
                last: number | undefined;
                next: number | undefined;
                stakes: string | undefined;
            }[];
            outside: {
                id: string;
                name: string;
                lastSeen: number | undefined;
                goal: string;
            }[];
            moments: {
                id: string;
                at: number;
                actor?: string;
                title: string;
                status: string;
            }[];
            goals: {
                actor: string;
                id: string;
                at: number;
                until: number;
                name: string;
                target: string[];
            }[];
            signals: {
                actor: string;
                name: string;
                basis: {
                    source: string;
                    via: string;
                    delivered: number;
                    index: number;
                };
                summary: string;
            }[];
            promises: string[];
            untimed: {
                id: string;
                from: string;
                to: string;
                label: string;
                source: string;
                target: string;
            }[];
        };
    } | undefined;
};
export declare function changesSince(db: Library, book: string, since: number, window?: {
    offset: number;
    limit: number;
}): {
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
    passageOrder?: {
        from: number;
        to: number;
        id: string;
    }[] | undefined;
    moved?: number | undefined;
    production?: {
        losses?: number | undefined;
        changes: import("../project/productionChanges.js").ProductionChange[];
        total: number;
        omitted: number;
    } | undefined;
    nextOffset?: number | undefined;
    from: number;
    to: number;
    head: number;
    more: boolean;
    request: string;
    fields: string[];
};
