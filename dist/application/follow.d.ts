import type { View } from '../knowledge/graph.js';
import type { Unit } from '../project/model.js';
import { type AuthorSettings } from '../project/preferences.js';
export declare function followTargets(settings: AuthorSettings): ({
    since?: number | undefined;
    isolated?: boolean | undefined;
    includeSide?: boolean | undefined;
    pov: string;
    view?: undefined;
    work: string;
} | {
    since?: number | undefined;
    isolated?: boolean | undefined;
    includeSide?: boolean | undefined;
    view: "narrator" | "external" | "global";
    pov?: undefined;
    work: string;
})[];
type Target = ReturnType<typeof followTargets>[number];
type Plan = {
    op: 'work.plan';
    work?: string;
    unit: string;
    beats: string[];
    at: number;
    before?: string;
    pov?: string;
    view?: 'external' | 'narrator' | 'global';
    picks: NonNullable<Unit['picks']>;
    goal: string;
    stop: string;
};
type Volume = Target & {
    total: number;
    remaining: number;
    backlog: number;
};
type Follow = Volume & {
    volumes: Volume[];
    reviews?: number;
    repair?: {
        work: string;
        unit: string;
        beat: string;
    };
    blocked?: string;
    missing: string[];
    beat?: string;
    scene?: {
        title: string;
        at: number;
    };
    timeReview?: {
        work: string;
        context: boolean;
        steps: string[];
    }[];
    dialogueReview?: {
        work: string;
        pov: string;
        other: number;
        selected: number;
        needsReview: boolean;
    }[];
    speechReview?: {
        work: string;
        count: number;
        steps: string[];
    }[];
    unit?: string;
    plan?: Plan;
    next?: string;
    checkPerceptions?: {
        pov: string;
        unmarked: number;
        available: number;
    }[];
    profile?: {
        op: 'work.profile';
        work: string;
        title: string;
        module: 'novel';
    };
    isolated?: boolean;
    order?: {
        op: 'work.order';
        work: string;
        unit: string;
        before?: string;
    };
};
export declare function manuscriptFollow(before: View, after: View, settings?: AuthorSettings, catchUp?: boolean): Follow | undefined;
export declare function insertionPages(before: View, after: View, settings?: AuthorSettings): Set<string>;
export declare function checkCatchUp(before: View, after: View, settings: AuthorSettings, ops: {
    op: string;
    [key: string]: unknown;
}[]): void;
export declare function protectVolumes(before: View, after: View): void;
export {};
