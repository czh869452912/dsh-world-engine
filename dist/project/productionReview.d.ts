import type { View } from '../knowledge/graph.js';
import type { Project } from './model.js';
export declare function verifyProductionVersions(before: Project | undefined, after: Project): void;
export declare const changedBasis = "\u5267\u672C\u3001\u7F16\u6392\u6216\u5B9E\u9645\u540E\u679C\u5DF2\u53D8\u5316\u3002\u6838\u5BF9\u539F\u7A3F\u540E\u7528 work.write \u786E\u8BA4\u6216\u6539\u5199\u3002";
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
