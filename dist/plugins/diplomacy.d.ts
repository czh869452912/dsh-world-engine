import type { View } from '../knowledge/graph.js';
import { type Domain } from '../services/registry.js';
export declare function dealsAt(v: View, at?: number): {
    deal: {
        at: number;
        id: string;
        minimum: number;
        from: {
            actor: string;
            give: string;
            faction?: string | undefined;
        };
        to: {
            actor: string;
            give: string;
            faction?: string | undefined;
        };
        delay: number;
        until: number;
        extra?: string | undefined;
        bluff?: boolean | undefined;
        breakWhen?: Record<string, string | number | boolean> | undefined;
    };
    state: string;
    source: string | undefined;
    events: string[];
}[];
export declare const dealLabel: Record<string, string>;
export declare const diplomacy: Domain;
