import { type Issue, type Option, type Outcome, type Message } from './model.js';
export declare function checkReaction(a: Option, byId: Map<string, Option>): void;
export declare function react(a: Option, events: Outcome[], at: number): {
    messages: Message[];
    sources: string[];
    issue?: Issue;
};
