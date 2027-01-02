import type { View } from '../knowledge/graph.js';
import type { Project } from './model.js';
export type Delivery = {
    actor: string;
    source: string;
    via: string;
    index: number;
    delivered: number;
    at: number;
};
type Action = Project['rules'][number];
type Reply = Project['goals'][number];
type ContextVersion = 1 | 2;
export declare function replyContext(v: View, d: Delivery, version?: ContextVersion): {
    name: string;
    at: number;
    letter: {
        title?: string | undefined;
        text?: string | undefined;
        reported?: import("../engine/model.js").Facts | undefined;
        note?: string | undefined;
        citation?: string | undefined;
        via: string;
        delivered: number;
    };
    beliefs: {
        [k: string]: import("../engine/model.js").Value;
    };
    memories: {
        at: number;
        via: string;
        note: string;
    }[];
    trust: {
        person: string;
        score: number;
    }[];
} | undefined;
export declare function replyMenu(choices: Action[]): {
    choice: number;
    label: string;
    aim: string | undefined;
}[];
export declare function replyBasis(context: unknown, choices?: Action[]): string;
export declare function recordedChoices(p: Project, d: Delivery, choices?: string[]): {
    id: string;
    actor: string;
    needs: Record<string, string | number | boolean>;
    sets: Record<string, string | number | boolean>;
    trust?: {
        person: string;
        min: number;
    } | undefined;
    cost?: number | undefined;
    uses?: string[] | undefined;
    messages?: {
        via: string;
        to: string;
        fragment?: {
            detail: string;
            track: string;
            title: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        } | undefined;
        believes?: Record<string, string | number | boolean> | undefined;
        citation?: string | undefined;
        memory?: {
            note: string;
            trust?: {
                person: string;
                delta: number;
            } | undefined;
            attitude?: {
                person: string;
                aspects: Record<string, string | number | boolean>;
            } | undefined;
        } | undefined;
        delay?: number | undefined;
    }[] | undefined;
    fragment?: {
        detail: string;
        track: string;
        title: string;
        relation?: [string, string, string] | undefined;
        origin?: string | undefined;
        offstage?: boolean | undefined;
    } | undefined;
    onFailure?: {
        sets?: Record<string, string | number | boolean> | undefined;
        messages?: {
            via: string;
            to: string;
            fragment?: {
                detail: string;
                track: string;
                title: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
            citation?: string | undefined;
            memory?: {
                note: string;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
            } | undefined;
            delay?: number | undefined;
        }[] | undefined;
    } | undefined;
    produce?: Record<string, number> | undefined;
    interruptWhen?: Record<string, string | number | boolean> | undefined;
    consume?: Record<string, number> | undefined;
    duration?: number | undefined;
    offer?: {
        via: string;
        label: string;
        aim?: string | undefined;
    } | undefined;
}[] | undefined;
export declare function replyGoal(d: Delivery, rule: Action, context: NonNullable<ReturnType<typeof replyContext>>, version?: ContextVersion, choices?: Action[]): Reply;
export declare function replyProblems(v: View): {
    reason: string;
    goal: string;
}[];
export {};
