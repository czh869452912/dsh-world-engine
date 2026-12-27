import type { Outcome, Value } from '../engine/index.js';
import type { View } from '../knowledge/graph.js';
import type { Project } from './model.js';
export declare const sourceId: (ref: string) => string;
export declare function beatsBySource(p: Project): Map<string, {
    id: string;
    sources: string[];
    choice: string;
    version: string;
    threads: string[];
    intent: string;
    stakes: string;
    title?: string | undefined;
    place?: string | undefined;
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
            source?: string | undefined;
            actor?: string | undefined;
            outcome?: "success" | "failed" | "expired" | undefined;
            links?: {
                ref: string;
                role: string;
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
    cast?: {
        ref: string;
        role: string;
    }[] | undefined;
    turn?: {
        after: string;
        evidence: string;
        before: string;
    } | undefined;
}[]>;
export type Difference = {
    at: number;
    kind: 'fact' | 'relation' | 'belief' | 'trust' | 'attitude' | 'occupation';
    key: string;
    before?: Value;
    after?: Value;
    actor?: string;
    person?: string;
    conflict?: boolean;
};
export type Consequence = Pick<Outcome, 'at' | 'id' | 'actor' | 'status'> & {
    via: 'cause' | 'observation';
    keys: string[];
    changeIndices: number[];
};
type Evidence = {
    changes: Difference[];
    uses: Consequence[];
};
/** Author projection. Compare effective values, never the requested effects of an action.
 * Deliveries are grouped by recipient, dimension and tick before comparing state. */
export declare function eventEvidence(v: View, at?: number): Map<string, Evidence>;
export declare function describeChange(d: Difference): string;
export {};
