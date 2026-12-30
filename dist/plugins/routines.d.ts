import type { Domain } from '../services/registry.js';
import type { Outcome } from '../engine/index.js';
export declare function routineState(event: Outcome): "interrupted" | "missed" | "running" | "completed";
export declare const routines: Domain;
