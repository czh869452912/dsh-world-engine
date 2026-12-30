import { type Project } from '../project/model.js';
import type { Registry } from '../services/registry.js';
export declare function editGuide(p: Project, registry: Registry, ref: string, state?: string): {
    mode: string;
    note: string;
} | {
    note?: string | undefined;
    mode: "replace" | "patch";
    target: {
        op: string;
    };
    fields: Partial<Record<"at" | "state" | "title" | "summary", string>>;
};
