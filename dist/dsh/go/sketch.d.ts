import type { z } from 'zod';
import { sketchInput } from '../../application/sketch.js';
import { type Screen, type Page, type Flow } from './ui.js';
type Node = z.infer<typeof sketchInput>['nodes'][number];
type Draft = {
    kind: 'sketch';
    nodes: Node[];
    step?: 'edit' | 'actor' | 'strength' | 'link';
    pending?: Partial<Node>;
};
type Result = {
    kind: 'report';
    source: string;
    task: string;
    path?: number;
    frame?: number;
};
export type SketchPage = Draft | Result;
export type SketchCommand = {
    op: 'sketch';
} & ({
    step: 'add';
    draft: Draft;
} | {
    step: 'save';
    nodes: Node[];
    source: string;
} | {
    step: 'pick';
    source: string;
    task: string;
    attempt: string;
    path: number;
});
export declare function sketchView(s: Screen, page: Extract<Page, SketchPage>): import("./ui.js").Node;
export declare function sketchAction(f: Flow, cmd: SketchCommand): import("./ui.js").Effect;
export {};
