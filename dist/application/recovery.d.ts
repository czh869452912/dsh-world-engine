import type { Library } from '../project/store.js';
import type { TaskContext } from '../project/taskRows.js';
export declare function freshStatus(db: Library, book: string, task: string, step: number, saved: string): {
    status: string;
    assessment: string;
    verified: undefined;
} | {
    assessment: string;
    savedStatus: string;
    status: string;
    verified: boolean;
};
export declare function activeDraft(db: Library, book: string, session: string, base: number, scope?: 'session' | 'agent', context?: TaskContext): {
    passed: number;
    paused: boolean;
    task: string;
    step: number;
    status: string | null;
    proposal: string | null;
} | undefined;
export declare function authorRows(db: Library, book: string, session: string, base: number, rows: ReturnType<Library['tasks']>, context?: TaskContext): Record<string, import("node:sqlite").SQLOutputValue>[];
export declare function taskDirectory(db: Library, book: string, session: string, base: number, query: string | undefined, offset?: number, limit?: number, context?: TaskContext): {
    nextRead?: {
        tasks: boolean;
        query: string | undefined;
        limit: number;
        offset: number;
    } | undefined;
    line: string;
    base: number;
    total: number;
    results: ({
        selected: boolean;
        paused: boolean;
        read: {
            task: string;
        };
        tracked: boolean;
        planned?: string | undefined;
        stage?: string | undefined;
        fromDraft?: string | undefined;
        supersedes?: string | undefined;
        context?: string | undefined;
        savedRevision?: number | null | undefined;
        task: string;
        step: number;
        draft: string;
        objective: string;
        base: number;
        status: string;
    } | {
        selected: boolean;
        paused: boolean;
        read: {
            task: string;
        };
        status: string;
        assessment: string;
        verified: undefined;
        tracked: boolean;
        planned?: string | undefined;
        stage?: string | undefined;
        fromDraft?: string | undefined;
        supersedes?: string | undefined;
        context?: string | undefined;
        savedRevision?: number | null | undefined;
        task: string;
        step: number;
        draft: string;
        objective: string;
        base: number;
    } | {
        selected: boolean;
        paused: boolean;
        read: {
            task: string;
        };
        assessment: string;
        savedStatus: string;
        status: string;
        verified: boolean;
        tracked: boolean;
        planned?: string | undefined;
        stage?: string | undefined;
        fromDraft?: string | undefined;
        supersedes?: string | undefined;
        context?: string | undefined;
        savedRevision?: number | null | undefined;
        task: string;
        step: number;
        draft: string;
        objective: string;
        base: number;
    })[];
    nextOffset: number | null;
};
export declare function taskCheck(db: Library, book: string, task: string, step: number, index: number, { offset, limit }: {
    offset: number;
    limit: number;
}): {
    scope: string;
    result: import("../services/registry.js").Verdict & {
        check: import("./operations.js").Check;
    };
    nextRead?: {
        check: number;
        offset: number;
        limit: number;
        draft: string;
    } | {
        check: number;
        offset: number;
        limit: number;
        request: string;
    } | undefined;
    receipt: {
        version: string;
        candidate: string;
        rules: string;
    };
    total: number;
    offset: number;
    nextOffset: number | null;
    gate?: {
        id: string;
        title: string;
    } | undefined;
    base: number;
    head: number | undefined;
    index: number;
};
export declare function proposalCheck(db: Library, book: string, request: string, index: number, { offset, limit }: {
    offset: number;
    limit: number;
}): {
    scope: string;
    result: import("../services/registry.js").Verdict & {
        check: import("./operations.js").Check;
    };
    nextRead?: {
        check: number;
        offset: number;
        limit: number;
        draft: string;
    } | {
        check: number;
        offset: number;
        limit: number;
        request: string;
    } | undefined;
    receipt: {
        version: string;
        candidate: string;
        rules: string;
    };
    total: number;
    offset: number;
    nextOffset: number | null;
    gate?: {
        id: string;
        title: string;
    } | undefined;
    base: number;
    head: number | undefined;
    index: number;
};
export declare function recoverTask(db: Library, book: string, session: string, base: number, task?: string, context?: TaskContext): {
    line: string;
    base: number;
    found: boolean;
    selection: string;
    readOnly: boolean;
    total: number;
    candidates: ({
        paused: boolean;
        read: {
            task: string;
        };
        status: string;
        assessment: string;
        verified: undefined;
        tracked: boolean;
        planned?: string | undefined;
        stage?: string | undefined;
        fromDraft?: string | undefined;
        supersedes?: string | undefined;
        context?: string | undefined;
        savedRevision?: number | null | undefined;
        task: string;
        step: number;
        draft: string;
        objective: string;
        base: number;
    } | {
        paused: boolean;
        read: {
            task: string;
        };
        assessment: string;
        savedStatus: string;
        status: string;
        verified: boolean;
        tracked: boolean;
        planned?: string | undefined;
        stage?: string | undefined;
        fromDraft?: string | undefined;
        supersedes?: string | undefined;
        context?: string | undefined;
        savedRevision?: number | null | undefined;
        task: string;
        step: number;
        draft: string;
        objective: string;
        base: number;
    })[];
    nextRead: {
        tasks: boolean;
        draft?: undefined;
    };
    next: string;
} | {
    next?: string | undefined;
    line: string;
    base: number;
    found: boolean;
    selection?: undefined;
    readOnly?: undefined;
    total?: undefined;
    candidates?: undefined;
    nextRead?: undefined;
} | {
    checkpoint: {
        stage?: string | undefined;
        refs?: string[] | undefined;
        next?: string | undefined;
        open?: string[] | undefined;
        done?: string[] | undefined;
    } | undefined;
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
    feedback: string | undefined;
    paused: string | undefined;
    request: string | null;
    committed: number | undefined;
    counts: {
        events: number;
        passages: number;
    };
    validation: {
        follow?: {
            remaining: number;
            work: string;
            blocked: string | undefined;
        } | undefined;
        journey?: {
            complete: boolean;
            current: string;
            next: string;
        } | undefined;
        ok: boolean;
        receipt: {
            version: string;
            candidate: string;
            rules: string;
        } | undefined;
        results: ({
            ok: boolean;
            reason?: string;
            check: import("./operations.js").Check;
            kind: string;
        } | {
            gate: {
                id: string;
                title: string;
            };
            ok: boolean;
            reason?: string;
            check: import("./operations.js").Check;
            kind: string;
        })[];
        blockedAnchors: {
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
        production: (import("../project/historyReview.js").ProductionIssue | {
            beat: string;
            reason: string;
        })[] | undefined;
        stale: string[];
        claims: number | undefined;
    };
    next: string;
    derivedFrom?: {
        step: number;
        base: number;
        task: string;
        checks: number;
        objective: string;
    } | undefined;
    nextRead: {
        draft: string;
        tasks?: undefined;
    };
    readOnly?: boolean | undefined;
    line: string;
    selection: string;
    found: boolean;
    head: number;
    status: string;
    objectiveVersion: string;
    mandate: {
        mode: "draft" | "review" | "read";
        source?: string | undefined;
        stop?: string | undefined;
        objective?: string | undefined;
        rounds?: number | undefined;
    } | undefined;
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
    } | {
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
    tracked: boolean;
    planned?: string | undefined;
    stage?: string | undefined;
    fromDraft?: string | undefined;
    supersedes?: string | undefined;
    context?: string | undefined;
    savedRevision?: number | null | undefined;
    task: string;
    step: number;
    draft: string;
    objective: string;
    base: number;
    total?: undefined;
    candidates?: undefined;
};
