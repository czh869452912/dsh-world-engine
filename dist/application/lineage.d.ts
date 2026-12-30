import { digest } from '../project/digest.js';
export { digest };
import { z } from 'zod';
import type { Library, LineOrigin } from '../project/store.js';
import { type Project } from '../project/schema.js';
export declare const recipe: z.ZodDiscriminatedUnion<"kind", [z.ZodObject<{
    kind: z.ZodLiteral<"fork">;
    anchors: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    source: z.ZodString;
    name: z.ZodString;
}, "strip", z.ZodTypeAny, {
    source: string;
    name: string;
    kind: "fork";
    anchors: string[];
}, {
    source: string;
    name: string;
    kind: "fork";
    anchors?: string[] | undefined;
}>, z.ZodObject<{
    kind: z.ZodLiteral<"trial">;
    draft: z.ZodOptional<z.ZodString>;
    path: z.ZodString;
    anchors: z.ZodArray<z.ZodString, "many">;
    changes: z.ZodArray<z.ZodUnknown, "many">;
    until: z.ZodNumber;
    proof: z.ZodString;
    source: z.ZodString;
    name: z.ZodString;
}, "strip", z.ZodTypeAny, {
    source: string;
    until: number;
    name: string;
    kind: "trial";
    path: string;
    changes: unknown[];
    anchors: string[];
    proof: string;
    draft?: string | undefined;
}, {
    source: string;
    until: number;
    name: string;
    kind: "trial";
    path: string;
    changes: unknown[];
    anchors: string[];
    proof: string;
    draft?: string | undefined;
}>, z.ZodObject<{
    kind: z.ZodLiteral<"meeting">;
    actor: z.ZodString;
    alias: z.ZodString;
    recipient: z.ZodString;
    memories: z.ZodArray<z.ZodNumber, "many">;
    facts: z.ZodArray<z.ZodObject<{
        key: z.ZodString;
        choice: z.ZodEnum<["local", "incoming"]>;
    }, "strip", z.ZodTypeAny, {
        key: string;
        choice: "local" | "incoming";
    }, {
        key: string;
        choice: "local" | "incoming";
    }>, "many">;
    other: z.ZodString;
    note: z.ZodString;
    source: z.ZodString;
    name: z.ZodString;
}, "strip", z.ZodTypeAny, {
    actor: string;
    source: string;
    note: string;
    name: string;
    kind: "meeting";
    facts: {
        key: string;
        choice: "local" | "incoming";
    }[];
    other: string;
    recipient: string;
    alias: string;
    memories: number[];
}, {
    actor: string;
    source: string;
    note: string;
    name: string;
    kind: "meeting";
    facts: {
        key: string;
        choice: "local" | "incoming";
    }[];
    other: string;
    recipient: string;
    alias: string;
    memories: number[];
}>, z.ZodObject<{
    kind: z.ZodLiteral<"parallel">;
    otherName: z.ZodString;
    chapter: z.ZodString;
    requires: z.ZodArray<z.ZodString, "many">;
    other: z.ZodString;
    note: z.ZodString;
    source: z.ZodString;
    name: z.ZodString;
}, "strip", z.ZodTypeAny, {
    source: string;
    note: string;
    name: string;
    kind: "parallel";
    chapter: string;
    requires: string[];
    other: string;
    otherName: string;
}, {
    source: string;
    note: string;
    name: string;
    kind: "parallel";
    chapter: string;
    requires: string[];
    other: string;
    otherName: string;
}>]>;
export declare function lineDetails(db: Library, book: string, request: string, actor?: string): {
    people: string[];
    facts: {
        [k: string]: import("../engine/model.js").Value;
    };
    anchors: {
        remaining?: number | undefined;
        id: string;
        title: string;
        strength: "locked" | "guided" | "preferred" | "exploratory";
        state: import("../project/anchors.js").AnchorState;
        end: number;
        evidence: string | undefined;
        when: number | undefined;
        blocked: boolean;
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
export declare function contrast(db: Library, book: string, left: string, right: string): {
    production: import("../project/productionChanges.js").ProductionChange[];
    passageOrder: {
        from: number;
        to: number;
        id: string;
    }[];
    events: {
        detailBefore: string | undefined;
        detailAfter: string | undefined;
        statusBefore: "success" | "failed" | "expired" | undefined;
        statusAfter: "success" | "failed" | "expired" | undefined;
        id: string;
        before: string | undefined;
        after: string | undefined;
        from: number | undefined;
        to: number | undefined;
    }[];
    passages: {
        id: string;
        before: string | undefined;
        after: string | undefined;
        chapterBefore: string | undefined;
        chapterAfter: string | undefined;
    }[];
    facts: {
        key: string;
        before: import("../engine/model.js").Value;
        after: import("../engine/model.js").Value;
    }[];
    minds: {
        actor: string;
        before: {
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
            relations?: {
                person: string;
                aspect: string;
                value: string | number | boolean;
                at: number;
            }[] | undefined;
        };
        after: {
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
            relations?: {
                person: string;
                aspect: string;
                value: string | number | boolean;
                at: number;
            }[] | undefined;
        };
    }[];
    anchors: {
        item: {
            remaining?: number | undefined;
            id: string;
            title: string;
            strength: "locked" | "guided" | "preferred" | "exploratory";
            state: import("../project/anchors.js").AnchorState;
            end: number;
            evidence: string | undefined;
            when: number | undefined;
            blocked: boolean;
        };
        other: {
            remaining?: number | undefined;
            id: string;
            title: string;
            strength: "locked" | "guided" | "preferred" | "exploratory";
            state: import("../project/anchors.js").AnchorState;
            end: number;
            evidence: string | undefined;
            when: number | undefined;
            blocked: boolean;
        } | undefined;
        same: boolean;
    }[];
};
export declare function saveTrialDraft(db: Library, book: string, session: string, input: unknown): {
    task: string;
    step: number;
};
export declare function planLines(db: Library, book: string, input: unknown): {
    lines: {
        name: string;
        origin: LineOrigin;
        project: Project;
    }[];
    summaries: {
        name: string;
        through: number;
        origin: LineOrigin;
        anchors: {
            remaining?: number | undefined;
            id: string;
            title: string;
            strength: "locked" | "guided" | "preferred" | "exploratory";
            state: import("../project/anchors.js").AnchorState;
            end: number;
            evidence: string | undefined;
            when: number | undefined;
            blocked: boolean;
        }[];
        events: {
            id: string;
            before?: import("../engine/model.js").Outcome | undefined;
            after?: import("../engine/model.js").Outcome | undefined;
        }[];
        passages: {
            relink?: {
                before: {
                    at: number;
                    title: string;
                } | undefined;
                after: {
                    at: number;
                    title: string;
                } | undefined;
            } | undefined;
            id: string;
            before?: {
                id: string;
                event: string;
                version: string;
                text: string;
                reveals: string[];
                chapter?: string | undefined;
                outcome?: "failed" | "expired" | undefined;
            } | undefined;
            after?: {
                id: string;
                event: string;
                version: string;
                text: string;
                reveals: string[];
                chapter?: string | undefined;
                outcome?: "failed" | "expired" | undefined;
            } | undefined;
        }[];
        fields: string[];
        proof: string;
    }[];
    token: string;
};
