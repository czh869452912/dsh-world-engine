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
    id: string;
    name: string;
    kind: "object" | "thread" | "character" | "faction" | "location" | "lore";
    summary?: string | undefined;
    aliases?: string[] | undefined;
    profile?: Record<string, string | number | boolean> | undefined;
}, {
    id: string;
    name: string;
    kind: "object" | "thread" | "character" | "faction" | "location" | "lore";
    summary?: string | undefined;
    aliases?: string[] | undefined;
    profile?: Record<string, string | number | boolean> | undefined;
}>, {
    id: string;
    name: string;
    kind: "object" | "thread" | "character" | "faction" | "location" | "lore";
    summary?: string | undefined;
    aliases?: string[] | undefined;
    profile?: Record<string, string | number | boolean> | undefined;
}, {
    id: string;
    name: string;
    kind: "object" | "thread" | "character" | "faction" | "location" | "lore";
    summary?: string | undefined;
    aliases?: string[] | undefined;
    profile?: Record<string, string | number | boolean> | undefined;
}>;
export type Entity = z.infer<typeof entity>;
export declare const stateBinding: z.ZodObject<{
    ref: z.ZodString;
    key: z.ZodString;
    attribute: z.ZodString;
    field: z.ZodEffects<z.ZodString, string, string>;
    aliases: z.ZodOptional<z.ZodArray<z.ZodEffects<z.ZodString, string, string>, "many">>;
    ordered: z.ZodOptional<z.ZodBoolean>;
    archived: z.ZodOptional<z.ZodRecord<z.ZodEffects<z.ZodString, string, string>, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
}, "strict", z.ZodTypeAny, {
    key: string;
    ref: string;
    attribute: string;
    field: string;
    aliases?: string[] | undefined;
    ordered?: boolean | undefined;
    archived?: Record<string, string | number | boolean> | undefined;
}, {
    key: string;
    ref: string;
    attribute: string;
    field: string;
    aliases?: string[] | undefined;
    ordered?: boolean | undefined;
    archived?: Record<string, string | number | boolean> | undefined;
}>;
export type StateBinding = z.infer<typeof stateBinding>;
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
export declare const influences: z.ZodOptional<z.ZodArray<z.ZodObject<{
    person: z.ZodString;
    aspect: z.ZodString;
    value: z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>;
    weight: z.ZodNumber;
}, "strict", z.ZodTypeAny, {
    value: string | number | boolean;
    person: string;
    aspect: string;
    weight: number;
}, {
    value: string | number | boolean;
    person: string;
    aspect: string;
    weight: number;
}>, "many">>;
export declare const compiledActions: z.ZodArray<z.ZodObject<{
    response: z.ZodOptional<z.ZodObject<{
        source: z.ZodString;
        via: z.ZodString;
        delivered: z.ZodNumber;
        index: z.ZodOptional<z.ZodNumber>;
        reason: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        source: string;
        delivered: number;
        via: string;
        reason: string;
        index?: number | undefined;
    }, {
        source: string;
        delivered: number;
        via: string;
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
        citation: z.ZodOptional<z.ZodString>;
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
            trust?: {
                person: string;
                delta: number;
            } | undefined;
            attitude?: {
                person: string;
                aspects: Record<string, string | number | boolean>;
            } | undefined;
        }, {
            note: string;
            trust?: {
                person: string;
                delta: number;
            } | undefined;
            attitude?: {
                person: string;
                aspects: Record<string, string | number | boolean>;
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
            detail: string;
            track: string;
            title: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        }, {
            detail: string;
            track: string;
            title: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        }>>;
    }, "strict", z.ZodTypeAny, {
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
    }, {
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
        detail: string;
        track: string;
        title: string;
        relation?: [string, string, string] | undefined;
        origin?: string | undefined;
        offstage?: boolean | undefined;
    }, {
        detail: string;
        track: string;
        title: string;
        relation?: [string, string, string] | undefined;
        origin?: string | undefined;
        offstage?: boolean | undefined;
    }>>;
    onFailure: z.ZodOptional<z.ZodObject<{
        messages: z.ZodOptional<z.ZodArray<z.ZodObject<{
            to: z.ZodString;
            via: z.ZodString;
            citation: z.ZodOptional<z.ZodString>;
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
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
            }, {
                note: string;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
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
                detail: string;
                track: string;
                title: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            }, {
                detail: string;
                track: string;
                title: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            }>>;
        }, "strict", z.ZodTypeAny, {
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
        }, {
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
        }>, "many">>;
        sets: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
    }, "strict", z.ZodTypeAny, {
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
    }, {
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
    }>>;
} & {
    checkpoint: z.ZodOptional<z.ZodObject<{
        unless: z.ZodArray<z.ZodString, "many">;
    }, "strict", z.ZodTypeAny, {
        unless: string[];
    }, {
        unless: string[];
    }>>;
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
        influences: z.ZodOptional<z.ZodArray<z.ZodObject<{
            person: z.ZodString;
            aspect: z.ZodString;
            value: z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>;
            weight: z.ZodNumber;
        }, "strict", z.ZodTypeAny, {
            value: string | number | boolean;
            person: string;
            aspect: string;
            weight: number;
        }, {
            value: string | number | boolean;
            person: string;
            aspect: string;
            weight: number;
        }>, "many">>;
    }, "strict", z.ZodTypeAny, {
        gains: Record<string, number>;
        fears: Record<string, number>;
        target?: Record<string, string | number | boolean> | undefined;
        veto?: string | undefined;
        notice?: string | undefined;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        commitment?: {
            thread: string;
            milestones: Record<string, string | number | boolean>[];
            withdrawVia?: string | undefined;
        } | undefined;
        influences?: {
            value: string | number | boolean;
            person: string;
            aspect: string;
            weight: number;
        }[] | undefined;
    }, {
        gains: Record<string, number>;
        fears: Record<string, number>;
        target?: Record<string, string | number | boolean> | undefined;
        veto?: string | undefined;
        notice?: string | undefined;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        commitment?: {
            thread: string;
            milestones: Record<string, string | number | boolean>[];
            withdrawVia?: string | undefined;
        } | undefined;
        influences?: {
            value: string | number | boolean;
            person: string;
            aspect: string;
            weight: number;
        }[] | undefined;
    }>>;
    reaction: z.ZodOptional<z.ZodDiscriminatedUnion<"kind", [z.ZodObject<{
        kind: z.ZodLiteral<"forward">;
        cite: z.ZodOptional<z.ZodBoolean>;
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
        via: string;
        kind: "forward";
        to: string[];
        delay: number;
        channel: string;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        cite?: boolean | undefined;
    }, {
        key: string;
        via: string;
        kind: "forward";
        to: string[];
        delay: number;
        channel: string;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        cite?: boolean | undefined;
    }>, z.ZodObject<{
        kind: z.ZodLiteral<"verify">;
        distinctCitations: z.ZodOptional<z.ZodBoolean>;
        key: z.ZodString;
        via: z.ZodString;
        source: z.ZodString;
        reward: z.ZodNumber;
        penalty: z.ZodNumber;
    }, "strict", z.ZodTypeAny, {
        key: string;
        source: string;
        via: string;
        kind: "verify";
        reward: number;
        penalty: number;
        distinctCitations?: boolean | undefined;
    }, {
        key: string;
        source: string;
        via: string;
        kind: "verify";
        reward: number;
        penalty: number;
        distinctCitations?: boolean | undefined;
    }>]>>;
}, "strict", z.ZodTypeAny, {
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
    checkpoint?: {
        unless: string[];
    } | undefined;
    response?: {
        source: string;
        delivered: number;
        via: string;
        reason: string;
        index?: number | undefined;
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
        target?: Record<string, string | number | boolean> | undefined;
        veto?: string | undefined;
        notice?: string | undefined;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        commitment?: {
            thread: string;
            milestones: Record<string, string | number | boolean>[];
            withdrawVia?: string | undefined;
        } | undefined;
        influences?: {
            value: string | number | boolean;
            person: string;
            aspect: string;
            weight: number;
        }[] | undefined;
    } | undefined;
    reaction?: {
        key: string;
        via: string;
        kind: "forward";
        to: string[];
        delay: number;
        channel: string;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        cite?: boolean | undefined;
    } | {
        key: string;
        source: string;
        via: string;
        kind: "verify";
        reward: number;
        penalty: number;
        distinctCitations?: boolean | undefined;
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
}, {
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
    checkpoint?: {
        unless: string[];
    } | undefined;
    response?: {
        source: string;
        delivered: number;
        via: string;
        reason: string;
        index?: number | undefined;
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
        target?: Record<string, string | number | boolean> | undefined;
        veto?: string | undefined;
        notice?: string | undefined;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        commitment?: {
            thread: string;
            milestones: Record<string, string | number | boolean>[];
            withdrawVia?: string | undefined;
        } | undefined;
        influences?: {
            value: string | number | boolean;
            person: string;
            aspect: string;
            weight: number;
        }[] | undefined;
    } | undefined;
    reaction?: {
        key: string;
        via: string;
        kind: "forward";
        to: string[];
        delay: number;
        channel: string;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        cite?: boolean | undefined;
    } | {
        key: string;
        source: string;
        via: string;
        kind: "verify";
        reward: number;
        penalty: number;
        distinctCitations?: boolean | undefined;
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
}>, "many">;
export declare const offeredRules: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>;
export declare const goalSpec: z.ZodObject<{
    id: z.ZodString;
    actor: z.ZodString;
    target: z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>;
    until: z.ZodNumber;
    motive: z.ZodOptional<z.ZodObject<{
        id: z.ZodString;
        stage: z.ZodNumber;
        thread: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        id: string;
        stage: number;
        thread: string;
    }, {
        id: string;
        stage: number;
        thread: string;
    }>>;
    paused: z.ZodOptional<z.ZodBoolean>;
    trigger: z.ZodOptional<z.ZodObject<{
        via: z.ZodString;
        believes: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
    } & {
        exact: z.ZodOptional<z.ZodObject<{
            source: z.ZodString;
            delivered: z.ZodNumber;
            index: z.ZodNumber;
            rule: z.ZodString;
            choices: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>>;
            contextVersion: z.ZodOptional<z.ZodLiteral<2>>;
            proof: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            source: string;
            delivered: number;
            index: number;
            rule: string;
            proof: string;
            choices?: string[] | undefined;
            contextVersion?: 2 | undefined;
        }, {
            source: string;
            delivered: number;
            index: number;
            rule: string;
            proof: string;
            choices?: string[] | undefined;
            contextVersion?: 2 | undefined;
        }>>;
    }, "strict", z.ZodTypeAny, {
        via: string;
        exact?: {
            source: string;
            delivered: number;
            index: number;
            rule: string;
            proof: string;
            choices?: string[] | undefined;
            contextVersion?: 2 | undefined;
        } | undefined;
        believes?: Record<string, string | number | boolean> | undefined;
    }, {
        via: string;
        exact?: {
            source: string;
            delivered: number;
            index: number;
            rule: string;
            proof: string;
            choices?: string[] | undefined;
            contextVersion?: 2 | undefined;
        } | undefined;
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
    target: Record<string, string | number | boolean>;
    id: string;
    actor: string;
    until: number;
    trust?: {
        person: string;
        min: number;
    } | undefined;
    paused?: boolean | undefined;
    priority?: number | undefined;
    motive?: {
        id: string;
        stage: number;
        thread: string;
    } | undefined;
    trigger?: {
        via: string;
        exact?: {
            source: string;
            delivered: number;
            index: number;
            rule: string;
            proof: string;
            choices?: string[] | undefined;
            contextVersion?: 2 | undefined;
        } | undefined;
        believes?: Record<string, string | number | boolean> | undefined;
    } | undefined;
    withdraw?: {
        via: string;
        believes?: Record<string, string | number | boolean> | undefined;
    } | undefined;
}, {
    at: number;
    target: Record<string, string | number | boolean>;
    id: string;
    actor: string;
    until: number;
    trust?: {
        person: string;
        min: number;
    } | undefined;
    paused?: boolean | undefined;
    priority?: number | undefined;
    motive?: {
        id: string;
        stage: number;
        thread: string;
    } | undefined;
    trigger?: {
        via: string;
        exact?: {
            source: string;
            delivered: number;
            index: number;
            rule: string;
            proof: string;
            choices?: string[] | undefined;
            contextVersion?: 2 | undefined;
        } | undefined;
        believes?: Record<string, string | number | boolean> | undefined;
    } | undefined;
    withdraw?: {
        via: string;
        believes?: Record<string, string | number | boolean> | undefined;
    } | undefined;
}>;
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
        from: number;
        kind: "event";
        before: number;
        actor?: string | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        event?: string | undefined;
        forbid?: boolean | undefined;
    }, {
        kind: "event";
        before: number;
        actor?: string | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        from?: number | undefined;
        event?: string | undefined;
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
        actor: string;
        kind: "belief";
        equals: string | number | boolean;
    }, {
        at: number;
        key: string;
        actor: string;
        kind: "belief";
        equals: string | number | boolean;
    }>]>;
}, "strict", z.ZodTypeAny, {
    id: string;
    title: string;
    origin: "source" | "author" | "suggestion";
    strength: "locked" | "guided" | "preferred" | "exploratory";
    condition: {
        from: number;
        kind: "event";
        before: number;
        actor?: string | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        event?: string | undefined;
        forbid?: boolean | undefined;
    } | {
        at: number;
        key: string;
        kind: "fact";
        equals: string | number | boolean;
    } | {
        at: number;
        key: string;
        actor: string;
        kind: "belief";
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
        actor?: string | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        from?: number | undefined;
        event?: string | undefined;
        forbid?: boolean | undefined;
    } | {
        at: number;
        key: string;
        kind: "fact";
        equals: string | number | boolean;
    } | {
        at: number;
        key: string;
        actor: string;
        kind: "belief";
        equals: string | number | boolean;
    };
    after?: string | undefined;
    origin?: "source" | "author" | "suggestion" | undefined;
    strength?: "locked" | "guided" | "preferred" | "exploratory" | undefined;
    tracks?: string[] | undefined;
}>, {
    id: string;
    title: string;
    origin: "source" | "author" | "suggestion";
    strength: "locked" | "guided" | "preferred" | "exploratory";
    condition: {
        from: number;
        kind: "event";
        before: number;
        actor?: string | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        event?: string | undefined;
        forbid?: boolean | undefined;
    } | {
        at: number;
        key: string;
        kind: "fact";
        equals: string | number | boolean;
    } | {
        at: number;
        key: string;
        actor: string;
        kind: "belief";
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
        actor?: string | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        from?: number | undefined;
        event?: string | undefined;
        forbid?: boolean | undefined;
    } | {
        at: number;
        key: string;
        kind: "fact";
        equals: string | number | boolean;
    } | {
        at: number;
        key: string;
        actor: string;
        kind: "belief";
        equals: string | number | boolean;
    };
    after?: string | undefined;
    origin?: "source" | "author" | "suggestion" | undefined;
    strength?: "locked" | "guided" | "preferred" | "exploratory" | undefined;
    tracks?: string[] | undefined;
}>;
export type StoryAnchor = z.infer<typeof storyAnchor>;
export declare const claim: z.ZodEffects<z.ZodObject<{
    id: z.ZodString;
    text: z.ZodString;
    status: z.ZodDefault<z.ZodEnum<["observed", "reported", "hypothesis", "confirmed", "refuted", "unknown"]>>;
    at: z.ZodOptional<z.ZodNumber>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    about: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    supports: z.ZodOptional<z.ZodArray<z.ZodUnion<[z.ZodObject<{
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
    }>, z.ZodObject<{
        source: z.ZodString;
        version: z.ZodString;
        locator: z.ZodString;
        quote: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
        source: string;
        version: string;
        locator: string;
        quote?: string | undefined;
    }, {
        source: string;
        version: string;
        locator: string;
        quote?: string | undefined;
    }>, z.ZodObject<{
        ref: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        ref: string;
    }, {
        ref: string;
    }>]>, "many">>;
    counters: z.ZodOptional<z.ZodArray<z.ZodUnion<[z.ZodObject<{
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
    }>, z.ZodObject<{
        source: z.ZodString;
        version: z.ZodString;
        locator: z.ZodString;
        quote: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
        source: string;
        version: string;
        locator: string;
        quote?: string | undefined;
    }, {
        source: string;
        version: string;
        locator: string;
        quote?: string | undefined;
    }>, z.ZodObject<{
        ref: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        ref: string;
    }, {
        ref: string;
    }>]>, "many">>;
    test: z.ZodOptional<z.ZodDiscriminatedUnion<"kind", [z.ZodObject<{
        kind: z.ZodLiteral<"event">;
        event: z.ZodOptional<z.ZodString>;
        actor: z.ZodOptional<z.ZodString>;
        sets: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
        from: z.ZodDefault<z.ZodNumber>;
        before: z.ZodNumber;
        forbid: z.ZodOptional<z.ZodBoolean>;
    }, "strict", z.ZodTypeAny, {
        from: number;
        kind: "event";
        before: number;
        actor?: string | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        event?: string | undefined;
        forbid?: boolean | undefined;
    }, {
        kind: "event";
        before: number;
        actor?: string | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        from?: number | undefined;
        event?: string | undefined;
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
        actor: string;
        kind: "belief";
        equals: string | number | boolean;
    }, {
        at: number;
        key: string;
        actor: string;
        kind: "belief";
        equals: string | number | boolean;
    }>]>>;
}, "strict", z.ZodTypeAny, {
    status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
    id: string;
    text: string;
    at?: number | undefined;
    tags?: string[] | undefined;
    about?: string[] | undefined;
    supports?: ({
        version: string;
        passage: string;
        quote: string;
    } | {
        source: string;
        version: string;
        locator: string;
        quote?: string | undefined;
    } | {
        ref: string;
    })[] | undefined;
    counters?: ({
        version: string;
        passage: string;
        quote: string;
    } | {
        source: string;
        version: string;
        locator: string;
        quote?: string | undefined;
    } | {
        ref: string;
    })[] | undefined;
    test?: {
        from: number;
        kind: "event";
        before: number;
        actor?: string | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        event?: string | undefined;
        forbid?: boolean | undefined;
    } | {
        at: number;
        key: string;
        kind: "fact";
        equals: string | number | boolean;
    } | {
        at: number;
        key: string;
        actor: string;
        kind: "belief";
        equals: string | number | boolean;
    } | undefined;
}, {
    id: string;
    text: string;
    at?: number | undefined;
    status?: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted" | undefined;
    tags?: string[] | undefined;
    about?: string[] | undefined;
    supports?: ({
        version: string;
        passage: string;
        quote: string;
    } | {
        source: string;
        version: string;
        locator: string;
        quote?: string | undefined;
    } | {
        ref: string;
    })[] | undefined;
    counters?: ({
        version: string;
        passage: string;
        quote: string;
    } | {
        source: string;
        version: string;
        locator: string;
        quote?: string | undefined;
    } | {
        ref: string;
    })[] | undefined;
    test?: {
        kind: "event";
        before: number;
        actor?: string | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        from?: number | undefined;
        event?: string | undefined;
        forbid?: boolean | undefined;
    } | {
        at: number;
        key: string;
        kind: "fact";
        equals: string | number | boolean;
    } | {
        at: number;
        key: string;
        actor: string;
        kind: "belief";
        equals: string | number | boolean;
    } | undefined;
}>, {
    status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
    id: string;
    text: string;
    at?: number | undefined;
    tags?: string[] | undefined;
    about?: string[] | undefined;
    supports?: ({
        version: string;
        passage: string;
        quote: string;
    } | {
        source: string;
        version: string;
        locator: string;
        quote?: string | undefined;
    } | {
        ref: string;
    })[] | undefined;
    counters?: ({
        version: string;
        passage: string;
        quote: string;
    } | {
        source: string;
        version: string;
        locator: string;
        quote?: string | undefined;
    } | {
        ref: string;
    })[] | undefined;
    test?: {
        from: number;
        kind: "event";
        before: number;
        actor?: string | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        event?: string | undefined;
        forbid?: boolean | undefined;
    } | {
        at: number;
        key: string;
        kind: "fact";
        equals: string | number | boolean;
    } | {
        at: number;
        key: string;
        actor: string;
        kind: "belief";
        equals: string | number | boolean;
    } | undefined;
}, {
    id: string;
    text: string;
    at?: number | undefined;
    status?: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted" | undefined;
    tags?: string[] | undefined;
    about?: string[] | undefined;
    supports?: ({
        version: string;
        passage: string;
        quote: string;
    } | {
        source: string;
        version: string;
        locator: string;
        quote?: string | undefined;
    } | {
        ref: string;
    })[] | undefined;
    counters?: ({
        version: string;
        passage: string;
        quote: string;
    } | {
        source: string;
        version: string;
        locator: string;
        quote?: string | undefined;
    } | {
        ref: string;
    })[] | undefined;
    test?: {
        kind: "event";
        before: number;
        actor?: string | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        from?: number | undefined;
        event?: string | undefined;
        forbid?: boolean | undefined;
    } | {
        at: number;
        key: string;
        kind: "fact";
        equals: string | number | boolean;
    } | {
        at: number;
        key: string;
        actor: string;
        kind: "belief";
        equals: string | number | boolean;
    } | undefined;
}>;
export type Claim = z.infer<typeof claim>;
export declare const sources: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>;
export declare const historyStep: z.ZodEffects<z.ZodObject<{
    id: z.ZodString;
    kind: z.ZodEnum<["action", "dialogue", "sound", "environment"]>;
    actor: z.ZodOptional<z.ZodString>;
    text: z.ZodString;
    source: z.ZodOptional<z.ZodString>;
    links: z.ZodOptional<z.ZodArray<z.ZodObject<{
        ref: z.ZodString;
        role: z.ZodString;
    } & {
        keys: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>>;
    }, "strict", z.ZodTypeAny, {
        ref: string;
        role: string;
        keys?: string[] | undefined;
    }, {
        ref: string;
        role: string;
        keys?: string[] | undefined;
    }>, "many">>;
    outcome: z.ZodOptional<z.ZodEnum<["success", "failed", "expired"]>>;
    changes: z.ZodOptional<z.ZodArray<z.ZodObject<{
        key: z.ZodString;
        from: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>;
        to: z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>;
    }, "strict", z.ZodTypeAny, {
        key: string;
        to: string | number | boolean;
        from?: string | number | boolean | undefined;
    }, {
        key: string;
        to: string | number | boolean;
        from?: string | number | boolean | undefined;
    }>, "many">>;
    facts: z.ZodOptional<z.ZodArray<z.ZodObject<{
        key: z.ZodString;
        equals: z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>;
    }, "strict", z.ZodTypeAny, {
        key: string;
        equals: string | number | boolean;
    }, {
        key: string;
        equals: string | number | boolean;
    }>, "many">>;
    facets: z.ZodOptional<z.ZodArray<z.ZodEffects<z.ZodObject<{
        id: z.ZodString;
        text: z.ZodString;
        viewer: z.ZodOptional<z.ZodString>;
        via: z.ZodOptional<z.ZodEnum<["sight", "hearing", "touch", "smell", "taste"]>>;
        scope: z.ZodOptional<z.ZodEnum<["narrator", "external", "global"]>>;
        verbatim: z.ZodOptional<z.ZodLiteral<true>>;
        spokenBy: z.ZodOptional<z.ZodEnum<["pov", "other"]>>;
        pace: z.ZodOptional<z.ZodEnum<["linger", "brief"]>>;
        transition: z.ZodOptional<z.ZodEnum<["continue", "cut", "return"]>>;
    }, "strict", z.ZodTypeAny, {
        id: string;
        text: string;
        via?: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
        viewer?: string | undefined;
        scope?: "narrator" | "external" | "global" | undefined;
        verbatim?: true | undefined;
        spokenBy?: "pov" | "other" | undefined;
        pace?: "linger" | "brief" | undefined;
        transition?: "continue" | "cut" | "return" | undefined;
    }, {
        id: string;
        text: string;
        via?: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
        viewer?: string | undefined;
        scope?: "narrator" | "external" | "global" | undefined;
        verbatim?: true | undefined;
        spokenBy?: "pov" | "other" | undefined;
        pace?: "linger" | "brief" | undefined;
        transition?: "continue" | "cut" | "return" | undefined;
    }>, {
        id: string;
        text: string;
        via?: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
        viewer?: string | undefined;
        scope?: "narrator" | "external" | "global" | undefined;
        verbatim?: true | undefined;
        spokenBy?: "pov" | "other" | undefined;
        pace?: "linger" | "brief" | undefined;
        transition?: "continue" | "cut" | "return" | undefined;
    }, {
        id: string;
        text: string;
        via?: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
        viewer?: string | undefined;
        scope?: "narrator" | "external" | "global" | undefined;
        verbatim?: true | undefined;
        spokenBy?: "pov" | "other" | undefined;
        pace?: "linger" | "brief" | undefined;
        transition?: "continue" | "cut" | "return" | undefined;
    }>, "many">>;
}, "strict", z.ZodTypeAny, {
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
}, {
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
}>, {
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
}, {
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
}>;
export declare const history: z.ZodDiscriminatedUnion<"kind", [z.ZodObject<{
    kind: z.ZodLiteral<"scene">;
    heading: z.ZodOptional<z.ZodString>;
    present: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    start: z.ZodOptional<z.ZodString>;
    silent: z.ZodOptional<z.ZodBoolean>;
    steps: z.ZodOptional<z.ZodArray<z.ZodEffects<z.ZodObject<{
        id: z.ZodString;
        kind: z.ZodEnum<["action", "dialogue", "sound", "environment"]>;
        actor: z.ZodOptional<z.ZodString>;
        text: z.ZodString;
        source: z.ZodOptional<z.ZodString>;
        links: z.ZodOptional<z.ZodArray<z.ZodObject<{
            ref: z.ZodString;
            role: z.ZodString;
        } & {
            keys: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            role: string;
            keys?: string[] | undefined;
        }, {
            ref: string;
            role: string;
            keys?: string[] | undefined;
        }>, "many">>;
        outcome: z.ZodOptional<z.ZodEnum<["success", "failed", "expired"]>>;
        changes: z.ZodOptional<z.ZodArray<z.ZodObject<{
            key: z.ZodString;
            from: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>;
            to: z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>;
        }, "strict", z.ZodTypeAny, {
            key: string;
            to: string | number | boolean;
            from?: string | number | boolean | undefined;
        }, {
            key: string;
            to: string | number | boolean;
            from?: string | number | boolean | undefined;
        }>, "many">>;
        facts: z.ZodOptional<z.ZodArray<z.ZodObject<{
            key: z.ZodString;
            equals: z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>;
        }, "strict", z.ZodTypeAny, {
            key: string;
            equals: string | number | boolean;
        }, {
            key: string;
            equals: string | number | boolean;
        }>, "many">>;
        facets: z.ZodOptional<z.ZodArray<z.ZodEffects<z.ZodObject<{
            id: z.ZodString;
            text: z.ZodString;
            viewer: z.ZodOptional<z.ZodString>;
            via: z.ZodOptional<z.ZodEnum<["sight", "hearing", "touch", "smell", "taste"]>>;
            scope: z.ZodOptional<z.ZodEnum<["narrator", "external", "global"]>>;
            verbatim: z.ZodOptional<z.ZodLiteral<true>>;
            spokenBy: z.ZodOptional<z.ZodEnum<["pov", "other"]>>;
            pace: z.ZodOptional<z.ZodEnum<["linger", "brief"]>>;
            transition: z.ZodOptional<z.ZodEnum<["continue", "cut", "return"]>>;
        }, "strict", z.ZodTypeAny, {
            id: string;
            text: string;
            via?: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
            viewer?: string | undefined;
            scope?: "narrator" | "external" | "global" | undefined;
            verbatim?: true | undefined;
            spokenBy?: "pov" | "other" | undefined;
            pace?: "linger" | "brief" | undefined;
            transition?: "continue" | "cut" | "return" | undefined;
        }, {
            id: string;
            text: string;
            via?: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
            viewer?: string | undefined;
            scope?: "narrator" | "external" | "global" | undefined;
            verbatim?: true | undefined;
            spokenBy?: "pov" | "other" | undefined;
            pace?: "linger" | "brief" | undefined;
            transition?: "continue" | "cut" | "return" | undefined;
        }>, {
            id: string;
            text: string;
            via?: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
            viewer?: string | undefined;
            scope?: "narrator" | "external" | "global" | undefined;
            verbatim?: true | undefined;
            spokenBy?: "pov" | "other" | undefined;
            pace?: "linger" | "brief" | undefined;
            transition?: "continue" | "cut" | "return" | undefined;
        }, {
            id: string;
            text: string;
            via?: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
            viewer?: string | undefined;
            scope?: "narrator" | "external" | "global" | undefined;
            verbatim?: true | undefined;
            spokenBy?: "pov" | "other" | undefined;
            pace?: "linger" | "brief" | undefined;
            transition?: "continue" | "cut" | "return" | undefined;
        }>, "many">>;
    }, "strict", z.ZodTypeAny, {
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
    }, {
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
    }>, {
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
    }, {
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
    }>, "many">>;
    end: z.ZodOptional<z.ZodString>;
    format: z.ZodLiteral<1>;
    stage: z.ZodOptional<z.ZodLiteral<"draft">>;
    act: z.ZodOptional<z.ZodString>;
    order: z.ZodOptional<z.ZodNumber>;
}, "strict", z.ZodTypeAny, {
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
}, {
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
}>, z.ZodObject<{
    kind: z.ZodLiteral<"note">;
    text: z.ZodOptional<z.ZodString>;
    format: z.ZodLiteral<1>;
    stage: z.ZodOptional<z.ZodLiteral<"draft">>;
    act: z.ZodOptional<z.ZodString>;
    order: z.ZodOptional<z.ZodNumber>;
}, "strict", z.ZodTypeAny, {
    kind: "note";
    format: 1;
    stage?: "draft" | undefined;
    text?: string | undefined;
    act?: string | undefined;
    order?: number | undefined;
}, {
    kind: "note";
    format: 1;
    stage?: "draft" | undefined;
    text?: string | undefined;
    act?: string | undefined;
    order?: number | undefined;
}>]>;
export type HistoryStep = z.infer<typeof historyStep>;
export type History = z.infer<typeof history>;
export declare const beat: z.ZodObject<{
    id: z.ZodString;
    version: z.ZodString;
    title: z.ZodOptional<z.ZodString>;
    threads: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>;
    story: z.ZodOptional<z.ZodString>;
    history: z.ZodOptional<z.ZodDiscriminatedUnion<"kind", [z.ZodObject<{
        kind: z.ZodLiteral<"scene">;
        heading: z.ZodOptional<z.ZodString>;
        present: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        start: z.ZodOptional<z.ZodString>;
        silent: z.ZodOptional<z.ZodBoolean>;
        steps: z.ZodOptional<z.ZodArray<z.ZodEffects<z.ZodObject<{
            id: z.ZodString;
            kind: z.ZodEnum<["action", "dialogue", "sound", "environment"]>;
            actor: z.ZodOptional<z.ZodString>;
            text: z.ZodString;
            source: z.ZodOptional<z.ZodString>;
            links: z.ZodOptional<z.ZodArray<z.ZodObject<{
                ref: z.ZodString;
                role: z.ZodString;
            } & {
                keys: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>>;
            }, "strict", z.ZodTypeAny, {
                ref: string;
                role: string;
                keys?: string[] | undefined;
            }, {
                ref: string;
                role: string;
                keys?: string[] | undefined;
            }>, "many">>;
            outcome: z.ZodOptional<z.ZodEnum<["success", "failed", "expired"]>>;
            changes: z.ZodOptional<z.ZodArray<z.ZodObject<{
                key: z.ZodString;
                from: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>;
                to: z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>;
            }, "strict", z.ZodTypeAny, {
                key: string;
                to: string | number | boolean;
                from?: string | number | boolean | undefined;
            }, {
                key: string;
                to: string | number | boolean;
                from?: string | number | boolean | undefined;
            }>, "many">>;
            facts: z.ZodOptional<z.ZodArray<z.ZodObject<{
                key: z.ZodString;
                equals: z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>;
            }, "strict", z.ZodTypeAny, {
                key: string;
                equals: string | number | boolean;
            }, {
                key: string;
                equals: string | number | boolean;
            }>, "many">>;
            facets: z.ZodOptional<z.ZodArray<z.ZodEffects<z.ZodObject<{
                id: z.ZodString;
                text: z.ZodString;
                viewer: z.ZodOptional<z.ZodString>;
                via: z.ZodOptional<z.ZodEnum<["sight", "hearing", "touch", "smell", "taste"]>>;
                scope: z.ZodOptional<z.ZodEnum<["narrator", "external", "global"]>>;
                verbatim: z.ZodOptional<z.ZodLiteral<true>>;
                spokenBy: z.ZodOptional<z.ZodEnum<["pov", "other"]>>;
                pace: z.ZodOptional<z.ZodEnum<["linger", "brief"]>>;
                transition: z.ZodOptional<z.ZodEnum<["continue", "cut", "return"]>>;
            }, "strict", z.ZodTypeAny, {
                id: string;
                text: string;
                via?: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
                viewer?: string | undefined;
                scope?: "narrator" | "external" | "global" | undefined;
                verbatim?: true | undefined;
                spokenBy?: "pov" | "other" | undefined;
                pace?: "linger" | "brief" | undefined;
                transition?: "continue" | "cut" | "return" | undefined;
            }, {
                id: string;
                text: string;
                via?: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
                viewer?: string | undefined;
                scope?: "narrator" | "external" | "global" | undefined;
                verbatim?: true | undefined;
                spokenBy?: "pov" | "other" | undefined;
                pace?: "linger" | "brief" | undefined;
                transition?: "continue" | "cut" | "return" | undefined;
            }>, {
                id: string;
                text: string;
                via?: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
                viewer?: string | undefined;
                scope?: "narrator" | "external" | "global" | undefined;
                verbatim?: true | undefined;
                spokenBy?: "pov" | "other" | undefined;
                pace?: "linger" | "brief" | undefined;
                transition?: "continue" | "cut" | "return" | undefined;
            }, {
                id: string;
                text: string;
                via?: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
                viewer?: string | undefined;
                scope?: "narrator" | "external" | "global" | undefined;
                verbatim?: true | undefined;
                spokenBy?: "pov" | "other" | undefined;
                pace?: "linger" | "brief" | undefined;
                transition?: "continue" | "cut" | "return" | undefined;
            }>, "many">>;
        }, "strict", z.ZodTypeAny, {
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
        }, {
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
        }>, {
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
        }, {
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
        }>, "many">>;
        end: z.ZodOptional<z.ZodString>;
        format: z.ZodLiteral<1>;
        stage: z.ZodOptional<z.ZodLiteral<"draft">>;
        act: z.ZodOptional<z.ZodString>;
        order: z.ZodOptional<z.ZodNumber>;
    }, "strict", z.ZodTypeAny, {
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
    }, {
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
    }>, z.ZodObject<{
        kind: z.ZodLiteral<"note">;
        text: z.ZodOptional<z.ZodString>;
        format: z.ZodLiteral<1>;
        stage: z.ZodOptional<z.ZodLiteral<"draft">>;
        act: z.ZodOptional<z.ZodString>;
        order: z.ZodOptional<z.ZodNumber>;
    }, "strict", z.ZodTypeAny, {
        kind: "note";
        format: 1;
        stage?: "draft" | undefined;
        text?: string | undefined;
        act?: string | undefined;
        order?: number | undefined;
    }, {
        kind: "note";
        format: 1;
        stage?: "draft" | undefined;
        text?: string | undefined;
        act?: string | undefined;
        order?: number | undefined;
    }>]>>;
    intent: z.ZodString;
    choice: z.ZodString;
    stakes: z.ZodString;
    trigger: z.ZodOptional<z.ZodString>;
    place: z.ZodOptional<z.ZodString>;
    cast: z.ZodOptional<z.ZodArray<z.ZodObject<{
        ref: z.ZodString;
        role: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        ref: string;
        role: string;
    }, {
        ref: string;
        role: string;
    }>, "many">>;
    turn: z.ZodOptional<z.ZodEffects<z.ZodObject<{
        before: z.ZodString;
        evidence: z.ZodString;
        after: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        after: string;
        evidence: string;
        before: string;
    }, {
        after: string;
        evidence: string;
        before: string;
    }>, {
        after: string;
        evidence: string;
        before: string;
    }, {
        after: string;
        evidence: string;
        before: string;
    }>>;
    sources: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>;
}, "strict", z.ZodTypeAny, {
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
}, {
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
}>;
export type Beat = z.infer<typeof beat>;
export declare const style: z.ZodObject<{
    guide: z.ZodString;
    examples: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    avoid: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    voices: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodObject<{
        actor: z.ZodString;
        voice: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        actor: string;
        voice: string;
    }, {
        actor: string;
        voice: string;
    }>, "many">, {
        actor: string;
        voice: string;
    }[], {
        actor: string;
        voice: string;
    }[]>>;
}, "strict", z.ZodTypeAny, {
    guide: string;
    examples?: string[] | undefined;
    avoid?: string[] | undefined;
    voices?: {
        actor: string;
        voice: string;
    }[] | undefined;
}, {
    guide: string;
    examples?: string[] | undefined;
    avoid?: string[] | undefined;
    voices?: {
        actor: string;
        voice: string;
    }[] | undefined;
}>;
export declare const sceneSpec: z.ZodEffects<z.ZodObject<{
    seconds: z.ZodOptional<z.ZodNumber>;
    fps: z.ZodOptional<z.ZodNumber>;
    speech: z.ZodOptional<z.ZodEnum<["silent", "dialogue"]>>;
    keyPoses: z.ZodOptional<z.ZodBoolean>;
    cues: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strict", z.ZodTypeAny, {
    seconds?: number | undefined;
    fps?: number | undefined;
    speech?: "dialogue" | "silent" | undefined;
    keyPoses?: boolean | undefined;
    cues?: string[] | undefined;
}, {
    seconds?: number | undefined;
    fps?: number | undefined;
    speech?: "dialogue" | "silent" | undefined;
    keyPoses?: boolean | undefined;
    cues?: string[] | undefined;
}>, {
    seconds?: number | undefined;
    fps?: number | undefined;
    speech?: "dialogue" | "silent" | undefined;
    keyPoses?: boolean | undefined;
    cues?: string[] | undefined;
}, {
    seconds?: number | undefined;
    fps?: number | undefined;
    speech?: "dialogue" | "silent" | undefined;
    keyPoses?: boolean | undefined;
    cues?: string[] | undefined;
}>;
export type SceneSpec = z.infer<typeof sceneSpec>;
export declare const uses: z.ZodArray<z.ZodObject<{
    pick: z.ZodNumber;
    row: z.ZodNumber;
    quote: z.ZodString;
    shot: z.ZodOptional<z.ZodString>;
}, "strict", z.ZodTypeAny, {
    quote: string;
    pick: number;
    row: number;
    shot?: string | undefined;
}, {
    quote: string;
    pick: number;
    row: number;
    shot?: string | undefined;
}>, "many">;
export declare const arrangement: z.ZodObject<{
    beats: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>;
    pov: z.ZodOptional<z.ZodString>;
    view: z.ZodOptional<z.ZodEnum<["narrator", "external", "global"]>>;
    picks: z.ZodOptional<z.ZodArray<z.ZodObject<{
        beat: z.ZodString;
        step: z.ZodString;
        facet: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        step: string;
        beat: string;
        facet: string;
    }, {
        step: string;
        beat: string;
        facet: string;
    }>, "many">>;
    requires: z.ZodOptional<z.ZodArray<z.ZodObject<{
        beat: z.ZodString;
        step: z.ZodString;
        facet: z.ZodString;
    } & {
        unit: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        step: string;
        beat: string;
        facet: string;
        unit: string;
    }, {
        step: string;
        beat: string;
        facet: string;
        unit: string;
    }>, "many">>;
    tellingAt: z.ZodOptional<z.ZodNumber>;
    at: z.ZodOptional<z.ZodNumber>;
    entry: z.ZodOptional<z.ZodString>;
    show: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    reports: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodObject<{
        source: z.ZodString;
        index: z.ZodNumber;
    }, "strict", z.ZodTypeAny, {
        source: string;
        index: number;
    }, {
        source: string;
        index: number;
    }>, "many">, {
        source: string;
        index: number;
    }[], {
        source: string;
        index: number;
    }[]>>;
    goal: z.ZodString;
    stop: z.ZodString;
    direction: z.ZodOptional<z.ZodString>;
    spec: z.ZodOptional<z.ZodEffects<z.ZodObject<{
        seconds: z.ZodOptional<z.ZodNumber>;
        fps: z.ZodOptional<z.ZodNumber>;
        speech: z.ZodOptional<z.ZodEnum<["silent", "dialogue"]>>;
        keyPoses: z.ZodOptional<z.ZodBoolean>;
        cues: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    }, "strict", z.ZodTypeAny, {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    }, {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    }>, {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    }, {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    }>>;
}, "strict", z.ZodTypeAny, {
    goal: string;
    beats: string[];
    stop: string;
    at?: number | undefined;
    reports?: {
        source: string;
        index: number;
    }[] | undefined;
    pov?: string | undefined;
    view?: "narrator" | "external" | "global" | undefined;
    picks?: {
        step: string;
        beat: string;
        facet: string;
    }[] | undefined;
    requires?: {
        step: string;
        beat: string;
        facet: string;
        unit: string;
    }[] | undefined;
    tellingAt?: number | undefined;
    entry?: string | undefined;
    show?: string[] | undefined;
    direction?: string | undefined;
    spec?: {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    } | undefined;
}, {
    goal: string;
    beats: string[];
    stop: string;
    at?: number | undefined;
    reports?: {
        source: string;
        index: number;
    }[] | undefined;
    pov?: string | undefined;
    view?: "narrator" | "external" | "global" | undefined;
    picks?: {
        step: string;
        beat: string;
        facet: string;
    }[] | undefined;
    requires?: {
        step: string;
        beat: string;
        facet: string;
        unit: string;
    }[] | undefined;
    tellingAt?: number | undefined;
    entry?: string | undefined;
    show?: string[] | undefined;
    direction?: string | undefined;
    spec?: {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    } | undefined;
}>;
export declare const slate: z.ZodString;
export declare const covers: z.ZodEffects<z.ZodArray<z.ZodNumber, "many">, number[], number[]>;
export declare const speaker: z.ZodObject<{
    speaker: z.ZodString;
    cue: z.ZodOptional<z.ZodString>;
}, "strict", z.ZodTypeAny, {
    speaker: string;
    cue?: string | undefined;
}, {
    speaker: string;
    cue?: string | undefined;
}>;
export declare const heading: z.ZodObject<{
    scene: z.ZodString;
    setting: z.ZodEnum<["内景", "外景", "内外景"]>;
    time: z.ZodString;
    cast: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>;
    silent: z.ZodBoolean;
}, "strict", z.ZodTypeAny, {
    scene: string;
    silent: boolean;
    cast: string[];
    setting: "内景" | "外景" | "内外景";
    time: string;
}, {
    scene: string;
    silent: boolean;
    cast: string[];
    setting: "内景" | "外景" | "内外景";
    time: string;
}>;
export declare const scriptPart: z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
    scene: z.ZodString;
    setting: z.ZodEnum<["内景", "外景", "内外景"]>;
    time: z.ZodString;
    cast: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>;
    silent: z.ZodBoolean;
} & {
    type: z.ZodLiteral<"heading">;
}, "strict", z.ZodTypeAny, {
    type: "heading";
    scene: string;
    silent: boolean;
    cast: string[];
    setting: "内景" | "外景" | "内外景";
    time: string;
}, {
    type: "heading";
    scene: string;
    silent: boolean;
    cast: string[];
    setting: "内景" | "外景" | "内外景";
    time: string;
}>, z.ZodObject<{
    type: z.ZodLiteral<"action">;
}, "strict", z.ZodTypeAny, {
    type: "action";
}, {
    type: "action";
}>, z.ZodObject<{
    speaker: z.ZodString;
    cue: z.ZodOptional<z.ZodString>;
} & {
    type: z.ZodLiteral<"dialogue">;
}, "strict", z.ZodTypeAny, {
    type: "dialogue";
    speaker: string;
    cue?: string | undefined;
}, {
    type: "dialogue";
    speaker: string;
    cue?: string | undefined;
}>, z.ZodObject<{
    type: z.ZodLiteral<"sound">;
}, "strict", z.ZodTypeAny, {
    type: "sound";
}, {
    type: "sound";
}>, z.ZodObject<{
    type: z.ZodLiteral<"end">;
}, "strict", z.ZodTypeAny, {
    type: "end";
}, {
    type: "end";
}>]>;
export declare const shotPlan: z.ZodObject<{
    id: z.ZodString;
    framing: z.ZodString;
    camera: z.ZodString;
    blocking: z.ZodString;
    cut: z.ZodString;
    dialogue: z.ZodOptional<z.ZodArray<z.ZodObject<{
        speaker: z.ZodString;
        cue: z.ZodOptional<z.ZodString>;
    } & {
        line: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        speaker: string;
        line: string;
        cue?: string | undefined;
    }, {
        speaker: string;
        line: string;
        cue?: string | undefined;
    }>, "many">>;
    poses: z.ZodOptional<z.ZodArray<z.ZodObject<{
        frame: z.ZodNumber;
        pose: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        frame: number;
        pose: string;
    }, {
        frame: number;
        pose: string;
    }>, "many">>;
}, "strict", z.ZodTypeAny, {
    id: string;
    cut: string;
    framing: string;
    camera: string;
    blocking: string;
    dialogue?: {
        speaker: string;
        line: string;
        cue?: string | undefined;
    }[] | undefined;
    poses?: {
        frame: number;
        pose: string;
    }[] | undefined;
}, {
    id: string;
    cut: string;
    framing: string;
    camera: string;
    blocking: string;
    dialogue?: {
        speaker: string;
        line: string;
        cue?: string | undefined;
    }[] | undefined;
    poses?: {
        frame: number;
        pose: string;
    }[] | undefined;
}>;
export declare const block: z.ZodObject<{
    text: z.ZodString;
    caption: z.ZodOptional<z.ZodString>;
    seconds: z.ZodOptional<z.ZodNumber>;
    part: z.ZodOptional<z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
        scene: z.ZodString;
        setting: z.ZodEnum<["内景", "外景", "内外景"]>;
        time: z.ZodString;
        cast: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>;
        silent: z.ZodBoolean;
    } & {
        type: z.ZodLiteral<"heading">;
    }, "strict", z.ZodTypeAny, {
        type: "heading";
        scene: string;
        silent: boolean;
        cast: string[];
        setting: "内景" | "外景" | "内外景";
        time: string;
    }, {
        type: "heading";
        scene: string;
        silent: boolean;
        cast: string[];
        setting: "内景" | "外景" | "内外景";
        time: string;
    }>, z.ZodObject<{
        type: z.ZodLiteral<"action">;
    }, "strict", z.ZodTypeAny, {
        type: "action";
    }, {
        type: "action";
    }>, z.ZodObject<{
        speaker: z.ZodString;
        cue: z.ZodOptional<z.ZodString>;
    } & {
        type: z.ZodLiteral<"dialogue">;
    }, "strict", z.ZodTypeAny, {
        type: "dialogue";
        speaker: string;
        cue?: string | undefined;
    }, {
        type: "dialogue";
        speaker: string;
        cue?: string | undefined;
    }>, z.ZodObject<{
        type: z.ZodLiteral<"sound">;
    }, "strict", z.ZodTypeAny, {
        type: "sound";
    }, {
        type: "sound";
    }>, z.ZodObject<{
        type: z.ZodLiteral<"end">;
    }, "strict", z.ZodTypeAny, {
        type: "end";
    }, {
        type: "end";
    }>]>>;
    shot: z.ZodOptional<z.ZodObject<{
        id: z.ZodString;
        framing: z.ZodString;
        camera: z.ZodString;
        blocking: z.ZodString;
        cut: z.ZodString;
        dialogue: z.ZodOptional<z.ZodArray<z.ZodObject<{
            speaker: z.ZodString;
            cue: z.ZodOptional<z.ZodString>;
        } & {
            line: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            speaker: string;
            line: string;
            cue?: string | undefined;
        }, {
            speaker: string;
            line: string;
            cue?: string | undefined;
        }>, "many">>;
        poses: z.ZodOptional<z.ZodArray<z.ZodObject<{
            frame: z.ZodNumber;
            pose: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            frame: number;
            pose: string;
        }, {
            frame: number;
            pose: string;
        }>, "many">>;
    }, "strict", z.ZodTypeAny, {
        id: string;
        cut: string;
        framing: string;
        camera: string;
        blocking: string;
        dialogue?: {
            speaker: string;
            line: string;
            cue?: string | undefined;
        }[] | undefined;
        poses?: {
            frame: number;
            pose: string;
        }[] | undefined;
    }, {
        id: string;
        cut: string;
        framing: string;
        camera: string;
        blocking: string;
        dialogue?: {
            speaker: string;
            line: string;
            cue?: string | undefined;
        }[] | undefined;
        poses?: {
            frame: number;
            pose: string;
        }[] | undefined;
    }>>;
    covers: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodNumber, "many">, number[], number[]>>;
}, "strict", z.ZodTypeAny, {
    text: string;
    seconds?: number | undefined;
    shot?: {
        id: string;
        cut: string;
        framing: string;
        camera: string;
        blocking: string;
        dialogue?: {
            speaker: string;
            line: string;
            cue?: string | undefined;
        }[] | undefined;
        poses?: {
            frame: number;
            pose: string;
        }[] | undefined;
    } | undefined;
    caption?: string | undefined;
    part?: {
        type: "heading";
        scene: string;
        silent: boolean;
        cast: string[];
        setting: "内景" | "外景" | "内外景";
        time: string;
    } | {
        type: "action";
    } | {
        type: "dialogue";
        speaker: string;
        cue?: string | undefined;
    } | {
        type: "sound";
    } | {
        type: "end";
    } | undefined;
    covers?: number[] | undefined;
}, {
    text: string;
    seconds?: number | undefined;
    shot?: {
        id: string;
        cut: string;
        framing: string;
        camera: string;
        blocking: string;
        dialogue?: {
            speaker: string;
            line: string;
            cue?: string | undefined;
        }[] | undefined;
        poses?: {
            frame: number;
            pose: string;
        }[] | undefined;
    } | undefined;
    caption?: string | undefined;
    part?: {
        type: "heading";
        scene: string;
        silent: boolean;
        cast: string[];
        setting: "内景" | "外景" | "内外景";
        time: string;
    } | {
        type: "action";
    } | {
        type: "dialogue";
        speaker: string;
        cue?: string | undefined;
    } | {
        type: "sound";
    } | {
        type: "end";
    } | undefined;
    covers?: number[] | undefined;
}>;
export declare const blocks: z.ZodArray<z.ZodObject<{
    text: z.ZodString;
    caption: z.ZodOptional<z.ZodString>;
    seconds: z.ZodOptional<z.ZodNumber>;
    part: z.ZodOptional<z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
        scene: z.ZodString;
        setting: z.ZodEnum<["内景", "外景", "内外景"]>;
        time: z.ZodString;
        cast: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>;
        silent: z.ZodBoolean;
    } & {
        type: z.ZodLiteral<"heading">;
    }, "strict", z.ZodTypeAny, {
        type: "heading";
        scene: string;
        silent: boolean;
        cast: string[];
        setting: "内景" | "外景" | "内外景";
        time: string;
    }, {
        type: "heading";
        scene: string;
        silent: boolean;
        cast: string[];
        setting: "内景" | "外景" | "内外景";
        time: string;
    }>, z.ZodObject<{
        type: z.ZodLiteral<"action">;
    }, "strict", z.ZodTypeAny, {
        type: "action";
    }, {
        type: "action";
    }>, z.ZodObject<{
        speaker: z.ZodString;
        cue: z.ZodOptional<z.ZodString>;
    } & {
        type: z.ZodLiteral<"dialogue">;
    }, "strict", z.ZodTypeAny, {
        type: "dialogue";
        speaker: string;
        cue?: string | undefined;
    }, {
        type: "dialogue";
        speaker: string;
        cue?: string | undefined;
    }>, z.ZodObject<{
        type: z.ZodLiteral<"sound">;
    }, "strict", z.ZodTypeAny, {
        type: "sound";
    }, {
        type: "sound";
    }>, z.ZodObject<{
        type: z.ZodLiteral<"end">;
    }, "strict", z.ZodTypeAny, {
        type: "end";
    }, {
        type: "end";
    }>]>>;
    shot: z.ZodOptional<z.ZodObject<{
        id: z.ZodString;
        framing: z.ZodString;
        camera: z.ZodString;
        blocking: z.ZodString;
        cut: z.ZodString;
        dialogue: z.ZodOptional<z.ZodArray<z.ZodObject<{
            speaker: z.ZodString;
            cue: z.ZodOptional<z.ZodString>;
        } & {
            line: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            speaker: string;
            line: string;
            cue?: string | undefined;
        }, {
            speaker: string;
            line: string;
            cue?: string | undefined;
        }>, "many">>;
        poses: z.ZodOptional<z.ZodArray<z.ZodObject<{
            frame: z.ZodNumber;
            pose: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            frame: number;
            pose: string;
        }, {
            frame: number;
            pose: string;
        }>, "many">>;
    }, "strict", z.ZodTypeAny, {
        id: string;
        cut: string;
        framing: string;
        camera: string;
        blocking: string;
        dialogue?: {
            speaker: string;
            line: string;
            cue?: string | undefined;
        }[] | undefined;
        poses?: {
            frame: number;
            pose: string;
        }[] | undefined;
    }, {
        id: string;
        cut: string;
        framing: string;
        camera: string;
        blocking: string;
        dialogue?: {
            speaker: string;
            line: string;
            cue?: string | undefined;
        }[] | undefined;
        poses?: {
            frame: number;
            pose: string;
        }[] | undefined;
    }>>;
    covers: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodNumber, "many">, number[], number[]>>;
}, "strict", z.ZodTypeAny, {
    text: string;
    seconds?: number | undefined;
    shot?: {
        id: string;
        cut: string;
        framing: string;
        camera: string;
        blocking: string;
        dialogue?: {
            speaker: string;
            line: string;
            cue?: string | undefined;
        }[] | undefined;
        poses?: {
            frame: number;
            pose: string;
        }[] | undefined;
    } | undefined;
    caption?: string | undefined;
    part?: {
        type: "heading";
        scene: string;
        silent: boolean;
        cast: string[];
        setting: "内景" | "外景" | "内外景";
        time: string;
    } | {
        type: "action";
    } | {
        type: "dialogue";
        speaker: string;
        cue?: string | undefined;
    } | {
        type: "sound";
    } | {
        type: "end";
    } | undefined;
    covers?: number[] | undefined;
}, {
    text: string;
    seconds?: number | undefined;
    shot?: {
        id: string;
        cut: string;
        framing: string;
        camera: string;
        blocking: string;
        dialogue?: {
            speaker: string;
            line: string;
            cue?: string | undefined;
        }[] | undefined;
        poses?: {
            frame: number;
            pose: string;
        }[] | undefined;
    } | undefined;
    caption?: string | undefined;
    part?: {
        type: "heading";
        scene: string;
        silent: boolean;
        cast: string[];
        setting: "内景" | "外景" | "内外景";
        time: string;
    } | {
        type: "action";
    } | {
        type: "dialogue";
        speaker: string;
        cue?: string | undefined;
    } | {
        type: "sound";
    } | {
        type: "end";
    } | undefined;
    covers?: number[] | undefined;
}>, "many">;
export declare const unit: z.ZodObject<{
    beats: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>;
    pov: z.ZodOptional<z.ZodString>;
    view: z.ZodOptional<z.ZodEnum<["narrator", "external", "global"]>>;
    picks: z.ZodOptional<z.ZodArray<z.ZodObject<{
        beat: z.ZodString;
        step: z.ZodString;
        facet: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        step: string;
        beat: string;
        facet: string;
    }, {
        step: string;
        beat: string;
        facet: string;
    }>, "many">>;
    requires: z.ZodOptional<z.ZodArray<z.ZodObject<{
        beat: z.ZodString;
        step: z.ZodString;
        facet: z.ZodString;
    } & {
        unit: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        step: string;
        beat: string;
        facet: string;
        unit: string;
    }, {
        step: string;
        beat: string;
        facet: string;
        unit: string;
    }>, "many">>;
    tellingAt: z.ZodOptional<z.ZodNumber>;
    at: z.ZodOptional<z.ZodNumber>;
    entry: z.ZodOptional<z.ZodString>;
    show: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    reports: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodObject<{
        source: z.ZodString;
        index: z.ZodNumber;
    }, "strict", z.ZodTypeAny, {
        source: string;
        index: number;
    }, {
        source: string;
        index: number;
    }>, "many">, {
        source: string;
        index: number;
    }[], {
        source: string;
        index: number;
    }[]>>;
    goal: z.ZodString;
    stop: z.ZodString;
    direction: z.ZodOptional<z.ZodString>;
    spec: z.ZodOptional<z.ZodEffects<z.ZodObject<{
        seconds: z.ZodOptional<z.ZodNumber>;
        fps: z.ZodOptional<z.ZodNumber>;
        speech: z.ZodOptional<z.ZodEnum<["silent", "dialogue"]>>;
        keyPoses: z.ZodOptional<z.ZodBoolean>;
        cues: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    }, "strict", z.ZodTypeAny, {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    }, {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    }>, {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    }, {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    }>>;
} & {
    id: z.ZodString;
    version: z.ZodString;
    result: z.ZodOptional<z.ZodObject<{
        version: z.ZodString;
        uses: z.ZodOptional<z.ZodArray<z.ZodObject<{
            pick: z.ZodNumber;
            row: z.ZodNumber;
            quote: z.ZodString;
            shot: z.ZodOptional<z.ZodString>;
        }, "strict", z.ZodTypeAny, {
            quote: string;
            pick: number;
            row: number;
            shot?: string | undefined;
        }, {
            quote: string;
            pick: number;
            row: number;
            shot?: string | undefined;
        }>, "many">>;
        evidence: z.ZodOptional<z.ZodObject<{
            plan: z.ZodString;
            picks: z.ZodArray<z.ZodObject<{
                beat: z.ZodString;
                step: z.ZodString;
                facet: z.ZodString;
            }, "strict", z.ZodTypeAny, {
                step: string;
                beat: string;
                facet: string;
            }, {
                step: string;
                beat: string;
                facet: string;
            }>, "many">;
        }, "strict", z.ZodTypeAny, {
            picks: {
                step: string;
                beat: string;
                facet: string;
            }[];
            plan: string;
        }, {
            picks: {
                step: string;
                beat: string;
                facet: string;
            }[];
            plan: string;
        }>>;
        sources: z.ZodOptional<z.ZodArray<z.ZodObject<{
            beat: z.ZodString;
            version: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            version: string;
            beat: string;
        }, {
            version: string;
            beat: string;
        }>, "many">>;
        styleVersion: z.ZodOptional<z.ZodString>;
        disclosed: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodNumber, "many">, number[], number[]>>;
        pageVersions: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        basis: z.ZodString;
        draft: z.ZodOptional<z.ZodLiteral<true>>;
        pages: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>>;
        blocks: z.ZodOptional<z.ZodArray<z.ZodObject<{
            text: z.ZodString;
            caption: z.ZodOptional<z.ZodString>;
            seconds: z.ZodOptional<z.ZodNumber>;
            part: z.ZodOptional<z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
                scene: z.ZodString;
                setting: z.ZodEnum<["内景", "外景", "内外景"]>;
                time: z.ZodString;
                cast: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>;
                silent: z.ZodBoolean;
            } & {
                type: z.ZodLiteral<"heading">;
            }, "strict", z.ZodTypeAny, {
                type: "heading";
                scene: string;
                silent: boolean;
                cast: string[];
                setting: "内景" | "外景" | "内外景";
                time: string;
            }, {
                type: "heading";
                scene: string;
                silent: boolean;
                cast: string[];
                setting: "内景" | "外景" | "内外景";
                time: string;
            }>, z.ZodObject<{
                type: z.ZodLiteral<"action">;
            }, "strict", z.ZodTypeAny, {
                type: "action";
            }, {
                type: "action";
            }>, z.ZodObject<{
                speaker: z.ZodString;
                cue: z.ZodOptional<z.ZodString>;
            } & {
                type: z.ZodLiteral<"dialogue">;
            }, "strict", z.ZodTypeAny, {
                type: "dialogue";
                speaker: string;
                cue?: string | undefined;
            }, {
                type: "dialogue";
                speaker: string;
                cue?: string | undefined;
            }>, z.ZodObject<{
                type: z.ZodLiteral<"sound">;
            }, "strict", z.ZodTypeAny, {
                type: "sound";
            }, {
                type: "sound";
            }>, z.ZodObject<{
                type: z.ZodLiteral<"end">;
            }, "strict", z.ZodTypeAny, {
                type: "end";
            }, {
                type: "end";
            }>]>>;
            shot: z.ZodOptional<z.ZodObject<{
                id: z.ZodString;
                framing: z.ZodString;
                camera: z.ZodString;
                blocking: z.ZodString;
                cut: z.ZodString;
                dialogue: z.ZodOptional<z.ZodArray<z.ZodObject<{
                    speaker: z.ZodString;
                    cue: z.ZodOptional<z.ZodString>;
                } & {
                    line: z.ZodString;
                }, "strict", z.ZodTypeAny, {
                    speaker: string;
                    line: string;
                    cue?: string | undefined;
                }, {
                    speaker: string;
                    line: string;
                    cue?: string | undefined;
                }>, "many">>;
                poses: z.ZodOptional<z.ZodArray<z.ZodObject<{
                    frame: z.ZodNumber;
                    pose: z.ZodString;
                }, "strict", z.ZodTypeAny, {
                    frame: number;
                    pose: string;
                }, {
                    frame: number;
                    pose: string;
                }>, "many">>;
            }, "strict", z.ZodTypeAny, {
                id: string;
                cut: string;
                framing: string;
                camera: string;
                blocking: string;
                dialogue?: {
                    speaker: string;
                    line: string;
                    cue?: string | undefined;
                }[] | undefined;
                poses?: {
                    frame: number;
                    pose: string;
                }[] | undefined;
            }, {
                id: string;
                cut: string;
                framing: string;
                camera: string;
                blocking: string;
                dialogue?: {
                    speaker: string;
                    line: string;
                    cue?: string | undefined;
                }[] | undefined;
                poses?: {
                    frame: number;
                    pose: string;
                }[] | undefined;
            }>>;
            covers: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodNumber, "many">, number[], number[]>>;
        }, "strict", z.ZodTypeAny, {
            text: string;
            seconds?: number | undefined;
            shot?: {
                id: string;
                cut: string;
                framing: string;
                camera: string;
                blocking: string;
                dialogue?: {
                    speaker: string;
                    line: string;
                    cue?: string | undefined;
                }[] | undefined;
                poses?: {
                    frame: number;
                    pose: string;
                }[] | undefined;
            } | undefined;
            caption?: string | undefined;
            part?: {
                type: "heading";
                scene: string;
                silent: boolean;
                cast: string[];
                setting: "内景" | "外景" | "内外景";
                time: string;
            } | {
                type: "action";
            } | {
                type: "dialogue";
                speaker: string;
                cue?: string | undefined;
            } | {
                type: "sound";
            } | {
                type: "end";
            } | undefined;
            covers?: number[] | undefined;
        }, {
            text: string;
            seconds?: number | undefined;
            shot?: {
                id: string;
                cut: string;
                framing: string;
                camera: string;
                blocking: string;
                dialogue?: {
                    speaker: string;
                    line: string;
                    cue?: string | undefined;
                }[] | undefined;
                poses?: {
                    frame: number;
                    pose: string;
                }[] | undefined;
            } | undefined;
            caption?: string | undefined;
            part?: {
                type: "heading";
                scene: string;
                silent: boolean;
                cast: string[];
                setting: "内景" | "外景" | "内外景";
                time: string;
            } | {
                type: "action";
            } | {
                type: "dialogue";
                speaker: string;
                cue?: string | undefined;
            } | {
                type: "sound";
            } | {
                type: "end";
            } | undefined;
            covers?: number[] | undefined;
        }>, "many">>;
        notes: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    }, "strict", z.ZodTypeAny, {
        version: string;
        basis: string;
        uses?: {
            quote: string;
            pick: number;
            row: number;
            shot?: string | undefined;
        }[] | undefined;
        sources?: {
            version: string;
            beat: string;
        }[] | undefined;
        evidence?: {
            picks: {
                step: string;
                beat: string;
                facet: string;
            }[];
            plan: string;
        } | undefined;
        draft?: true | undefined;
        styleVersion?: string | undefined;
        disclosed?: number[] | undefined;
        pageVersions?: string[] | undefined;
        pages?: string[] | undefined;
        blocks?: {
            text: string;
            seconds?: number | undefined;
            shot?: {
                id: string;
                cut: string;
                framing: string;
                camera: string;
                blocking: string;
                dialogue?: {
                    speaker: string;
                    line: string;
                    cue?: string | undefined;
                }[] | undefined;
                poses?: {
                    frame: number;
                    pose: string;
                }[] | undefined;
            } | undefined;
            caption?: string | undefined;
            part?: {
                type: "heading";
                scene: string;
                silent: boolean;
                cast: string[];
                setting: "内景" | "外景" | "内外景";
                time: string;
            } | {
                type: "action";
            } | {
                type: "dialogue";
                speaker: string;
                cue?: string | undefined;
            } | {
                type: "sound";
            } | {
                type: "end";
            } | undefined;
            covers?: number[] | undefined;
        }[] | undefined;
        notes?: string[] | undefined;
    }, {
        version: string;
        basis: string;
        uses?: {
            quote: string;
            pick: number;
            row: number;
            shot?: string | undefined;
        }[] | undefined;
        sources?: {
            version: string;
            beat: string;
        }[] | undefined;
        evidence?: {
            picks: {
                step: string;
                beat: string;
                facet: string;
            }[];
            plan: string;
        } | undefined;
        draft?: true | undefined;
        styleVersion?: string | undefined;
        disclosed?: number[] | undefined;
        pageVersions?: string[] | undefined;
        pages?: string[] | undefined;
        blocks?: {
            text: string;
            seconds?: number | undefined;
            shot?: {
                id: string;
                cut: string;
                framing: string;
                camera: string;
                blocking: string;
                dialogue?: {
                    speaker: string;
                    line: string;
                    cue?: string | undefined;
                }[] | undefined;
                poses?: {
                    frame: number;
                    pose: string;
                }[] | undefined;
            } | undefined;
            caption?: string | undefined;
            part?: {
                type: "heading";
                scene: string;
                silent: boolean;
                cast: string[];
                setting: "内景" | "外景" | "内外景";
                time: string;
            } | {
                type: "action";
            } | {
                type: "dialogue";
                speaker: string;
                cue?: string | undefined;
            } | {
                type: "sound";
            } | {
                type: "end";
            } | undefined;
            covers?: number[] | undefined;
        }[] | undefined;
        notes?: string[] | undefined;
    }>>;
    selection: z.ZodOptional<z.ZodString>;
}, "strict", z.ZodTypeAny, {
    id: string;
    goal: string;
    version: string;
    beats: string[];
    stop: string;
    at?: number | undefined;
    reports?: {
        source: string;
        index: number;
    }[] | undefined;
    pov?: string | undefined;
    view?: "narrator" | "external" | "global" | undefined;
    picks?: {
        step: string;
        beat: string;
        facet: string;
    }[] | undefined;
    requires?: {
        step: string;
        beat: string;
        facet: string;
        unit: string;
    }[] | undefined;
    tellingAt?: number | undefined;
    entry?: string | undefined;
    show?: string[] | undefined;
    direction?: string | undefined;
    spec?: {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    } | undefined;
    result?: {
        version: string;
        basis: string;
        uses?: {
            quote: string;
            pick: number;
            row: number;
            shot?: string | undefined;
        }[] | undefined;
        sources?: {
            version: string;
            beat: string;
        }[] | undefined;
        evidence?: {
            picks: {
                step: string;
                beat: string;
                facet: string;
            }[];
            plan: string;
        } | undefined;
        draft?: true | undefined;
        styleVersion?: string | undefined;
        disclosed?: number[] | undefined;
        pageVersions?: string[] | undefined;
        pages?: string[] | undefined;
        blocks?: {
            text: string;
            seconds?: number | undefined;
            shot?: {
                id: string;
                cut: string;
                framing: string;
                camera: string;
                blocking: string;
                dialogue?: {
                    speaker: string;
                    line: string;
                    cue?: string | undefined;
                }[] | undefined;
                poses?: {
                    frame: number;
                    pose: string;
                }[] | undefined;
            } | undefined;
            caption?: string | undefined;
            part?: {
                type: "heading";
                scene: string;
                silent: boolean;
                cast: string[];
                setting: "内景" | "外景" | "内外景";
                time: string;
            } | {
                type: "action";
            } | {
                type: "dialogue";
                speaker: string;
                cue?: string | undefined;
            } | {
                type: "sound";
            } | {
                type: "end";
            } | undefined;
            covers?: number[] | undefined;
        }[] | undefined;
        notes?: string[] | undefined;
    } | undefined;
    selection?: string | undefined;
}, {
    id: string;
    goal: string;
    version: string;
    beats: string[];
    stop: string;
    at?: number | undefined;
    reports?: {
        source: string;
        index: number;
    }[] | undefined;
    pov?: string | undefined;
    view?: "narrator" | "external" | "global" | undefined;
    picks?: {
        step: string;
        beat: string;
        facet: string;
    }[] | undefined;
    requires?: {
        step: string;
        beat: string;
        facet: string;
        unit: string;
    }[] | undefined;
    tellingAt?: number | undefined;
    entry?: string | undefined;
    show?: string[] | undefined;
    direction?: string | undefined;
    spec?: {
        seconds?: number | undefined;
        fps?: number | undefined;
        speech?: "dialogue" | "silent" | undefined;
        keyPoses?: boolean | undefined;
        cues?: string[] | undefined;
    } | undefined;
    result?: {
        version: string;
        basis: string;
        uses?: {
            quote: string;
            pick: number;
            row: number;
            shot?: string | undefined;
        }[] | undefined;
        sources?: {
            version: string;
            beat: string;
        }[] | undefined;
        evidence?: {
            picks: {
                step: string;
                beat: string;
                facet: string;
            }[];
            plan: string;
        } | undefined;
        draft?: true | undefined;
        styleVersion?: string | undefined;
        disclosed?: number[] | undefined;
        pageVersions?: string[] | undefined;
        pages?: string[] | undefined;
        blocks?: {
            text: string;
            seconds?: number | undefined;
            shot?: {
                id: string;
                cut: string;
                framing: string;
                camera: string;
                blocking: string;
                dialogue?: {
                    speaker: string;
                    line: string;
                    cue?: string | undefined;
                }[] | undefined;
                poses?: {
                    frame: number;
                    pose: string;
                }[] | undefined;
            } | undefined;
            caption?: string | undefined;
            part?: {
                type: "heading";
                scene: string;
                silent: boolean;
                cast: string[];
                setting: "内景" | "外景" | "内外景";
                time: string;
            } | {
                type: "action";
            } | {
                type: "dialogue";
                speaker: string;
                cue?: string | undefined;
            } | {
                type: "sound";
            } | {
                type: "end";
            } | undefined;
            covers?: number[] | undefined;
        }[] | undefined;
        notes?: string[] | undefined;
    } | undefined;
    selection?: string | undefined;
}>;
export declare const work: z.ZodObject<{
    id: z.ZodString;
    title: z.ZodString;
    module: z.ZodString;
    moduleVersion: z.ZodString;
    prose: z.ZodOptional<z.ZodBoolean>;
    style: z.ZodOptional<z.ZodObject<{
        guide: z.ZodString;
        examples: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        avoid: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        voices: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodObject<{
            actor: z.ZodString;
            voice: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            actor: string;
            voice: string;
        }, {
            actor: string;
            voice: string;
        }>, "many">, {
            actor: string;
            voice: string;
        }[], {
            actor: string;
            voice: string;
        }[]>>;
    } & {
        version: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        version: string;
        guide: string;
        examples?: string[] | undefined;
        avoid?: string[] | undefined;
        voices?: {
            actor: string;
            voice: string;
        }[] | undefined;
    }, {
        version: string;
        guide: string;
        examples?: string[] | undefined;
        avoid?: string[] | undefined;
        voices?: {
            actor: string;
            voice: string;
        }[] | undefined;
    }>>;
    units: z.ZodArray<z.ZodObject<{
        beats: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>;
        pov: z.ZodOptional<z.ZodString>;
        view: z.ZodOptional<z.ZodEnum<["narrator", "external", "global"]>>;
        picks: z.ZodOptional<z.ZodArray<z.ZodObject<{
            beat: z.ZodString;
            step: z.ZodString;
            facet: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            step: string;
            beat: string;
            facet: string;
        }, {
            step: string;
            beat: string;
            facet: string;
        }>, "many">>;
        requires: z.ZodOptional<z.ZodArray<z.ZodObject<{
            beat: z.ZodString;
            step: z.ZodString;
            facet: z.ZodString;
        } & {
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            step: string;
            beat: string;
            facet: string;
            unit: string;
        }, {
            step: string;
            beat: string;
            facet: string;
            unit: string;
        }>, "many">>;
        tellingAt: z.ZodOptional<z.ZodNumber>;
        at: z.ZodOptional<z.ZodNumber>;
        entry: z.ZodOptional<z.ZodString>;
        show: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        reports: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodObject<{
            source: z.ZodString;
            index: z.ZodNumber;
        }, "strict", z.ZodTypeAny, {
            source: string;
            index: number;
        }, {
            source: string;
            index: number;
        }>, "many">, {
            source: string;
            index: number;
        }[], {
            source: string;
            index: number;
        }[]>>;
        goal: z.ZodString;
        stop: z.ZodString;
        direction: z.ZodOptional<z.ZodString>;
        spec: z.ZodOptional<z.ZodEffects<z.ZodObject<{
            seconds: z.ZodOptional<z.ZodNumber>;
            fps: z.ZodOptional<z.ZodNumber>;
            speech: z.ZodOptional<z.ZodEnum<["silent", "dialogue"]>>;
            keyPoses: z.ZodOptional<z.ZodBoolean>;
            cues: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        }, "strict", z.ZodTypeAny, {
            seconds?: number | undefined;
            fps?: number | undefined;
            speech?: "dialogue" | "silent" | undefined;
            keyPoses?: boolean | undefined;
            cues?: string[] | undefined;
        }, {
            seconds?: number | undefined;
            fps?: number | undefined;
            speech?: "dialogue" | "silent" | undefined;
            keyPoses?: boolean | undefined;
            cues?: string[] | undefined;
        }>, {
            seconds?: number | undefined;
            fps?: number | undefined;
            speech?: "dialogue" | "silent" | undefined;
            keyPoses?: boolean | undefined;
            cues?: string[] | undefined;
        }, {
            seconds?: number | undefined;
            fps?: number | undefined;
            speech?: "dialogue" | "silent" | undefined;
            keyPoses?: boolean | undefined;
            cues?: string[] | undefined;
        }>>;
    } & {
        id: z.ZodString;
        version: z.ZodString;
        result: z.ZodOptional<z.ZodObject<{
            version: z.ZodString;
            uses: z.ZodOptional<z.ZodArray<z.ZodObject<{
                pick: z.ZodNumber;
                row: z.ZodNumber;
                quote: z.ZodString;
                shot: z.ZodOptional<z.ZodString>;
            }, "strict", z.ZodTypeAny, {
                quote: string;
                pick: number;
                row: number;
                shot?: string | undefined;
            }, {
                quote: string;
                pick: number;
                row: number;
                shot?: string | undefined;
            }>, "many">>;
            evidence: z.ZodOptional<z.ZodObject<{
                plan: z.ZodString;
                picks: z.ZodArray<z.ZodObject<{
                    beat: z.ZodString;
                    step: z.ZodString;
                    facet: z.ZodString;
                }, "strict", z.ZodTypeAny, {
                    step: string;
                    beat: string;
                    facet: string;
                }, {
                    step: string;
                    beat: string;
                    facet: string;
                }>, "many">;
            }, "strict", z.ZodTypeAny, {
                picks: {
                    step: string;
                    beat: string;
                    facet: string;
                }[];
                plan: string;
            }, {
                picks: {
                    step: string;
                    beat: string;
                    facet: string;
                }[];
                plan: string;
            }>>;
            sources: z.ZodOptional<z.ZodArray<z.ZodObject<{
                beat: z.ZodString;
                version: z.ZodString;
            }, "strict", z.ZodTypeAny, {
                version: string;
                beat: string;
            }, {
                version: string;
                beat: string;
            }>, "many">>;
            styleVersion: z.ZodOptional<z.ZodString>;
            disclosed: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodNumber, "many">, number[], number[]>>;
            pageVersions: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
            basis: z.ZodString;
            draft: z.ZodOptional<z.ZodLiteral<true>>;
            pages: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>>;
            blocks: z.ZodOptional<z.ZodArray<z.ZodObject<{
                text: z.ZodString;
                caption: z.ZodOptional<z.ZodString>;
                seconds: z.ZodOptional<z.ZodNumber>;
                part: z.ZodOptional<z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
                    scene: z.ZodString;
                    setting: z.ZodEnum<["内景", "外景", "内外景"]>;
                    time: z.ZodString;
                    cast: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>;
                    silent: z.ZodBoolean;
                } & {
                    type: z.ZodLiteral<"heading">;
                }, "strict", z.ZodTypeAny, {
                    type: "heading";
                    scene: string;
                    silent: boolean;
                    cast: string[];
                    setting: "内景" | "外景" | "内外景";
                    time: string;
                }, {
                    type: "heading";
                    scene: string;
                    silent: boolean;
                    cast: string[];
                    setting: "内景" | "外景" | "内外景";
                    time: string;
                }>, z.ZodObject<{
                    type: z.ZodLiteral<"action">;
                }, "strict", z.ZodTypeAny, {
                    type: "action";
                }, {
                    type: "action";
                }>, z.ZodObject<{
                    speaker: z.ZodString;
                    cue: z.ZodOptional<z.ZodString>;
                } & {
                    type: z.ZodLiteral<"dialogue">;
                }, "strict", z.ZodTypeAny, {
                    type: "dialogue";
                    speaker: string;
                    cue?: string | undefined;
                }, {
                    type: "dialogue";
                    speaker: string;
                    cue?: string | undefined;
                }>, z.ZodObject<{
                    type: z.ZodLiteral<"sound">;
                }, "strict", z.ZodTypeAny, {
                    type: "sound";
                }, {
                    type: "sound";
                }>, z.ZodObject<{
                    type: z.ZodLiteral<"end">;
                }, "strict", z.ZodTypeAny, {
                    type: "end";
                }, {
                    type: "end";
                }>]>>;
                shot: z.ZodOptional<z.ZodObject<{
                    id: z.ZodString;
                    framing: z.ZodString;
                    camera: z.ZodString;
                    blocking: z.ZodString;
                    cut: z.ZodString;
                    dialogue: z.ZodOptional<z.ZodArray<z.ZodObject<{
                        speaker: z.ZodString;
                        cue: z.ZodOptional<z.ZodString>;
                    } & {
                        line: z.ZodString;
                    }, "strict", z.ZodTypeAny, {
                        speaker: string;
                        line: string;
                        cue?: string | undefined;
                    }, {
                        speaker: string;
                        line: string;
                        cue?: string | undefined;
                    }>, "many">>;
                    poses: z.ZodOptional<z.ZodArray<z.ZodObject<{
                        frame: z.ZodNumber;
                        pose: z.ZodString;
                    }, "strict", z.ZodTypeAny, {
                        frame: number;
                        pose: string;
                    }, {
                        frame: number;
                        pose: string;
                    }>, "many">>;
                }, "strict", z.ZodTypeAny, {
                    id: string;
                    cut: string;
                    framing: string;
                    camera: string;
                    blocking: string;
                    dialogue?: {
                        speaker: string;
                        line: string;
                        cue?: string | undefined;
                    }[] | undefined;
                    poses?: {
                        frame: number;
                        pose: string;
                    }[] | undefined;
                }, {
                    id: string;
                    cut: string;
                    framing: string;
                    camera: string;
                    blocking: string;
                    dialogue?: {
                        speaker: string;
                        line: string;
                        cue?: string | undefined;
                    }[] | undefined;
                    poses?: {
                        frame: number;
                        pose: string;
                    }[] | undefined;
                }>>;
                covers: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodNumber, "many">, number[], number[]>>;
            }, "strict", z.ZodTypeAny, {
                text: string;
                seconds?: number | undefined;
                shot?: {
                    id: string;
                    cut: string;
                    framing: string;
                    camera: string;
                    blocking: string;
                    dialogue?: {
                        speaker: string;
                        line: string;
                        cue?: string | undefined;
                    }[] | undefined;
                    poses?: {
                        frame: number;
                        pose: string;
                    }[] | undefined;
                } | undefined;
                caption?: string | undefined;
                part?: {
                    type: "heading";
                    scene: string;
                    silent: boolean;
                    cast: string[];
                    setting: "内景" | "外景" | "内外景";
                    time: string;
                } | {
                    type: "action";
                } | {
                    type: "dialogue";
                    speaker: string;
                    cue?: string | undefined;
                } | {
                    type: "sound";
                } | {
                    type: "end";
                } | undefined;
                covers?: number[] | undefined;
            }, {
                text: string;
                seconds?: number | undefined;
                shot?: {
                    id: string;
                    cut: string;
                    framing: string;
                    camera: string;
                    blocking: string;
                    dialogue?: {
                        speaker: string;
                        line: string;
                        cue?: string | undefined;
                    }[] | undefined;
                    poses?: {
                        frame: number;
                        pose: string;
                    }[] | undefined;
                } | undefined;
                caption?: string | undefined;
                part?: {
                    type: "heading";
                    scene: string;
                    silent: boolean;
                    cast: string[];
                    setting: "内景" | "外景" | "内外景";
                    time: string;
                } | {
                    type: "action";
                } | {
                    type: "dialogue";
                    speaker: string;
                    cue?: string | undefined;
                } | {
                    type: "sound";
                } | {
                    type: "end";
                } | undefined;
                covers?: number[] | undefined;
            }>, "many">>;
            notes: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        }, "strict", z.ZodTypeAny, {
            version: string;
            basis: string;
            uses?: {
                quote: string;
                pick: number;
                row: number;
                shot?: string | undefined;
            }[] | undefined;
            sources?: {
                version: string;
                beat: string;
            }[] | undefined;
            evidence?: {
                picks: {
                    step: string;
                    beat: string;
                    facet: string;
                }[];
                plan: string;
            } | undefined;
            draft?: true | undefined;
            styleVersion?: string | undefined;
            disclosed?: number[] | undefined;
            pageVersions?: string[] | undefined;
            pages?: string[] | undefined;
            blocks?: {
                text: string;
                seconds?: number | undefined;
                shot?: {
                    id: string;
                    cut: string;
                    framing: string;
                    camera: string;
                    blocking: string;
                    dialogue?: {
                        speaker: string;
                        line: string;
                        cue?: string | undefined;
                    }[] | undefined;
                    poses?: {
                        frame: number;
                        pose: string;
                    }[] | undefined;
                } | undefined;
                caption?: string | undefined;
                part?: {
                    type: "heading";
                    scene: string;
                    silent: boolean;
                    cast: string[];
                    setting: "内景" | "外景" | "内外景";
                    time: string;
                } | {
                    type: "action";
                } | {
                    type: "dialogue";
                    speaker: string;
                    cue?: string | undefined;
                } | {
                    type: "sound";
                } | {
                    type: "end";
                } | undefined;
                covers?: number[] | undefined;
            }[] | undefined;
            notes?: string[] | undefined;
        }, {
            version: string;
            basis: string;
            uses?: {
                quote: string;
                pick: number;
                row: number;
                shot?: string | undefined;
            }[] | undefined;
            sources?: {
                version: string;
                beat: string;
            }[] | undefined;
            evidence?: {
                picks: {
                    step: string;
                    beat: string;
                    facet: string;
                }[];
                plan: string;
            } | undefined;
            draft?: true | undefined;
            styleVersion?: string | undefined;
            disclosed?: number[] | undefined;
            pageVersions?: string[] | undefined;
            pages?: string[] | undefined;
            blocks?: {
                text: string;
                seconds?: number | undefined;
                shot?: {
                    id: string;
                    cut: string;
                    framing: string;
                    camera: string;
                    blocking: string;
                    dialogue?: {
                        speaker: string;
                        line: string;
                        cue?: string | undefined;
                    }[] | undefined;
                    poses?: {
                        frame: number;
                        pose: string;
                    }[] | undefined;
                } | undefined;
                caption?: string | undefined;
                part?: {
                    type: "heading";
                    scene: string;
                    silent: boolean;
                    cast: string[];
                    setting: "内景" | "外景" | "内外景";
                    time: string;
                } | {
                    type: "action";
                } | {
                    type: "dialogue";
                    speaker: string;
                    cue?: string | undefined;
                } | {
                    type: "sound";
                } | {
                    type: "end";
                } | undefined;
                covers?: number[] | undefined;
            }[] | undefined;
            notes?: string[] | undefined;
        }>>;
        selection: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
        id: string;
        goal: string;
        version: string;
        beats: string[];
        stop: string;
        at?: number | undefined;
        reports?: {
            source: string;
            index: number;
        }[] | undefined;
        pov?: string | undefined;
        view?: "narrator" | "external" | "global" | undefined;
        picks?: {
            step: string;
            beat: string;
            facet: string;
        }[] | undefined;
        requires?: {
            step: string;
            beat: string;
            facet: string;
            unit: string;
        }[] | undefined;
        tellingAt?: number | undefined;
        entry?: string | undefined;
        show?: string[] | undefined;
        direction?: string | undefined;
        spec?: {
            seconds?: number | undefined;
            fps?: number | undefined;
            speech?: "dialogue" | "silent" | undefined;
            keyPoses?: boolean | undefined;
            cues?: string[] | undefined;
        } | undefined;
        result?: {
            version: string;
            basis: string;
            uses?: {
                quote: string;
                pick: number;
                row: number;
                shot?: string | undefined;
            }[] | undefined;
            sources?: {
                version: string;
                beat: string;
            }[] | undefined;
            evidence?: {
                picks: {
                    step: string;
                    beat: string;
                    facet: string;
                }[];
                plan: string;
            } | undefined;
            draft?: true | undefined;
            styleVersion?: string | undefined;
            disclosed?: number[] | undefined;
            pageVersions?: string[] | undefined;
            pages?: string[] | undefined;
            blocks?: {
                text: string;
                seconds?: number | undefined;
                shot?: {
                    id: string;
                    cut: string;
                    framing: string;
                    camera: string;
                    blocking: string;
                    dialogue?: {
                        speaker: string;
                        line: string;
                        cue?: string | undefined;
                    }[] | undefined;
                    poses?: {
                        frame: number;
                        pose: string;
                    }[] | undefined;
                } | undefined;
                caption?: string | undefined;
                part?: {
                    type: "heading";
                    scene: string;
                    silent: boolean;
                    cast: string[];
                    setting: "内景" | "外景" | "内外景";
                    time: string;
                } | {
                    type: "action";
                } | {
                    type: "dialogue";
                    speaker: string;
                    cue?: string | undefined;
                } | {
                    type: "sound";
                } | {
                    type: "end";
                } | undefined;
                covers?: number[] | undefined;
            }[] | undefined;
            notes?: string[] | undefined;
        } | undefined;
        selection?: string | undefined;
    }, {
        id: string;
        goal: string;
        version: string;
        beats: string[];
        stop: string;
        at?: number | undefined;
        reports?: {
            source: string;
            index: number;
        }[] | undefined;
        pov?: string | undefined;
        view?: "narrator" | "external" | "global" | undefined;
        picks?: {
            step: string;
            beat: string;
            facet: string;
        }[] | undefined;
        requires?: {
            step: string;
            beat: string;
            facet: string;
            unit: string;
        }[] | undefined;
        tellingAt?: number | undefined;
        entry?: string | undefined;
        show?: string[] | undefined;
        direction?: string | undefined;
        spec?: {
            seconds?: number | undefined;
            fps?: number | undefined;
            speech?: "dialogue" | "silent" | undefined;
            keyPoses?: boolean | undefined;
            cues?: string[] | undefined;
        } | undefined;
        result?: {
            version: string;
            basis: string;
            uses?: {
                quote: string;
                pick: number;
                row: number;
                shot?: string | undefined;
            }[] | undefined;
            sources?: {
                version: string;
                beat: string;
            }[] | undefined;
            evidence?: {
                picks: {
                    step: string;
                    beat: string;
                    facet: string;
                }[];
                plan: string;
            } | undefined;
            draft?: true | undefined;
            styleVersion?: string | undefined;
            disclosed?: number[] | undefined;
            pageVersions?: string[] | undefined;
            pages?: string[] | undefined;
            blocks?: {
                text: string;
                seconds?: number | undefined;
                shot?: {
                    id: string;
                    cut: string;
                    framing: string;
                    camera: string;
                    blocking: string;
                    dialogue?: {
                        speaker: string;
                        line: string;
                        cue?: string | undefined;
                    }[] | undefined;
                    poses?: {
                        frame: number;
                        pose: string;
                    }[] | undefined;
                } | undefined;
                caption?: string | undefined;
                part?: {
                    type: "heading";
                    scene: string;
                    silent: boolean;
                    cast: string[];
                    setting: "内景" | "外景" | "内外景";
                    time: string;
                } | {
                    type: "action";
                } | {
                    type: "dialogue";
                    speaker: string;
                    cue?: string | undefined;
                } | {
                    type: "sound";
                } | {
                    type: "end";
                } | undefined;
                covers?: number[] | undefined;
            }[] | undefined;
            notes?: string[] | undefined;
        } | undefined;
        selection?: string | undefined;
    }>, "many">;
}, "strict", z.ZodTypeAny, {
    id: string;
    title: string;
    module: string;
    moduleVersion: string;
    units: {
        id: string;
        goal: string;
        version: string;
        beats: string[];
        stop: string;
        at?: number | undefined;
        reports?: {
            source: string;
            index: number;
        }[] | undefined;
        pov?: string | undefined;
        view?: "narrator" | "external" | "global" | undefined;
        picks?: {
            step: string;
            beat: string;
            facet: string;
        }[] | undefined;
        requires?: {
            step: string;
            beat: string;
            facet: string;
            unit: string;
        }[] | undefined;
        tellingAt?: number | undefined;
        entry?: string | undefined;
        show?: string[] | undefined;
        direction?: string | undefined;
        spec?: {
            seconds?: number | undefined;
            fps?: number | undefined;
            speech?: "dialogue" | "silent" | undefined;
            keyPoses?: boolean | undefined;
            cues?: string[] | undefined;
        } | undefined;
        result?: {
            version: string;
            basis: string;
            uses?: {
                quote: string;
                pick: number;
                row: number;
                shot?: string | undefined;
            }[] | undefined;
            sources?: {
                version: string;
                beat: string;
            }[] | undefined;
            evidence?: {
                picks: {
                    step: string;
                    beat: string;
                    facet: string;
                }[];
                plan: string;
            } | undefined;
            draft?: true | undefined;
            styleVersion?: string | undefined;
            disclosed?: number[] | undefined;
            pageVersions?: string[] | undefined;
            pages?: string[] | undefined;
            blocks?: {
                text: string;
                seconds?: number | undefined;
                shot?: {
                    id: string;
                    cut: string;
                    framing: string;
                    camera: string;
                    blocking: string;
                    dialogue?: {
                        speaker: string;
                        line: string;
                        cue?: string | undefined;
                    }[] | undefined;
                    poses?: {
                        frame: number;
                        pose: string;
                    }[] | undefined;
                } | undefined;
                caption?: string | undefined;
                part?: {
                    type: "heading";
                    scene: string;
                    silent: boolean;
                    cast: string[];
                    setting: "内景" | "外景" | "内外景";
                    time: string;
                } | {
                    type: "action";
                } | {
                    type: "dialogue";
                    speaker: string;
                    cue?: string | undefined;
                } | {
                    type: "sound";
                } | {
                    type: "end";
                } | undefined;
                covers?: number[] | undefined;
            }[] | undefined;
            notes?: string[] | undefined;
        } | undefined;
        selection?: string | undefined;
    }[];
    prose?: boolean | undefined;
    style?: {
        version: string;
        guide: string;
        examples?: string[] | undefined;
        avoid?: string[] | undefined;
        voices?: {
            actor: string;
            voice: string;
        }[] | undefined;
    } | undefined;
}, {
    id: string;
    title: string;
    module: string;
    moduleVersion: string;
    units: {
        id: string;
        goal: string;
        version: string;
        beats: string[];
        stop: string;
        at?: number | undefined;
        reports?: {
            source: string;
            index: number;
        }[] | undefined;
        pov?: string | undefined;
        view?: "narrator" | "external" | "global" | undefined;
        picks?: {
            step: string;
            beat: string;
            facet: string;
        }[] | undefined;
        requires?: {
            step: string;
            beat: string;
            facet: string;
            unit: string;
        }[] | undefined;
        tellingAt?: number | undefined;
        entry?: string | undefined;
        show?: string[] | undefined;
        direction?: string | undefined;
        spec?: {
            seconds?: number | undefined;
            fps?: number | undefined;
            speech?: "dialogue" | "silent" | undefined;
            keyPoses?: boolean | undefined;
            cues?: string[] | undefined;
        } | undefined;
        result?: {
            version: string;
            basis: string;
            uses?: {
                quote: string;
                pick: number;
                row: number;
                shot?: string | undefined;
            }[] | undefined;
            sources?: {
                version: string;
                beat: string;
            }[] | undefined;
            evidence?: {
                picks: {
                    step: string;
                    beat: string;
                    facet: string;
                }[];
                plan: string;
            } | undefined;
            draft?: true | undefined;
            styleVersion?: string | undefined;
            disclosed?: number[] | undefined;
            pageVersions?: string[] | undefined;
            pages?: string[] | undefined;
            blocks?: {
                text: string;
                seconds?: number | undefined;
                shot?: {
                    id: string;
                    cut: string;
                    framing: string;
                    camera: string;
                    blocking: string;
                    dialogue?: {
                        speaker: string;
                        line: string;
                        cue?: string | undefined;
                    }[] | undefined;
                    poses?: {
                        frame: number;
                        pose: string;
                    }[] | undefined;
                } | undefined;
                caption?: string | undefined;
                part?: {
                    type: "heading";
                    scene: string;
                    silent: boolean;
                    cast: string[];
                    setting: "内景" | "外景" | "内外景";
                    time: string;
                } | {
                    type: "action";
                } | {
                    type: "dialogue";
                    speaker: string;
                    cue?: string | undefined;
                } | {
                    type: "sound";
                } | {
                    type: "end";
                } | undefined;
                covers?: number[] | undefined;
            }[] | undefined;
            notes?: string[] | undefined;
        } | undefined;
        selection?: string | undefined;
    }[];
    prose?: boolean | undefined;
    style?: {
        version: string;
        guide: string;
        examples?: string[] | undefined;
        avoid?: string[] | undefined;
        voices?: {
            actor: string;
            voice: string;
        }[] | undefined;
    } | undefined;
}>;
export type Work = z.infer<typeof work>;
export type Unit = Work['units'][number];
export declare const scriptDecision: z.ZodObject<{
    event: z.ZodString;
    status: z.ZodEnum<["deferred", "uncertain", "archived"]>;
    reason: z.ZodString;
}, "strict", z.ZodTypeAny, {
    status: "archived" | "deferred" | "uncertain";
    event: string;
    reason: string;
}, {
    status: "archived" | "deferred" | "uncertain";
    event: string;
    reason: string;
}>;
export declare const gate: z.ZodObject<{
    id: z.ZodString;
    title: z.ZodString;
    check: z.ZodObject<{
        kind: z.ZodString;
    }, "passthrough", z.ZodTypeAny, z.objectOutputType<{
        kind: z.ZodString;
    }, z.ZodTypeAny, "passthrough">, z.objectInputType<{
        kind: z.ZodString;
    }, z.ZodTypeAny, "passthrough">>;
}, "strict", z.ZodTypeAny, {
    id: string;
    title: string;
    check: {
        kind: string;
    } & {
        [k: string]: unknown;
    };
}, {
    id: string;
    title: string;
    check: {
        kind: string;
    } & {
        [k: string]: unknown;
    };
}>;
export declare const replyLimit = 500;
export declare const schema: z.ZodObject<{
    world: z.ZodString;
    branch: z.ZodString;
    claims: z.ZodOptional<z.ZodArray<z.ZodEffects<z.ZodObject<{
        id: z.ZodString;
        text: z.ZodString;
        status: z.ZodDefault<z.ZodEnum<["observed", "reported", "hypothesis", "confirmed", "refuted", "unknown"]>>;
        at: z.ZodOptional<z.ZodNumber>;
        tags: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        about: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        supports: z.ZodOptional<z.ZodArray<z.ZodUnion<[z.ZodObject<{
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
        }>, z.ZodObject<{
            source: z.ZodString;
            version: z.ZodString;
            locator: z.ZodString;
            quote: z.ZodOptional<z.ZodString>;
        }, "strict", z.ZodTypeAny, {
            source: string;
            version: string;
            locator: string;
            quote?: string | undefined;
        }, {
            source: string;
            version: string;
            locator: string;
            quote?: string | undefined;
        }>, z.ZodObject<{
            ref: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            ref: string;
        }, {
            ref: string;
        }>]>, "many">>;
        counters: z.ZodOptional<z.ZodArray<z.ZodUnion<[z.ZodObject<{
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
        }>, z.ZodObject<{
            source: z.ZodString;
            version: z.ZodString;
            locator: z.ZodString;
            quote: z.ZodOptional<z.ZodString>;
        }, "strict", z.ZodTypeAny, {
            source: string;
            version: string;
            locator: string;
            quote?: string | undefined;
        }, {
            source: string;
            version: string;
            locator: string;
            quote?: string | undefined;
        }>, z.ZodObject<{
            ref: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            ref: string;
        }, {
            ref: string;
        }>]>, "many">>;
        test: z.ZodOptional<z.ZodDiscriminatedUnion<"kind", [z.ZodObject<{
            kind: z.ZodLiteral<"event">;
            event: z.ZodOptional<z.ZodString>;
            actor: z.ZodOptional<z.ZodString>;
            sets: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
            from: z.ZodDefault<z.ZodNumber>;
            before: z.ZodNumber;
            forbid: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            from: number;
            kind: "event";
            before: number;
            actor?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            event?: string | undefined;
            forbid?: boolean | undefined;
        }, {
            kind: "event";
            before: number;
            actor?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            from?: number | undefined;
            event?: string | undefined;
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
            actor: string;
            kind: "belief";
            equals: string | number | boolean;
        }, {
            at: number;
            key: string;
            actor: string;
            kind: "belief";
            equals: string | number | boolean;
        }>]>>;
    }, "strict", z.ZodTypeAny, {
        status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
        id: string;
        text: string;
        at?: number | undefined;
        tags?: string[] | undefined;
        about?: string[] | undefined;
        supports?: ({
            version: string;
            passage: string;
            quote: string;
        } | {
            source: string;
            version: string;
            locator: string;
            quote?: string | undefined;
        } | {
            ref: string;
        })[] | undefined;
        counters?: ({
            version: string;
            passage: string;
            quote: string;
        } | {
            source: string;
            version: string;
            locator: string;
            quote?: string | undefined;
        } | {
            ref: string;
        })[] | undefined;
        test?: {
            from: number;
            kind: "event";
            before: number;
            actor?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            event?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            actor: string;
            kind: "belief";
            equals: string | number | boolean;
        } | undefined;
    }, {
        id: string;
        text: string;
        at?: number | undefined;
        status?: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted" | undefined;
        tags?: string[] | undefined;
        about?: string[] | undefined;
        supports?: ({
            version: string;
            passage: string;
            quote: string;
        } | {
            source: string;
            version: string;
            locator: string;
            quote?: string | undefined;
        } | {
            ref: string;
        })[] | undefined;
        counters?: ({
            version: string;
            passage: string;
            quote: string;
        } | {
            source: string;
            version: string;
            locator: string;
            quote?: string | undefined;
        } | {
            ref: string;
        })[] | undefined;
        test?: {
            kind: "event";
            before: number;
            actor?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            from?: number | undefined;
            event?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            actor: string;
            kind: "belief";
            equals: string | number | boolean;
        } | undefined;
    }>, {
        status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
        id: string;
        text: string;
        at?: number | undefined;
        tags?: string[] | undefined;
        about?: string[] | undefined;
        supports?: ({
            version: string;
            passage: string;
            quote: string;
        } | {
            source: string;
            version: string;
            locator: string;
            quote?: string | undefined;
        } | {
            ref: string;
        })[] | undefined;
        counters?: ({
            version: string;
            passage: string;
            quote: string;
        } | {
            source: string;
            version: string;
            locator: string;
            quote?: string | undefined;
        } | {
            ref: string;
        })[] | undefined;
        test?: {
            from: number;
            kind: "event";
            before: number;
            actor?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            event?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            actor: string;
            kind: "belief";
            equals: string | number | boolean;
        } | undefined;
    }, {
        id: string;
        text: string;
        at?: number | undefined;
        status?: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted" | undefined;
        tags?: string[] | undefined;
        about?: string[] | undefined;
        supports?: ({
            version: string;
            passage: string;
            quote: string;
        } | {
            source: string;
            version: string;
            locator: string;
            quote?: string | undefined;
        } | {
            ref: string;
        })[] | undefined;
        counters?: ({
            version: string;
            passage: string;
            quote: string;
        } | {
            source: string;
            version: string;
            locator: string;
            quote?: string | undefined;
        } | {
            ref: string;
        })[] | undefined;
        test?: {
            kind: "event";
            before: number;
            actor?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            from?: number | undefined;
            event?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            actor: string;
            kind: "belief";
            equals: string | number | boolean;
        } | undefined;
    }>, "many">>;
    gates: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        title: z.ZodString;
        check: z.ZodObject<{
            kind: z.ZodString;
        }, "passthrough", z.ZodTypeAny, z.objectOutputType<{
            kind: z.ZodString;
        }, z.ZodTypeAny, "passthrough">, z.objectInputType<{
            kind: z.ZodString;
        }, z.ZodTypeAny, "passthrough">>;
    }, "strict", z.ZodTypeAny, {
        id: string;
        title: string;
        check: {
            kind: string;
        } & {
            [k: string]: unknown;
        };
    }, {
        id: string;
        title: string;
        check: {
            kind: string;
        } & {
            [k: string]: unknown;
        };
    }>, "many">, {
        id: string;
        title: string;
        check: {
            kind: string;
        } & {
            [k: string]: unknown;
        };
    }[], {
        id: string;
        title: string;
        check: {
            kind: string;
        } & {
            [k: string]: unknown;
        };
    }[]>>;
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
            from: number;
            kind: "event";
            before: number;
            actor?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            event?: string | undefined;
            forbid?: boolean | undefined;
        }, {
            kind: "event";
            before: number;
            actor?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            from?: number | undefined;
            event?: string | undefined;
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
            actor: string;
            kind: "belief";
            equals: string | number | boolean;
        }, {
            at: number;
            key: string;
            actor: string;
            kind: "belief";
            equals: string | number | boolean;
        }>]>;
    }, "strict", z.ZodTypeAny, {
        id: string;
        title: string;
        origin: "source" | "author" | "suggestion";
        strength: "locked" | "guided" | "preferred" | "exploratory";
        condition: {
            from: number;
            kind: "event";
            before: number;
            actor?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            event?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            actor: string;
            kind: "belief";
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
            actor?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            from?: number | undefined;
            event?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            actor: string;
            kind: "belief";
            equals: string | number | boolean;
        };
        after?: string | undefined;
        origin?: "source" | "author" | "suggestion" | undefined;
        strength?: "locked" | "guided" | "preferred" | "exploratory" | undefined;
        tracks?: string[] | undefined;
    }>, {
        id: string;
        title: string;
        origin: "source" | "author" | "suggestion";
        strength: "locked" | "guided" | "preferred" | "exploratory";
        condition: {
            from: number;
            kind: "event";
            before: number;
            actor?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            event?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            actor: string;
            kind: "belief";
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
            actor?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            from?: number | undefined;
            event?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            actor: string;
            kind: "belief";
            equals: string | number | boolean;
        };
        after?: string | undefined;
        origin?: "source" | "author" | "suggestion" | undefined;
        strength?: "locked" | "guided" | "preferred" | "exploratory" | undefined;
        tracks?: string[] | undefined;
    }>, "many">, {
        id: string;
        title: string;
        origin: "source" | "author" | "suggestion";
        strength: "locked" | "guided" | "preferred" | "exploratory";
        condition: {
            from: number;
            kind: "event";
            before: number;
            actor?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            event?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            actor: string;
            kind: "belief";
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
            actor?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            from?: number | undefined;
            event?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            actor: string;
            kind: "belief";
            equals: string | number | boolean;
        };
        after?: string | undefined;
        origin?: "source" | "author" | "suggestion" | undefined;
        strength?: "locked" | "guided" | "preferred" | "exploratory" | undefined;
        tracks?: string[] | undefined;
    }[]>>;
    horizon: z.ZodNumber;
    beats: z.ZodOptional<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        version: z.ZodString;
        title: z.ZodOptional<z.ZodString>;
        threads: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>;
        story: z.ZodOptional<z.ZodString>;
        history: z.ZodOptional<z.ZodDiscriminatedUnion<"kind", [z.ZodObject<{
            kind: z.ZodLiteral<"scene">;
            heading: z.ZodOptional<z.ZodString>;
            present: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
            start: z.ZodOptional<z.ZodString>;
            silent: z.ZodOptional<z.ZodBoolean>;
            steps: z.ZodOptional<z.ZodArray<z.ZodEffects<z.ZodObject<{
                id: z.ZodString;
                kind: z.ZodEnum<["action", "dialogue", "sound", "environment"]>;
                actor: z.ZodOptional<z.ZodString>;
                text: z.ZodString;
                source: z.ZodOptional<z.ZodString>;
                links: z.ZodOptional<z.ZodArray<z.ZodObject<{
                    ref: z.ZodString;
                    role: z.ZodString;
                } & {
                    keys: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>>;
                }, "strict", z.ZodTypeAny, {
                    ref: string;
                    role: string;
                    keys?: string[] | undefined;
                }, {
                    ref: string;
                    role: string;
                    keys?: string[] | undefined;
                }>, "many">>;
                outcome: z.ZodOptional<z.ZodEnum<["success", "failed", "expired"]>>;
                changes: z.ZodOptional<z.ZodArray<z.ZodObject<{
                    key: z.ZodString;
                    from: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>;
                    to: z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>;
                }, "strict", z.ZodTypeAny, {
                    key: string;
                    to: string | number | boolean;
                    from?: string | number | boolean | undefined;
                }, {
                    key: string;
                    to: string | number | boolean;
                    from?: string | number | boolean | undefined;
                }>, "many">>;
                facts: z.ZodOptional<z.ZodArray<z.ZodObject<{
                    key: z.ZodString;
                    equals: z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>;
                }, "strict", z.ZodTypeAny, {
                    key: string;
                    equals: string | number | boolean;
                }, {
                    key: string;
                    equals: string | number | boolean;
                }>, "many">>;
                facets: z.ZodOptional<z.ZodArray<z.ZodEffects<z.ZodObject<{
                    id: z.ZodString;
                    text: z.ZodString;
                    viewer: z.ZodOptional<z.ZodString>;
                    via: z.ZodOptional<z.ZodEnum<["sight", "hearing", "touch", "smell", "taste"]>>;
                    scope: z.ZodOptional<z.ZodEnum<["narrator", "external", "global"]>>;
                    verbatim: z.ZodOptional<z.ZodLiteral<true>>;
                    spokenBy: z.ZodOptional<z.ZodEnum<["pov", "other"]>>;
                    pace: z.ZodOptional<z.ZodEnum<["linger", "brief"]>>;
                    transition: z.ZodOptional<z.ZodEnum<["continue", "cut", "return"]>>;
                }, "strict", z.ZodTypeAny, {
                    id: string;
                    text: string;
                    via?: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
                    viewer?: string | undefined;
                    scope?: "narrator" | "external" | "global" | undefined;
                    verbatim?: true | undefined;
                    spokenBy?: "pov" | "other" | undefined;
                    pace?: "linger" | "brief" | undefined;
                    transition?: "continue" | "cut" | "return" | undefined;
                }, {
                    id: string;
                    text: string;
                    via?: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
                    viewer?: string | undefined;
                    scope?: "narrator" | "external" | "global" | undefined;
                    verbatim?: true | undefined;
                    spokenBy?: "pov" | "other" | undefined;
                    pace?: "linger" | "brief" | undefined;
                    transition?: "continue" | "cut" | "return" | undefined;
                }>, {
                    id: string;
                    text: string;
                    via?: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
                    viewer?: string | undefined;
                    scope?: "narrator" | "external" | "global" | undefined;
                    verbatim?: true | undefined;
                    spokenBy?: "pov" | "other" | undefined;
                    pace?: "linger" | "brief" | undefined;
                    transition?: "continue" | "cut" | "return" | undefined;
                }, {
                    id: string;
                    text: string;
                    via?: "sight" | "hearing" | "touch" | "smell" | "taste" | undefined;
                    viewer?: string | undefined;
                    scope?: "narrator" | "external" | "global" | undefined;
                    verbatim?: true | undefined;
                    spokenBy?: "pov" | "other" | undefined;
                    pace?: "linger" | "brief" | undefined;
                    transition?: "continue" | "cut" | "return" | undefined;
                }>, "many">>;
            }, "strict", z.ZodTypeAny, {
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
            }, {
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
            }>, {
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
            }, {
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
            }>, "many">>;
            end: z.ZodOptional<z.ZodString>;
            format: z.ZodLiteral<1>;
            stage: z.ZodOptional<z.ZodLiteral<"draft">>;
            act: z.ZodOptional<z.ZodString>;
            order: z.ZodOptional<z.ZodNumber>;
        }, "strict", z.ZodTypeAny, {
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
        }, {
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
        }>, z.ZodObject<{
            kind: z.ZodLiteral<"note">;
            text: z.ZodOptional<z.ZodString>;
            format: z.ZodLiteral<1>;
            stage: z.ZodOptional<z.ZodLiteral<"draft">>;
            act: z.ZodOptional<z.ZodString>;
            order: z.ZodOptional<z.ZodNumber>;
        }, "strict", z.ZodTypeAny, {
            kind: "note";
            format: 1;
            stage?: "draft" | undefined;
            text?: string | undefined;
            act?: string | undefined;
            order?: number | undefined;
        }, {
            kind: "note";
            format: 1;
            stage?: "draft" | undefined;
            text?: string | undefined;
            act?: string | undefined;
            order?: number | undefined;
        }>]>>;
        intent: z.ZodString;
        choice: z.ZodString;
        stakes: z.ZodString;
        trigger: z.ZodOptional<z.ZodString>;
        place: z.ZodOptional<z.ZodString>;
        cast: z.ZodOptional<z.ZodArray<z.ZodObject<{
            ref: z.ZodString;
            role: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            role: string;
        }, {
            ref: string;
            role: string;
        }>, "many">>;
        turn: z.ZodOptional<z.ZodEffects<z.ZodObject<{
            before: z.ZodString;
            evidence: z.ZodString;
            after: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            after: string;
            evidence: string;
            before: string;
        }, {
            after: string;
            evidence: string;
            before: string;
        }>, {
            after: string;
            evidence: string;
            before: string;
        }, {
            after: string;
            evidence: string;
            before: string;
        }>>;
        sources: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>;
    }, "strict", z.ZodTypeAny, {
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
    }, {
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
    }>, "many">>;
    scriptDecisions: z.ZodOptional<z.ZodArray<z.ZodObject<{
        event: z.ZodString;
        status: z.ZodEnum<["deferred", "uncertain", "archived"]>;
        reason: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        status: "archived" | "deferred" | "uncertain";
        event: string;
        reason: string;
    }, {
        status: "archived" | "deferred" | "uncertain";
        event: string;
        reason: string;
    }>, "many">>;
    works: z.ZodOptional<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        title: z.ZodString;
        module: z.ZodString;
        moduleVersion: z.ZodString;
        prose: z.ZodOptional<z.ZodBoolean>;
        style: z.ZodOptional<z.ZodObject<{
            guide: z.ZodString;
            examples: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
            avoid: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
            voices: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodObject<{
                actor: z.ZodString;
                voice: z.ZodString;
            }, "strict", z.ZodTypeAny, {
                actor: string;
                voice: string;
            }, {
                actor: string;
                voice: string;
            }>, "many">, {
                actor: string;
                voice: string;
            }[], {
                actor: string;
                voice: string;
            }[]>>;
        } & {
            version: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            version: string;
            guide: string;
            examples?: string[] | undefined;
            avoid?: string[] | undefined;
            voices?: {
                actor: string;
                voice: string;
            }[] | undefined;
        }, {
            version: string;
            guide: string;
            examples?: string[] | undefined;
            avoid?: string[] | undefined;
            voices?: {
                actor: string;
                voice: string;
            }[] | undefined;
        }>>;
        units: z.ZodArray<z.ZodObject<{
            beats: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>;
            pov: z.ZodOptional<z.ZodString>;
            view: z.ZodOptional<z.ZodEnum<["narrator", "external", "global"]>>;
            picks: z.ZodOptional<z.ZodArray<z.ZodObject<{
                beat: z.ZodString;
                step: z.ZodString;
                facet: z.ZodString;
            }, "strict", z.ZodTypeAny, {
                step: string;
                beat: string;
                facet: string;
            }, {
                step: string;
                beat: string;
                facet: string;
            }>, "many">>;
            requires: z.ZodOptional<z.ZodArray<z.ZodObject<{
                beat: z.ZodString;
                step: z.ZodString;
                facet: z.ZodString;
            } & {
                unit: z.ZodString;
            }, "strict", z.ZodTypeAny, {
                step: string;
                beat: string;
                facet: string;
                unit: string;
            }, {
                step: string;
                beat: string;
                facet: string;
                unit: string;
            }>, "many">>;
            tellingAt: z.ZodOptional<z.ZodNumber>;
            at: z.ZodOptional<z.ZodNumber>;
            entry: z.ZodOptional<z.ZodString>;
            show: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
            reports: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodObject<{
                source: z.ZodString;
                index: z.ZodNumber;
            }, "strict", z.ZodTypeAny, {
                source: string;
                index: number;
            }, {
                source: string;
                index: number;
            }>, "many">, {
                source: string;
                index: number;
            }[], {
                source: string;
                index: number;
            }[]>>;
            goal: z.ZodString;
            stop: z.ZodString;
            direction: z.ZodOptional<z.ZodString>;
            spec: z.ZodOptional<z.ZodEffects<z.ZodObject<{
                seconds: z.ZodOptional<z.ZodNumber>;
                fps: z.ZodOptional<z.ZodNumber>;
                speech: z.ZodOptional<z.ZodEnum<["silent", "dialogue"]>>;
                keyPoses: z.ZodOptional<z.ZodBoolean>;
                cues: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
            }, "strict", z.ZodTypeAny, {
                seconds?: number | undefined;
                fps?: number | undefined;
                speech?: "dialogue" | "silent" | undefined;
                keyPoses?: boolean | undefined;
                cues?: string[] | undefined;
            }, {
                seconds?: number | undefined;
                fps?: number | undefined;
                speech?: "dialogue" | "silent" | undefined;
                keyPoses?: boolean | undefined;
                cues?: string[] | undefined;
            }>, {
                seconds?: number | undefined;
                fps?: number | undefined;
                speech?: "dialogue" | "silent" | undefined;
                keyPoses?: boolean | undefined;
                cues?: string[] | undefined;
            }, {
                seconds?: number | undefined;
                fps?: number | undefined;
                speech?: "dialogue" | "silent" | undefined;
                keyPoses?: boolean | undefined;
                cues?: string[] | undefined;
            }>>;
        } & {
            id: z.ZodString;
            version: z.ZodString;
            result: z.ZodOptional<z.ZodObject<{
                version: z.ZodString;
                uses: z.ZodOptional<z.ZodArray<z.ZodObject<{
                    pick: z.ZodNumber;
                    row: z.ZodNumber;
                    quote: z.ZodString;
                    shot: z.ZodOptional<z.ZodString>;
                }, "strict", z.ZodTypeAny, {
                    quote: string;
                    pick: number;
                    row: number;
                    shot?: string | undefined;
                }, {
                    quote: string;
                    pick: number;
                    row: number;
                    shot?: string | undefined;
                }>, "many">>;
                evidence: z.ZodOptional<z.ZodObject<{
                    plan: z.ZodString;
                    picks: z.ZodArray<z.ZodObject<{
                        beat: z.ZodString;
                        step: z.ZodString;
                        facet: z.ZodString;
                    }, "strict", z.ZodTypeAny, {
                        step: string;
                        beat: string;
                        facet: string;
                    }, {
                        step: string;
                        beat: string;
                        facet: string;
                    }>, "many">;
                }, "strict", z.ZodTypeAny, {
                    picks: {
                        step: string;
                        beat: string;
                        facet: string;
                    }[];
                    plan: string;
                }, {
                    picks: {
                        step: string;
                        beat: string;
                        facet: string;
                    }[];
                    plan: string;
                }>>;
                sources: z.ZodOptional<z.ZodArray<z.ZodObject<{
                    beat: z.ZodString;
                    version: z.ZodString;
                }, "strict", z.ZodTypeAny, {
                    version: string;
                    beat: string;
                }, {
                    version: string;
                    beat: string;
                }>, "many">>;
                styleVersion: z.ZodOptional<z.ZodString>;
                disclosed: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodNumber, "many">, number[], number[]>>;
                pageVersions: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
                basis: z.ZodString;
                draft: z.ZodOptional<z.ZodLiteral<true>>;
                pages: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>>;
                blocks: z.ZodOptional<z.ZodArray<z.ZodObject<{
                    text: z.ZodString;
                    caption: z.ZodOptional<z.ZodString>;
                    seconds: z.ZodOptional<z.ZodNumber>;
                    part: z.ZodOptional<z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
                        scene: z.ZodString;
                        setting: z.ZodEnum<["内景", "外景", "内外景"]>;
                        time: z.ZodString;
                        cast: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>;
                        silent: z.ZodBoolean;
                    } & {
                        type: z.ZodLiteral<"heading">;
                    }, "strict", z.ZodTypeAny, {
                        type: "heading";
                        scene: string;
                        silent: boolean;
                        cast: string[];
                        setting: "内景" | "外景" | "内外景";
                        time: string;
                    }, {
                        type: "heading";
                        scene: string;
                        silent: boolean;
                        cast: string[];
                        setting: "内景" | "外景" | "内外景";
                        time: string;
                    }>, z.ZodObject<{
                        type: z.ZodLiteral<"action">;
                    }, "strict", z.ZodTypeAny, {
                        type: "action";
                    }, {
                        type: "action";
                    }>, z.ZodObject<{
                        speaker: z.ZodString;
                        cue: z.ZodOptional<z.ZodString>;
                    } & {
                        type: z.ZodLiteral<"dialogue">;
                    }, "strict", z.ZodTypeAny, {
                        type: "dialogue";
                        speaker: string;
                        cue?: string | undefined;
                    }, {
                        type: "dialogue";
                        speaker: string;
                        cue?: string | undefined;
                    }>, z.ZodObject<{
                        type: z.ZodLiteral<"sound">;
                    }, "strict", z.ZodTypeAny, {
                        type: "sound";
                    }, {
                        type: "sound";
                    }>, z.ZodObject<{
                        type: z.ZodLiteral<"end">;
                    }, "strict", z.ZodTypeAny, {
                        type: "end";
                    }, {
                        type: "end";
                    }>]>>;
                    shot: z.ZodOptional<z.ZodObject<{
                        id: z.ZodString;
                        framing: z.ZodString;
                        camera: z.ZodString;
                        blocking: z.ZodString;
                        cut: z.ZodString;
                        dialogue: z.ZodOptional<z.ZodArray<z.ZodObject<{
                            speaker: z.ZodString;
                            cue: z.ZodOptional<z.ZodString>;
                        } & {
                            line: z.ZodString;
                        }, "strict", z.ZodTypeAny, {
                            speaker: string;
                            line: string;
                            cue?: string | undefined;
                        }, {
                            speaker: string;
                            line: string;
                            cue?: string | undefined;
                        }>, "many">>;
                        poses: z.ZodOptional<z.ZodArray<z.ZodObject<{
                            frame: z.ZodNumber;
                            pose: z.ZodString;
                        }, "strict", z.ZodTypeAny, {
                            frame: number;
                            pose: string;
                        }, {
                            frame: number;
                            pose: string;
                        }>, "many">>;
                    }, "strict", z.ZodTypeAny, {
                        id: string;
                        cut: string;
                        framing: string;
                        camera: string;
                        blocking: string;
                        dialogue?: {
                            speaker: string;
                            line: string;
                            cue?: string | undefined;
                        }[] | undefined;
                        poses?: {
                            frame: number;
                            pose: string;
                        }[] | undefined;
                    }, {
                        id: string;
                        cut: string;
                        framing: string;
                        camera: string;
                        blocking: string;
                        dialogue?: {
                            speaker: string;
                            line: string;
                            cue?: string | undefined;
                        }[] | undefined;
                        poses?: {
                            frame: number;
                            pose: string;
                        }[] | undefined;
                    }>>;
                    covers: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodNumber, "many">, number[], number[]>>;
                }, "strict", z.ZodTypeAny, {
                    text: string;
                    seconds?: number | undefined;
                    shot?: {
                        id: string;
                        cut: string;
                        framing: string;
                        camera: string;
                        blocking: string;
                        dialogue?: {
                            speaker: string;
                            line: string;
                            cue?: string | undefined;
                        }[] | undefined;
                        poses?: {
                            frame: number;
                            pose: string;
                        }[] | undefined;
                    } | undefined;
                    caption?: string | undefined;
                    part?: {
                        type: "heading";
                        scene: string;
                        silent: boolean;
                        cast: string[];
                        setting: "内景" | "外景" | "内外景";
                        time: string;
                    } | {
                        type: "action";
                    } | {
                        type: "dialogue";
                        speaker: string;
                        cue?: string | undefined;
                    } | {
                        type: "sound";
                    } | {
                        type: "end";
                    } | undefined;
                    covers?: number[] | undefined;
                }, {
                    text: string;
                    seconds?: number | undefined;
                    shot?: {
                        id: string;
                        cut: string;
                        framing: string;
                        camera: string;
                        blocking: string;
                        dialogue?: {
                            speaker: string;
                            line: string;
                            cue?: string | undefined;
                        }[] | undefined;
                        poses?: {
                            frame: number;
                            pose: string;
                        }[] | undefined;
                    } | undefined;
                    caption?: string | undefined;
                    part?: {
                        type: "heading";
                        scene: string;
                        silent: boolean;
                        cast: string[];
                        setting: "内景" | "外景" | "内外景";
                        time: string;
                    } | {
                        type: "action";
                    } | {
                        type: "dialogue";
                        speaker: string;
                        cue?: string | undefined;
                    } | {
                        type: "sound";
                    } | {
                        type: "end";
                    } | undefined;
                    covers?: number[] | undefined;
                }>, "many">>;
                notes: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
            }, "strict", z.ZodTypeAny, {
                version: string;
                basis: string;
                uses?: {
                    quote: string;
                    pick: number;
                    row: number;
                    shot?: string | undefined;
                }[] | undefined;
                sources?: {
                    version: string;
                    beat: string;
                }[] | undefined;
                evidence?: {
                    picks: {
                        step: string;
                        beat: string;
                        facet: string;
                    }[];
                    plan: string;
                } | undefined;
                draft?: true | undefined;
                styleVersion?: string | undefined;
                disclosed?: number[] | undefined;
                pageVersions?: string[] | undefined;
                pages?: string[] | undefined;
                blocks?: {
                    text: string;
                    seconds?: number | undefined;
                    shot?: {
                        id: string;
                        cut: string;
                        framing: string;
                        camera: string;
                        blocking: string;
                        dialogue?: {
                            speaker: string;
                            line: string;
                            cue?: string | undefined;
                        }[] | undefined;
                        poses?: {
                            frame: number;
                            pose: string;
                        }[] | undefined;
                    } | undefined;
                    caption?: string | undefined;
                    part?: {
                        type: "heading";
                        scene: string;
                        silent: boolean;
                        cast: string[];
                        setting: "内景" | "外景" | "内外景";
                        time: string;
                    } | {
                        type: "action";
                    } | {
                        type: "dialogue";
                        speaker: string;
                        cue?: string | undefined;
                    } | {
                        type: "sound";
                    } | {
                        type: "end";
                    } | undefined;
                    covers?: number[] | undefined;
                }[] | undefined;
                notes?: string[] | undefined;
            }, {
                version: string;
                basis: string;
                uses?: {
                    quote: string;
                    pick: number;
                    row: number;
                    shot?: string | undefined;
                }[] | undefined;
                sources?: {
                    version: string;
                    beat: string;
                }[] | undefined;
                evidence?: {
                    picks: {
                        step: string;
                        beat: string;
                        facet: string;
                    }[];
                    plan: string;
                } | undefined;
                draft?: true | undefined;
                styleVersion?: string | undefined;
                disclosed?: number[] | undefined;
                pageVersions?: string[] | undefined;
                pages?: string[] | undefined;
                blocks?: {
                    text: string;
                    seconds?: number | undefined;
                    shot?: {
                        id: string;
                        cut: string;
                        framing: string;
                        camera: string;
                        blocking: string;
                        dialogue?: {
                            speaker: string;
                            line: string;
                            cue?: string | undefined;
                        }[] | undefined;
                        poses?: {
                            frame: number;
                            pose: string;
                        }[] | undefined;
                    } | undefined;
                    caption?: string | undefined;
                    part?: {
                        type: "heading";
                        scene: string;
                        silent: boolean;
                        cast: string[];
                        setting: "内景" | "外景" | "内外景";
                        time: string;
                    } | {
                        type: "action";
                    } | {
                        type: "dialogue";
                        speaker: string;
                        cue?: string | undefined;
                    } | {
                        type: "sound";
                    } | {
                        type: "end";
                    } | undefined;
                    covers?: number[] | undefined;
                }[] | undefined;
                notes?: string[] | undefined;
            }>>;
            selection: z.ZodOptional<z.ZodString>;
        }, "strict", z.ZodTypeAny, {
            id: string;
            goal: string;
            version: string;
            beats: string[];
            stop: string;
            at?: number | undefined;
            reports?: {
                source: string;
                index: number;
            }[] | undefined;
            pov?: string | undefined;
            view?: "narrator" | "external" | "global" | undefined;
            picks?: {
                step: string;
                beat: string;
                facet: string;
            }[] | undefined;
            requires?: {
                step: string;
                beat: string;
                facet: string;
                unit: string;
            }[] | undefined;
            tellingAt?: number | undefined;
            entry?: string | undefined;
            show?: string[] | undefined;
            direction?: string | undefined;
            spec?: {
                seconds?: number | undefined;
                fps?: number | undefined;
                speech?: "dialogue" | "silent" | undefined;
                keyPoses?: boolean | undefined;
                cues?: string[] | undefined;
            } | undefined;
            result?: {
                version: string;
                basis: string;
                uses?: {
                    quote: string;
                    pick: number;
                    row: number;
                    shot?: string | undefined;
                }[] | undefined;
                sources?: {
                    version: string;
                    beat: string;
                }[] | undefined;
                evidence?: {
                    picks: {
                        step: string;
                        beat: string;
                        facet: string;
                    }[];
                    plan: string;
                } | undefined;
                draft?: true | undefined;
                styleVersion?: string | undefined;
                disclosed?: number[] | undefined;
                pageVersions?: string[] | undefined;
                pages?: string[] | undefined;
                blocks?: {
                    text: string;
                    seconds?: number | undefined;
                    shot?: {
                        id: string;
                        cut: string;
                        framing: string;
                        camera: string;
                        blocking: string;
                        dialogue?: {
                            speaker: string;
                            line: string;
                            cue?: string | undefined;
                        }[] | undefined;
                        poses?: {
                            frame: number;
                            pose: string;
                        }[] | undefined;
                    } | undefined;
                    caption?: string | undefined;
                    part?: {
                        type: "heading";
                        scene: string;
                        silent: boolean;
                        cast: string[];
                        setting: "内景" | "外景" | "内外景";
                        time: string;
                    } | {
                        type: "action";
                    } | {
                        type: "dialogue";
                        speaker: string;
                        cue?: string | undefined;
                    } | {
                        type: "sound";
                    } | {
                        type: "end";
                    } | undefined;
                    covers?: number[] | undefined;
                }[] | undefined;
                notes?: string[] | undefined;
            } | undefined;
            selection?: string | undefined;
        }, {
            id: string;
            goal: string;
            version: string;
            beats: string[];
            stop: string;
            at?: number | undefined;
            reports?: {
                source: string;
                index: number;
            }[] | undefined;
            pov?: string | undefined;
            view?: "narrator" | "external" | "global" | undefined;
            picks?: {
                step: string;
                beat: string;
                facet: string;
            }[] | undefined;
            requires?: {
                step: string;
                beat: string;
                facet: string;
                unit: string;
            }[] | undefined;
            tellingAt?: number | undefined;
            entry?: string | undefined;
            show?: string[] | undefined;
            direction?: string | undefined;
            spec?: {
                seconds?: number | undefined;
                fps?: number | undefined;
                speech?: "dialogue" | "silent" | undefined;
                keyPoses?: boolean | undefined;
                cues?: string[] | undefined;
            } | undefined;
            result?: {
                version: string;
                basis: string;
                uses?: {
                    quote: string;
                    pick: number;
                    row: number;
                    shot?: string | undefined;
                }[] | undefined;
                sources?: {
                    version: string;
                    beat: string;
                }[] | undefined;
                evidence?: {
                    picks: {
                        step: string;
                        beat: string;
                        facet: string;
                    }[];
                    plan: string;
                } | undefined;
                draft?: true | undefined;
                styleVersion?: string | undefined;
                disclosed?: number[] | undefined;
                pageVersions?: string[] | undefined;
                pages?: string[] | undefined;
                blocks?: {
                    text: string;
                    seconds?: number | undefined;
                    shot?: {
                        id: string;
                        cut: string;
                        framing: string;
                        camera: string;
                        blocking: string;
                        dialogue?: {
                            speaker: string;
                            line: string;
                            cue?: string | undefined;
                        }[] | undefined;
                        poses?: {
                            frame: number;
                            pose: string;
                        }[] | undefined;
                    } | undefined;
                    caption?: string | undefined;
                    part?: {
                        type: "heading";
                        scene: string;
                        silent: boolean;
                        cast: string[];
                        setting: "内景" | "外景" | "内外景";
                        time: string;
                    } | {
                        type: "action";
                    } | {
                        type: "dialogue";
                        speaker: string;
                        cue?: string | undefined;
                    } | {
                        type: "sound";
                    } | {
                        type: "end";
                    } | undefined;
                    covers?: number[] | undefined;
                }[] | undefined;
                notes?: string[] | undefined;
            } | undefined;
            selection?: string | undefined;
        }>, "many">;
    }, "strict", z.ZodTypeAny, {
        id: string;
        title: string;
        module: string;
        moduleVersion: string;
        units: {
            id: string;
            goal: string;
            version: string;
            beats: string[];
            stop: string;
            at?: number | undefined;
            reports?: {
                source: string;
                index: number;
            }[] | undefined;
            pov?: string | undefined;
            view?: "narrator" | "external" | "global" | undefined;
            picks?: {
                step: string;
                beat: string;
                facet: string;
            }[] | undefined;
            requires?: {
                step: string;
                beat: string;
                facet: string;
                unit: string;
            }[] | undefined;
            tellingAt?: number | undefined;
            entry?: string | undefined;
            show?: string[] | undefined;
            direction?: string | undefined;
            spec?: {
                seconds?: number | undefined;
                fps?: number | undefined;
                speech?: "dialogue" | "silent" | undefined;
                keyPoses?: boolean | undefined;
                cues?: string[] | undefined;
            } | undefined;
            result?: {
                version: string;
                basis: string;
                uses?: {
                    quote: string;
                    pick: number;
                    row: number;
                    shot?: string | undefined;
                }[] | undefined;
                sources?: {
                    version: string;
                    beat: string;
                }[] | undefined;
                evidence?: {
                    picks: {
                        step: string;
                        beat: string;
                        facet: string;
                    }[];
                    plan: string;
                } | undefined;
                draft?: true | undefined;
                styleVersion?: string | undefined;
                disclosed?: number[] | undefined;
                pageVersions?: string[] | undefined;
                pages?: string[] | undefined;
                blocks?: {
                    text: string;
                    seconds?: number | undefined;
                    shot?: {
                        id: string;
                        cut: string;
                        framing: string;
                        camera: string;
                        blocking: string;
                        dialogue?: {
                            speaker: string;
                            line: string;
                            cue?: string | undefined;
                        }[] | undefined;
                        poses?: {
                            frame: number;
                            pose: string;
                        }[] | undefined;
                    } | undefined;
                    caption?: string | undefined;
                    part?: {
                        type: "heading";
                        scene: string;
                        silent: boolean;
                        cast: string[];
                        setting: "内景" | "外景" | "内外景";
                        time: string;
                    } | {
                        type: "action";
                    } | {
                        type: "dialogue";
                        speaker: string;
                        cue?: string | undefined;
                    } | {
                        type: "sound";
                    } | {
                        type: "end";
                    } | undefined;
                    covers?: number[] | undefined;
                }[] | undefined;
                notes?: string[] | undefined;
            } | undefined;
            selection?: string | undefined;
        }[];
        prose?: boolean | undefined;
        style?: {
            version: string;
            guide: string;
            examples?: string[] | undefined;
            avoid?: string[] | undefined;
            voices?: {
                actor: string;
                voice: string;
            }[] | undefined;
        } | undefined;
    }, {
        id: string;
        title: string;
        module: string;
        moduleVersion: string;
        units: {
            id: string;
            goal: string;
            version: string;
            beats: string[];
            stop: string;
            at?: number | undefined;
            reports?: {
                source: string;
                index: number;
            }[] | undefined;
            pov?: string | undefined;
            view?: "narrator" | "external" | "global" | undefined;
            picks?: {
                step: string;
                beat: string;
                facet: string;
            }[] | undefined;
            requires?: {
                step: string;
                beat: string;
                facet: string;
                unit: string;
            }[] | undefined;
            tellingAt?: number | undefined;
            entry?: string | undefined;
            show?: string[] | undefined;
            direction?: string | undefined;
            spec?: {
                seconds?: number | undefined;
                fps?: number | undefined;
                speech?: "dialogue" | "silent" | undefined;
                keyPoses?: boolean | undefined;
                cues?: string[] | undefined;
            } | undefined;
            result?: {
                version: string;
                basis: string;
                uses?: {
                    quote: string;
                    pick: number;
                    row: number;
                    shot?: string | undefined;
                }[] | undefined;
                sources?: {
                    version: string;
                    beat: string;
                }[] | undefined;
                evidence?: {
                    picks: {
                        step: string;
                        beat: string;
                        facet: string;
                    }[];
                    plan: string;
                } | undefined;
                draft?: true | undefined;
                styleVersion?: string | undefined;
                disclosed?: number[] | undefined;
                pageVersions?: string[] | undefined;
                pages?: string[] | undefined;
                blocks?: {
                    text: string;
                    seconds?: number | undefined;
                    shot?: {
                        id: string;
                        cut: string;
                        framing: string;
                        camera: string;
                        blocking: string;
                        dialogue?: {
                            speaker: string;
                            line: string;
                            cue?: string | undefined;
                        }[] | undefined;
                        poses?: {
                            frame: number;
                            pose: string;
                        }[] | undefined;
                    } | undefined;
                    caption?: string | undefined;
                    part?: {
                        type: "heading";
                        scene: string;
                        silent: boolean;
                        cast: string[];
                        setting: "内景" | "外景" | "内外景";
                        time: string;
                    } | {
                        type: "action";
                    } | {
                        type: "dialogue";
                        speaker: string;
                        cue?: string | undefined;
                    } | {
                        type: "sound";
                    } | {
                        type: "end";
                    } | undefined;
                    covers?: number[] | undefined;
                }[] | undefined;
                notes?: string[] | undefined;
            } | undefined;
            selection?: string | undefined;
        }[];
        prose?: boolean | undefined;
        style?: {
            version: string;
            guide: string;
            examples?: string[] | undefined;
            avoid?: string[] | undefined;
            voices?: {
                actor: string;
                voice: string;
            }[] | undefined;
        } | undefined;
    }>, "many">>;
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
        id: string;
        name: string;
        kind: "object" | "thread" | "character" | "faction" | "location" | "lore";
        summary?: string | undefined;
        aliases?: string[] | undefined;
        profile?: Record<string, string | number | boolean> | undefined;
    }, {
        id: string;
        name: string;
        kind: "object" | "thread" | "character" | "faction" | "location" | "lore";
        summary?: string | undefined;
        aliases?: string[] | undefined;
        profile?: Record<string, string | number | boolean> | undefined;
    }>, {
        id: string;
        name: string;
        kind: "object" | "thread" | "character" | "faction" | "location" | "lore";
        summary?: string | undefined;
        aliases?: string[] | undefined;
        profile?: Record<string, string | number | boolean> | undefined;
    }, {
        id: string;
        name: string;
        kind: "object" | "thread" | "character" | "faction" | "location" | "lore";
        summary?: string | undefined;
        aliases?: string[] | undefined;
        profile?: Record<string, string | number | boolean> | undefined;
    }>, "many">>;
    stateBindings: z.ZodOptional<z.ZodArray<z.ZodObject<{
        ref: z.ZodString;
        key: z.ZodString;
        attribute: z.ZodString;
        field: z.ZodEffects<z.ZodString, string, string>;
        aliases: z.ZodOptional<z.ZodArray<z.ZodEffects<z.ZodString, string, string>, "many">>;
        ordered: z.ZodOptional<z.ZodBoolean>;
        archived: z.ZodOptional<z.ZodRecord<z.ZodEffects<z.ZodString, string, string>, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
    }, "strict", z.ZodTypeAny, {
        key: string;
        ref: string;
        attribute: string;
        field: string;
        aliases?: string[] | undefined;
        ordered?: boolean | undefined;
        archived?: Record<string, string | number | boolean> | undefined;
    }, {
        key: string;
        ref: string;
        attribute: string;
        field: string;
        aliases?: string[] | undefined;
        ordered?: boolean | undefined;
        archived?: Record<string, string | number | boolean> | undefined;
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
            source: string;
            delivered: number;
            via: string;
            reason: string;
            index?: number | undefined;
        }, {
            source: string;
            delivered: number;
            via: string;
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
            citation: z.ZodOptional<z.ZodString>;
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
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
            }, {
                note: string;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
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
                detail: string;
                track: string;
                title: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            }, {
                detail: string;
                track: string;
                title: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            }>>;
        }, "strict", z.ZodTypeAny, {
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
        }, {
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
            detail: string;
            track: string;
            title: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        }, {
            detail: string;
            track: string;
            title: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        }>>;
        onFailure: z.ZodOptional<z.ZodObject<{
            messages: z.ZodOptional<z.ZodArray<z.ZodObject<{
                to: z.ZodString;
                via: z.ZodString;
                citation: z.ZodOptional<z.ZodString>;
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
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                }, {
                    note: string;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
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
                    detail: string;
                    track: string;
                    title: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                }, {
                    detail: string;
                    track: string;
                    title: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                }>>;
            }, "strict", z.ZodTypeAny, {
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
            }, {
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
            }>, "many">>;
            sets: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
        }, "strict", z.ZodTypeAny, {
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
        }, {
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
        }>>;
    }, "strict", z.ZodTypeAny, {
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
    }, {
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
    }>, "many">;
    goals: z.ZodEffects<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        actor: z.ZodString;
        target: z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>;
        until: z.ZodNumber;
        motive: z.ZodOptional<z.ZodObject<{
            id: z.ZodString;
            stage: z.ZodNumber;
            thread: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            id: string;
            stage: number;
            thread: string;
        }, {
            id: string;
            stage: number;
            thread: string;
        }>>;
        paused: z.ZodOptional<z.ZodBoolean>;
        trigger: z.ZodOptional<z.ZodObject<{
            via: z.ZodString;
            believes: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
        } & {
            exact: z.ZodOptional<z.ZodObject<{
                source: z.ZodString;
                delivered: z.ZodNumber;
                index: z.ZodNumber;
                rule: z.ZodString;
                choices: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], string[]>>;
                contextVersion: z.ZodOptional<z.ZodLiteral<2>>;
                proof: z.ZodString;
            }, "strict", z.ZodTypeAny, {
                source: string;
                delivered: number;
                index: number;
                rule: string;
                proof: string;
                choices?: string[] | undefined;
                contextVersion?: 2 | undefined;
            }, {
                source: string;
                delivered: number;
                index: number;
                rule: string;
                proof: string;
                choices?: string[] | undefined;
                contextVersion?: 2 | undefined;
            }>>;
        }, "strict", z.ZodTypeAny, {
            via: string;
            exact?: {
                source: string;
                delivered: number;
                index: number;
                rule: string;
                proof: string;
                choices?: string[] | undefined;
                contextVersion?: 2 | undefined;
            } | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
        }, {
            via: string;
            exact?: {
                source: string;
                delivered: number;
                index: number;
                rule: string;
                proof: string;
                choices?: string[] | undefined;
                contextVersion?: 2 | undefined;
            } | undefined;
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
        target: Record<string, string | number | boolean>;
        id: string;
        actor: string;
        until: number;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        paused?: boolean | undefined;
        priority?: number | undefined;
        motive?: {
            id: string;
            stage: number;
            thread: string;
        } | undefined;
        trigger?: {
            via: string;
            exact?: {
                source: string;
                delivered: number;
                index: number;
                rule: string;
                proof: string;
                choices?: string[] | undefined;
                contextVersion?: 2 | undefined;
            } | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
        } | undefined;
        withdraw?: {
            via: string;
            believes?: Record<string, string | number | boolean> | undefined;
        } | undefined;
    }, {
        at: number;
        target: Record<string, string | number | boolean>;
        id: string;
        actor: string;
        until: number;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        paused?: boolean | undefined;
        priority?: number | undefined;
        motive?: {
            id: string;
            stage: number;
            thread: string;
        } | undefined;
        trigger?: {
            via: string;
            exact?: {
                source: string;
                delivered: number;
                index: number;
                rule: string;
                proof: string;
                choices?: string[] | undefined;
                contextVersion?: 2 | undefined;
            } | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
        } | undefined;
        withdraw?: {
            via: string;
            believes?: Record<string, string | number | boolean> | undefined;
        } | undefined;
    }>, "many">, {
        at: number;
        target: Record<string, string | number | boolean>;
        id: string;
        actor: string;
        until: number;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        paused?: boolean | undefined;
        priority?: number | undefined;
        motive?: {
            id: string;
            stage: number;
            thread: string;
        } | undefined;
        trigger?: {
            via: string;
            exact?: {
                source: string;
                delivered: number;
                index: number;
                rule: string;
                proof: string;
                choices?: string[] | undefined;
                contextVersion?: 2 | undefined;
            } | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
        } | undefined;
        withdraw?: {
            via: string;
            believes?: Record<string, string | number | boolean> | undefined;
        } | undefined;
    }[], {
        at: number;
        target: Record<string, string | number | boolean>;
        id: string;
        actor: string;
        until: number;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        paused?: boolean | undefined;
        priority?: number | undefined;
        motive?: {
            id: string;
            stage: number;
            thread: string;
        } | undefined;
        trigger?: {
            via: string;
            exact?: {
                source: string;
                delivered: number;
                index: number;
                rule: string;
                proof: string;
                choices?: string[] | undefined;
                contextVersion?: 2 | undefined;
            } | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
        } | undefined;
        withdraw?: {
            via: string;
            believes?: Record<string, string | number | boolean> | undefined;
        } | undefined;
    }[]>;
    rules: z.ZodArray<z.ZodEffects<z.ZodObject<{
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
        offer: z.ZodOptional<z.ZodObject<{
            via: z.ZodString;
            label: z.ZodString;
            aim: z.ZodOptional<z.ZodString>;
        }, "strict", z.ZodTypeAny, {
            via: string;
            label: string;
            aim?: string | undefined;
        }, {
            via: string;
            label: string;
            aim?: string | undefined;
        }>>;
        messages: z.ZodOptional<z.ZodArray<z.ZodObject<{
            to: z.ZodString;
            via: z.ZodString;
            citation: z.ZodOptional<z.ZodString>;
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
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
                } | undefined;
            }, {
                note: string;
                trust?: {
                    person: string;
                    delta: number;
                } | undefined;
                attitude?: {
                    person: string;
                    aspects: Record<string, string | number | boolean>;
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
                detail: string;
                track: string;
                title: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            }, {
                detail: string;
                track: string;
                title: string;
                relation?: [string, string, string] | undefined;
                origin?: string | undefined;
                offstage?: boolean | undefined;
            }>>;
        }, "strict", z.ZodTypeAny, {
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
        }, {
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
            detail: string;
            track: string;
            title: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        }, {
            detail: string;
            track: string;
            title: string;
            relation?: [string, string, string] | undefined;
            origin?: string | undefined;
            offstage?: boolean | undefined;
        }>>;
        onFailure: z.ZodOptional<z.ZodObject<{
            messages: z.ZodOptional<z.ZodArray<z.ZodObject<{
                to: z.ZodString;
                via: z.ZodString;
                citation: z.ZodOptional<z.ZodString>;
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
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
                    } | undefined;
                }, {
                    note: string;
                    trust?: {
                        person: string;
                        delta: number;
                    } | undefined;
                    attitude?: {
                        person: string;
                        aspects: Record<string, string | number | boolean>;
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
                    detail: string;
                    track: string;
                    title: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                }, {
                    detail: string;
                    track: string;
                    title: string;
                    relation?: [string, string, string] | undefined;
                    origin?: string | undefined;
                    offstage?: boolean | undefined;
                }>>;
            }, "strict", z.ZodTypeAny, {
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
            }, {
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
            }>, "many">>;
            sets: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
        }, "strict", z.ZodTypeAny, {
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
        }, {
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
        }>>;
    }, "strict", z.ZodTypeAny, {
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
    }, {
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
    }>, {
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
    }, {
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
    }>, "many">;
    passages: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        version: z.ZodString;
        text: z.ZodString;
        event: z.ZodString;
        reveals: z.ZodArray<z.ZodString, "many">;
        chapter: z.ZodOptional<z.ZodString>;
        outcome: z.ZodOptional<z.ZodEnum<["failed", "expired"]>>;
    }, "strict", z.ZodTypeAny, {
        id: string;
        event: string;
        version: string;
        text: string;
        reveals: string[];
        chapter?: string | undefined;
        outcome?: "failed" | "expired" | undefined;
    }, {
        id: string;
        event: string;
        version: string;
        text: string;
        reveals: string[];
        chapter?: string | undefined;
        outcome?: "failed" | "expired" | undefined;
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
            kind: "object" | "thread" | "person" | "character" | "faction" | "location" | "lore" | "event" | "chapter" | "passage" | "other";
            version?: string | undefined;
        }, {
            id: string;
            kind: "object" | "thread" | "person" | "character" | "faction" | "location" | "lore" | "event" | "chapter" | "passage" | "other";
            version?: string | undefined;
        }>, "many">>;
        uri: z.ZodString;
        credit: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        target: string;
        name: string;
        kind: "other" | "image" | "audio" | "video" | "model3d";
        uri: string;
        credit: string;
        links?: {
            id: string;
            kind: "object" | "thread" | "person" | "character" | "faction" | "location" | "lore" | "event" | "chapter" | "passage" | "other";
            version?: string | undefined;
        }[] | undefined;
        mediaId?: string | undefined;
        revision?: number | undefined;
    }, {
        target: string;
        name: string;
        kind: "other" | "image" | "audio" | "video" | "model3d";
        uri: string;
        credit: string;
        links?: {
            id: string;
            kind: "object" | "thread" | "person" | "character" | "faction" | "location" | "lore" | "event" | "chapter" | "passage" | "other";
            version?: string | undefined;
        }[] | undefined;
        mediaId?: string | undefined;
        revision?: number | undefined;
    }>, "many">>;
}, "strict", z.ZodTypeAny, {
    world: string;
    branch: string;
    horizon: number;
    domains: Record<string, (string | number | boolean)[]>;
    actions: {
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
    }[];
    goals: {
        at: number;
        target: Record<string, string | number | boolean>;
        id: string;
        actor: string;
        until: number;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        paused?: boolean | undefined;
        priority?: number | undefined;
        motive?: {
            id: string;
            stage: number;
            thread: string;
        } | undefined;
        trigger?: {
            via: string;
            exact?: {
                source: string;
                delivered: number;
                index: number;
                rule: string;
                proof: string;
                choices?: string[] | undefined;
                contextVersion?: 2 | undefined;
            } | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
        } | undefined;
        withdraw?: {
            via: string;
            believes?: Record<string, string | number | boolean> | undefined;
        } | undefined;
    }[];
    rules: {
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
    }[];
    passages: {
        id: string;
        event: string;
        version: string;
        text: string;
        reveals: string[];
        chapter?: string | undefined;
        outcome?: "failed" | "expired" | undefined;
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
        target: string;
        name: string;
        kind: "other" | "image" | "audio" | "video" | "model3d";
        uri: string;
        credit: string;
        links?: {
            id: string;
            kind: "object" | "thread" | "person" | "character" | "faction" | "location" | "lore" | "event" | "chapter" | "passage" | "other";
            version?: string | undefined;
        }[] | undefined;
        mediaId?: string | undefined;
        revision?: number | undefined;
    }[];
    beats?: {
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
    }[] | undefined;
    claims?: {
        status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
        id: string;
        text: string;
        at?: number | undefined;
        tags?: string[] | undefined;
        about?: string[] | undefined;
        supports?: ({
            version: string;
            passage: string;
            quote: string;
        } | {
            source: string;
            version: string;
            locator: string;
            quote?: string | undefined;
        } | {
            ref: string;
        })[] | undefined;
        counters?: ({
            version: string;
            passage: string;
            quote: string;
        } | {
            source: string;
            version: string;
            locator: string;
            quote?: string | undefined;
        } | {
            ref: string;
        })[] | undefined;
        test?: {
            from: number;
            kind: "event";
            before: number;
            actor?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            event?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            actor: string;
            kind: "belief";
            equals: string | number | boolean;
        } | undefined;
    }[] | undefined;
    gates?: {
        id: string;
        title: string;
        check: {
            kind: string;
        } & {
            [k: string]: unknown;
        };
    }[] | undefined;
    storyAnchors?: {
        id: string;
        title: string;
        origin: "source" | "author" | "suggestion";
        strength: "locked" | "guided" | "preferred" | "exploratory";
        condition: {
            from: number;
            kind: "event";
            before: number;
            actor?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            event?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            actor: string;
            kind: "belief";
            equals: string | number | boolean;
        };
        after?: string | undefined;
        tracks?: string[] | undefined;
    }[] | undefined;
    scriptDecisions?: {
        status: "archived" | "deferred" | "uncertain";
        event: string;
        reason: string;
    }[] | undefined;
    works?: {
        id: string;
        title: string;
        module: string;
        moduleVersion: string;
        units: {
            id: string;
            goal: string;
            version: string;
            beats: string[];
            stop: string;
            at?: number | undefined;
            reports?: {
                source: string;
                index: number;
            }[] | undefined;
            pov?: string | undefined;
            view?: "narrator" | "external" | "global" | undefined;
            picks?: {
                step: string;
                beat: string;
                facet: string;
            }[] | undefined;
            requires?: {
                step: string;
                beat: string;
                facet: string;
                unit: string;
            }[] | undefined;
            tellingAt?: number | undefined;
            entry?: string | undefined;
            show?: string[] | undefined;
            direction?: string | undefined;
            spec?: {
                seconds?: number | undefined;
                fps?: number | undefined;
                speech?: "dialogue" | "silent" | undefined;
                keyPoses?: boolean | undefined;
                cues?: string[] | undefined;
            } | undefined;
            result?: {
                version: string;
                basis: string;
                uses?: {
                    quote: string;
                    pick: number;
                    row: number;
                    shot?: string | undefined;
                }[] | undefined;
                sources?: {
                    version: string;
                    beat: string;
                }[] | undefined;
                evidence?: {
                    picks: {
                        step: string;
                        beat: string;
                        facet: string;
                    }[];
                    plan: string;
                } | undefined;
                draft?: true | undefined;
                styleVersion?: string | undefined;
                disclosed?: number[] | undefined;
                pageVersions?: string[] | undefined;
                pages?: string[] | undefined;
                blocks?: {
                    text: string;
                    seconds?: number | undefined;
                    shot?: {
                        id: string;
                        cut: string;
                        framing: string;
                        camera: string;
                        blocking: string;
                        dialogue?: {
                            speaker: string;
                            line: string;
                            cue?: string | undefined;
                        }[] | undefined;
                        poses?: {
                            frame: number;
                            pose: string;
                        }[] | undefined;
                    } | undefined;
                    caption?: string | undefined;
                    part?: {
                        type: "heading";
                        scene: string;
                        silent: boolean;
                        cast: string[];
                        setting: "内景" | "外景" | "内外景";
                        time: string;
                    } | {
                        type: "action";
                    } | {
                        type: "dialogue";
                        speaker: string;
                        cue?: string | undefined;
                    } | {
                        type: "sound";
                    } | {
                        type: "end";
                    } | undefined;
                    covers?: number[] | undefined;
                }[] | undefined;
                notes?: string[] | undefined;
            } | undefined;
            selection?: string | undefined;
        }[];
        prose?: boolean | undefined;
        style?: {
            version: string;
            guide: string;
            examples?: string[] | undefined;
            avoid?: string[] | undefined;
            voices?: {
                actor: string;
                voice: string;
            }[] | undefined;
        } | undefined;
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
        id: string;
        name: string;
        kind: "object" | "thread" | "character" | "faction" | "location" | "lore";
        summary?: string | undefined;
        aliases?: string[] | undefined;
        profile?: Record<string, string | number | boolean> | undefined;
    }[] | undefined;
    stateBindings?: {
        key: string;
        ref: string;
        attribute: string;
        field: string;
        aliases?: string[] | undefined;
        ordered?: boolean | undefined;
        archived?: Record<string, string | number | boolean> | undefined;
    }[] | undefined;
}, {
    world: string;
    branch: string;
    horizon: number;
    domains: Record<string, (string | number | boolean)[]>;
    actions: {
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
    }[];
    goals: {
        at: number;
        target: Record<string, string | number | boolean>;
        id: string;
        actor: string;
        until: number;
        trust?: {
            person: string;
            min: number;
        } | undefined;
        paused?: boolean | undefined;
        priority?: number | undefined;
        motive?: {
            id: string;
            stage: number;
            thread: string;
        } | undefined;
        trigger?: {
            via: string;
            exact?: {
                source: string;
                delivered: number;
                index: number;
                rule: string;
                proof: string;
                choices?: string[] | undefined;
                contextVersion?: 2 | undefined;
            } | undefined;
            believes?: Record<string, string | number | boolean> | undefined;
        } | undefined;
        withdraw?: {
            via: string;
            believes?: Record<string, string | number | boolean> | undefined;
        } | undefined;
    }[];
    rules: {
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
    }[];
    passages: {
        id: string;
        event: string;
        version: string;
        text: string;
        reveals: string[];
        chapter?: string | undefined;
        outcome?: "failed" | "expired" | undefined;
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
    beats?: {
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
    }[] | undefined;
    claims?: {
        id: string;
        text: string;
        at?: number | undefined;
        status?: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted" | undefined;
        tags?: string[] | undefined;
        about?: string[] | undefined;
        supports?: ({
            version: string;
            passage: string;
            quote: string;
        } | {
            source: string;
            version: string;
            locator: string;
            quote?: string | undefined;
        } | {
            ref: string;
        })[] | undefined;
        counters?: ({
            version: string;
            passage: string;
            quote: string;
        } | {
            source: string;
            version: string;
            locator: string;
            quote?: string | undefined;
        } | {
            ref: string;
        })[] | undefined;
        test?: {
            kind: "event";
            before: number;
            actor?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            from?: number | undefined;
            event?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            actor: string;
            kind: "belief";
            equals: string | number | boolean;
        } | undefined;
    }[] | undefined;
    gates?: {
        id: string;
        title: string;
        check: {
            kind: string;
        } & {
            [k: string]: unknown;
        };
    }[] | undefined;
    storyAnchors?: {
        id: string;
        title: string;
        condition: {
            kind: "event";
            before: number;
            actor?: string | undefined;
            sets?: Record<string, string | number | boolean> | undefined;
            from?: number | undefined;
            event?: string | undefined;
            forbid?: boolean | undefined;
        } | {
            at: number;
            key: string;
            kind: "fact";
            equals: string | number | boolean;
        } | {
            at: number;
            key: string;
            actor: string;
            kind: "belief";
            equals: string | number | boolean;
        };
        after?: string | undefined;
        origin?: "source" | "author" | "suggestion" | undefined;
        strength?: "locked" | "guided" | "preferred" | "exploratory" | undefined;
        tracks?: string[] | undefined;
    }[] | undefined;
    scriptDecisions?: {
        status: "archived" | "deferred" | "uncertain";
        event: string;
        reason: string;
    }[] | undefined;
    works?: {
        id: string;
        title: string;
        module: string;
        moduleVersion: string;
        units: {
            id: string;
            goal: string;
            version: string;
            beats: string[];
            stop: string;
            at?: number | undefined;
            reports?: {
                source: string;
                index: number;
            }[] | undefined;
            pov?: string | undefined;
            view?: "narrator" | "external" | "global" | undefined;
            picks?: {
                step: string;
                beat: string;
                facet: string;
            }[] | undefined;
            requires?: {
                step: string;
                beat: string;
                facet: string;
                unit: string;
            }[] | undefined;
            tellingAt?: number | undefined;
            entry?: string | undefined;
            show?: string[] | undefined;
            direction?: string | undefined;
            spec?: {
                seconds?: number | undefined;
                fps?: number | undefined;
                speech?: "dialogue" | "silent" | undefined;
                keyPoses?: boolean | undefined;
                cues?: string[] | undefined;
            } | undefined;
            result?: {
                version: string;
                basis: string;
                uses?: {
                    quote: string;
                    pick: number;
                    row: number;
                    shot?: string | undefined;
                }[] | undefined;
                sources?: {
                    version: string;
                    beat: string;
                }[] | undefined;
                evidence?: {
                    picks: {
                        step: string;
                        beat: string;
                        facet: string;
                    }[];
                    plan: string;
                } | undefined;
                draft?: true | undefined;
                styleVersion?: string | undefined;
                disclosed?: number[] | undefined;
                pageVersions?: string[] | undefined;
                pages?: string[] | undefined;
                blocks?: {
                    text: string;
                    seconds?: number | undefined;
                    shot?: {
                        id: string;
                        cut: string;
                        framing: string;
                        camera: string;
                        blocking: string;
                        dialogue?: {
                            speaker: string;
                            line: string;
                            cue?: string | undefined;
                        }[] | undefined;
                        poses?: {
                            frame: number;
                            pose: string;
                        }[] | undefined;
                    } | undefined;
                    caption?: string | undefined;
                    part?: {
                        type: "heading";
                        scene: string;
                        silent: boolean;
                        cast: string[];
                        setting: "内景" | "外景" | "内外景";
                        time: string;
                    } | {
                        type: "action";
                    } | {
                        type: "dialogue";
                        speaker: string;
                        cue?: string | undefined;
                    } | {
                        type: "sound";
                    } | {
                        type: "end";
                    } | undefined;
                    covers?: number[] | undefined;
                }[] | undefined;
                notes?: string[] | undefined;
            } | undefined;
            selection?: string | undefined;
        }[];
        prose?: boolean | undefined;
        style?: {
            version: string;
            guide: string;
            examples?: string[] | undefined;
            avoid?: string[] | undefined;
            voices?: {
                actor: string;
                voice: string;
            }[] | undefined;
        } | undefined;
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
        id: string;
        name: string;
        kind: "object" | "thread" | "character" | "faction" | "location" | "lore";
        summary?: string | undefined;
        aliases?: string[] | undefined;
        profile?: Record<string, string | number | boolean> | undefined;
    }[] | undefined;
    stateBindings?: {
        key: string;
        ref: string;
        attribute: string;
        field: string;
        aliases?: string[] | undefined;
        ordered?: boolean | undefined;
        archived?: Record<string, string | number | boolean> | undefined;
    }[] | undefined;
    assets?: {
        target: string;
        name: string;
        kind: "other" | "image" | "audio" | "video" | "model3d";
        uri: string;
        credit: string;
        links?: {
            id: string;
            kind: "object" | "thread" | "person" | "character" | "faction" | "location" | "lore" | "event" | "chapter" | "passage" | "other";
            version?: string | undefined;
        }[] | undefined;
        mediaId?: string | undefined;
        revision?: number | undefined;
    }[] | undefined;
}>;
export type Project = z.infer<typeof schema>;
export declare const assetId: (item: Project["assets"][number], index: number) => string;
export declare function blank(world: string): Project;
