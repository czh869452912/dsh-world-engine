import type { Outcome } from '../engine/index.js';
import type { Domain } from '../services/registry.js';
import type { Project } from '../project/model.js';
export declare function signals(events: Outcome[], at: number, project?: Project): {
    id: string;
    actor: string;
    basis: {
        source: string;
        via: string;
        delivered: number;
        index: number;
    };
    summary: string;
    state: string;
    answered: string | undefined;
    changes: {
        field: string;
        from: unknown;
        to: import("../engine/model.js").Value;
        simultaneous: boolean;
    }[];
    attitude: {
        person: string;
        aspects: import("../engine/model.js").Facts;
    } | undefined;
    last: {
        event: string;
        at: number;
        title: string;
    } | undefined;
}[];
export declare function highlights(events: Outcome[], at: number, since?: number, project?: Project): {
    actor: string;
    basis: {
        source: string;
        via: string;
        delivered: number;
        index: number;
    };
    summary: string;
    last: {
        event: string;
        at: number;
        title: string;
    } | undefined;
}[];
export declare const responses: Domain;
