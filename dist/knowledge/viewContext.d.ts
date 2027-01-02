import type { Beat, Unit } from '../project/model.js';
import type { Log } from '../engine/model.js';
import { type ScriptIndex } from '../project/script.js';
import type { FollowView } from '../project/preferences.js';
export declare function earlierScene(index: ScriptIndex, beat: Beat, current: Beat, start: number): boolean;
export declare function priorPerceptions(index: ScriptIndex, current: Beat, start: number, settings: FollowView): {
    kind: "perception";
    at: number;
    via?: string;
    text: string;
    spokenBy?: "pov" | "other";
}[];
export declare function actorMemories(log: Log, pov: string, end: number, names: Map<string, string>): ({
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
})[];
export declare function sceneFocus(beat: Beat, unit: Unit): {
    visible: string;
    priority(ref: string, name: string): 0 | 1 | 2 | 3;
};
export declare function continuity(settings: {
    name: string;
}[], memories: object[], perceptions: {
    text: string;
}[], facts: {
    fact: string;
}[], visible: string): object[];
