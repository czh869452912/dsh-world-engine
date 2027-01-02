import { type Reports } from './history.js';
import { type Issue, type Option, type Outcome, type Message, type Reaction } from './model.js';
export declare function checkReaction(a: Option, byId: Map<string, Option>): void;
export declare function reactionReports<T extends Reports[number]>(r: Reaction, reports: T[]): {
    current: import("./model.js").Evidence;
    evidence: T | undefined;
    prior: T | undefined;
    distinct: boolean | undefined;
} | undefined;
export declare function react(a: Option, events: Outcome[], reports: Reports): {
    messages: Message[];
    sources: string[];
    issue?: Issue;
};
