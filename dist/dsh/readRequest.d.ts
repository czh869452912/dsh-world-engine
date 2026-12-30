export declare function checkReadRequest(args: Record<string, unknown>, line?: string): "actor" | "observation" | "refs" | "passage" | "scene" | "threads" | "check" | "tasks" | "selected" | "script" | "lines" | "search" | "related" | "since" | "sketch" | "preflight" | "resume" | "focus" | "removal" | "compare" | "requestRefs" | "capabilities" | "home";
export declare function readWindow(offset?: number, limit?: number): {
    offset: number;
    limit: number;
};
