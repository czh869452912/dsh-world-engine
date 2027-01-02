import type { Outcome } from '../engine/index.js';
import type { View } from '../knowledge/graph.js';
import type { Difference } from './sourceIndex.js';
export { sourceId, beatsBySource, describeChange, type Difference } from './sourceIndex.js';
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
export declare function eventChanges(v: View, at?: number, endpoints?: Map<Difference, string[]>): Map<string, Evidence>;
export declare function eventEvidence(v: View, at?: number): Map<string, Evidence>;
