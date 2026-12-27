import type { Project, Work, Unit } from './model.js';
import type { ScriptIndex } from './script.js';
export declare const removalModes: readonly ["plan", "unbind", "result"];
export type RemovalMode = (typeof removalModes)[number];
export declare const removalTitle: {
    plan: string;
    unbind: string;
    result: string;
};
export declare function unitRemoval(p: Project, w: Work, u: Unit, mode: RemovalMode, events: ScriptIndex['events']): {
    work: string;
    unit: string;
    mode: "plan" | "result" | "unbind";
    title: string;
    pages: number;
    blocks: number;
    uses: number;
    disclosed: number;
    requiredBy: string[];
    promises: string[];
    assets: string[];
    blocked: string | undefined;
};
