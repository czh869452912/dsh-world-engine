import type { View } from '../knowledge/graph.js';
export declare function deliveryChanges(before: View, after: View): {
    state: string;
    note?: string | undefined;
    beliefs?: import("../engine/model.js").Facts | undefined;
    id: string;
    source: string;
    at: number;
    actor: string;
    via: string;
    delivered: boolean;
}[];
