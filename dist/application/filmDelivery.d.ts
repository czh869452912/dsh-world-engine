import type { Check, Command, Registry } from '../services/registry.js';
import type { Project } from '../project/model.js';
export declare function requestedFilm(objective: string): Check[];
export declare function bindDeliveries(checks: Check[], operations: Command[], project: Project, registry: Registry, objective?: string): void;
