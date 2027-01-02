import { GitRepository } from './gitRepository.js';
export declare function destination(input: string): {
    url: string;
    remote: string;
    protocol: string;
};
export declare function withTransport<T>(input: string, run: (git: GitTransport) => Promise<T>, local?: GitRepository): Promise<T>;
declare class GitTransport {
    readonly repo: GitRepository;
    private target;
    private auth;
    private local?;
    constructor(repo: GitRepository, target: ReturnType<typeof destination>, auth: string[], local?: GitRepository | undefined);
    private git;
    tip(branch: string): Promise<string | undefined>;
    fetch(commit: string): Promise<void>;
    push(branch: string, commit: string, parent?: string): Promise<void>;
}
export {};
