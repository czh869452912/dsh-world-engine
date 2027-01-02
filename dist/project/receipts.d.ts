import { type Outcome, type Value } from '../engine/index.js';
import type { Project } from './model.js';
type Receipt = {
    source: string;
    index: number;
};
type Reply = {
    event: Outcome;
    state: 'answered' | 'attempted' | 'acted';
};
export declare function decisionReads(events: Outcome[], project?: Project): (e: Outcome) => {
    at: number;
    action: {
        at: number;
        id: string;
        actor?: string | undefined;
        needs?: Record<string, string | number | boolean> | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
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
        response?: {
            source: string;
            delivered: number;
            via: string;
            reason: string;
            index?: number | undefined;
        } | undefined;
        until?: number | undefined;
        after?: string[] | undefined;
        goal?: string | undefined;
        priority?: number | undefined;
        choice?: string | undefined;
        expects?: Record<string, string | number | boolean> | undefined;
        produce?: Record<string, number> | undefined;
        interruptWhen?: Record<string, string | number | boolean> | undefined;
        consume?: Record<string, number> | undefined;
        duration?: number | undefined;
    } | {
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
    } | undefined;
    reaction: {
        via: string;
        key: string;
        channel: string;
        delay: number;
        to: string[];
        trust: {
            person: string;
            min: number;
        } | undefined;
        cite?: boolean | undefined;
        kind: "forward";
    } | {
        key: string;
        via: string;
        source: string;
        reward: number;
        penalty: number;
        distinctCitations?: boolean | undefined;
        kind: "verify";
    } | undefined;
    trigger: {
        via: string;
        believes?: import("../engine/model.js").Facts;
        exact?: {
            source: string;
            index: number;
            delivered: number;
            rule: string;
        };
    } | undefined;
    trust: (source: string, person?: string) => boolean;
    belief: (source: string, field: string, delivered: number, index?: number) => boolean;
    attitude: (source: string, person: string | undefined, aspect: string, value?: Value) => boolean;
};
/** Author links distinguish a consulted trust threshold from a source that
 * influenced this action. Keep raw events intact for revision verification. */
export declare function authorSources(events: Outcome[], project: Project): (e: Outcome) => string[];
export declare function authorEvent(events: Outcome[], project: Project): (e: Outcome) => Outcome & {
    considered?: string[];
};
export declare function receiptUses(events: Outcome[], through: number, project?: Project): ({ source, index }: Receipt) => Reply | undefined;
export {};
