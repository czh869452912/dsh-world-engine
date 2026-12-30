import { revisionImpact } from './impact.js';
import type { evaluate } from './schema.js';
type Snapshot = ReturnType<typeof evaluate>;
export declare function impactSummary(impact: ReturnType<typeof revisionImpact>): {
    before: {
        count: number;
        events: string[];
        paths: {
            from: string;
            to: string;
            type: "cause" | "observation";
        }[];
        passages: string[];
        beats: string[] | undefined;
        units: {
            work: string;
            unit: string;
        }[] | undefined;
        promises: string[];
        assets: string[];
    };
    after: {
        count: number;
        events: string[];
        paths: {
            from: string;
            to: string;
            type: "cause" | "observation";
        }[];
        passages: string[];
        beats: string[] | undefined;
        units: {
            work: string;
            unit: string;
        }[] | undefined;
        promises: string[];
        assets: string[];
    };
};
export declare function changes<T extends {
    id: string;
}>(before: T[], after: T[]): {
    id: string;
    before?: T;
    after?: T;
}[];
export declare function trustReports(view: Snapshot): Map<string, {
    delivered: number;
    source: string;
    message: import("../engine/model.js").Message;
}[]>;
export declare function compare(before: Snapshot, after: Snapshot): {
    trust: {
        id: string;
        before?: {
            id: string;
            actor: string;
            person: string;
            score: number;
        } | undefined;
        after?: {
            id: string;
            actor: string;
            person: string;
            score: number;
        } | undefined;
    }[];
    production: import("./productionChanges.js").ProductionChange[];
    passageOrder: {
        from: number;
        to: number;
        id: string;
    }[];
    impact: {
        before: {
            beats?: string[] | undefined;
            units?: {
                links?: {
                    page: string | undefined;
                    shot: string | undefined;
                    row: number;
                    quote: string;
                    active: boolean;
                    step: string;
                    beat: string;
                    facet: string;
                }[] | undefined;
                work: string;
                unit: string;
                pages: string[];
            }[] | undefined;
            passages: {
                passage: string;
                position: number;
                event: string;
                evidence: boolean;
                edited: boolean;
            }[];
            promises: {
                index: number;
                question: string;
                anchors: {
                    passage: string;
                    quote: string;
                    role: string;
                }[];
            }[];
            assets: {
                name: string;
                mediaId: string | undefined;
                revision: number | undefined;
                links: {
                    id: string;
                    kind: "object" | "thread" | "person" | "character" | "faction" | "location" | "lore" | "event" | "chapter" | "passage" | "other";
                    version?: string | undefined;
                }[];
            }[];
            affected: string[];
            paths: {
                from: string;
                to: string;
                type: "cause" | "observation";
            }[];
        };
        after: {
            beats?: string[] | undefined;
            units?: {
                links?: {
                    page: string | undefined;
                    shot: string | undefined;
                    row: number;
                    quote: string;
                    active: boolean;
                    step: string;
                    beat: string;
                    facet: string;
                }[] | undefined;
                work: string;
                unit: string;
                pages: string[];
            }[] | undefined;
            passages: {
                passage: string;
                position: number;
                event: string;
                evidence: boolean;
                edited: boolean;
            }[];
            promises: {
                index: number;
                question: string;
                anchors: {
                    passage: string;
                    quote: string;
                    role: string;
                }[];
            }[];
            assets: {
                name: string;
                mediaId: string | undefined;
                revision: number | undefined;
                links: {
                    id: string;
                    kind: "object" | "thread" | "person" | "character" | "faction" | "location" | "lore" | "event" | "chapter" | "passage" | "other";
                    version?: string | undefined;
                }[];
            }[];
            affected: string[];
            paths: {
                from: string;
                to: string;
                type: "cause" | "observation";
            }[];
        };
    };
    from: number;
    to: number;
    planned: {
        id: string;
        at: number;
        title: string;
        actor: string | undefined;
    }[];
    events: {
        id: string;
        before?: import("../engine/model.js").Outcome | undefined;
        after?: import("../engine/model.js").Outcome | undefined;
    }[];
    waiting: {
        id: string;
        before?: import("../engine/model.js").Waiting | undefined;
        after?: import("../engine/model.js").Waiting | undefined;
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
    promises: {
        title: string;
        state: string;
        anchors: string[];
        overdue: boolean;
    }[];
    stale: string[];
};
export {};
