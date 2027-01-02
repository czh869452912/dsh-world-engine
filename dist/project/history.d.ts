import type { Beat, HistoryStep, Project, Unit } from './model.js';
import type { ScriptIndex } from './script.js';
export declare const senses: {
    sight: string;
    hearing: string;
    touch: string;
    smell: string;
    taste: string;
};
export declare const speechLabels: {
    pov: string;
    other: string;
};
export declare function quoteLabel(f: NonNullable<HistoryStep['facets']>[number], relative?: boolean): string | undefined;
export declare const stepsOf: (b: Beat) => {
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
}[];
export declare function dialogueCoverage(beat: Beat, pov: string, picks: Unit['picks']): {
    other: number;
    selected: number;
    needsReview: boolean;
} | undefined;
export declare function sceneParticipants(b: Beat, event?: string): {
    ref: string;
    role: string;
}[];
export declare function storyText(b: Beat, label?: (ref: string) => string | undefined): string;
export declare function matchesScene(b: Beat, key: string, label: (ref: string) => string | undefined): boolean;
export declare const pickKey: (p: NonNullable<Unit["picks"]>[number]) => string;
export declare const stepSource: (b: Beat, s: HistoryStep) => string | undefined;
export declare function checkHistory(p: Project, requireRef: (ref: string) => void): void;
export declare function historyGaps(b: Beat, index: ScriptIndex): string[];
export declare function historyState(b: Beat, index: ScriptIndex): {
    kind: "note" | "scene";
    act: string | undefined;
    order: number | undefined;
    state: string;
    gaps: string[];
} | undefined;
export declare function selectedFacets(u: Unit, beats: Beat[], index: ScriptIndex, at: number): {
    source: string;
    at: number;
    facet: {
        id: string;
        text: string;
        via?: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
        viewer?: string | undefined;
        scope?: "narrator" | "external" | "global" | undefined;
        verbatim?: true | undefined;
        spokenBy?: "pov" | "other" | undefined;
        pace?: "linger" | "brief" | undefined;
        transition?: "continue" | "cut" | "return" | undefined;
    };
}[];
export declare function historyLens(index: ScriptIndex, viewer: string, at: number): {
    at: number;
    via: string;
    text: string;
    spokenBy?: "pov" | "other";
}[];
