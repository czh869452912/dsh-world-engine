import type { View } from './graph.js';
import { type Difference } from '../project/evidence.js';
export type Credit = {
    ref: string;
    name: string;
    role: string;
};
type Moment = {
    beat: string;
    title: string;
    heading?: string;
    action?: string;
    end?: string;
};
type Tie = {
    from: string;
    to: string;
    label: string;
    ended?: boolean;
};
export type EventScene = {
    actor?: string;
    tracks: string[];
    moments: Moment[];
    credits: Credit[];
    changes: {
        at: number;
        kind: Difference['kind'];
        text: string;
    }[];
    ties: Tie[];
    deliveries: {
        at: number;
        to: string;
        via: string;
    }[];
};
export declare function eventScenes(view: View, time?: number, tracks?: {
    lane: (e: import("../engine/model.js").Outcome) => string;
    lanes: (e: import("../engine/model.js").Outcome) => string[];
    hidden: (e: import("../engine/model.js").Outcome) => boolean;
    resolve: (track?: string) => string | undefined;
    declarations: {
        id: string;
        name: string;
        kind: "object" | "thread" | "character" | "faction" | "location" | "lore";
        summary?: string | undefined;
        aliases?: string[] | undefined;
        profile?: Record<string, string | number | boolean> | undefined;
    }[];
    prose: Set<string>;
    linked: (e: Pick<import("../engine/model.js").Outcome, "id" | "fragment">) => string[];
    beats: Map<string, {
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
    }[]>;
}): Map<string, EventScene>;
export declare function eventLabel(e: View['events'][number]): string;
export declare function sceneHeadline(scene: EventScene, fallback: string): string;
export declare function sceneSummary(scene: EventScene, fallback?: string): string;
export declare function sceneConsequences(scene: EventScene, time: number): string[];
export {};
