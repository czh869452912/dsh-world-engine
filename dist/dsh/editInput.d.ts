import type { Project } from '../project/model.js';
type Change = Record<string, unknown>;
export declare function scriptChanges(raw: Change[], project: Project): Change[];
export {};
