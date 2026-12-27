import type { View } from '../knowledge/graph.js';
import type { Command } from '../services/registry.js';
export declare function blockers(view: View, changes: Command[]): {
    hint: string;
    basis?: {
        source: string;
        index: number | undefined;
        via: string;
        delivered: number;
    } | undefined;
    kind: "prerequisite" | "belief" | "unknown" | "mismatch" | "busy" | "deadline" | "interrupted";
    key: string;
    expected?: import("../engine/model.js").Value;
    actual?: import("../engine/model.js").Value;
    source?: string;
    id: string;
    actor: string | undefined;
    title: string;
    planned: number;
}[];
