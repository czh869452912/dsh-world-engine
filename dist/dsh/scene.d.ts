import type { Library } from '../project/store.js';
import type { View } from '../knowledge/graph.js';
export declare function observationPage(db: Library, book: string, input: unknown, offset?: number, limit?: number): {
    nextOffset?: number | undefined;
    offset?: number | undefined;
    omitted?: number | undefined;
    parts?: {
        section: string;
        row: number;
        part: number;
        count: number;
        text: string;
    }[] | undefined;
    assemble?: string | undefined;
    facets?: {
        text: string;
        via?: string;
        at?: number;
    }[] | undefined;
    mind: {
        relations?: {
            person: string;
            aspect: string;
            value: string | number | boolean;
            at: number;
        }[] | undefined;
        beliefs: {
            [k: string]: import("../engine/model.js").Value;
        };
        trust: {
            person: string;
            score: number;
        }[];
        memories: {
            trust?: {
                person: string;
                delta: number;
            } | undefined;
            attitude?: {
                person: string;
                aspects: {
                    [x: string]: import("../engine/model.js").Value;
                };
            } | undefined;
            note: string;
            at: number;
            via: string;
        }[];
    };
    observations: {
        fragment?: import("../engine/model.js").Fragment | undefined;
        memory?: {
            trust?: {
                person: string;
                delta: number;
            } | undefined;
            attitude?: {
                person: string;
                aspects: {
                    [x: string]: import("../engine/model.js").Value;
                };
            } | undefined;
            note: string;
        } | undefined;
        beliefs: {
            [x: string]: import("../engine/model.js").Value;
        };
        citation?: string | undefined;
        at: number;
        via: string;
    }[];
    actor: string | undefined;
    line: string;
    revision: number;
    at: number;
    cut: number;
    mode: "character" | "author" | "reader";
} | {
    nextOffset?: number | undefined;
    offset?: number | undefined;
    omitted?: number | undefined;
    parts?: {
        section: string;
        row: number;
        part: number;
        count: number;
        text: string;
    }[] | undefined;
    assemble?: string | undefined;
    facts: {
        [k: string]: import("../engine/model.js").Value;
    };
    passages: {
        number: number;
        chapter: string | undefined;
        text: string;
        at: number;
    }[];
    events: {
        at: number;
        title: string;
        actor: string | undefined;
        text: string;
        track: string;
    }[];
    promises: {
        title: string;
        state: string;
        anchors: string[];
        overdue: boolean;
    }[];
    line: string;
    revision: number;
    at: number;
    cut: number;
    mode: "character" | "author" | "reader";
} | {
    nextOffset?: number | undefined;
    offset?: number | undefined;
    omitted?: number | undefined;
    parts?: {
        section: string;
        row: number;
        part: number;
        count: number;
        text: string;
    }[] | undefined;
    assemble?: string | undefined;
    passages: {
        number: number;
        chapter: string | undefined;
        text: string;
        at: number;
    }[];
    line: string;
    revision: number;
    at: number;
    cut: number;
    mode: "character" | "author" | "reader";
} | {
    nextOffset?: number | undefined;
    offset?: number | undefined;
    omitted?: number | undefined;
    parts?: {
        section: string;
        row: number;
        part: number;
        count: number;
        text: string;
    }[] | undefined;
    assemble?: string | undefined;
    units: {
        number: number;
        at: number;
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
        }[];
    }[];
    line: string;
    revision: number;
    at: number;
    cut: number;
    mode: "character" | "author" | "reader";
};
export declare function actorScene(v: View, base: number, actor: string, horizon: number, offset?: number, limit?: number, revision?: number): string;
export declare function readScene(db: Library, book: string, session: string | undefined, { passage, base, actor, selected, offset, limit }: {
    offset?: number;
    limit?: number;
    passage?: string;
    base?: number;
    actor?: string;
    selected?: boolean;
}): string;
