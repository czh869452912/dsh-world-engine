import type { View } from '../knowledge/graph.js';
import { type Domain } from '../services/registry.js';
export declare function perspectives(view: View, at?: number): {
    relations: {
        person: string;
        aspect: string;
        value: string | number | boolean;
        at: number;
        source: string;
        conflict: boolean;
        actor: string;
    }[];
    gaps: {
        actor: string;
        key: string;
        belief: string | number | boolean;
        truth: string | number | boolean;
        source: string;
        basis: string;
    }[];
};
export declare const perspectivesDomain: Domain;
