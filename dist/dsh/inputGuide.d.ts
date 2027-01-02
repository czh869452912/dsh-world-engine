import { z } from 'zod';
import type { Registry } from '../services/registry.js';
export declare const historyExample: {
    setup: string;
    beat: {
        op: string;
        id: string;
        title: string;
        threads: string[];
        place: string;
        cast: {
            ref: string;
            role: string;
        }[];
        intent: string;
        choice: string;
        stakes: string;
        attempt: {
            id: string;
            actor: string;
            at: number;
        };
        history: {
            format: number;
            kind: string;
            act: string;
            order: number;
            heading: string;
            present: string[];
            start: string;
            silent: boolean;
            steps: ({
                id: string;
                kind: string;
                actor: string;
                text: string;
                links?: undefined;
                facets?: undefined;
            } | {
                id: string;
                kind: string;
                actor: string;
                text: string;
                links: {
                    ref: string;
                    role: string;
                }[];
                facets?: undefined;
            } | {
                id: string;
                kind: string;
                actor: string;
                text: string;
                facets: ({
                    id: string;
                    viewer: string;
                    via: string;
                    text: string;
                    scope?: undefined;
                } | {
                    id: string;
                    scope: string;
                    text: string;
                    viewer?: undefined;
                    via?: undefined;
                })[];
                links?: undefined;
            })[];
            end: string;
        };
    };
    advance: {
        op: string;
        to: number;
    };
    check: {
        kind: string;
        beats: string[];
    };
    adaptation: {
        op: string;
        unit: string;
        beats: string[];
        pov: string;
        at: number;
        picks: {
            beat: string;
            step: string;
            facet: string;
        }[];
        goal: string;
        stop: string;
    };
    manuscript: {
        op: string;
        unit: string;
        paragraphs: string[];
        uses: {
            pick: number;
            row: number;
            quote: string;
        }[];
    };
};
type Change = Record<string, unknown>;
export declare function itemFields(schema: z.ZodTypeAny): z.ZodRawShape | undefined;
export declare function capabilityDetails(registry: Registry, capabilities: string[], scriptGuide: string, visibleCommand: (name: string) => boolean): ({
    id: string;
    read: {
        offstage: boolean;
    };
    guide: string;
    operations?: undefined;
    inputs?: undefined;
} | {
    id: string;
    operations: string[];
    inputs: ({
        example?: Change | undefined;
        short?: {
            required: string[];
            guide: string;
            example: {
                op: string;
                title: string;
                at: number;
                actor: string;
                intent: string;
                choice: string;
                stakes: string;
                start: string;
                steps: ({
                    actor: string;
                    action: string;
                    say?: undefined;
                } | {
                    actor: string;
                    say: string;
                    action?: undefined;
                })[];
                end: string;
            };
        } | undefined;
        acceptsItem?: boolean | undefined;
        aliases: {
            'changes.title'?: string | undefined;
            title: string;
        } | undefined;
        required?: undefined;
        optional?: undefined;
        op: string;
    } | {
        example?: Change | undefined;
        short?: {
            required: string[];
            guide: string;
            example: {
                op: string;
                title: string;
                at: number;
                actor: string;
                intent: string;
                choice: string;
                stakes: string;
                start: string;
                steps: ({
                    actor: string;
                    action: string;
                    say?: undefined;
                } | {
                    actor: string;
                    say: string;
                    action?: undefined;
                })[];
                end: string;
            };
        } | undefined;
        acceptsItem?: boolean | undefined;
        aliases: {
            'changes.title'?: string | undefined;
            title: string;
        } | undefined;
        required: string[];
        optional: string[];
        op: string;
    })[];
    read?: undefined;
    guide?: undefined;
} | {
    example?: {
        op: string;
        item: {
            id: string;
            actor: string;
            at: number;
            expects: {
                潮位: string;
            };
            needs: {
                潮位: string;
            };
            fragment: {
                track: string;
                title: string;
                detail: string;
            };
        };
    } | undefined;
    removeExample?: {
        op: string;
        type: string;
        id: string;
    } | undefined;
    remove?: string[] | undefined;
    checks: string[];
    modules?: {
        id: string;
        version: string;
        help: string;
        prose: boolean | undefined;
    }[] | undefined;
    read?: string | undefined;
    consequenceRoles?: string | undefined;
    dialogue?: string | undefined;
    workflow?: string | undefined;
    historyExample?: {
        setup: string;
        beat: {
            op: string;
            id: string;
            title: string;
            threads: string[];
            place: string;
            cast: {
                ref: string;
                role: string;
            }[];
            intent: string;
            choice: string;
            stakes: string;
            attempt: {
                id: string;
                actor: string;
                at: number;
            };
            history: {
                format: number;
                kind: string;
                act: string;
                order: number;
                heading: string;
                present: string[];
                start: string;
                silent: boolean;
                steps: ({
                    id: string;
                    kind: string;
                    actor: string;
                    text: string;
                    links?: undefined;
                    facets?: undefined;
                } | {
                    id: string;
                    kind: string;
                    actor: string;
                    text: string;
                    links: {
                        ref: string;
                        role: string;
                    }[];
                    facets?: undefined;
                } | {
                    id: string;
                    kind: string;
                    actor: string;
                    text: string;
                    facets: ({
                        id: string;
                        viewer: string;
                        via: string;
                        text: string;
                        scope?: undefined;
                    } | {
                        id: string;
                        scope: string;
                        text: string;
                        viewer?: undefined;
                        via?: undefined;
                    })[];
                    links?: undefined;
                })[];
                end: string;
            };
        };
        advance: {
            op: string;
            to: number;
        };
        check: {
            kind: string;
            beats: string[];
        };
        adaptation: {
            op: string;
            unit: string;
            beats: string[];
            pov: string;
            at: number;
            picks: {
                beat: string;
                step: string;
                facet: string;
            }[];
            goal: string;
            stop: string;
        };
        manuscript: {
            op: string;
            unit: string;
            paragraphs: string[];
            uses: {
                pick: number;
                row: number;
                quote: string;
            }[];
        };
    } | undefined;
    operations: string[];
    citationGuide?: string | undefined;
    continuity?: {
        read: {
            refs: string[];
            at: number;
        };
        consequences: {
            consequences: boolean;
            refs: string[];
            event: string;
        };
        change: {
            op: string;
            event: string;
            sets: {
                '\u9A91\u58EB/\u6797\u5C9A': string;
            };
        };
        check: string;
        review: string;
        links: {
            ref: string;
            role: string;
            keys: string[];
        }[];
        roles: string;
        guidance: string;
    } | undefined;
    checkExamples?: object[] | undefined;
    checkInputs?: ({
        required?: undefined;
        optional?: undefined;
        kind: string;
    } | {
        required: string[];
        optional: string[];
        kind: string;
    })[] | undefined;
    recordGuide?: string | undefined;
    inputs?: ({
        example?: Change | undefined;
        short?: {
            required: string[];
            guide: string;
            example: {
                op: string;
                title: string;
                at: number;
                actor: string;
                intent: string;
                choice: string;
                stakes: string;
                start: string;
                steps: ({
                    actor: string;
                    action: string;
                    say?: undefined;
                } | {
                    actor: string;
                    say: string;
                    action?: undefined;
                })[];
                end: string;
            };
        } | undefined;
        acceptsItem?: boolean | undefined;
        aliases: {
            'changes.title'?: string | undefined;
            title: string;
        } | undefined;
        required?: undefined;
        optional?: undefined;
        op: string;
    } | {
        example?: Change | undefined;
        short?: {
            required: string[];
            guide: string;
            example: {
                op: string;
                title: string;
                at: number;
                actor: string;
                intent: string;
                choice: string;
                stakes: string;
                start: string;
                steps: ({
                    actor: string;
                    action: string;
                    say?: undefined;
                } | {
                    actor: string;
                    say: string;
                    action?: undefined;
                })[];
                end: string;
            };
        } | undefined;
        acceptsItem?: boolean | undefined;
        aliases: {
            'changes.title'?: string | undefined;
            title: string;
        } | undefined;
        required: string[];
        optional: string[];
        op: string;
    })[] | undefined;
    id: string;
    nodes: string[] | undefined;
    resources: readonly Record<string, string | number | boolean | undefined>[] | undefined;
    guide?: undefined;
})[];
export {};
