import type { Library } from '../project/store.js';
import { type Resolutions } from '../project/merge.js';
export declare function rebaseDraft(db: Library, book: string, session: string, task: string, step: number, base: number, choices?: Resolutions): {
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
        info: import("./tasks.js").ViewResearch;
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
                picks: NonNullable<import("../project/model.js").Unit["picks"]>;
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
            check: import("./operations.js").Check;
        }) | {
            gate: {
                id: string;
                title: string;
            };
            ok: boolean;
            reason?: string;
            check: import("./operations.js").Check;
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
                picks: NonNullable<import("../project/model.js").Unit["picks"]>;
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
            check: import("./operations.js").Check;
        }) | {
            gate: {
                id: string;
                title: string;
            };
            ok: boolean;
            reason?: string;
            check: import("./operations.js").Check;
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
        info: import("./tasks.js").ViewResearch;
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
                picks: NonNullable<import("../project/model.js").Unit["picks"]>;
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
            check: import("./operations.js").Check;
        }) | {
            gate: {
                id: string;
                title: string;
            };
            ok: boolean;
            reason?: string;
            check: import("./operations.js").Check;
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
                picks: NonNullable<import("../project/model.js").Unit["picks"]>;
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
            check: import("./operations.js").Check;
        }) | {
            gate: {
                id: string;
                title: string;
            };
            ok: boolean;
            reason?: string;
            check: import("./operations.js").Check;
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
    status: "conflict";
    base: number;
    conflicts: import("../project/merge.js").MergeConflict[];
    total: number;
    next: string;
};
export declare function revertRevision(db: Library, book: string, session: string, revision: number, base: number, choices?: Resolutions): {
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
        info: import("./tasks.js").ViewResearch;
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
                picks: NonNullable<import("../project/model.js").Unit["picks"]>;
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
            check: import("./operations.js").Check;
        }) | {
            gate: {
                id: string;
                title: string;
            };
            ok: boolean;
            reason?: string;
            check: import("./operations.js").Check;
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
                picks: NonNullable<import("../project/model.js").Unit["picks"]>;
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
            check: import("./operations.js").Check;
        }) | {
            gate: {
                id: string;
                title: string;
            };
            ok: boolean;
            reason?: string;
            check: import("./operations.js").Check;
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
        info: import("./tasks.js").ViewResearch;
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
                picks: NonNullable<import("../project/model.js").Unit["picks"]>;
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
            check: import("./operations.js").Check;
        }) | {
            gate: {
                id: string;
                title: string;
            };
            ok: boolean;
            reason?: string;
            check: import("./operations.js").Check;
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
                picks: NonNullable<import("../project/model.js").Unit["picks"]>;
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
            check: import("./operations.js").Check;
        }) | {
            gate: {
                id: string;
                title: string;
            };
            ok: boolean;
            reason?: string;
            check: import("./operations.js").Check;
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
    status: "conflict";
    base: number;
    revert: number;
    conflicts: import("../project/merge.js").MergeConflict[];
    total: number;
    next: string;
} | {
    status: "unchanged";
    base: number;
    revert: number;
    next: string;
    conflicts?: undefined;
    total?: undefined;
};
