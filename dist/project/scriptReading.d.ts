import type { View } from '../knowledge/graph.js';
export { scriptCoverage } from './coverage.js';
export declare function scriptReading(v: View, args: {
    beat?: string;
    step?: string;
    event?: string;
    coverage?: string;
    offset?: number;
    limit?: number;
}): {
    nextOffset?: number | undefined;
    offset: number;
    total: number;
    rows: unknown[];
    coverage: string;
} | {
    nextOffset?: number | undefined;
    offset: number;
    total: number;
    rows: {
        position: number;
        id: string;
        event: string;
        version: string;
        text: string;
        reveals: string[];
        chapter?: string | undefined;
        outcome?: "failed" | "expired" | undefined;
    }[];
    event: string;
    at: number;
    status: "success" | "failed" | "expired";
    actor: string | undefined;
    threads: string[];
    beats: string[];
} | {
    step: {
        id: string;
        kind: "action" | "dialogue" | "sound" | "environment";
        text: string;
        actor?: string | undefined;
        source?: string | undefined;
        outcome?: "success" | "failed" | "expired" | undefined;
        links?: {
            ref: string;
            role: string;
            keys?: string[] | undefined;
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
            spokenBy?: "pov" | "other" | undefined;
            pace?: "linger" | "brief" | undefined;
            transition?: "continue" | "cut" | "return" | undefined;
        }[] | undefined;
    };
    source: string | undefined;
    at: number | "" | undefined;
    uses: {
        nextOffset?: number | undefined;
        offset: number;
        total: number;
        rows: {
            pageVersion: string | undefined;
            row: number;
            shot: string | undefined;
            active: boolean;
            position?: number | undefined;
            work: string;
            unit: string;
            resultVersion: string | undefined;
            facet: string;
            pick: number;
            quote: string;
            page: string | undefined;
        }[];
    };
    beat: string;
    version: string;
    summary: {
        gaps: string[];
        kind: "note" | "scene";
        act: string | undefined;
        order: number | undefined;
        state: string;
    } | undefined;
} | {
    nextOffset?: number | undefined;
    offset: number;
    total: number;
    rows: unknown[];
    story?: string | undefined;
    history?: {
        kind: "note";
        format: 1;
        stage?: "draft" | undefined;
        text?: string | undefined;
        act?: string | undefined;
        order?: number | undefined;
    } | undefined;
    beat: string;
    version: string;
    summary: {
        gaps: string[];
        kind: "note" | "scene";
        act: string | undefined;
        order: number | undefined;
        state: string;
    } | undefined;
};
