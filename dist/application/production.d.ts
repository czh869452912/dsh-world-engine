import type { View } from '../knowledge/graph.js';
import type { Registry } from '../services/registry.js';
import { type ProductionChange } from '../project/productionChanges.js';
export declare const productionLimit = 6144;
export declare function productionDelta(rows: ProductionChange[], options: {
    limit: number;
    offset: number;
} | {
    limit: number;
    max: number;
}): {
    losses?: number | undefined;
    changes: ProductionChange[];
    total: number;
    omitted: number;
};
export declare function productionSummary(before: View, after: View, registry: Registry, target?: 'tool' | 'card', delta?: ProductionChange[], alreadyChecked?: boolean): {
    remaining: number;
    changedRemaining: number;
    next: {
        brief?: {
            scene: import("../services/outputs.js").VisibleScene;
            instructions: string;
            format: string;
        } | undefined;
        work: string;
        unit: string;
        reason?: undefined;
    } | {
        work: string;
        unit: string;
        reason: string;
    } | undefined;
    omitted?: {
        beats: number;
        works: number;
        units: number;
    } | undefined;
    diff?: {
        losses?: number | undefined;
        changes: ProductionChange[];
        total: number;
        omitted: number;
    } | undefined;
    totalBeats: number;
    beats: ({
        id: string;
        state: string;
    } | {
        state: string;
        stakes: string;
        sources: {
            id: string;
            at: number | undefined;
            status: string;
            effect: string | undefined;
            delivered: {
                at: number;
                to: string;
                via: string;
                index: number;
            }[] | undefined;
            usedBy: string;
            issue: string;
        }[];
        intent?: string | undefined;
        choice?: string | undefined;
        history?: {
            kind: "note" | "scene";
            act: string | undefined;
            order: number | undefined;
            state: string;
            gaps: string[];
        } | undefined;
        id: string;
        title: string | undefined;
        threads: string[];
        story: string;
    })[];
    works: {
        order?: string[] | undefined;
        style: string | undefined;
        seconds?: number | undefined;
        shots?: number | undefined;
        reader?: {
            before: number;
            after: number;
        } | undefined;
        id: string;
        title: string | undefined;
        module: string | undefined;
        total: number | undefined;
        written: number | undefined;
        ready: number | undefined;
    }[];
    units: {
        notes: string[] | undefined;
        style: string | undefined;
        gaps?: string[] | undefined;
        ready: boolean;
        draft?: boolean | undefined;
        written: boolean;
        number?: number | undefined;
        title?: string | undefined;
        work: string;
        unit: string;
    }[];
} | undefined;
