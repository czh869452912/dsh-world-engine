import type { View } from './graph.js';
import type { FollowView } from '../project/preferences.js';
import type { Beat, Unit } from '../project/model.js';
import type { ScriptIndex } from '../project/script.js';
export declare function viewLookup(v: View, index: ScriptIndex, settings: FollowView, beat: Beat, unit: Unit, start: number, end: number, scene?: {
    text: string;
    pick?: number;
    action?: string;
    step?: number;
}[], manuscript?: {
    at: number;
    text: string;
    paragraph: number;
    part: number;
}[], visible?: {
    text: string;
    pick: number;
}[]): {
    scope: string;
    continuity: object[];
    supplied: string[];
    hints: {
        moreScene?: number | undefined;
        settings: string[];
        settingFields: number;
        manuscript: number;
        worldFacts: number;
        known: number;
        perceptions: number;
    };
    lookup: (input: unknown) => {
        match?: string | undefined;
        nextOffset?: number | undefined;
        results: ({
            kind: "perception";
            at: number;
            via?: string;
            text: string;
            spokenBy?: "pov" | "other";
        } | {
            kind: string;
            belief: string;
            value: import("../engine/model.js").Value;
        } | {
            kind: string;
            trust: {
                person: string;
                score: number;
            };
        } | {
            kind: string;
            attitude: {
                aspect: string;
                value: string | number | boolean;
                at: number;
                person: string;
            };
        } | {
            availableFrom?: number | undefined;
            kind: string;
            report: {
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
            };
        } | {
            name: string;
            field?: undefined;
            value?: undefined;
            kind: string;
        } | {
            name: string;
            field: string;
            value: string | number | boolean;
            kind: string;
        } | {
            kind: string;
            fact: string;
            value: import("../engine/model.js").Value;
            at: number;
        } | {
            at: number;
            text: string;
            paragraph: number;
            part: number;
            kind: string;
        } | {
            text: string;
            pick?: number;
            action?: string;
            step?: number;
            kind: string;
        } | {
            text: string;
            pick: number;
            kind: string;
        } | {
            kind: string;
            detail: string;
        })[];
    };
};
