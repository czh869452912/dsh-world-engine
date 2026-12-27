import type { evaluate } from './schema.js';
export declare function responseProblems(view: ReturnType<typeof evaluate>): {
    id: string;
    actor: string | undefined;
    source: string;
    issues: import("../engine/model.js").Issue[];
}[];
