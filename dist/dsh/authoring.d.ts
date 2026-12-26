import type { Project } from '../project/model.js';
import type { Domain } from '../services/registry.js';
import type { Library } from '../project/store.js';
export declare function sessionContext(db: Library, session: string): string;
export declare const scriptGuide: string;
export declare const historyExample: {
    setup: string;
    beat: {
        op: string;
        id: string;
        title: string;
        threads: string[];
        place: string;
        cast: {
            ref: string;
            role: string;
        }[];
        intent: string;
        choice: string;
        stakes: string;
        attempt: {
            id: string;
            actor: string;
            at: number;
        };
        history: {
            format: number;
            kind: string;
            act: string;
            order: number;
            heading: string;
            present: string[];
            start: string;
            silent: boolean;
            steps: ({
                id: string;
                kind: string;
                actor: string;
                text: string;
                links?: undefined;
                facets?: undefined;
            } | {
                id: string;
                kind: string;
                actor: string;
                text: string;
                links: {
                    ref: string;
                    role: string;
                }[];
                facets?: undefined;
            } | {
                id: string;
                kind: string;
                actor: string;
                text: string;
                facets: ({
                    id: string;
                    viewer: string;
                    via: string;
                    text: string;
                    scope?: undefined;
                } | {
                    id: string;
                    scope: string;
                    text: string;
                    viewer?: undefined;
                    via?: undefined;
                })[];
                links?: undefined;
            })[];
            end: string;
        };
    };
    advance: {
        op: string;
        to: number;
    };
    check: {
        kind: string;
        beats: string[];
    };
    adaptation: {
        op: string;
        unit: string;
        beats: string[];
        pov: string;
        at: number;
        picks: {
            beat: string;
            step: string;
            facet: string;
        }[];
        goal: string;
        stop: string;
    };
    manuscript: {
        op: string;
        unit: string;
        paragraphs: string[];
        uses: {
            pick: number;
            row: number;
            quote: string;
        }[];
    };
};
type Change = Record<string, unknown>;
export declare const hasScriptExample: (op: unknown) => op is string;
export declare function scriptInputs(domain: Domain, requested: string[]): {
    inputs: {
        example: Change;
        op: string;
        required: string[];
        optional: string[];
    }[];
} | {
    inputs?: undefined;
};
export declare function normalizeRecord(change: Change, project: Project): Change;
export declare function checkScriptInput(changes: Change[], project: Project): void;
export declare function relationReview(operations: Change[], initial?: Project): string | undefined;
export declare function draftObjective(operations: Change[], prose: boolean): "移除与修订" | "剧本创作" | "暗线推进" | "世界设定" | "创作草稿";
export {};
