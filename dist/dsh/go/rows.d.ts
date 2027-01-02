import type { Blocks } from '../../services/outputs.js';
import type { WriteEdit } from './write.js';
export declare function order(edit: WriteEdit, from: number, to?: number): void;
export declare function addRow(edit: WriteEdit, block: Blocks[number], position?: number): void;
