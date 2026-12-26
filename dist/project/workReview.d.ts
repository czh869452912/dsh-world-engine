import type { Work } from './model.js';
export declare function workReview(w: Work, versions: ReadonlyMap<string, string>): {
    delivery: {
        total: number;
        written: number;
        ready: number;
        seconds: number;
        remaining: {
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
        byUnit: Map<string, string[]>;
        issues: {
            unit?: string;
            reason: string;
        }[];
        draftReady: boolean;
        complete: boolean;
    };
    review: {
        work: string;
        unit: string;
        changed: boolean;
        reason: string;
        draft: boolean;
    }[];
};
