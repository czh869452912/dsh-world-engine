import { GitRepository } from './gitRepository.js';
import type { Library } from './store.js';
export declare function branchLink(url: string, repository: string, branch: string): string;
export declare function parseBranchLink(input: string): {
    url: string;
    repository: string;
    branch: string;
};
type Receipt = {
    token: string;
    repo: GitRepository;
    url: string;
    branch: string;
    commit: string;
    expires: number;
    discard: () => void;
};
export type PreviewKey = {
    session: string;
    token: string;
};
export declare class BranchPreviews {
    private receipts;
    private loading;
    private closed;
    receive(db: Library, root: string, session: string, input: string, validate: () => void): Promise<{
        branch: string;
        commit: string;
        link: string;
        pushed: boolean;
        integrated: boolean | "" | undefined;
        repository: string;
        token: `${string}-${string}-${string}-${string}-${string}`;
    }>;
    current(session: string, repository: string, branch: string, tip: string): Receipt | undefined;
    get(key: PreviewKey, repository: string, branch: string, tip: string): Receipt;
    cancel(session: string, token: string): void;
    close(): void;
}
export declare function installBranch(root: string, receipt: Receipt, local: string, commit: string): void;
export declare function syncBranch(db: Library, repo: GitRepository, url: string, branch: string, validate: () => void, push?: string, linked?: boolean): Promise<{
    branch: string;
    commit: string;
    link: string;
    pushed: boolean;
    integrated: boolean | "" | undefined;
}>;
export {};
