import { type Project } from '../project/model.js';
import { type Domain } from '../services/registry.js';
export declare function memberships(p: Project): {
    id: string;
    purpose: string;
    members: {
        at: number;
        until: number;
        actor: string;
        role: string;
    }[];
}[];
export declare const society: Domain;
export declare function mandate(p: Project, faction: string, actor: string, at: number, until: number): {
    at: number;
    until: number;
    actor: string;
    role: string;
};
