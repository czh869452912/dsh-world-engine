export declare function checkReadRequest(args: Record<string, unknown>): "observation" | "refs" | "actor" | "scene" | "passage" | "threads" | "selected" | "script" | "lines" | "related" | "since" | "sketch" | "preflight" | "search" | "focus" | "removal" | "compare" | "capabilities" | "home";
export declare function readWindow(offset?: number, limit?: number): {
    offset: number;
    limit: number;
};
