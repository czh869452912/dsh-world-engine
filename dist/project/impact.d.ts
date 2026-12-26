import type { evaluate } from './schema.js';
type Snapshot = ReturnType<typeof evaluate>;
type Change = {
    id: string;
};
/** Trace explicit evidence on both sides. A changed cause can warrant review
 * even if an existing downstream event still has the same successful outcome. */
export declare function revisionImpact(before: Snapshot, after: Snapshot, events: Change[], passages: Change[]): {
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
                kind: "object" | "person" | "thread" | "event" | "passage" | "chapter" | "other" | "character" | "faction" | "location" | "lore";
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
                kind: "object" | "person" | "thread" | "event" | "passage" | "chapter" | "other" | "character" | "faction" | "location" | "lore";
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
export {};
