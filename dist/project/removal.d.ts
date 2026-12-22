import type { EntityLink, Registry } from '../services/registry.js';
import { type Project } from './model.js';
import { entityRef } from './dossier.js';
type Action = Project['actions'][number];
export declare function actionLinks(a: Omit<Action, 'at'>, source: string, link: EntityLink): void;
export { entityRef };
export declare function removeEntity(p: Project, ref: string): void;
export declare function entityBlockers(p: Project, targets: Set<string>, registry: Registry, original?: {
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
}): {
    ref: string;
    source: string;
    field: string;
}[];
export declare function removalPreview(p: Project, ref: string, registry: Registry, offset?: number): {
    blockers: number;
    relations: number;
    references: ({
        source: string;
        field: string;
        effect: string;
    } | {
        source: string;
        label: string;
        effect: string;
    })[];
    nextOffset: number | null;
    hint: string;
    check?: {
        kind: string;
        ref: string;
    } | undefined;
    operation?: {
        op: string;
        type: string;
        id: string;
    } | undefined;
    name?: string | undefined;
    aliases?: string[] | undefined;
    summary?: string | undefined;
    ref: string;
    registered: boolean;
};
export declare function removalsPreview(p: Project, refs: string[], registry: Registry, offset?: number): {
    scope: string;
    targets: {
        ref: string;
        registered: boolean;
        blockers: number;
        relations: number;
    }[];
    blockers: number;
    relations: number;
    references: ({
        effect: string;
        ref: string;
        source: string;
        field: string;
    } | {
        source: string;
        from: string;
        to: string;
        label: string;
        event: string | undefined;
        ended: boolean | undefined;
        effect: string;
    })[];
    nextOffset: number | null;
    hint: string;
};
