import type { Subscription } from '../../project/subscriptions.js';
import type { Resolutions } from '../../project/merge.js';
import type { WorldVersions } from '../../project/versions.js';
import { type Desk, type Effect, type Flow, type Screen } from './ui.js';
type Target = {
    request: string;
    url: string;
};
type Branch = Target & {
    cursor: string;
    branch: string;
};
type Selection = {
    repository: string;
    branch: string;
    commit: string;
    token: string;
};
type Comparison = {
    request: string;
    branch: string;
    commit: string;
    choices: Resolutions;
};
type Report = ReturnType<WorldVersions['preview']>;
type Detail = ReturnType<WorldVersions['conflict']>;
type Review = Comparison & {
    stamp: string;
    key: string;
};
export type SyncPage = {
    kind: 'sync';
} & ({
    step: 'subscribe' | 'busy';
} | {
    step: 'error';
    message: string;
} | {
    step: 'project' | 'branch';
    notice?: string;
} | {
    step: 'publish';
    target: Target;
    tip?: string;
} | {
    step: 'push';
    target: Branch;
} | {
    step: 'open';
    source: Selection;
    preview: ReturnType<WorldVersions['inspect']>;
} | {
    step: 'comparison';
    source: Comparison;
    report: Report;
} | {
    step: 'detail';
    source: Review;
    detail: Detail;
});
export type SyncCommand = {
    op: 'git';
} & ({
    step: 'copy';
    url: string;
} | {
    step: 'address';
    request: string;
} | {
    step: 'connect';
    request: string;
    cursor: string;
    branch: string;
} | {
    step: 'disconnect';
    tip: string;
} | {
    step: 'detach';
    request: string;
    url: string;
} | {
    step: 'save';
    request: string;
} | {
    step: 'open';
    source: Selection;
    title: string;
} | {
    step: 'propose';
    source: Comparison;
    proof: string;
});
export type Transfer = {
    op: 'transfer';
} & ({
    step: 'subscribe';
    url?: string;
} | {
    step: 'check';
    tip: string;
} | {
    step: 'publish';
    target: Target;
    tip?: string;
} | {
    step: 'branch';
    target: Branch;
    push: boolean;
} | {
    step: 'compare';
    source: Comparison;
    stamp?: string;
} | {
    step: 'detail';
    source: Review;
    page: number;
});
export declare function syncView(s: Screen, p: SyncPage): import("./ui.js").Node;
export declare function gitAction(f: Flow, cmd: SyncCommand): Effect;
type Download = {
    file: Buffer;
    link: Subscription;
};
export declare function runTransfer(s: Desk, cmd: Transfer, validate: () => void): Promise<SyncPage | Download>;
export {};
