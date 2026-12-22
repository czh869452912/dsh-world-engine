import { z } from 'zod';
export declare const id: z.ZodString;
export declare const profilePatch: z.ZodEffects<z.ZodRecord<z.ZodEffects<z.ZodString, string, string>, z.ZodNullable<z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>, Record<string, string | number | boolean | null>, Record<string, string | number | boolean | null>>;
export declare const entity: z.ZodEffects<z.ZodObject<{
    id: z.ZodString;
    kind: z.ZodEnum<["character", "location", "object", "faction", "thread", "lore"]>;
    name: z.ZodString;
    aliases: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    summary: z.ZodOptional<z.ZodString>;
    profile: z.ZodOptional<z.ZodEffects<z.ZodRecord<z.ZodEffects<z.ZodString, string, string>, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>, Record<string, string | number | boolean>, Record<string, string | number | boolean>>>;
}, "strict", z.ZodTypeAny, {
    name: string;
    id: string;
    kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
    summary?: string | undefined;
    aliases?: string[] | undefined;
    profile?: Record<string, string | number | boolean> | undefined;
}, {
    name: string;
    id: string;
    kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
    summary?: string | undefined;
    aliases?: string[] | undefined;
    profile?: Record<string, string | number | boolean> | undefined;
}>, {
    name: string;
    id: string;
    kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
    summary?: string | undefined;
    aliases?: string[] | undefined;
    profile?: Record<string, string | number | boolean> | undefined;
}, {
    name: string;
    id: string;
    kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
    summary?: string | undefined;
    aliases?: string[] | undefined;
    profile?: Record<string, string | number | boolean> | undefined;
}>;
export type Entity = z.infer<typeof entity>;
export declare const relation: z.ZodObject<{
    id: z.ZodString;
    from: z.ZodString;
    to: z.ZodString;
    label: z.ZodString;
    membership: z.ZodOptional<z.ZodBoolean>;
    event: z.ZodOptional<z.ZodString>;
    ended: z.ZodOptional<z.ZodBoolean>;
}, "strict", z.ZodTypeAny, {
    id: string;
    from: string;
    to: string;
    label: string;
    membership?: boolean | undefined;
    event?: string | undefined;
    ended?: boolean | undefined;
}, {
    id: string;
    from: string;
    to: string;
    label: string;
    membership?: boolean | undefined;
    event?: string | undefined;
    ended?: boolean | undefined;
}>;
export declare const consume: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodNumber>>;
export declare const commitment: z.ZodOptional<z.ZodObject<{
    thread: z.ZodString;
    milestones: z.ZodArray<z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>, Record<string, string | number | boolean>, Record<string, string | number | boolean>>, "many">;
    withdrawVia: z.ZodOptional<z.ZodString>;
}, "strict", z.ZodTypeAny, {
    thread: string;
    milestones: Record<string, string | number | boolean>[];
    withdrawVia?: string | undefined;
}, {
    thread: string;
    milestones: Record<string, string | number | boolean>[];
    withdrawVia?: string | undefined;
}>>;
export declare const compiledActions: z.ZodArray<z.ZodObject<{
    response: z.ZodOptional<z.ZodObject<{
        source: z.ZodString;
        via: z.ZodString;
        delivered: z.ZodNumber;
        index: z.ZodOptional<z.ZodNumber>;
        reason: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        via: string;
        source: string;
        delivered: number;
        reason: string;
        index?: number | undefined;
    }, {
        via: string;
        source: string;
        delivered: number;
        reason: string;
        index?: number | undefined;
    }>>;
    goal: z.ZodOptional<z.ZodString>;
    choice: z.ZodOptional<z.ZodString>;
    expects: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
    after: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    at: z.ZodNumber;
    priority: z.ZodOptional<z.ZodNumber>;
    until: z.ZodOptional<z.ZodNumber>;
    messages: z.ZodOptional<z.ZodArray<z.ZodObject<{
        to: z.ZodString;
        via: z.ZodString;
        memory: z.ZodOptional<z.ZodObject<{
            note: z.ZodString;
            attitude: z.ZodOptional<z.ZodObject<{
                person: z.ZodString;
                aspects: z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>, Record<string, string | number | boolean>, Record<string, string | number | boolean>>;
            }, "strict", z.ZodTypeAny, {
                person: string;
                aspects: Record<string, string | number | boolean>;
            }, {
                person: string;
                aspects: Record<string, string | number | boolean>;
            }>>;
            trust: z.ZodOptional<z.ZodObject<{
                person: z.ZodString;
                delta: z.ZodNumber;
            }, "strict", z.ZodTypeAny, {
                person: string;
                delta: number;
            }, {
                person: string;
                delta: number;
            }>>;
        }, "strict", z.ZodTypeAny, {
            note: string;
            attitude?: {
                person: string;
                aspects: Record<string, string | number | boolean>;
            } | undefined;
            trust?: {
                person: string;
                delta: number;
            } | undefined;
        }, {
            note: string;
            attitude?: {
                person: string;
                aspects: Record<string, string | number | boolean>;
            } | undefined;
            trust?: {
                person: string;
                delta: number;
            } | undefined;
        }>>;
        delay: z.ZodOptional<z.ZodNumber>;
        believes: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
        fragment: z.ZodOptional<z.ZodObject<{
            track: z.ZodString;
            title: z.ZodString;
            detail: z.ZodString;
            relation: z.ZodOptional<z.ZodTuple<[z.ZodString, z.ZodString, z.ZodString], null>>;
            origin: z.ZodOptional<z.ZodString>;
            offstage: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            track: string;
            title: string;
            detail: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        }, {
            track: string;
            title: string;
            detail: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        }>>;
    }, "strict", z.ZodTypeAny, {
        to: string;
        via: string;
        memory?: {
            note: string;
            attitude?: {
                person: string;
                aspects: Record<string, string | number | boolean>;
            } | undefined;
            trust?: {
                person: string;
                delta: number;
            } | undefined;
        } | undefined;
        delay?: number | undefined;
        believes?: Record<string, string | number | boolean> | undefined;
        fragment?: {
            track: string;
            title: string;
            detail: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        } | undefined;
    }, {
        to: string;
        via: string;
        memory?: {
            note: string;
            attitude?: {
                person: string;
                aspects: Record<string, string | number | boolean>;
            } | undefined;
            trust?: {
                person: string;
                delta: number;
            } | undefined;
        } | undefined;
        delay?: number | undefined;
        believes?: Record<string, string | number | boolean> | undefined;
        fragment?: {
            track: string;
            title: string;
            detail: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        } | undefined;
    }>, "many">>;
    sets: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
    produce: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodNumber>>;
    interruptWhen: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
    consume: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodNumber>>;
    duration: z.ZodOptional<z.ZodNumber>;
    id: z.ZodString;
    actor: z.ZodOptional<z.ZodString>;
    needs: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
    uses: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    fragment: z.ZodOptional<z.ZodObject<{
        track: z.ZodString;
        title: z.ZodString;
        detail: z.ZodString;
        relation: z.ZodOptional<z.ZodTuple<[z.ZodString, z.ZodString, z.ZodString], null>>;
        origin: z.ZodOptional<z.ZodString>;
        offstage: z.ZodOptional<z.ZodBoolean>;
    }, "strict", z.ZodTypeAny, {
        track: string;
        title: string;
        detail: string;
        relation?: [string, string, string] | undefined;
        origin?: string | undefined;
        offstage?: boolean | undefined;
    }, {
        track: string;
        title: string;
        detail: string;
        relation?: [string, string, string] | undefined;
        origin?: string | undefined;
        offstage?: boolean | undefined;
    }>>;
    onFailure: z.ZodOptional<z.ZodObject<{
        messages: z.ZodOptional<z.ZodArray<z.ZodObject<{
            to: z.ZodString;
            via: z.ZodString;
            memory: z.ZodOptional<z.ZodObject<{
                note: z.ZodString;
                attitude: z.ZodOptional<z.ZodObject<{
                    person: z.ZodString;
                    aspects: z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>, Record<string, string | number | boolean>, Record<string, string | number | boolean>>;
                }, "strict", z.ZodTypeAny, {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                }, {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                }>>;
                trust: z.ZodOptional<z.ZodObject<{
                    person: z.ZodString;
                    delta: z.ZodNumber;
                }, "strict", z.ZodTypeAny, {
                    person: string;
                    delta: number;
                }, {
                    person: string;
                    delta: number;
                }>>;
            }, "strict", z.ZodTypeAny, {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            }, {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            }>>;
            delay: z.ZodOptional<z.ZodNumber>;
            believes: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
            fragment: z.ZodOptional<z.ZodObject<{
                track: z.ZodString;
                title: z.ZodString;
                detail: z.ZodString;
                relation: z.ZodOptional<z.ZodTuple<[z.ZodString, z.ZodString, z.ZodString], null>>;
                origin: z.ZodOptional<z.ZodString>;
                offstage: z.ZodOptional<z.ZodBoolean>;
            }, "strict", z.ZodTypeAny, {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            }, {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            }>>;
        }, "strict", z.ZodTypeAny, {
            to: string;
            via: string;
            memory?: {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            } | undefined;
            delay?: number | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
            fragment?: {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
        }, {
            to: string;
            via: string;
            memory?: {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            } | undefined;
            delay?: number | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
            fragment?: {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
        }>, "many">>;
        sets: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
    }, "strict", z.ZodTypeAny, {
        messages?: {
            to: string;
            via: string;
            memory?: {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            } | undefined;
            delay?: number | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
            fragment?: {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
        }[] | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
    }, {
        messages?: {
            to: string;
            via: string;
            memory?: {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            } | undefined;
            delay?: number | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
            fragment?: {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
        }[] | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
    }>>;
} & {
    repeat: z.ZodOptional<z.ZodObject<{
        every: z.ZodNumber;
        end: z.ZodOptional<z.ZodNumber>;
    }, "strict", z.ZodTypeAny, {
        every: number;
        end?: number | undefined;
    }, {
        every: number;
        end?: number | undefined;
    }>>;
    hold: z.ZodOptional<z.ZodObject<{
        until: z.ZodNumber;
        release: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        until: number;
        release: string;
    }, {
        until: number;
        release: string;
    }>>;
    policy: z.ZodOptional<z.ZodObject<{
        target: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
        commitment: z.ZodOptional<z.ZodObject<{
            thread: z.ZodString;
            milestones: z.ZodArray<z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>, Record<string, string | number | boolean>, Record<string, string | number | boolean>>, "many">;
            withdrawVia: z.ZodOptional<z.ZodString>;
        }, "strict", z.ZodTypeAny, {
            thread: string;
            milestones: Record<string, string | number | boolean>[];
            withdrawVia?: string | undefined;
        }, {
            thread: string;
            milestones: Record<string, string | number | boolean>[];
            withdrawVia?: string | undefined;
        }>>;
        gains: z.ZodRecord<z.ZodString, z.ZodNumber>;
        fears: z.ZodRecord<z.ZodString, z.ZodNumber>;
        veto: z.ZodOptional<z.ZodString>;
        trust: z.ZodOptional<z.ZodObject<{
            person: z.ZodString;
            min: z.ZodNumber;
        }, "strict", z.ZodTypeAny, {
            person: string;
            min: number;
        }, {
            person: string;
            min: number;
        }>>;
        notice: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
        gains: Record<string, number>;
        fears: Record<string, number>;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        target?: Record<string, string | number | boolean> | undefined;
        commitment?: {
            thread: string;
            milestones: Record<string, string | number | boolean>[];
            withdrawVia?: string | undefined;
        } | undefined;
        veto?: string | undefined;
        notice?: string | undefined;
    }, {
        gains: Record<string, number>;
        fears: Record<string, number>;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        target?: Record<string, string | number | boolean> | undefined;
        commitment?: {
            thread: string;
            milestones: Record<string, string | number | boolean>[];
            withdrawVia?: string | undefined;
        } | undefined;
        veto?: string | undefined;
        notice?: string | undefined;
    }>>;
    reaction: z.ZodOptional<z.ZodDiscriminatedUnion<"kind", [z.ZodObject<{
        kind: z.ZodLiteral<"forward">;
        key: z.ZodString;
        via: z.ZodString;
        channel: z.ZodString;
        delay: z.ZodNumber;
        to: z.ZodArray<z.ZodString, "many">;
        trust: z.ZodOptional<z.ZodObject<{
            person: z.ZodString;
            min: z.ZodNumber;
        }, "strict", z.ZodTypeAny, {
            person: string;
            min: number;
        }, {
            person: string;
            min: number;
        }>>;
    }, "strict", z.ZodTypeAny, {
        key: string;
        kind: "forward";
        to: string[];
        via: string;
        delay: number;
        channel: string;
        trust?: {
            person: string;
            min: number;
        } | undefined;
    }, {
        key: string;
        kind: "forward";
        to: string[];
        via: string;
        delay: number;
        channel: string;
        trust?: {
            person: string;
            min: number;
        } | undefined;
    }>, z.ZodObject<{
        kind: z.ZodLiteral<"verify">;
        key: z.ZodString;
        via: z.ZodString;
        source: z.ZodString;
        reward: z.ZodNumber;
        penalty: z.ZodNumber;
    }, "strict", z.ZodTypeAny, {
        key: string;
        kind: "verify";
        via: string;
        source: string;
        reward: number;
        penalty: number;
    }, {
        key: string;
        kind: "verify";
        via: string;
        source: string;
        reward: number;
        penalty: number;
    }>]>>;
}, "strict", z.ZodTypeAny, {
    at: number;
    id: string;
    fragment?: {
        track: string;
        title: string;
        detail: string;
        relation?: [string, string, string] | undefined;
        origin?: string | undefined;
        offstage?: boolean | undefined;
    } | undefined;
    messages?: {
        to: string;
        via: string;
        memory?: {
            note: string;
            attitude?: {
                person: string;
                aspects: Record<string, string | number | boolean>;
            } | undefined;
            trust?: {
                person: string;
                delta: number;
            } | undefined;
        } | undefined;
        delay?: number | undefined;
        believes?: Record<string, string | number | boolean> | undefined;
        fragment?: {
            track: string;
            title: string;
            detail: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        } | undefined;
    }[] | undefined;
    sets?: Record<string, string | number | boolean> | undefined;
    response?: {
        via: string;
        source: string;
        delivered: number;
        reason: string;
        index?: number | undefined;
    } | undefined;
    goal?: string | undefined;
    choice?: string | undefined;
    expects?: Record<string, string | number | boolean> | undefined;
    after?: string[] | undefined;
    priority?: number | undefined;
    until?: number | undefined;
    produce?: Record<string, number> | undefined;
    interruptWhen?: Record<string, string | number | boolean> | undefined;
    consume?: Record<string, number> | undefined;
    duration?: number | undefined;
    actor?: string | undefined;
    needs?: Record<string, string | number | boolean> | undefined;
    uses?: string[] | undefined;
    onFailure?: {
        messages?: {
            to: string;
            via: string;
            memory?: {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            } | undefined;
            delay?: number | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
            fragment?: {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
        }[] | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
    } | undefined;
    repeat?: {
        every: number;
        end?: number | undefined;
    } | undefined;
    hold?: {
        until: number;
        release: string;
    } | undefined;
    policy?: {
        gains: Record<string, number>;
        fears: Record<string, number>;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        target?: Record<string, string | number | boolean> | undefined;
        commitment?: {
            thread: string;
            milestones: Record<string, string | number | boolean>[];
            withdrawVia?: string | undefined;
        } | undefined;
        veto?: string | undefined;
        notice?: string | undefined;
    } | undefined;
    reaction?: {
        key: string;
        kind: "forward";
        to: string[];
        via: string;
        delay: number;
        channel: string;
        trust?: {
            person: string;
            min: number;
        } | undefined;
    } | {
        key: string;
        kind: "verify";
        via: string;
        source: string;
        reward: number;
        penalty: number;
    } | undefined;
}, {
    at: number;
    id: string;
    fragment?: {
        track: string;
        title: string;
        detail: string;
        relation?: [string, string, string] | undefined;
        origin?: string | undefined;
        offstage?: boolean | undefined;
    } | undefined;
    messages?: {
        to: string;
        via: string;
        memory?: {
            note: string;
            attitude?: {
                person: string;
                aspects: Record<string, string | number | boolean>;
            } | undefined;
            trust?: {
                person: string;
                delta: number;
            } | undefined;
        } | undefined;
        delay?: number | undefined;
        believes?: Record<string, string | number | boolean> | undefined;
        fragment?: {
            track: string;
            title: string;
            detail: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        } | undefined;
    }[] | undefined;
    sets?: Record<string, string | number | boolean> | undefined;
    response?: {
        via: string;
        source: string;
        delivered: number;
        reason: string;
        index?: number | undefined;
    } | undefined;
    goal?: string | undefined;
    choice?: string | undefined;
    expects?: Record<string, string | number | boolean> | undefined;
    after?: string[] | undefined;
    priority?: number | undefined;
    until?: number | undefined;
    produce?: Record<string, number> | undefined;
    interruptWhen?: Record<string, string | number | boolean> | undefined;
    consume?: Record<string, number> | undefined;
    duration?: number | undefined;
    actor?: string | undefined;
    needs?: Record<string, string | number | boolean> | undefined;
    uses?: string[] | undefined;
    onFailure?: {
        messages?: {
            to: string;
            via: string;
            memory?: {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            } | undefined;
            delay?: number | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
            fragment?: {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
        }[] | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
    } | undefined;
    repeat?: {
        every: number;
        end?: number | undefined;
    } | undefined;
    hold?: {
        until: number;
        release: string;
    } | undefined;
    policy?: {
        gains: Record<string, number>;
        fears: Record<string, number>;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        target?: Record<string, string | number | boolean> | undefined;
        commitment?: {
            thread: string;
            milestones: Record<string, string | number | boolean>[];
            withdrawVia?: string | undefined;
        } | undefined;
        veto?: string | undefined;
        notice?: string | undefined;
    } | undefined;
    reaction?: {
        key: string;
        kind: "forward";
        to: string[];
        via: string;
        delay: number;
        channel: string;
        trust?: {
            person: string;
            min: number;
        } | undefined;
    } | {
        key: string;
        kind: "verify";
        via: string;
        source: string;
        reward: number;
        penalty: number;
    } | undefined;
}>, "many">;
export declare const storyAnchor: z.ZodEffects<z.ZodObject<{
    id: z.ZodString;
    title: z.ZodString;
    strength: z.ZodDefault<z.ZodEnum<["locked", "guided", "preferred", "exploratory"]>>;
    origin: z.ZodDefault<z.ZodEnum<["author", "suggestion", "source"]>>;
    tracks: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    after: z.ZodOptional<z.ZodString>;
    condition: z.ZodDiscriminatedUnion<"kind", [z.ZodObject<{
        kind: z.ZodLiteral<"event">;
        event: z.ZodOptional<z.ZodString>;
        actor: z.ZodOptional<z.ZodString>;
        sets: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
        from: z.ZodDefault<z.ZodNumber>;
        before: z.ZodNumber;
        forbid: z.ZodOptional<z.ZodBoolean>;
    }, "strict", z.ZodTypeAny, {
        kind: "event";
        from: number;
        before: number;
        event?: string | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        actor?: string | undefined;
        forbid?: boolean | undefined;
    }, {
        kind: "event";
        before: number;
        from?: number | undefined;
        event?: string | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        actor?: string | undefined;
        forbid?: boolean | undefined;
    }>, z.ZodObject<{
        kind: z.ZodLiteral<"fact">;
        key: z.ZodString;
        equals: z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>;
        at: z.ZodNumber;
    }, "strict", z.ZodTypeAny, {
        at: number;
        key: string;
        kind: "fact";
        equals: string | number | boolean;
    }, {
        at: number;
        key: string;
        kind: "fact";
        equals: string | number | boolean;
    }>, z.ZodObject<{
        kind: z.ZodLiteral<"belief">;
        actor: z.ZodString;
        key: z.ZodString;
        equals: z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>;
        at: z.ZodNumber;
    }, "strict", z.ZodTypeAny, {
        at: number;
        key: string;
        kind: "belief";
        actor: string;
        equals: string | number | boolean;
    }, {
        at: number;
        key: string;
        kind: "belief";
        actor: string;
        equals: string | number | boolean;
    }>]>;
}, "strict", z.ZodTypeAny, {
    id: string;
    title: string;
    origin: "source" | "author" | "suggestion";
    strength: "locked" | "guided" | "preferred" | "exploratory";
    condition: {
        kind: "event";
        from: number;
        before: number;
        event?: string | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        actor?: string | undefined;
        forbid?: boolean | undefined;
    } | {
        at: number;
        key: string;
        kind: "fact";
        equals: string | number | boolean;
    } | {
        at: number;
        key: string;
        kind: "belief";
        actor: string;
        equals: string | number | boolean;
    };
    after?: string | undefined;
    tracks?: string[] | undefined;
}, {
    id: string;
    title: string;
    condition: {
        kind: "event";
        before: number;
        from?: number | undefined;
        event?: string | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        actor?: string | undefined;
        forbid?: boolean | undefined;
    } | {
        at: number;
        key: string;
        kind: "fact";
        equals: string | number | boolean;
    } | {
        at: number;
        key: string;
        kind: "belief";
        actor: string;
        equals: string | number | boolean;
    };
    origin?: "source" | "author" | "suggestion" | undefined;
    after?: string | undefined;
    strength?: "locked" | "guided" | "preferred" | "exploratory" | undefined;
    tracks?: string[] | undefined;
}>, {
    id: string;
    title: string;
    origin: "source" | "author" | "suggestion";
    strength: "locked" | "guided" | "preferred" | "exploratory";
    condition: {
        kind: "event";
        from: number;
        before: number;
        event?: string | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        actor?: string | undefined;
        forbid?: boolean | undefined;
    } | {
        at: number;
        key: string;
        kind: "fact";
        equals: string | number | boolean;
    } | {
        at: number;
        key: string;
        kind: "belief";
        actor: string;
        equals: string | number | boolean;
    };
    after?: string | undefined;
    tracks?: string[] | undefined;
}, {
    id: string;
    title: string;
    condition: {
        kind: "event";
        before: number;
        from?: number | undefined;
        event?: string | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        actor?: string | undefined;
        forbid?: boolean | undefined;
    } | {
        at: number;
        key: string;
        kind: "fact";
        equals: string | number | boolean;
    } | {
        at: number;
        key: string;
        kind: "belief";
        actor: string;
        equals: string | number | boolean;
    };
    origin?: "source" | "author" | "suggestion" | undefined;
    after?: string | undefined;
    strength?: "locked" | "guided" | "preferred" | "exploratory" | undefined;
    tracks?: string[] | undefined;
}>;
export type StoryAnchor = z.infer<typeof storyAnchor>;
export declare const schema: z.ZodObject<{
    world: z.ZodString;
    branch: z.ZodString;
    storyAnchors: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodEffects<z.ZodObject<{
        id: z.ZodString;
        title: z.ZodString;
        strength: z.ZodDefault<z.ZodEnum<["locked", "guided", "preferred", "exploratory"]>>;
        origin: z.ZodDefault<z.ZodEnum<["author", "suggestion", "source"]>>;
        tracks: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        after: z.ZodOptional<z.ZodString>;
        condition: z.ZodDiscriminatedUnion<"kind", [z.ZodObject<{
            kind: z.ZodLiteral<"event">;
            event: z.ZodOptional<z.ZodString>;
            actor: z.ZodOptional<z.ZodString>;
            sets: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
            from: z.ZodDefault<z.ZodNumber>;
            before: z.ZodNumber;
            forbid: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            kind: "event";
            from: number;
            before: number;
            event?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            actor?: string | undefined;
            forbid?: boolean | undefined;
        }, {
            kind: "event";
            before: number;
            from?: number | undefined;
            event?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            actor?: string | undefined;
            forbid?: boolean | undefined;
        }>, z.ZodObject<{
            kind: z.ZodLiteral<"fact">;
            key: z.ZodString;
            equals: z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>;
            at: z.ZodNumber;
        }, "strict", z.ZodTypeAny, {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        }, {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        }>, z.ZodObject<{
            kind: z.ZodLiteral<"belief">;
            actor: z.ZodString;
            key: z.ZodString;
            equals: z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>;
            at: z.ZodNumber;
        }, "strict", z.ZodTypeAny, {
            at: number;
            key: string;
            kind: "belief";
            actor: string;
            equals: string | number | boolean;
        }, {
            at: number;
            key: string;
            kind: "belief";
            actor: string;
            equals: string | number | boolean;
        }>]>;
    }, "strict", z.ZodTypeAny, {
        id: string;
        title: string;
        origin: "source" | "author" | "suggestion";
        strength: "locked" | "guided" | "preferred" | "exploratory";
        condition: {
            kind: "event";
            from: number;
            before: number;
            event?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            actor?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            kind: "belief";
            actor: string;
            equals: string | number | boolean;
        };
        after?: string | undefined;
        tracks?: string[] | undefined;
    }, {
        id: string;
        title: string;
        condition: {
            kind: "event";
            before: number;
            from?: number | undefined;
            event?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            actor?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            kind: "belief";
            actor: string;
            equals: string | number | boolean;
        };
        origin?: "source" | "author" | "suggestion" | undefined;
        after?: string | undefined;
        strength?: "locked" | "guided" | "preferred" | "exploratory" | undefined;
        tracks?: string[] | undefined;
    }>, {
        id: string;
        title: string;
        origin: "source" | "author" | "suggestion";
        strength: "locked" | "guided" | "preferred" | "exploratory";
        condition: {
            kind: "event";
            from: number;
            before: number;
            event?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            actor?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            kind: "belief";
            actor: string;
            equals: string | number | boolean;
        };
        after?: string | undefined;
        tracks?: string[] | undefined;
    }, {
        id: string;
        title: string;
        condition: {
            kind: "event";
            before: number;
            from?: number | undefined;
            event?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            actor?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            kind: "belief";
            actor: string;
            equals: string | number | boolean;
        };
        origin?: "source" | "author" | "suggestion" | undefined;
        after?: string | undefined;
        strength?: "locked" | "guided" | "preferred" | "exploratory" | undefined;
        tracks?: string[] | undefined;
    }>, "many">, {
        id: string;
        title: string;
        origin: "source" | "author" | "suggestion";
        strength: "locked" | "guided" | "preferred" | "exploratory";
        condition: {
            kind: "event";
            from: number;
            before: number;
            event?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            actor?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            kind: "belief";
            actor: string;
            equals: string | number | boolean;
        };
        after?: string | undefined;
        tracks?: string[] | undefined;
    }[], {
        id: string;
        title: string;
        condition: {
            kind: "event";
            before: number;
            from?: number | undefined;
            event?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            actor?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            kind: "belief";
            actor: string;
            equals: string | number | boolean;
        };
        origin?: "source" | "author" | "suggestion" | undefined;
        after?: string | undefined;
        strength?: "locked" | "guided" | "preferred" | "exploratory" | undefined;
        tracks?: string[] | undefined;
    }[]>>;
    horizon: z.ZodNumber;
    relations: z.ZodOptional<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        from: z.ZodString;
        to: z.ZodString;
        label: z.ZodString;
        membership: z.ZodOptional<z.ZodBoolean>;
        event: z.ZodOptional<z.ZodString>;
        ended: z.ZodOptional<z.ZodBoolean>;
    }, "strict", z.ZodTypeAny, {
        id: string;
        from: string;
        to: string;
        label: string;
        membership?: boolean | undefined;
        event?: string | undefined;
        ended?: boolean | undefined;
    }, {
        id: string;
        from: string;
        to: string;
        label: string;
        membership?: boolean | undefined;
        event?: string | undefined;
        ended?: boolean | undefined;
    }>, "many">>;
    extensions: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodObject<{
        version: z.ZodString;
        data: z.ZodUnknown;
    }, "strict", z.ZodTypeAny, {
        version: string;
        data?: unknown;
    }, {
        version: string;
        data?: unknown;
    }>>>;
    entities: z.ZodOptional<z.ZodArray<z.ZodEffects<z.ZodObject<{
        id: z.ZodString;
        kind: z.ZodEnum<["character", "location", "object", "faction", "thread", "lore"]>;
        name: z.ZodString;
        aliases: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        summary: z.ZodOptional<z.ZodString>;
        profile: z.ZodOptional<z.ZodEffects<z.ZodRecord<z.ZodEffects<z.ZodString, string, string>, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>, Record<string, string | number | boolean>, Record<string, string | number | boolean>>>;
    }, "strict", z.ZodTypeAny, {
        name: string;
        id: string;
        kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
        summary?: string | undefined;
        aliases?: string[] | undefined;
        profile?: Record<string, string | number | boolean> | undefined;
    }, {
        name: string;
        id: string;
        kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
        summary?: string | undefined;
        aliases?: string[] | undefined;
        profile?: Record<string, string | number | boolean> | undefined;
    }>, {
        name: string;
        id: string;
        kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
        summary?: string | undefined;
        aliases?: string[] | undefined;
        profile?: Record<string, string | number | boolean> | undefined;
    }, {
        name: string;
        id: string;
        kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
        summary?: string | undefined;
        aliases?: string[] | undefined;
        profile?: Record<string, string | number | boolean> | undefined;
    }>, "many">>;
    domains: z.ZodRecord<z.ZodString, z.ZodArray<z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>, "many">>;
    actions: z.ZodArray<z.ZodObject<{
        response: z.ZodOptional<z.ZodObject<{
            source: z.ZodString;
            via: z.ZodString;
            delivered: z.ZodNumber;
            index: z.ZodOptional<z.ZodNumber>;
            reason: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            via: string;
            source: string;
            delivered: number;
            reason: string;
            index?: number | undefined;
        }, {
            via: string;
            source: string;
            delivered: number;
            reason: string;
            index?: number | undefined;
        }>>;
        goal: z.ZodOptional<z.ZodString>;
        choice: z.ZodOptional<z.ZodString>;
        expects: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
        after: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        at: z.ZodNumber;
        priority: z.ZodOptional<z.ZodNumber>;
        until: z.ZodOptional<z.ZodNumber>;
        messages: z.ZodOptional<z.ZodArray<z.ZodObject<{
            to: z.ZodString;
            via: z.ZodString;
            memory: z.ZodOptional<z.ZodObject<{
                note: z.ZodString;
                attitude: z.ZodOptional<z.ZodObject<{
                    person: z.ZodString;
                    aspects: z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>, Record<string, string | number | boolean>, Record<string, string | number | boolean>>;
                }, "strict", z.ZodTypeAny, {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                }, {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                }>>;
                trust: z.ZodOptional<z.ZodObject<{
                    person: z.ZodString;
                    delta: z.ZodNumber;
                }, "strict", z.ZodTypeAny, {
                    person: string;
                    delta: number;
                }, {
                    person: string;
                    delta: number;
                }>>;
            }, "strict", z.ZodTypeAny, {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            }, {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            }>>;
            delay: z.ZodOptional<z.ZodNumber>;
            believes: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
            fragment: z.ZodOptional<z.ZodObject<{
                track: z.ZodString;
                title: z.ZodString;
                detail: z.ZodString;
                relation: z.ZodOptional<z.ZodTuple<[z.ZodString, z.ZodString, z.ZodString], null>>;
                origin: z.ZodOptional<z.ZodString>;
                offstage: z.ZodOptional<z.ZodBoolean>;
            }, "strict", z.ZodTypeAny, {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            }, {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            }>>;
        }, "strict", z.ZodTypeAny, {
            to: string;
            via: string;
            memory?: {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            } | undefined;
            delay?: number | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
            fragment?: {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
        }, {
            to: string;
            via: string;
            memory?: {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            } | undefined;
            delay?: number | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
            fragment?: {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
        }>, "many">>;
        sets: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
        produce: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodNumber>>;
        interruptWhen: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
        consume: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodNumber>>;
        duration: z.ZodOptional<z.ZodNumber>;
        id: z.ZodString;
        actor: z.ZodOptional<z.ZodString>;
        needs: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
        uses: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        fragment: z.ZodOptional<z.ZodObject<{
            track: z.ZodString;
            title: z.ZodString;
            detail: z.ZodString;
            relation: z.ZodOptional<z.ZodTuple<[z.ZodString, z.ZodString, z.ZodString], null>>;
            origin: z.ZodOptional<z.ZodString>;
            offstage: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            track: string;
            title: string;
            detail: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        }, {
            track: string;
            title: string;
            detail: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        }>>;
        onFailure: z.ZodOptional<z.ZodObject<{
            messages: z.ZodOptional<z.ZodArray<z.ZodObject<{
                to: z.ZodString;
                via: z.ZodString;
                memory: z.ZodOptional<z.ZodObject<{
                    note: z.ZodString;
                    attitude: z.ZodOptional<z.ZodObject<{
                        person: z.ZodString;
                        aspects: z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>, Record<string, string | number | boolean>, Record<string, string | number | boolean>>;
                    }, "strict", z.ZodTypeAny, {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    }, {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    }>>;
                    trust: z.ZodOptional<z.ZodObject<{
                        person: z.ZodString;
                        delta: z.ZodNumber;
                    }, "strict", z.ZodTypeAny, {
                        person: string;
                        delta: number;
                    }, {
                        person: string;
                        delta: number;
                    }>>;
                }, "strict", z.ZodTypeAny, {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                }, {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                }>>;
                delay: z.ZodOptional<z.ZodNumber>;
                believes: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
                fragment: z.ZodOptional<z.ZodObject<{
                    track: z.ZodString;
                    title: z.ZodString;
                    detail: z.ZodString;
                    relation: z.ZodOptional<z.ZodTuple<[z.ZodString, z.ZodString, z.ZodString], null>>;
                    origin: z.ZodOptional<z.ZodString>;
                    offstage: z.ZodOptional<z.ZodBoolean>;
                }, "strict", z.ZodTypeAny, {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                }, {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                }>>;
            }, "strict", z.ZodTypeAny, {
                to: string;
                via: string;
                memory?: {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                } | undefined;
                delay?: number | undefined;
                believes?: Record<string, string | number | boolean> | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
            }, {
                to: string;
                via: string;
                memory?: {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                } | undefined;
                delay?: number | undefined;
                believes?: Record<string, string | number | boolean> | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
            }>, "many">>;
            sets: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
        }, "strict", z.ZodTypeAny, {
            messages?: {
                to: string;
                via: string;
                memory?: {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                } | undefined;
                delay?: number | undefined;
                believes?: Record<string, string | number | boolean> | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
            }[] | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
        }, {
            messages?: {
                to: string;
                via: string;
                memory?: {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                } | undefined;
                delay?: number | undefined;
                believes?: Record<string, string | number | boolean> | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
            }[] | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
        }>>;
    }, "strict", z.ZodTypeAny, {
        at: number;
        id: string;
        fragment?: {
            track: string;
            title: string;
            detail: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        } | undefined;
        messages?: {
            to: string;
            via: string;
            memory?: {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            } | undefined;
            delay?: number | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
            fragment?: {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
        }[] | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        response?: {
            via: string;
            source: string;
            delivered: number;
            reason: string;
            index?: number | undefined;
        } | undefined;
        goal?: string | undefined;
        choice?: string | undefined;
        expects?: Record<string, string | number | boolean> | undefined;
        after?: string[] | undefined;
        priority?: number | undefined;
        until?: number | undefined;
        produce?: Record<string, number> | undefined;
        interruptWhen?: Record<string, string | number | boolean> | undefined;
        consume?: Record<string, number> | undefined;
        duration?: number | undefined;
        actor?: string | undefined;
        needs?: Record<string, string | number | boolean> | undefined;
        uses?: string[] | undefined;
        onFailure?: {
            messages?: {
                to: string;
                via: string;
                memory?: {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                } | undefined;
                delay?: number | undefined;
                believes?: Record<string, string | number | boolean> | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
            }[] | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
        } | undefined;
    }, {
        at: number;
        id: string;
        fragment?: {
            track: string;
            title: string;
            detail: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        } | undefined;
        messages?: {
            to: string;
            via: string;
            memory?: {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            } | undefined;
            delay?: number | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
            fragment?: {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
        }[] | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        response?: {
            via: string;
            source: string;
            delivered: number;
            reason: string;
            index?: number | undefined;
        } | undefined;
        goal?: string | undefined;
        choice?: string | undefined;
        expects?: Record<string, string | number | boolean> | undefined;
        after?: string[] | undefined;
        priority?: number | undefined;
        until?: number | undefined;
        produce?: Record<string, number> | undefined;
        interruptWhen?: Record<string, string | number | boolean> | undefined;
        consume?: Record<string, number> | undefined;
        duration?: number | undefined;
        actor?: string | undefined;
        needs?: Record<string, string | number | boolean> | undefined;
        uses?: string[] | undefined;
        onFailure?: {
            messages?: {
                to: string;
                via: string;
                memory?: {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                } | undefined;
                delay?: number | undefined;
                believes?: Record<string, string | number | boolean> | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
            }[] | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
        } | undefined;
    }>, "many">;
    goals: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        actor: z.ZodString;
        target: z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>;
        until: z.ZodNumber;
        motive: z.ZodOptional<z.ZodObject<{
            id: z.ZodString;
            stage: z.ZodNumber;
            thread: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            thread: string;
            id: string;
            stage: number;
        }, {
            thread: string;
            id: string;
            stage: number;
        }>>;
        paused: z.ZodOptional<z.ZodBoolean>;
        trigger: z.ZodOptional<z.ZodObject<{
            via: z.ZodString;
            believes: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
        }, "strict", z.ZodTypeAny, {
            via: string;
            believes?: Record<string, string | number | boolean> | undefined;
        }, {
            via: string;
            believes?: Record<string, string | number | boolean> | undefined;
        }>>;
        withdraw: z.ZodOptional<z.ZodObject<{
            via: z.ZodString;
            believes: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
        }, "strict", z.ZodTypeAny, {
            via: string;
            believes?: Record<string, string | number | boolean> | undefined;
        }, {
            via: string;
            believes?: Record<string, string | number | boolean> | undefined;
        }>>;
        trust: z.ZodOptional<z.ZodObject<{
            person: z.ZodString;
            min: z.ZodNumber;
        }, "strict", z.ZodTypeAny, {
            person: string;
            min: number;
        }, {
            person: string;
            min: number;
        }>>;
        at: z.ZodNumber;
        priority: z.ZodOptional<z.ZodNumber>;
    }, "strict", z.ZodTypeAny, {
        at: number;
        id: string;
        until: number;
        actor: string;
        target: Record<string, string | number | boolean>;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        priority?: number | undefined;
        motive?: {
            thread: string;
            id: string;
            stage: number;
        } | undefined;
        paused?: boolean | undefined;
        trigger?: {
            via: string;
            believes?: Record<string, string | number | boolean> | undefined;
        } | undefined;
        withdraw?: {
            via: string;
            believes?: Record<string, string | number | boolean> | undefined;
        } | undefined;
    }, {
        at: number;
        id: string;
        until: number;
        actor: string;
        target: Record<string, string | number | boolean>;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        priority?: number | undefined;
        motive?: {
            thread: string;
            id: string;
            stage: number;
        } | undefined;
        paused?: boolean | undefined;
        trigger?: {
            via: string;
            believes?: Record<string, string | number | boolean> | undefined;
        } | undefined;
        withdraw?: {
            via: string;
            believes?: Record<string, string | number | boolean> | undefined;
        } | undefined;
    }>, "many">;
    rules: z.ZodArray<z.ZodObject<{
        actor: z.ZodString;
        needs: z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>;
        sets: z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>;
        trust: z.ZodOptional<z.ZodObject<{
            person: z.ZodString;
            min: z.ZodNumber;
        }, "strict", z.ZodTypeAny, {
            person: string;
            min: number;
        }, {
            person: string;
            min: number;
        }>>;
        cost: z.ZodOptional<z.ZodNumber>;
        messages: z.ZodOptional<z.ZodArray<z.ZodObject<{
            to: z.ZodString;
            via: z.ZodString;
            memory: z.ZodOptional<z.ZodObject<{
                note: z.ZodString;
                attitude: z.ZodOptional<z.ZodObject<{
                    person: z.ZodString;
                    aspects: z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>, Record<string, string | number | boolean>, Record<string, string | number | boolean>>;
                }, "strict", z.ZodTypeAny, {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                }, {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                }>>;
                trust: z.ZodOptional<z.ZodObject<{
                    person: z.ZodString;
                    delta: z.ZodNumber;
                }, "strict", z.ZodTypeAny, {
                    person: string;
                    delta: number;
                }, {
                    person: string;
                    delta: number;
                }>>;
            }, "strict", z.ZodTypeAny, {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            }, {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            }>>;
            delay: z.ZodOptional<z.ZodNumber>;
            believes: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
            fragment: z.ZodOptional<z.ZodObject<{
                track: z.ZodString;
                title: z.ZodString;
                detail: z.ZodString;
                relation: z.ZodOptional<z.ZodTuple<[z.ZodString, z.ZodString, z.ZodString], null>>;
                origin: z.ZodOptional<z.ZodString>;
                offstage: z.ZodOptional<z.ZodBoolean>;
            }, "strict", z.ZodTypeAny, {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            }, {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            }>>;
        }, "strict", z.ZodTypeAny, {
            to: string;
            via: string;
            memory?: {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            } | undefined;
            delay?: number | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
            fragment?: {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
        }, {
            to: string;
            via: string;
            memory?: {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            } | undefined;
            delay?: number | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
            fragment?: {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
        }>, "many">>;
        produce: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodNumber>>;
        interruptWhen: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
        consume: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodNumber>>;
        duration: z.ZodOptional<z.ZodNumber>;
        id: z.ZodString;
        uses: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        fragment: z.ZodOptional<z.ZodObject<{
            track: z.ZodString;
            title: z.ZodString;
            detail: z.ZodString;
            relation: z.ZodOptional<z.ZodTuple<[z.ZodString, z.ZodString, z.ZodString], null>>;
            origin: z.ZodOptional<z.ZodString>;
            offstage: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            track: string;
            title: string;
            detail: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        }, {
            track: string;
            title: string;
            detail: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        }>>;
        onFailure: z.ZodOptional<z.ZodObject<{
            messages: z.ZodOptional<z.ZodArray<z.ZodObject<{
                to: z.ZodString;
                via: z.ZodString;
                memory: z.ZodOptional<z.ZodObject<{
                    note: z.ZodString;
                    attitude: z.ZodOptional<z.ZodObject<{
                        person: z.ZodString;
                        aspects: z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>, Record<string, string | number | boolean>, Record<string, string | number | boolean>>;
                    }, "strict", z.ZodTypeAny, {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    }, {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    }>>;
                    trust: z.ZodOptional<z.ZodObject<{
                        person: z.ZodString;
                        delta: z.ZodNumber;
                    }, "strict", z.ZodTypeAny, {
                        person: string;
                        delta: number;
                    }, {
                        person: string;
                        delta: number;
                    }>>;
                }, "strict", z.ZodTypeAny, {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                }, {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                }>>;
                delay: z.ZodOptional<z.ZodNumber>;
                believes: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
                fragment: z.ZodOptional<z.ZodObject<{
                    track: z.ZodString;
                    title: z.ZodString;
                    detail: z.ZodString;
                    relation: z.ZodOptional<z.ZodTuple<[z.ZodString, z.ZodString, z.ZodString], null>>;
                    origin: z.ZodOptional<z.ZodString>;
                    offstage: z.ZodOptional<z.ZodBoolean>;
                }, "strict", z.ZodTypeAny, {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                }, {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                }>>;
            }, "strict", z.ZodTypeAny, {
                to: string;
                via: string;
                memory?: {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                } | undefined;
                delay?: number | undefined;
                believes?: Record<string, string | number | boolean> | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
            }, {
                to: string;
                via: string;
                memory?: {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                } | undefined;
                delay?: number | undefined;
                believes?: Record<string, string | number | boolean> | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
            }>, "many">>;
            sets: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
        }, "strict", z.ZodTypeAny, {
            messages?: {
                to: string;
                via: string;
                memory?: {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                } | undefined;
                delay?: number | undefined;
                believes?: Record<string, string | number | boolean> | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
            }[] | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
        }, {
            messages?: {
                to: string;
                via: string;
                memory?: {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                } | undefined;
                delay?: number | undefined;
                believes?: Record<string, string | number | boolean> | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
            }[] | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
        }>>;
    }, "strict", z.ZodTypeAny, {
        id: string;
        sets: Record<string, string | number | boolean>;
        actor: string;
        needs: Record<string, string | number | boolean>;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        fragment?: {
            track: string;
            title: string;
            detail: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        } | undefined;
        messages?: {
            to: string;
            via: string;
            memory?: {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            } | undefined;
            delay?: number | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
            fragment?: {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
        }[] | undefined;
        produce?: Record<string, number> | undefined;
        interruptWhen?: Record<string, string | number | boolean> | undefined;
        consume?: Record<string, number> | undefined;
        duration?: number | undefined;
        uses?: string[] | undefined;
        onFailure?: {
            messages?: {
                to: string;
                via: string;
                memory?: {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                } | undefined;
                delay?: number | undefined;
                believes?: Record<string, string | number | boolean> | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
            }[] | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
        } | undefined;
        cost?: number | undefined;
    }, {
        id: string;
        sets: Record<string, string | number | boolean>;
        actor: string;
        needs: Record<string, string | number | boolean>;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        fragment?: {
            track: string;
            title: string;
            detail: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        } | undefined;
        messages?: {
            to: string;
            via: string;
            memory?: {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            } | undefined;
            delay?: number | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
            fragment?: {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
        }[] | undefined;
        produce?: Record<string, number> | undefined;
        interruptWhen?: Record<string, string | number | boolean> | undefined;
        consume?: Record<string, number> | undefined;
        duration?: number | undefined;
        uses?: string[] | undefined;
        onFailure?: {
            messages?: {
                to: string;
                via: string;
                memory?: {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                } | undefined;
                delay?: number | undefined;
                believes?: Record<string, string | number | boolean> | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
            }[] | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
        } | undefined;
        cost?: number | undefined;
    }>, "many">;
    passages: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        version: z.ZodString;
        text: z.ZodString;
        event: z.ZodString;
        reveals: z.ZodArray<z.ZodString, "many">;
        chapter: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
        id: string;
        event: string;
        version: string;
        text: string;
        reveals: string[];
        chapter?: string | undefined;
    }, {
        id: string;
        event: string;
        version: string;
        text: string;
        reveals: string[];
        chapter?: string | undefined;
    }>, "many">;
    promises: z.ZodArray<z.ZodEffects<z.ZodObject<{
        id: z.ZodOptional<z.ZodString>;
        question: z.ZodString;
        seed: z.ZodObject<{
            passage: z.ZodString;
            version: z.ZodString;
            quote: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            version: string;
            passage: string;
            quote: string;
        }, {
            version: string;
            passage: string;
            quote: string;
        }>;
        evidence: z.ZodArray<z.ZodNullable<z.ZodObject<{
            passage: z.ZodString;
            version: z.ZodString;
            quote: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            version: string;
            passage: string;
            quote: string;
        }, {
            version: string;
            passage: string;
            quote: string;
        }>>, "many">;
        payoff: z.ZodOptional<z.ZodObject<{
            passage: z.ZodString;
            version: z.ZodString;
            quote: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            version: string;
            passage: string;
            quote: string;
        }, {
            version: string;
            passage: string;
            quote: string;
        }>>;
        earliest: z.ZodNumber;
        due: z.ZodNumber;
    }, "strict", z.ZodTypeAny, {
        question: string;
        seed: {
            version: string;
            passage: string;
            quote: string;
        };
        evidence: ({
            version: string;
            passage: string;
            quote: string;
        } | null)[];
        earliest: number;
        due: number;
        id?: string | undefined;
        payoff?: {
            version: string;
            passage: string;
            quote: string;
        } | undefined;
    }, {
        question: string;
        seed: {
            version: string;
            passage: string;
            quote: string;
        };
        evidence: ({
            version: string;
            passage: string;
            quote: string;
        } | null)[];
        earliest: number;
        due: number;
        id?: string | undefined;
        payoff?: {
            version: string;
            passage: string;
            quote: string;
        } | undefined;
    }>, {
        question: string;
        seed: {
            version: string;
            passage: string;
            quote: string;
        };
        evidence: ({
            version: string;
            passage: string;
            quote: string;
        } | null)[];
        earliest: number;
        due: number;
        id?: string | undefined;
        payoff?: {
            version: string;
            passage: string;
            quote: string;
        } | undefined;
    }, {
        question: string;
        seed: {
            version: string;
            passage: string;
            quote: string;
        };
        evidence: ({
            version: string;
            passage: string;
            quote: string;
        } | null)[];
        earliest: number;
        due: number;
        id?: string | undefined;
        payoff?: {
            version: string;
            passage: string;
            quote: string;
        } | undefined;
    }>, "many">;
    assets: z.ZodDefault<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        kind: z.ZodEnum<["image", "audio", "video", "model3d", "other"]>;
        target: z.ZodString;
        mediaId: z.ZodOptional<z.ZodString>;
        revision: z.ZodOptional<z.ZodNumber>;
        links: z.ZodOptional<z.ZodArray<z.ZodObject<{
            kind: z.ZodEnum<["passage", "event", "person", "character", "faction", "location", "object", "lore", "thread", "chapter", "other"]>;
            id: z.ZodString;
            version: z.ZodOptional<z.ZodString>;
        }, "strict", z.ZodTypeAny, {
            id: string;
            kind: "object" | "character" | "faction" | "location" | "thread" | "lore" | "event" | "person" | "chapter" | "passage" | "other";
            version?: string | undefined;
        }, {
            id: string;
            kind: "object" | "character" | "faction" | "location" | "thread" | "lore" | "event" | "person" | "chapter" | "passage" | "other";
            version?: string | undefined;
        }>, "many">>;
        uri: z.ZodString;
        credit: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        name: string;
        kind: "image" | "audio" | "video" | "model3d" | "other";
        target: string;
        uri: string;
        credit: string;
        mediaId?: string | undefined;
        revision?: number | undefined;
        links?: {
            id: string;
            kind: "object" | "character" | "faction" | "location" | "thread" | "lore" | "event" | "person" | "chapter" | "passage" | "other";
            version?: string | undefined;
        }[] | undefined;
    }, {
        name: string;
        kind: "image" | "audio" | "video" | "model3d" | "other";
        target: string;
        uri: string;
        credit: string;
        mediaId?: string | undefined;
        revision?: number | undefined;
        links?: {
            id: string;
            kind: "object" | "character" | "faction" | "location" | "thread" | "lore" | "event" | "person" | "chapter" | "passage" | "other";
            version?: string | undefined;
        }[] | undefined;
    }>, "many">>;
}, "strict", z.ZodTypeAny, {
    world: string;
    branch: string;
    horizon: number;
    domains: Record<string, (string | number | boolean)[]>;
    actions: {
        at: number;
        id: string;
        fragment?: {
            track: string;
            title: string;
            detail: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        } | undefined;
        messages?: {
            to: string;
            via: string;
            memory?: {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            } | undefined;
            delay?: number | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
            fragment?: {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
        }[] | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        response?: {
            via: string;
            source: string;
            delivered: number;
            reason: string;
            index?: number | undefined;
        } | undefined;
        goal?: string | undefined;
        choice?: string | undefined;
        expects?: Record<string, string | number | boolean> | undefined;
        after?: string[] | undefined;
        priority?: number | undefined;
        until?: number | undefined;
        produce?: Record<string, number> | undefined;
        interruptWhen?: Record<string, string | number | boolean> | undefined;
        consume?: Record<string, number> | undefined;
        duration?: number | undefined;
        actor?: string | undefined;
        needs?: Record<string, string | number | boolean> | undefined;
        uses?: string[] | undefined;
        onFailure?: {
            messages?: {
                to: string;
                via: string;
                memory?: {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                } | undefined;
                delay?: number | undefined;
                believes?: Record<string, string | number | boolean> | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
            }[] | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
        } | undefined;
    }[];
    goals: {
        at: number;
        id: string;
        until: number;
        actor: string;
        target: Record<string, string | number | boolean>;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        priority?: number | undefined;
        motive?: {
            thread: string;
            id: string;
            stage: number;
        } | undefined;
        paused?: boolean | undefined;
        trigger?: {
            via: string;
            believes?: Record<string, string | number | boolean> | undefined;
        } | undefined;
        withdraw?: {
            via: string;
            believes?: Record<string, string | number | boolean> | undefined;
        } | undefined;
    }[];
    rules: {
        id: string;
        sets: Record<string, string | number | boolean>;
        actor: string;
        needs: Record<string, string | number | boolean>;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        fragment?: {
            track: string;
            title: string;
            detail: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        } | undefined;
        messages?: {
            to: string;
            via: string;
            memory?: {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            } | undefined;
            delay?: number | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
            fragment?: {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
        }[] | undefined;
        produce?: Record<string, number> | undefined;
        interruptWhen?: Record<string, string | number | boolean> | undefined;
        consume?: Record<string, number> | undefined;
        duration?: number | undefined;
        uses?: string[] | undefined;
        onFailure?: {
            messages?: {
                to: string;
                via: string;
                memory?: {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                } | undefined;
                delay?: number | undefined;
                believes?: Record<string, string | number | boolean> | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
            }[] | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
        } | undefined;
        cost?: number | undefined;
    }[];
    passages: {
        id: string;
        event: string;
        version: string;
        text: string;
        reveals: string[];
        chapter?: string | undefined;
    }[];
    promises: {
        question: string;
        seed: {
            version: string;
            passage: string;
            quote: string;
        };
        evidence: ({
            version: string;
            passage: string;
            quote: string;
        } | null)[];
        earliest: number;
        due: number;
        id?: string | undefined;
        payoff?: {
            version: string;
            passage: string;
            quote: string;
        } | undefined;
    }[];
    assets: {
        name: string;
        kind: "image" | "audio" | "video" | "model3d" | "other";
        target: string;
        uri: string;
        credit: string;
        mediaId?: string | undefined;
        revision?: number | undefined;
        links?: {
            id: string;
            kind: "object" | "character" | "faction" | "location" | "thread" | "lore" | "event" | "person" | "chapter" | "passage" | "other";
            version?: string | undefined;
        }[] | undefined;
    }[];
    storyAnchors?: {
        id: string;
        title: string;
        origin: "source" | "author" | "suggestion";
        strength: "locked" | "guided" | "preferred" | "exploratory";
        condition: {
            kind: "event";
            from: number;
            before: number;
            event?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            actor?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            kind: "belief";
            actor: string;
            equals: string | number | boolean;
        };
        after?: string | undefined;
        tracks?: string[] | undefined;
    }[] | undefined;
    relations?: {
        id: string;
        from: string;
        to: string;
        label: string;
        membership?: boolean | undefined;
        event?: string | undefined;
        ended?: boolean | undefined;
    }[] | undefined;
    extensions?: Record<string, {
        version: string;
        data?: unknown;
    }> | undefined;
    entities?: {
        name: string;
        id: string;
        kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
        summary?: string | undefined;
        aliases?: string[] | undefined;
        profile?: Record<string, string | number | boolean> | undefined;
    }[] | undefined;
}, {
    world: string;
    branch: string;
    horizon: number;
    domains: Record<string, (string | number | boolean)[]>;
    actions: {
        at: number;
        id: string;
        fragment?: {
            track: string;
            title: string;
            detail: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        } | undefined;
        messages?: {
            to: string;
            via: string;
            memory?: {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            } | undefined;
            delay?: number | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
            fragment?: {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
        }[] | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        response?: {
            via: string;
            source: string;
            delivered: number;
            reason: string;
            index?: number | undefined;
        } | undefined;
        goal?: string | undefined;
        choice?: string | undefined;
        expects?: Record<string, string | number | boolean> | undefined;
        after?: string[] | undefined;
        priority?: number | undefined;
        until?: number | undefined;
        produce?: Record<string, number> | undefined;
        interruptWhen?: Record<string, string | number | boolean> | undefined;
        consume?: Record<string, number> | undefined;
        duration?: number | undefined;
        actor?: string | undefined;
        needs?: Record<string, string | number | boolean> | undefined;
        uses?: string[] | undefined;
        onFailure?: {
            messages?: {
                to: string;
                via: string;
                memory?: {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                } | undefined;
                delay?: number | undefined;
                believes?: Record<string, string | number | boolean> | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
            }[] | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
        } | undefined;
    }[];
    goals: {
        at: number;
        id: string;
        until: number;
        actor: string;
        target: Record<string, string | number | boolean>;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        priority?: number | undefined;
        motive?: {
            thread: string;
            id: string;
            stage: number;
        } | undefined;
        paused?: boolean | undefined;
        trigger?: {
            via: string;
            believes?: Record<string, string | number | boolean> | undefined;
        } | undefined;
        withdraw?: {
            via: string;
            believes?: Record<string, string | number | boolean> | undefined;
        } | undefined;
    }[];
    rules: {
        id: string;
        sets: Record<string, string | number | boolean>;
        actor: string;
        needs: Record<string, string | number | boolean>;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        fragment?: {
            track: string;
            title: string;
            detail: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        } | undefined;
        messages?: {
            to: string;
            via: string;
            memory?: {
                note: string;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
            } | undefined;
            delay?: number | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
            fragment?: {
                track: string;
                title: string;
                detail: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            } | undefined;
        }[] | undefined;
        produce?: Record<string, number> | undefined;
        interruptWhen?: Record<string, string | number | boolean> | undefined;
        consume?: Record<string, number> | undefined;
        duration?: number | undefined;
        uses?: string[] | undefined;
        onFailure?: {
            messages?: {
                to: string;
                via: string;
                memory?: {
                    note: string;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                } | undefined;
                delay?: number | undefined;
                believes?: Record<string, string | number | boolean> | undefined;
                fragment?: {
                    track: string;
                    title: string;
                    detail: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                } | undefined;
            }[] | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
        } | undefined;
        cost?: number | undefined;
    }[];
    passages: {
        id: string;
        event: string;
        version: string;
        text: string;
        reveals: string[];
        chapter?: string | undefined;
    }[];
    promises: {
        question: string;
        seed: {
            version: string;
            passage: string;
            quote: string;
        };
        evidence: ({
            version: string;
            passage: string;
            quote: string;
        } | null)[];
        earliest: number;
        due: number;
        id?: string | undefined;
        payoff?: {
            version: string;
            passage: string;
            quote: string;
        } | undefined;
    }[];
    storyAnchors?: {
        id: string;
        title: string;
        condition: {
            kind: "event";
            before: number;
            from?: number | undefined;
            event?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            actor?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            kind: "belief";
            actor: string;
            equals: string | number | boolean;
        };
        origin?: "source" | "author" | "suggestion" | undefined;
        after?: string | undefined;
        strength?: "locked" | "guided" | "preferred" | "exploratory" | undefined;
        tracks?: string[] | undefined;
    }[] | undefined;
    relations?: {
        id: string;
        from: string;
        to: string;
        label: string;
        membership?: boolean | undefined;
        event?: string | undefined;
        ended?: boolean | undefined;
    }[] | undefined;
    extensions?: Record<string, {
        version: string;
        data?: unknown;
    }> | undefined;
    entities?: {
        name: string;
        id: string;
        kind: "object" | "character" | "faction" | "location" | "thread" | "lore";
        summary?: string | undefined;
        aliases?: string[] | undefined;
        profile?: Record<string, string | number | boolean> | undefined;
    }[] | undefined;
    assets?: {
        name: string;
        kind: "image" | "audio" | "video" | "model3d" | "other";
        target: string;
        uri: string;
        credit: string;
        mediaId?: string | undefined;
        revision?: number | undefined;
        links?: {
            id: string;
            kind: "object" | "character" | "faction" | "location" | "thread" | "lore" | "event" | "person" | "chapter" | "passage" | "other";
            version?: string | undefined;
        }[] | undefined;
    }[] | undefined;
}>;
export type Project = z.infer<typeof schema>;
export declare const assetId: (item: Project["assets"][number], index: number) => string;
export declare function blank(world: string): Project;
