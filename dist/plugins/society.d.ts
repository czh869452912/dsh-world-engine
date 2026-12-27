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
export declare const society: Domain;
export declare function mandate(p: SimulationInput, faction: string, actor: string, at: number, until: number): {
    at: number;
    actor: string;
    until: number;
    role: string;
};
