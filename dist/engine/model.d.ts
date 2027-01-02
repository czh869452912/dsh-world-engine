/** All time coordinates are integer story ticks. IDs are stable within a branch. */
export type Value = string | number | boolean;
export type Facts = Record<string, Value>;
export interface Fragment {
    title: string;
    detail: string;
    track: string;
    /** Author-only story alignment. Neither a prerequisite nor a message. */
    origin?: string;
    offstage?: boolean;
    relation?: [string, string, string];
}
export interface Memory {
    attitude?: {
        person: string;
        aspects: Facts;
    };
    note: string;
    trust?: {
        person: string;
        delta: number;
    };
}
export interface Message {
    /** Public attribution deliberately disclosed to this recipient. Never an implicit event ID. */
    citation?: string;
    memory?: Memory;
    to: string;
    via: string;
    delay?: number;
    believes?: Facts;
    fragment?: Fragment;
}
export interface TrustGate {
    person: string;
    min: number;
}
export interface TrustCheck extends TrustGate {
    score: number;
    sources: string[];
    rule?: string;
}
export type Reaction = {
    kind: 'forward';
    cite?: boolean;
    key: string;
    via: string;
    channel: string;
    delay: number;
    to: string[];
    trust?: TrustGate;
} | {
    kind: 'verify';
    key: string;
    source: string;
    via: string;
    reward: number;
    penalty: number;
    distinctCitations?: boolean;
};
export interface Commitment {
    thread: string;
    milestones: Facts[];
    withdrawVia?: string;
}
export interface Influence {
    person: string;
    aspect: string;
    value: Value;
    weight: number;
}
export interface Policy {
    commitment?: Commitment;
    target?: Facts;
    gains: Record<string, number>;
    fears: Record<string, number>;
    veto?: string;
    trust?: TrustGate;
    notice?: string;
    influences?: Influence[];
}
export interface Workload {
    produce?: Record<string, number>;
    interruptWhen?: Facts;
    duration?: number;
    consume?: Record<string, number>;
}
export interface Occupation {
    interruptWhen?: Facts;
    until: number;
    release: string;
    resources: string[];
}
export interface ResponseBasis {
    index?: number;
    source: string;
    via: string;
    delivered: number;
    reason: string;
}
export interface Option extends Workload {
    checkpoint?: {
        unless: string[];
    };
    response?: ResponseBasis;
    repeat?: {
        every: number;
        end?: number;
    };
    routine?: string;
    hold?: {
        until: number;
        release: string;
    };
    policy?: Policy;
    reaction?: Reaction;
    decision?: {
        assessment?: {
            score: number;
            gains: Policy['gains'];
            fears: Policy['fears'];
            sources: string[];
            influences?: (Influence & {
                source: string;
            })[];
        };
        pursuit?: {
            thread: string;
            stage: number;
            total: number;
            completed: boolean;
            changedFrom?: string;
        };
        milestone?: boolean;
        previous?: string;
        trust?: TrustCheck[];
        activation?: {
            source: string;
            delivered: number;
            index?: number;
        };
        rule: string;
        steps: string[];
        beliefs: string;
    };
    id: string;
    at: number;
    until?: number;
    after?: string[];
    actor?: string;
    goal?: string;
    priority?: number;
    choice?: string;
    expects?: Facts;
    needs?: Facts;
    sets?: Facts;
    uses?: string[];
    messages?: Message[];
    onFailure?: {
        sets?: Facts;
        messages?: Message[];
    };
    fragment?: Fragment;
}
export interface Scenario {
    goals?: import('./planner.js').Goal[];
    rules?: import('./planner.js').Rule[];
    world: string;
    branch: string;
    domains: Record<string, Value[]>;
    actions: Option[];
}
export interface Evidence {
    key: string;
    value: Value;
    source: string;
}
export type Issue = {
    kind: 'prerequisite' | 'belief' | 'unknown' | 'mismatch' | 'busy' | 'deadline' | 'interrupted';
    key: string;
    expected?: Value;
    actual?: Value;
    source?: string;
};
export interface Outcome {
    response?: ResponseBasis;
    routine?: string;
    occupation?: Occupation;
    produced?: Record<string, number>;
    spent?: Record<string, number>;
    decision?: Option['decision'];
    id: string;
    at: number;
    actor?: string;
    goal?: string;
    choice?: string;
    status: 'success' | 'failed' | 'expired';
    causes: string[];
    informedBy: string[];
    issues: Issue[];
    sets: Facts;
    messages: Message[];
    fragment?: Fragment;
}
export interface Waiting {
    id: string;
    issues: Issue[];
    until?: number;
}
export interface Log {
    world: string;
    branch: string;
    through: number;
    events: Outcome[];
}
export interface Run extends Log {
    /** Internal cursor only. Committed results are not visible before completion. */
    pending?: Outcome[];
    waiting: Waiting[];
    paused: boolean;
    /** Bind a resume to the exact same declarative input. Not an authorization token. */
    input: string;
}
export declare function tick(n: number): number;
export declare function disclose(f: Fragment): Fragment;
