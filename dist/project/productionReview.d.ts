import type { View } from '../knowledge/graph.js';
import type { Project } from './model.js';
export declare function verifyProductionVersions(before: Project | undefined, after: Project): void;
export declare function productionIssues(v: View): {
    beat?: string;
    work?: string;
    unit?: string;
    reason: string;
}[];
export declare function retainOriginalEvidence(original: View, prior: Project, current: View): void;
export declare function reaffirmable(original: View, current: View): {
    work: string;
    unit: string;
    prior: string;
    basis: string;
    sources: {
        beat: string;
        version: string;
    }[];
}[];
