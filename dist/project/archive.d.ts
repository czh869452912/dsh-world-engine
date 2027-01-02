import { z } from 'zod';
import { type Project } from './model.js';
declare const header: z.ZodObject<{
    records: z.ZodNumber;
    exportedAt: z.ZodString;
    title: z.ZodString;
    root: z.ZodString;
    active: z.ZodString;
    start: z.ZodOptional<z.ZodString>;
    settings: z.ZodOptional<z.ZodObject<{
        offstage: z.ZodOptional<z.ZodBoolean>;
        complete: z.ZodOptional<z.ZodBoolean>;
        follow: z.ZodBoolean;
        perspective: z.ZodEnum<["character", "external", "narrator", "global"]>;
        actor: z.ZodOptional<z.ZodString>;
        primary: z.ZodOptional<z.ZodString>;
        views: z.ZodOptional<z.ZodArray<z.ZodObject<{
            work: z.ZodString;
            title: z.ZodOptional<z.ZodString>;
            perspective: z.ZodEnum<["character", "external", "narrator", "global"]>;
            actor: z.ZodOptional<z.ZodString>;
            isolated: z.ZodOptional<z.ZodBoolean>;
            paused: z.ZodOptional<z.ZodBoolean>;
            includeSide: z.ZodOptional<z.ZodBoolean>;
            voice: z.ZodOptional<z.ZodString>;
            references: z.ZodOptional<z.ZodArray<z.ZodObject<{
                ref: z.ZodString;
                field: z.ZodOptional<z.ZodString>;
                related: z.ZodOptional<z.ZodLiteral<true>>;
                from: z.ZodNumber;
                until: z.ZodOptional<z.ZodNumber>;
                stamp: z.ZodOptional<z.ZodString>;
            }, "strict", z.ZodTypeAny, {
                from: number;
                ref: string;
                until?: number | undefined;
                field?: string | undefined;
                stamp?: string | undefined;
                related?: true | undefined;
            }, {
                from: number;
                ref: string;
                until?: number | undefined;
                field?: string | undefined;
                stamp?: string | undefined;
                related?: true | undefined;
            }>, "many">>;
            range: z.ZodOptional<z.ZodLiteral<"new">>;
            since: z.ZodOptional<z.ZodNumber>;
        }, "strict", z.ZodTypeAny, {
            work: string;
            perspective: "character" | "narrator" | "external" | "global";
            actor?: string | undefined;
            paused?: boolean | undefined;
            title?: string | undefined;
            voice?: string | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            references?: {
                from: number;
                ref: string;
                until?: number | undefined;
                field?: string | undefined;
                stamp?: string | undefined;
                related?: true | undefined;
            }[] | undefined;
            range?: "new" | undefined;
            since?: number | undefined;
        }, {
            work: string;
            perspective: "character" | "narrator" | "external" | "global";
            actor?: string | undefined;
            paused?: boolean | undefined;
            title?: string | undefined;
            voice?: string | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            references?: {
                from: number;
                ref: string;
                until?: number | undefined;
                field?: string | undefined;
                stamp?: string | undefined;
                related?: true | undefined;
            }[] | undefined;
            range?: "new" | undefined;
            since?: number | undefined;
        }>, "many">>;
    }, "strict", z.ZodTypeAny, {
        follow: boolean;
        perspective: "character" | "narrator" | "external" | "global";
        actor?: string | undefined;
        offstage?: boolean | undefined;
        complete?: boolean | undefined;
        primary?: string | undefined;
        views?: {
            work: string;
            perspective: "character" | "narrator" | "external" | "global";
            actor?: string | undefined;
            paused?: boolean | undefined;
            title?: string | undefined;
            voice?: string | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            references?: {
                from: number;
                ref: string;
                until?: number | undefined;
                field?: string | undefined;
                stamp?: string | undefined;
                related?: true | undefined;
            }[] | undefined;
            range?: "new" | undefined;
            since?: number | undefined;
        }[] | undefined;
    }, {
        follow: boolean;
        perspective: "character" | "narrator" | "external" | "global";
        actor?: string | undefined;
        offstage?: boolean | undefined;
        complete?: boolean | undefined;
        primary?: string | undefined;
        views?: {
            work: string;
            perspective: "character" | "narrator" | "external" | "global";
            actor?: string | undefined;
            paused?: boolean | undefined;
            title?: string | undefined;
            voice?: string | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            references?: {
                from: number;
                ref: string;
                until?: number | undefined;
                field?: string | undefined;
                stamp?: string | undefined;
                related?: true | undefined;
            }[] | undefined;
            range?: "new" | undefined;
            since?: number | undefined;
        }[] | undefined;
    }>>;
    branches: z.ZodArray<z.ZodObject<{
        book: z.ZodString;
        name: z.ZodString;
        origin: z.ZodObject<{
            kind: z.ZodEnum<["fork", "trial", "meeting", "parallel"]>;
            parents: z.ZodArray<z.ZodString, "many">;
            draft: z.ZodOptional<z.ZodString>;
            path: z.ZodOptional<z.ZodString>;
            anchors: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
            note: z.ZodOptional<z.ZodString>;
            transfer: z.ZodOptional<z.ZodObject<{
                actor: z.ZodString;
                alias: z.ZodString;
                recipient: z.ZodString;
                memories: z.ZodArray<z.ZodNumber, "many">;
                facts: z.ZodArray<z.ZodObject<{
                    key: z.ZodString;
                    choice: z.ZodEnum<["local", "incoming"]>;
                }, "strict", z.ZodTypeAny, {
                    key: string;
                    choice: "local" | "incoming";
                }, {
                    key: string;
                    choice: "local" | "incoming";
                }>, "many">;
            }, "strict", z.ZodTypeAny, {
                actor: string;
                facts: {
                    key: string;
                    choice: "local" | "incoming";
                }[];
                recipient: string;
                alias: string;
                memories: number[];
            }, {
                actor: string;
                facts: {
                    key: string;
                    choice: "local" | "incoming";
                }[];
                recipient: string;
                alias: string;
                memories: number[];
            }>>;
            event: z.ZodOptional<z.ZodString>;
        }, "strict", z.ZodTypeAny, {
            kind: "parallel" | "fork" | "trial" | "meeting";
            parents: string[];
            note?: string | undefined;
            path?: string | undefined;
            event?: string | undefined;
            draft?: string | undefined;
            anchors?: string[] | undefined;
            transfer?: {
                actor: string;
                facts: {
                    key: string;
                    choice: "local" | "incoming";
                }[];
                recipient: string;
                alias: string;
                memories: number[];
            } | undefined;
        }, {
            kind: "parallel" | "fork" | "trial" | "meeting";
            parents: string[];
            note?: string | undefined;
            path?: string | undefined;
            event?: string | undefined;
            draft?: string | undefined;
            anchors?: string[] | undefined;
            transfer?: {
                actor: string;
                facts: {
                    key: string;
                    choice: "local" | "incoming";
                }[];
                recipient: string;
                alias: string;
                memories: number[];
            } | undefined;
        }>;
        settings: z.ZodOptional<z.ZodObject<{
            offstage: z.ZodOptional<z.ZodBoolean>;
            complete: z.ZodOptional<z.ZodBoolean>;
            follow: z.ZodBoolean;
            perspective: z.ZodEnum<["character", "external", "narrator", "global"]>;
            actor: z.ZodOptional<z.ZodString>;
            primary: z.ZodOptional<z.ZodString>;
            views: z.ZodOptional<z.ZodArray<z.ZodObject<{
                work: z.ZodString;
                title: z.ZodOptional<z.ZodString>;
                perspective: z.ZodEnum<["character", "external", "narrator", "global"]>;
                actor: z.ZodOptional<z.ZodString>;
                isolated: z.ZodOptional<z.ZodBoolean>;
                paused: z.ZodOptional<z.ZodBoolean>;
                includeSide: z.ZodOptional<z.ZodBoolean>;
                voice: z.ZodOptional<z.ZodString>;
                references: z.ZodOptional<z.ZodArray<z.ZodObject<{
                    ref: z.ZodString;
                    field: z.ZodOptional<z.ZodString>;
                    related: z.ZodOptional<z.ZodLiteral<true>>;
                    from: z.ZodNumber;
                    until: z.ZodOptional<z.ZodNumber>;
                    stamp: z.ZodOptional<z.ZodString>;
                }, "strict", z.ZodTypeAny, {
                    from: number;
                    ref: string;
                    until?: number | undefined;
                    field?: string | undefined;
                    stamp?: string | undefined;
                    related?: true | undefined;
                }, {
                    from: number;
                    ref: string;
                    until?: number | undefined;
                    field?: string | undefined;
                    stamp?: string | undefined;
                    related?: true | undefined;
                }>, "many">>;
                range: z.ZodOptional<z.ZodLiteral<"new">>;
                since: z.ZodOptional<z.ZodNumber>;
            }, "strict", z.ZodTypeAny, {
                work: string;
                perspective: "character" | "narrator" | "external" | "global";
                actor?: string | undefined;
                paused?: boolean | undefined;
                title?: string | undefined;
                voice?: string | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                references?: {
                    from: number;
                    ref: string;
                    until?: number | undefined;
                    field?: string | undefined;
                    stamp?: string | undefined;
                    related?: true | undefined;
                }[] | undefined;
                range?: "new" | undefined;
                since?: number | undefined;
            }, {
                work: string;
                perspective: "character" | "narrator" | "external" | "global";
                actor?: string | undefined;
                paused?: boolean | undefined;
                title?: string | undefined;
                voice?: string | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                references?: {
                    from: number;
                    ref: string;
                    until?: number | undefined;
                    field?: string | undefined;
                    stamp?: string | undefined;
                    related?: true | undefined;
                }[] | undefined;
                range?: "new" | undefined;
                since?: number | undefined;
            }>, "many">>;
        }, "strict", z.ZodTypeAny, {
            follow: boolean;
            perspective: "character" | "narrator" | "external" | "global";
            actor?: string | undefined;
            offstage?: boolean | undefined;
            complete?: boolean | undefined;
            primary?: string | undefined;
            views?: {
                work: string;
                perspective: "character" | "narrator" | "external" | "global";
                actor?: string | undefined;
                paused?: boolean | undefined;
                title?: string | undefined;
                voice?: string | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                references?: {
                    from: number;
                    ref: string;
                    until?: number | undefined;
                    field?: string | undefined;
                    stamp?: string | undefined;
                    related?: true | undefined;
                }[] | undefined;
                range?: "new" | undefined;
                since?: number | undefined;
            }[] | undefined;
        }, {
            follow: boolean;
            perspective: "character" | "narrator" | "external" | "global";
            actor?: string | undefined;
            offstage?: boolean | undefined;
            complete?: boolean | undefined;
            primary?: string | undefined;
            views?: {
                work: string;
                perspective: "character" | "narrator" | "external" | "global";
                actor?: string | undefined;
                paused?: boolean | undefined;
                title?: string | undefined;
                voice?: string | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                references?: {
                    from: number;
                    ref: string;
                    until?: number | undefined;
                    field?: string | undefined;
                    stamp?: string | undefined;
                    related?: true | undefined;
                }[] | undefined;
                range?: "new" | undefined;
                since?: number | undefined;
            }[] | undefined;
        }>>;
    }, "strict", z.ZodTypeAny, {
        name: string;
        origin: {
            kind: "parallel" | "fork" | "trial" | "meeting";
            parents: string[];
            note?: string | undefined;
            path?: string | undefined;
            event?: string | undefined;
            draft?: string | undefined;
            anchors?: string[] | undefined;
            transfer?: {
                actor: string;
                facts: {
                    key: string;
                    choice: "local" | "incoming";
                }[];
                recipient: string;
                alias: string;
                memories: number[];
            } | undefined;
        };
        book: string;
        settings?: {
            follow: boolean;
            perspective: "character" | "narrator" | "external" | "global";
            actor?: string | undefined;
            offstage?: boolean | undefined;
            complete?: boolean | undefined;
            primary?: string | undefined;
            views?: {
                work: string;
                perspective: "character" | "narrator" | "external" | "global";
                actor?: string | undefined;
                paused?: boolean | undefined;
                title?: string | undefined;
                voice?: string | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                references?: {
                    from: number;
                    ref: string;
                    until?: number | undefined;
                    field?: string | undefined;
                    stamp?: string | undefined;
                    related?: true | undefined;
                }[] | undefined;
                range?: "new" | undefined;
                since?: number | undefined;
            }[] | undefined;
        } | undefined;
    }, {
        name: string;
        origin: {
            kind: "parallel" | "fork" | "trial" | "meeting";
            parents: string[];
            note?: string | undefined;
            path?: string | undefined;
            event?: string | undefined;
            draft?: string | undefined;
            anchors?: string[] | undefined;
            transfer?: {
                actor: string;
                facts: {
                    key: string;
                    choice: "local" | "incoming";
                }[];
                recipient: string;
                alias: string;
                memories: number[];
            } | undefined;
        };
        book: string;
        settings?: {
            follow: boolean;
            perspective: "character" | "narrator" | "external" | "global";
            actor?: string | undefined;
            offstage?: boolean | undefined;
            complete?: boolean | undefined;
            primary?: string | undefined;
            views?: {
                work: string;
                perspective: "character" | "narrator" | "external" | "global";
                actor?: string | undefined;
                paused?: boolean | undefined;
                title?: string | undefined;
                voice?: string | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                references?: {
                    from: number;
                    ref: string;
                    until?: number | undefined;
                    field?: string | undefined;
                    stamp?: string | undefined;
                    related?: true | undefined;
                }[] | undefined;
                range?: "new" | undefined;
                since?: number | undefined;
            }[] | undefined;
        } | undefined;
    }>, "many">;
}, "strict", z.ZodTypeAny, {
    active: string;
    title: string;
    records: number;
    exportedAt: string;
    root: string;
    branches: {
        name: string;
        origin: {
            kind: "parallel" | "fork" | "trial" | "meeting";
            parents: string[];
            note?: string | undefined;
            path?: string | undefined;
            event?: string | undefined;
            draft?: string | undefined;
            anchors?: string[] | undefined;
            transfer?: {
                actor: string;
                facts: {
                    key: string;
                    choice: "local" | "incoming";
                }[];
                recipient: string;
                alias: string;
                memories: number[];
            } | undefined;
        };
        book: string;
        settings?: {
            follow: boolean;
            perspective: "character" | "narrator" | "external" | "global";
            actor?: string | undefined;
            offstage?: boolean | undefined;
            complete?: boolean | undefined;
            primary?: string | undefined;
            views?: {
                work: string;
                perspective: "character" | "narrator" | "external" | "global";
                actor?: string | undefined;
                paused?: boolean | undefined;
                title?: string | undefined;
                voice?: string | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                references?: {
                    from: number;
                    ref: string;
                    until?: number | undefined;
                    field?: string | undefined;
                    stamp?: string | undefined;
                    related?: true | undefined;
                }[] | undefined;
                range?: "new" | undefined;
                since?: number | undefined;
            }[] | undefined;
        } | undefined;
    }[];
    start?: string | undefined;
    settings?: {
        follow: boolean;
        perspective: "character" | "narrator" | "external" | "global";
        actor?: string | undefined;
        offstage?: boolean | undefined;
        complete?: boolean | undefined;
        primary?: string | undefined;
        views?: {
            work: string;
            perspective: "character" | "narrator" | "external" | "global";
            actor?: string | undefined;
            paused?: boolean | undefined;
            title?: string | undefined;
            voice?: string | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            references?: {
                from: number;
                ref: string;
                until?: number | undefined;
                field?: string | undefined;
                stamp?: string | undefined;
                related?: true | undefined;
            }[] | undefined;
            range?: "new" | undefined;
            since?: number | undefined;
        }[] | undefined;
    } | undefined;
}, {
    active: string;
    title: string;
    records: number;
    exportedAt: string;
    root: string;
    branches: {
        name: string;
        origin: {
            kind: "parallel" | "fork" | "trial" | "meeting";
            parents: string[];
            note?: string | undefined;
            path?: string | undefined;
            event?: string | undefined;
            draft?: string | undefined;
            anchors?: string[] | undefined;
            transfer?: {
                actor: string;
                facts: {
                    key: string;
                    choice: "local" | "incoming";
                }[];
                recipient: string;
                alias: string;
                memories: number[];
            } | undefined;
        };
        book: string;
        settings?: {
            follow: boolean;
            perspective: "character" | "narrator" | "external" | "global";
            actor?: string | undefined;
            offstage?: boolean | undefined;
            complete?: boolean | undefined;
            primary?: string | undefined;
            views?: {
                work: string;
                perspective: "character" | "narrator" | "external" | "global";
                actor?: string | undefined;
                paused?: boolean | undefined;
                title?: string | undefined;
                voice?: string | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                references?: {
                    from: number;
                    ref: string;
                    until?: number | undefined;
                    field?: string | undefined;
                    stamp?: string | undefined;
                    related?: true | undefined;
                }[] | undefined;
                range?: "new" | undefined;
                since?: number | undefined;
            }[] | undefined;
        } | undefined;
    }[];
    start?: string | undefined;
    settings?: {
        follow: boolean;
        perspective: "character" | "narrator" | "external" | "global";
        actor?: string | undefined;
        offstage?: boolean | undefined;
        complete?: boolean | undefined;
        primary?: string | undefined;
        views?: {
            work: string;
            perspective: "character" | "narrator" | "external" | "global";
            actor?: string | undefined;
            paused?: boolean | undefined;
            title?: string | undefined;
            voice?: string | undefined;
            isolated?: boolean | undefined;
            includeSide?: boolean | undefined;
            references?: {
                from: number;
                ref: string;
                until?: number | undefined;
                field?: string | undefined;
                stamp?: string | undefined;
                related?: true | undefined;
            }[] | undefined;
            range?: "new" | undefined;
            since?: number | undefined;
        }[] | undefined;
    } | undefined;
}>;
export type ArchiveHeader = z.infer<typeof header>;
declare const row: z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
    type: z.ZodLiteral<"entry">;
    book: z.ZodString;
    request: z.ZodString;
    base: z.ZodNumber;
    created: z.ZodString;
    label: z.ZodString;
    status: z.ZodEnum<["accepted", "rejected", "pending"]>;
    project: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    replay: z.ZodString;
    note: z.ZodOptional<z.ZodString>;
}, "strict", z.ZodTypeAny, {
    status: "pending" | "rejected" | "accepted";
    type: "entry";
    label: string;
    base: number;
    request: string;
    project: Record<string, unknown>;
    book: string;
    created: string;
    replay: string;
    note?: string | undefined;
}, {
    status: "pending" | "rejected" | "accepted";
    type: "entry";
    label: string;
    base: number;
    request: string;
    project: Record<string, unknown>;
    book: string;
    created: string;
    replay: string;
    note?: string | undefined;
}>, z.ZodObject<{
    type: z.ZodLiteral<"step">;
    book: z.ZodString;
    task: z.ZodString;
    step: z.ZodNumber;
    base: z.ZodNumber;
    proposal: z.ZodNullable<z.ZodString>;
    own: z.ZodBoolean;
    data: z.ZodRecord<z.ZodString, z.ZodUnknown>;
}, "strict", z.ZodTypeAny, {
    type: "step";
    step: number;
    data: Record<string, unknown>;
    base: number;
    task: string;
    book: string;
    proposal: string | null;
    own: boolean;
}, {
    type: "step";
    step: number;
    data: Record<string, unknown>;
    base: number;
    task: string;
    book: string;
    proposal: string | null;
    own: boolean;
}>, z.ZodObject<{
    type: z.ZodLiteral<"media">;
    hash: z.ZodString;
    mime: z.ZodString;
    data: z.ZodString;
}, "strict", z.ZodTypeAny, {
    type: "media";
    data: string;
    mime: string;
    hash: string;
}, {
    type: "media";
    data: string;
    mime: string;
    hash: string;
}>, z.ZodObject<{
    type: z.ZodLiteral<"trace">;
    book: z.ZodString;
    source: z.ZodString;
    request: z.ZodNullable<z.ZodString>;
    base: z.ZodNullable<z.ZodNumber>;
    recorded: z.ZodString;
}, "strict", z.ZodTypeAny, {
    source: string;
    type: "trace";
    base: number | null;
    request: string | null;
    recorded: string;
    book: string;
}, {
    source: string;
    type: "trace";
    base: number | null;
    request: string | null;
    recorded: string;
    book: string;
}>, z.ZodObject<{
    type: z.ZodLiteral<"sample">;
    book: z.ZodString;
    data: z.ZodRecord<z.ZodString, z.ZodUnknown>;
}, "strict", z.ZodTypeAny, {
    type: "sample";
    data: Record<string, unknown>;
    book: string;
}, {
    type: "sample";
    data: Record<string, unknown>;
    book: string;
}>, z.ZodObject<{
    type: z.ZodLiteral<"sketch">;
    book: z.ZodString;
    task: z.ZodString;
    source: z.ZodString;
    plan: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    report: z.ZodNullable<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strict", z.ZodTypeAny, {
    source: string;
    type: "sketch";
    plan: Record<string, unknown>;
    task: string;
    report: Record<string, unknown> | null;
    book: string;
}, {
    source: string;
    type: "sketch";
    plan: Record<string, unknown>;
    task: string;
    report: Record<string, unknown> | null;
    book: string;
}>]>;
export type ArchiveRow = z.infer<typeof row>;
export declare class ArchiveMedia {
    private needed;
    private present;
    reference(project: Project): void;
    verify(hash: string, mime: string, bytes: Buffer): void;
    check(): void;
}
export declare function packArchive(info: Omit<ArchiveHeader, 'records' | 'exportedAt'>, rows: Iterable<unknown>): Buffer<ArrayBuffer>;
export declare function prepareArchive(info: Omit<ArchiveHeader, 'records' | 'exportedAt'>, rows: Iterable<unknown>): {
    signature: string;
    pack(): Buffer<ArrayBuffer>;
};
export declare function openArchive(file: Buffer): {
    info: {
        active: string;
        title: string;
        records: number;
        exportedAt: string;
        root: string;
        branches: {
            name: string;
            origin: {
                kind: "parallel" | "fork" | "trial" | "meeting";
                parents: string[];
                note?: string | undefined;
                path?: string | undefined;
                event?: string | undefined;
                draft?: string | undefined;
                anchors?: string[] | undefined;
                transfer?: {
                    actor: string;
                    facts: {
                        key: string;
                        choice: "local" | "incoming";
                    }[];
                    recipient: string;
                    alias: string;
                    memories: number[];
                } | undefined;
            };
            book: string;
            settings?: {
                follow: boolean;
                perspective: "character" | "narrator" | "external" | "global";
                actor?: string | undefined;
                offstage?: boolean | undefined;
                complete?: boolean | undefined;
                primary?: string | undefined;
                views?: {
                    work: string;
                    perspective: "character" | "narrator" | "external" | "global";
                    actor?: string | undefined;
                    paused?: boolean | undefined;
                    title?: string | undefined;
                    voice?: string | undefined;
                    isolated?: boolean | undefined;
                    includeSide?: boolean | undefined;
                    references?: {
                        from: number;
                        ref: string;
                        until?: number | undefined;
                        field?: string | undefined;
                        stamp?: string | undefined;
                        related?: true | undefined;
                    }[] | undefined;
                    range?: "new" | undefined;
                    since?: number | undefined;
                }[] | undefined;
            } | undefined;
        }[];
        start?: string | undefined;
        settings?: {
            follow: boolean;
            perspective: "character" | "narrator" | "external" | "global";
            actor?: string | undefined;
            offstage?: boolean | undefined;
            complete?: boolean | undefined;
            primary?: string | undefined;
            views?: {
                work: string;
                perspective: "character" | "narrator" | "external" | "global";
                actor?: string | undefined;
                paused?: boolean | undefined;
                title?: string | undefined;
                voice?: string | undefined;
                isolated?: boolean | undefined;
                includeSide?: boolean | undefined;
                references?: {
                    from: number;
                    ref: string;
                    until?: number | undefined;
                    field?: string | undefined;
                    stamp?: string | undefined;
                    related?: true | undefined;
                }[] | undefined;
                range?: "new" | undefined;
                since?: number | undefined;
            }[] | undefined;
        } | undefined;
    };
    rows: () => Generator<{
        status: "pending" | "rejected" | "accepted";
        type: "entry";
        label: string;
        base: number;
        request: string;
        project: Record<string, unknown>;
        book: string;
        created: string;
        replay: string;
        note?: string | undefined;
    } | {
        type: "step";
        step: number;
        data: Record<string, unknown>;
        base: number;
        task: string;
        book: string;
        proposal: string | null;
        own: boolean;
    } | {
        type: "media";
        data: string;
        mime: string;
        hash: string;
    } | {
        source: string;
        type: "trace";
        base: number | null;
        request: string | null;
        recorded: string;
        book: string;
    } | {
        type: "sample";
        data: Record<string, unknown>;
        book: string;
    } | {
        source: string;
        type: "sketch";
        plan: Record<string, unknown>;
        task: string;
        report: Record<string, unknown> | null;
        book: string;
    }, void, unknown>;
};
export declare function archiveSources(item: ArchiveRow): Generator<{
    source: string;
    version: string;
}, void, unknown>;
export declare function inspectArchive(file: Buffer): {
    media: number;
    settings: boolean;
    sources?: {
        source: string;
        version: string;
    }[] | undefined;
    moreSources?: boolean | undefined;
    title: string;
    exportedAt: string;
    world: string;
    branch: string;
    revision: number;
    entities: number;
    beats: number;
    works: number;
    passages: number;
    lines: number;
    accepted: number;
    pending: number;
    rejected: number;
    tasks: number;
    steps: number;
};
export {};
