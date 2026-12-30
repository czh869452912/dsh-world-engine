import type { View } from '../knowledge/graph.js';
import type { Project, Unit } from './model.js';
import { type ProductionIssue } from './historyReview.js';
type Pick = NonNullable<Unit['picks']>[number];
type Address = {
    work: string;
    unit: string;
    page?: string;
    row: number;
    shot?: string;
};
type Quotation = Address & {
    quote: string;
};
export type RetainedQuote = Quotation & Pick & {
    literal: boolean;
    source?: string;
    position?: number;
};
export declare function quotationLocations(before: Project, after: Project): (ref: Quotation) => (Address & {
    position?: number;
})[];
export declare function retainedReview(before: View, after: View, prior: RetainedQuote[], commit: boolean): {
    issues: ProductionIssue[];
    kept: RetainedQuote[];
};
export {};
