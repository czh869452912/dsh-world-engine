export declare const manifestPageSize = 20;
export declare function manifestId(entry: string | {
    id: string;
}): string;
export declare function manifestIssueLimit(count: number): 12 | 20;
export declare function manifestKey(kind: string): "refs" | "ids" | undefined;
