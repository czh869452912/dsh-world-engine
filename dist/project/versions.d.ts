import { type PreviewKey } from './branchSync.js';
import type { DatabaseSync } from 'node:sqlite';
import { type DraftSelection } from './portableTask.js';
import type { Library } from './store.js';
import type { Resolutions } from './merge.js';
import type { View } from '../knowledge/graph.js';
type Source = {
    request: string;
    branch: string;
    commit: string;
    choices?: Resolutions;
    read?: {
        key: string;
        page: number;
    };
};
type Review = {
    book: string;
    repository: string;
    branch: string;
    cursor: string;
    target: string;
    source: string;
    incoming: string;
    ancestor: string;
    candidate: string;
    checker: string;
    baseRequest: string;
};
type Head = ReturnType<Library['read']>;
type Tx = <T>(fn: () => T) => T;
export declare class WorldVersions {
    private db;
    private sql;
    private tx;
    readonly root: string | undefined;
    private previews;
    constructor(db: Library, sql: DatabaseSync, file: string, tx: Tx, root?: string);
    private location;
    private head;
    private link;
    private pending;
    hasPendingSave(book: string): boolean;
    finishApproved(book: string, request: string): void;
    private ready;
    private bind;
    private addMedia;
    catalog(): ({
        repository: string;
        title: string | undefined;
        branches: import("./gitRepository.js").Branch[];
        unavailable?: undefined;
    } | {
        repository: string;
        branches: never[];
        unavailable: boolean;
        title?: undefined;
    })[];
    private remote;
    private remember;
    subscribe(session: string, input: string, active?: () => void): Promise<{
        branch: string;
        commit: string;
        link: string;
        pushed: boolean;
        integrated: boolean | "" | undefined;
        repository: string;
        token: `${string}-${string}-${string}-${string}-${string}`;
    }>;
    cancelPreview(session: string, token: string): void;
    close(): void;
    disconnect(session: string, book: string, request: string): {
        disconnected: boolean;
    };
    sync(session: string, book: string, request: string, input: string, push: boolean, cursor: string, active?: () => void): Promise<{
        branch: string;
        commit: string;
        link: string;
        pushed: boolean;
        integrated: boolean | "" | undefined;
    }>;
    status(session: string, book: string, request: string): {
        linked: false;
        request: string;
        revision: number;
    } | {
        directory: string;
        branches: import("./gitRepository.js").Branch[];
        drafts: {
            task: string;
            step: number;
            objective: string;
        }[];
        tip: string | undefined;
        advanced: boolean;
        dirty: boolean;
        unfinished: string | undefined;
        repository: string;
        branch: string;
        cursor: string | null;
        saved: string | null;
        remote: string | undefined;
        subscription: string | undefined;
        linked: true;
        request: string;
        revision: number;
    };
    history(repository: string, branch: string, tip: string, offset?: number, preview?: PreviewKey): {
        rows: {
            commit: string;
            time: number | undefined;
            message: string;
        }[];
        nextOffset: number | null;
    };
    private selected;
    inspect(repository: string, branch: string, commit: string, tip?: string, preview?: PreviewKey): {
        repository: string;
        branch: string;
        commit: string;
        title: string;
        gates: string[] | undefined;
        draft: string | undefined;
        storyline: string;
        through: number;
        events: number;
        passages: number;
        entities: number;
        claims: number;
        assets: number;
    };
    open(session: string, repository: string, branch: string, commit: string, title?: string, tip?: string, localBranch?: string, token?: string | null): string;
    fork(session: string, book: string, request: string, name: string, selection?: DraftSelection): {
        branch: string;
        commit: string;
    };
    private enqueue;
    private finish;
    save(session: string, book: string, request: string, message?: string): {
        linked: false;
        request: string;
        revision: number;
    } | {
        directory: string;
        branches: import("./gitRepository.js").Branch[];
        drafts: {
            task: string;
            step: number;
            objective: string;
        }[];
        tip: string | undefined;
        advanced: boolean;
        dirty: boolean;
        unfinished: string | undefined;
        repository: string;
        branch: string;
        cursor: string | null;
        saved: string | null;
        remote: string | undefined;
        subscription: string | undefined;
        linked: true;
        request: string;
        revision: number;
    };
    private compare;
    preview(session: string, book: string, args: Source): {
        canPropose: boolean;
        conflicts: {
            localImpact: 0 | {
                count: number;
                items: string[];
            } | undefined;
            incomingImpact: 0 | {
                count: number;
                items: string[];
            } | undefined;
            key: string;
            path: string[];
            choice?: "local" | "incoming";
            field: string[];
            offset: number;
            base: string | undefined;
            local: string | undefined;
            incoming: string | undefined;
            marks: {
                local: {
                    start: number;
                    end: number;
                } | undefined;
                incoming: {
                    start: number;
                    end: number;
                } | undefined;
            };
            change: string;
        }[];
        unresolved: number;
        changes: string[][];
        total: number;
        detail?: {
            pages: number;
            base: {
                content: string;
                pages: number;
            } | undefined;
            local: {
                content: string;
                pages: number;
            } | undefined;
            incoming: {
                content: string;
                pages: number;
            } | undefined;
            key: string;
            page: number;
        } | undefined;
        stamp: string;
        proof: string;
        book: string;
        repository: string;
        branch: string;
        cursor: string;
        target: string;
        source: string;
        incoming: string;
        ancestor: string;
        baseRequest: string;
        checker: string;
    } | {
        canPropose: boolean;
        checks: {
            ok: boolean;
            anchors: {
                remaining?: number | undefined;
                id: string;
                title: string;
                strength: "locked" | "guided" | "preferred" | "exploratory";
                state: import("./anchors.js").AnchorState;
                end: number;
                evidence: string | undefined;
                when: number | undefined;
                blocked: boolean;
            }[] | undefined;
            locks: string[];
            changedGates: string[];
            gates: {
                kind: string;
                gate: unknown;
                ok: boolean;
                reason: string | undefined;
            }[];
            responses: {
                id: string;
                actor: string | undefined;
                source: string;
                issues: import("../engine/model.js").Issue[];
            }[] | undefined;
            stale: string[];
            issues: (import("./historyReview.js").ProductionIssue | {
                beat: string;
                reason: string;
            })[];
            claims: {
                total: number;
                items: {
                    review: boolean;
                    evidenceVersion?: string | undefined;
                    decision?: import("./claims.js").Resolution;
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
                        state: import("./anchors.js").AnchorState;
                        end: number;
                        evidence: string | undefined;
                        when: number | undefined;
                        blocked: boolean;
                    } | undefined;
                    alternatives: string[];
                }[];
            } | undefined;
            earlyQuotes: {
                passage: string;
                position: number;
                at: number;
                delivered: number;
            }[];
            version: string;
            candidate: string;
            rules: string;
        };
        fields: string[];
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
        conflicts: {
            localImpact: 0 | {
                count: number;
                items: string[];
            } | undefined;
            incomingImpact: 0 | {
                count: number;
                items: string[];
            } | undefined;
            key: string;
            path: string[];
            choice?: "local" | "incoming";
            field: string[];
            offset: number;
            base: string | undefined;
            local: string | undefined;
            incoming: string | undefined;
            marks: {
                local: {
                    start: number;
                    end: number;
                } | undefined;
                incoming: {
                    start: number;
                    end: number;
                } | undefined;
            };
            change: string;
        }[];
        unresolved: number;
        changes: string[][];
        total: number;
        detail?: {
            pages: number;
            base: {
                content: string;
                pages: number;
            } | undefined;
            local: {
                content: string;
                pages: number;
            } | undefined;
            incoming: {
                content: string;
                pages: number;
            } | undefined;
            key: string;
            page: number;
        } | undefined;
        stamp: string;
        proof: string;
        book: string;
        repository: string;
        branch: string;
        cursor: string;
        target: string;
        source: string;
        incoming: string;
        ancestor: string;
        baseRequest: string;
        checker: string;
    } | {
        canPropose: boolean;
        error: string;
        conflicts: {
            localImpact: 0 | {
                count: number;
                items: string[];
            } | undefined;
            incomingImpact: 0 | {
                count: number;
                items: string[];
            } | undefined;
            key: string;
            path: string[];
            choice?: "local" | "incoming";
            field: string[];
            offset: number;
            base: string | undefined;
            local: string | undefined;
            incoming: string | undefined;
            marks: {
                local: {
                    start: number;
                    end: number;
                } | undefined;
                incoming: {
                    start: number;
                    end: number;
                } | undefined;
            };
            change: string;
        }[];
        unresolved: number;
        changes: string[][];
        total: number;
        detail?: {
            pages: number;
            base: {
                content: string;
                pages: number;
            } | undefined;
            local: {
                content: string;
                pages: number;
            } | undefined;
            incoming: {
                content: string;
                pages: number;
            } | undefined;
            key: string;
            page: number;
        } | undefined;
        stamp: string;
        proof: string;
        book: string;
        repository: string;
        branch: string;
        cursor: string;
        target: string;
        source: string;
        incoming: string;
        ancestor: string;
        baseRequest: string;
        checker: string;
    };
    conflict(session: string, book: string, args: Source & {
        key: string;
        page: number;
        stamp: string;
    }): {
        pages: number;
        base: {
            content: string;
            pages: number;
        } | undefined;
        local: {
            content: string;
            pages: number;
        } | undefined;
        incoming: {
            content: string;
            pages: number;
        } | undefined;
        key: string;
        page: number;
    };
    propose(session: string, book: string, args: Source & {
        proof: string;
    }): {
        request: string;
    };
    private validateRefs;
    review(request: string): Review | undefined;
    approve(row: Head, prior: Head | null, view: View): void;
}
export {};
