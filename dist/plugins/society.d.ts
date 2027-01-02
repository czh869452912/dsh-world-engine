import { type Project } from '../project/model.js';
import { type Domain, type SimulationInput } from '../services/registry.js';
export declare function memberships(p: Project): {
    id: string;
    purpose: string;
    members: {
        at: number;
        actor: string;
        until: number;
        role: string;
    }[];
}[];
export declare function socialReactions(p: Project): Map<string, {
    via: string;
    key: string;
    channel: string;
    delay: number;
    to: string[];
    trust: {
        person: string;
        min: number;
    } | undefined;
    cite?: boolean | undefined;
    kind: "forward";
} | {
    key: string;
    via: string;
    source: string;
    reward: number;
    penalty: number;
    distinctCitations?: boolean | undefined;
    kind: "verify";
}>;
export declare const society: Domain;
export declare function mandate(p: SimulationInput, faction: string, actor: string, at: number, until: number): {
    at: number;
    actor: string;
    until: number;
    role: string;
};
