import type { Project } from './model.js';
import type { Blocks } from '../services/outputs.js';
export type ProductionChange = {
    kind: 'beat' | 'decision' | 'work' | 'unit' | 'use' | 'report';
    work?: string;
    unit?: string;
    scene?: string;
    position?: number;
    beat?: string;
    step?: string;
    facet?: string;
    title?: string;
    row?: number;
    page?: string;
    shot?: string;
    quote?: string;
    location?: {
        state: 'same' | 'moved' | 'missing' | 'multiple';
        useIndex?: number;
        position?: number;
        unit?: string;
        page?: string;
        row?: number;
        shot?: string;
    };
    removal?: 'plan' | 'result' | 'unbind';
    publication?: 'publish' | 'withdraw' | 'draft';
    from?: number;
    to?: number;
    before?: string;
    after?: string;
};
export declare const lostDisclosure: (row: ProductionChange) => boolean;
type Block = Blocks[number];
export declare const blockChanges: (a: Block, b: Block) => [string, (b: Block) => unknown][];
export declare function moves<T extends {
    id: string;
}>(a: T[], b: T[]): Map<string, {
    from: number;
    to: number;
}>;
export declare function productionChanges(a: Project, b: Project): ProductionChange[];
export {};
