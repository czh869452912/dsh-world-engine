import { arrangement } from '../../project/model.js';
import type { Target } from './journal.js';
import { type Flow, type Page, type Screen } from './ui.js';
export type ArrangeEdit = {
    work: string;
    unit: string;
    draft?: Target;
    plan: ReturnType<typeof arrangement.parse>;
};
type Plan = ArrangeEdit['plan'];
type Pick = NonNullable<Plan['picks']>[number];
type Report = NonNullable<Plan['reports']>[number];
type Requirement = NonNullable<Plan['requires']>[number];
type View = NonNullable<Plan['view']>;
declare const fields: {
    goal: string;
    stop: string;
    entry: string;
    direction: string;
    show: string;
    cues: string;
};
type Detail = {
    step: 'detail';
    key: keyof typeof fields;
    pos?: number;
    chunk?: number;
};
type PageRange = {
    offset?: number;
};
export type ArrangePage = {
    kind: 'arrange';
} & ({
    step: 'main' | 'initial' | 'perspective' | 'time' | 'details' | 'review' | 'spec' | 'show' | 'cues';
} | {
    step: 'beats';
    query?: string;
} | {
    step: 'picks' | 'reports' | 'requires';
    item?: number;
} | Detail);
export type ArrangeCommand = {
    op: 'arrange';
} & ({
    step: 'open';
    work: string;
    unit?: string;
    draft?: Target;
} | {
    step: 'initial' | 'time' | 'spec' | 'save' | 'find';
} | {
    step: 'toggle';
    key: 'silent' | 'dialogue' | 'keyPoses';
} | {
    step: 'perspective';
    pov?: string;
    view?: View;
} | ({
    step: 'beats';
    id: string;
    query?: string;
} & PageRange) | (({
    step: 'picks';
    pick: Pick;
} | {
    step: 'reports';
    report: Report;
} | {
    step: 'requires';
    requirement: Requirement;
}) & PageRange) | (Detail & {
    clear?: boolean;
}));
export declare function arrangeView(s: Screen, p: Extract<Page, {
    kind: 'arrange';
}>): import("./ui.js").Node;
export declare function arrangeAction(f: Flow, c: ArrangeCommand): import("./ui.js").Effect;
export {};
