import type { Project, Unit, Work } from './model.js';
export declare function publishedUnits(work: Work): {
    id: string;
    goal: string;
    version: string;
    beats: string[];
    stop: string;
    at?: number | undefined;
    pov?: string | undefined;
    view?: "narrator" | "external" | "global" | undefined;
    picks?: {
        step: string;
        beat: string;
        facet: string;
    }[] | undefined;
    requires?: {
        step: string;
        beat: string;
        facet: string;
        unit: string;
    }[] | undefined;
    tellingAt?: number | undefined;
    entry?: string | undefined;
    show?: string[] | undefined;
    reports?: {
        source: string;
        index: number;
    }[] | undefined;
    direction?: string | undefined;
    spec?: {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    } | undefined;
    result?: {
        version: string;
        basis: string;
        uses?: {
            quote: string;
            pick: number;
            row: number;
            shot?: string | undefined;
        }[] | undefined;
        sources?: {
            version: string;
            beat: string;
        }[] | undefined;
        evidence?: {
            picks: {
                step: string;
                beat: string;
                facet: string;
            }[];
            plan: string;
        } | undefined;
        draft?: true | undefined;
        styleVersion?: string | undefined;
        disclosed?: number[] | undefined;
        pageVersions?: string[] | undefined;
        pages?: string[] | undefined;
        blocks?: {
            text: string;
            seconds?: number | undefined;
            shot?: {
                id: string;
                framing: string;
                camera: string;
                blocking: string;
                cut: string;
                dialogue?: {
                    speaker: string;
                    line: string;
                    cue?: string | undefined;
                }[] | undefined;
                poses?: {
                    frame: number;
                    pose: string;
                }[] | undefined;
            } | undefined;
            caption?: string | undefined;
            part?: {
                type: "heading";
                scene: string;
                time: string;
                silent: boolean;
                cast: string[];
                setting: "内景" | "外景" | "内外景";
            } | {
                type: "action";
            } | {
                type: "dialogue";
                speaker: string;
                cue?: string | undefined;
            } | {
                type: "sound";
            } | {
                type: "end";
            } | undefined;
            covers?: number[] | undefined;
        }[] | undefined;
        notes?: string[] | undefined;
    } | undefined;
    selection?: string | undefined;
}[];
export declare function publicationCounts(authorCut: number, works: Project['works']): {
    cut: number;
    authorCut: number;
} | {
    cut: number;
    authorCut?: undefined;
};
export declare function publishedPages(p: Project): {
    id: string;
    event: string;
    version: string;
    text: string;
    reveals: string[];
    chapter?: string | undefined;
    outcome?: "failed" | "expired" | undefined;
}[];
export declare function readerChange(before: Project, after: Project, work: string): {
    before: number;
    after: number;
};
export declare function checkManuscriptOrder(p: Project): void;
export declare function keepDraft(unit: Unit, change: {
    append?: unknown;
    replaceShot?: unknown;
    draft?: unknown;
}): boolean;
