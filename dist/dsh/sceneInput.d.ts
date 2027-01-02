import type { Project } from '../project/model.js';
type Row = Record<string, unknown>;
export declare function expandScenes(changes: Row[], project: Project, scope?: string): Row[];
export {};
