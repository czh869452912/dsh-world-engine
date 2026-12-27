import { type Desk, type Screen, type Page, type Source } from './ui.js';
export type JournalPage = {
    kind: 'journal';
} & ({
    step: 'tasks' | 'entries';
} | {
    step: 'steps';
    task: string;
} | {
    step: 'item';
    source: Source;
    detail?: number;
    prior?: boolean;
    path?: number[];
    raw?: boolean;
});
export type Target = {
    task: string;
    step: number;
};
export declare function sessionStep(s: Desk, t: Target): {
    task: string;
    step: number;
    base: number;
    latest: number;
    objective: string;
    passed: number;
    status: "accepted" | "pending" | "rejected" | null;
    proposal: string | null;
};
export declare function journalView(s: Screen, p: Extract<Page, {
    kind: 'journal';
}>): import("./ui.js").Node;
