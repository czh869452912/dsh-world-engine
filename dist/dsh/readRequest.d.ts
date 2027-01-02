export declare function checkReadRequest(args: Record<string, unknown>, line?: string): "actor" | "observation" | "refs" | "offstage" | "passage" | "scene" | "threads" | "check" | "tasks" | "selected" | "script" | "lines" | "search" | "related" | "since" | "sketch" | "preflight" | "resume" | "focus" | "removal" | "consequences" | "compare" | "requestRefs" | "capabilities" | "home";
export declare function readWindow(offset?: number, limit?: number): {
    offset: number;
    limit: number;
};
