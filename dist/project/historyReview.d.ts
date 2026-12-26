import type { View } from '../knowledge/graph.js';
import type { Beat, Project, Unit, Work } from './model.js';
import { readableBlocks, type ScriptIndex } from './script.js';
export type ProductionIssue = {
    beat?: string;
    work?: string;
    unit?: string;
    reason: string;
};
export declare function requestedHistory(label: string): boolean;
export declare function completeHistory(before: Project | undefined, v: View, addedOnly?: boolean): string | undefined;
export declare function historyProblems(v: View, index: ScriptIndex): ProductionIssue[];
export declare function quoteText(block: ReturnType<typeof readableBlocks>[number]): string;
export declare function usageEvidence(p: Project, w: Work, u: Unit, lookup?: ScriptIndex['pages']): {
    reference: {
        step: string;
        beat: string;
        facet: string;
    } | undefined;
    page: string | undefined;
    shot: string | undefined;
    link: {
        quote: string;
        pick: number;
        row: number;
        shot?: string | undefined;
    };
    expired: boolean;
    located: boolean;
    active: boolean;
    work: string;
    unit: string;
}[];
export declare function checkUses(p: Project, w: Work, u: Unit, index: ScriptIndex): void;
export declare function outcome(index: ScriptIndex, id: string): string | undefined;
export declare function repeatedOutcome(before: View, after: View): ProductionIssue[];
export declare function idsOf(b: Beat): string[];
