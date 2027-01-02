import type { View } from '../knowledge/graph.js';
export type WriterSuggestions = {
    work: string;
    unit: string;
    quotes: unknown;
};
export declare function prepareSuggestions(view: View, input: WriterSuggestions): {
    unit: string;
    work: string;
    title: string;
    rows: {
        link: {
            shot?: string | undefined;
            pick: number;
            row: number;
            quote: string;
        };
        at: number;
        via: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
        scope: "narrator" | "external" | "global" | undefined;
        source: string;
    }[];
};
