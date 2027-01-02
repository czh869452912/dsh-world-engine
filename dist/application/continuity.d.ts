import type { View } from '../knowledge/graph.js';
import type { Beat, Unit, Work } from '../project/model.js';
import { type ScriptIndex } from '../project/script.js';
export declare function priorWriting(v: View, index: ScriptIndex, work: Work, unit: Unit, beat: Beat, start: number): Generator<{
    prev: {
        id: string;
        goal: string;
        version: string;
        beats: string[];
        stop: string;
        at?: number | undefined;
        reports?: {
            source: string;
            index: number;
        }[] | undefined;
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
                    cut: string;
                    framing: string;
                    camera: string;
                    blocking: string;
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
                    silent: boolean;
                    cast: string[];
                    setting: "内景" | "外景" | "内外景";
                    time: string;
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
    };
    blocks: {
        text: string;
        seconds?: number | undefined;
        shot?: {
            id: string;
            cut: string;
            framing: string;
            camera: string;
            blocking: string;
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
            silent: boolean;
            cast: string[];
            setting: "内景" | "外景" | "内外景";
            time: string;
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
    }[] | {
        id: string;
        event: string;
        version: string;
        text: string;
        reveals: string[];
        chapter?: string | undefined;
        outcome?: "failed" | "expired" | undefined;
    }[];
    when: number;
}, void, unknown>;
export declare function scriptEnding(index: ScriptIndex, timeline?: {
    beat: {
        id: string;
        sources: string[];
        choice: string;
        version: string;
        threads: string[];
        intent: string;
        stakes: string;
        title?: string | undefined;
        trigger?: string | undefined;
        story?: string | undefined;
        history?: {
            kind: "scene";
            format: 1;
            stage?: "draft" | undefined;
            steps?: {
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
            }[] | undefined;
            end?: string | undefined;
            heading?: string | undefined;
            present?: string[] | undefined;
            start?: string | undefined;
            silent?: boolean | undefined;
            act?: string | undefined;
            order?: number | undefined;
        } | {
            kind: "note";
            format: 1;
            stage?: "draft" | undefined;
            text?: string | undefined;
            act?: string | undefined;
            order?: number | undefined;
        } | undefined;
        place?: string | undefined;
        cast?: {
            ref: string;
            role: string;
        }[] | undefined;
        turn?: {
            after: string;
            evidence: string;
            before: string;
        } | undefined;
    };
    at: number;
}[]): {
    beat: string;
    at: number;
    review: boolean;
    last?: undefined;
    end?: undefined;
} | {
    beat: string;
    at: number;
    last: {
        step: string;
        actor: string | undefined;
        kind: "action" | "dialogue" | "sound" | "environment";
        text: string;
    }[];
    end: string;
    review?: undefined;
} | undefined;
export declare function manuscriptContinuity(v: View, workId: string, unitId: string): {
    review: string;
    interleaved?: boolean | undefined;
    work: string;
    unit: string;
    before: {
        excerpt?: "end" | "start" | undefined;
        unit: string | undefined;
        pov: string | undefined;
        view: "narrator" | "external" | "global" | undefined;
        state: string;
        text: string;
        page?: string;
        version?: string;
        row: number;
    } | undefined;
    opening: {
        excerpt?: "end" | "start" | undefined;
        unit: string | undefined;
        pov: string | undefined;
        view: "narrator" | "external" | "global" | undefined;
        state: string;
        text: string;
        page?: string;
        version?: string;
        row: number;
    } | undefined;
    ending: {
        excerpt?: "end" | "start" | undefined;
        unit: string | undefined;
        pov: string | undefined;
        view: "narrator" | "external" | "global" | undefined;
        state: string;
        text: string;
        page?: string;
        version?: string;
        row: number;
    } | undefined;
    after: {
        excerpt?: "end" | "start" | undefined;
        unit: string | undefined;
        pov: string | undefined;
        view: "narrator" | "external" | "global" | undefined;
        state: string;
        text: string;
        page?: string;
        version?: string;
        row: number;
    } | undefined;
} | {
    review: string;
    interleaved?: boolean | undefined;
    sameView: {
        unit: string;
        at: number;
        text: string;
    };
    work: string;
    unit: string;
    before: {
        excerpt?: "end" | "start" | undefined;
        unit: string | undefined;
        pov: string | undefined;
        view: "narrator" | "external" | "global" | undefined;
        state: string;
        text: string;
        page?: string;
        version?: string;
        row: number;
    } | undefined;
    opening: {
        excerpt?: "end" | "start" | undefined;
        unit: string | undefined;
        pov: string | undefined;
        view: "narrator" | "external" | "global" | undefined;
        state: string;
        text: string;
        page?: string;
        version?: string;
        row: number;
    } | undefined;
    ending: {
        excerpt?: "end" | "start" | undefined;
        unit: string | undefined;
        pov: string | undefined;
        view: "narrator" | "external" | "global" | undefined;
        state: string;
        text: string;
        page?: string;
        version?: string;
        row: number;
    } | undefined;
    after: {
        excerpt?: "end" | "start" | undefined;
        unit: string | undefined;
        pov: string | undefined;
        view: "narrator" | "external" | "global" | undefined;
        state: string;
        text: string;
        page?: string;
        version?: string;
        row: number;
    } | undefined;
};
