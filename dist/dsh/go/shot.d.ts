import { type Unit, type Work } from '../../project/model.js';
import type { Blocks } from '../../services/outputs.js';
import type { WriteEdit } from './write.js';
import { type Flow, type Page, type Screen } from './ui.js';
declare const names: {
    camera: string;
    blocking: string;
    cut: string;
};
type Form = ({
    mode: 'new' | 'timing';
} | {
    mode: 'meta';
    key: keyof typeof names;
    chunk?: number;
} | {
    mode: 'pose' | 'line';
    pos: number;
    chunk?: number;
}) & {
    index: number;
};
type Shift = {
    mode: 'remove';
    index: number;
    pos: number;
    key: 'poses' | 'dialogue';
};
type Display = {
    mode: 'parameters' | 'poses' | 'dialogue';
    index: number;
};
export type ShotPage = {
    step: 'shot';
} & (Form | Display);
export type ShotCommand = {
    step: 'shot';
} & (Form | Shift);
export declare const shotLink: (s: Screen, label: string, p: Form | Display) => {
    icon?: string | undefined;
    label: string;
    action: import("./ui.js").Link;
};
export declare function shotOutput(work: Work, rows: Blocks): {
    shot: string;
    seconds: number | undefined;
    sound: string | undefined;
}[];
export declare function shotDetail(s: Screen, p: Page, rows: Blocks, i: number, unit: Unit): import("./ui.js").Block[];
export declare function shotView(s: Screen, p: Extract<Page, {
    kind: 'write';
    step: 'shot';
}>, edit: WriteEdit, work: Work, unit: Unit): import("./ui.js").Node;
export declare function shotAction(f: Flow, c: ShotCommand, edit: WriteEdit, work: Work, unit: Unit): import("./ui.js").Effect;
export {};
