import { type Target } from './journal.js';
import { type Screen, type Page, type Flow, type Effect } from './ui.js';
export type ProofPage = {
    kind: 'proof';
    target: Target;
} & ({
    step: 'summary' | 'retain';
} | {
    step: 'consequences';
    reviewed: boolean;
    index?: number;
} | {
    step: 'quotes';
    selected: number[];
    index?: number;
} | {
    step: 'evidence' | 'submit';
    ticket?: string;
});
export type ProofCommand = {
    op: 'proof';
    target: Target;
} & ({
    step: 'preflight';
} | {
    step: 'submit';
    ticket?: string;
} | {
    step: 'confirm';
    selected: number[];
} | {
    step: 'retain';
    token: string;
});
export declare function proofView(s: Screen, p: Extract<Page, {
    kind: 'proof';
}>): import("./ui.js").Node;
export declare function proofAction(f: Flow, c: ProofCommand): Effect;
