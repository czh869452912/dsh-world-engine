import type { Check, Registry, Verdict } from '../services/registry.js';
import type { View } from '../knowledge/graph.js';
export declare const gateVersion = "world-checks/1";
export declare function compactChecks<T extends Verdict & {
    check: Check;
}>(items: T[], owner: {
    draft: string;
} | {
    request: string;
}): T[];
export declare function checkResults(view: View, checks: Check[], registry: Registry): (Verdict & {
    check: Check;
})[];
export declare function projectResults(view: View, registry: Registry): {
    gate: {
        id: string;
        title: string;
    };
    ok: boolean;
    reason?: string;
    check: Check;
}[];
export declare function trialChecks(view: View, checks: Check[] | undefined, registry: Registry): {
    taskChecks?: undefined;
} | {
    taskChecks: {
        ok: boolean;
        items: ({
            reason?: string | undefined;
            evidence?: string | undefined;
            state?: string | undefined;
            actual: number | boolean;
            index: number;
            kind: string;
            ok: boolean;
        } | {
            reason?: string | undefined;
            evidence?: string | undefined;
            state?: string | undefined;
            actual: string;
            index: number;
            kind: string;
            ok: boolean;
        } | {
            reason?: string | undefined;
            evidence?: string | undefined;
            state?: string | undefined;
            index: number;
            kind: string;
            ok: boolean;
        })[];
    };
};
export declare function requireProjectChecks(view: View, registry: Registry): void;
export declare function gateReceipt(view: View, checks: Check[]): {
    version: string;
    candidate: string;
    rules: string;
};
export declare function requireTaskChecks(view: View, checks: Check[], registry: Registry): void;
