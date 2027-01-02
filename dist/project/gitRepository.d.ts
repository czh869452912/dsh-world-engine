import { z } from 'zod';
export declare const repositoryId: z.ZodString;
export declare const oid: z.ZodString;
export declare const branchName: z.ZodEffects<z.ZodString, string, string>;
export declare const branchRef: z.ZodEffects<z.ZodString, string, string>;
export type Branch = {
    name: string;
    commit: string;
};
export declare const safeEnv: () => {
    GIT_CONFIG_NOSYSTEM: string;
    GIT_CONFIG_GLOBAL: string;
    GIT_TERMINAL_PROMPT: string;
    GIT_NO_REPLACE_OBJECTS: string;
    GIT_NO_LAZY_FETCH: string;
    GIT_AUTHOR_NAME: string;
    GIT_AUTHOR_EMAIL: string;
    GIT_COMMITTER_NAME: string;
    GIT_COMMITTER_EMAIL: string;
    TZ?: string;
};
export declare class GitRepository {
    readonly id: string;
    readonly directory: string;
    constructor(root: string, id: string, create?: boolean);
    static list(root: string): string[];
    private run;
    private text;
    branches(): Branch[];
    tip(name: string): string | undefined;
    history(commit: string, offset?: number): {
        rows: {
            commit: string;
            time: number | undefined;
            message: string;
        }[];
        nextOffset: number | null;
    };
    common(a: string, b: string): string;
    ancestor(a: string, b: string): boolean;
    blob(commit: string, name: string, limit?: number): Buffer<ArrayBufferLike>;
    commit(files: Map<string, Buffer>, parents: string[], message: string): string;
    installBranch(preview: GitRepository, source: string, tip: string, local: string, commit: string): void;
    track(branch: string, next: string, expected?: string): void;
    update(branch: string, next: string, expected?: string): void;
}
