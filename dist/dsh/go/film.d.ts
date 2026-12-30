import type { Blocks } from '../../services/outputs.js';
import { type Unit, type Work } from '../../project/model.js';
import type { WriteEdit } from './write.js';
import { type Flow, type Page, type Screen } from './ui.js';
type Block = Blocks[number];
type Part = NonNullable<Block['part']>;
type Heading = Extract<Part, {
    type: 'heading';
}>;
type Setting = Heading['setting'];
type Line = 'action' | 'dialogue' | 'sound';
type Editor = {
    mode: 'head';
    setting?: Setting;
} | {
    mode: 'line';
    type: Line;
    index?: number;
} | {
    mode: 'cast';
    pos?: number;
};
type Display = {
    mode: 'select' | 'people';
} | {
    mode: 'covers';
    index: number;
};
type Change = {
    mode: 'remove';
    pos: number;
} | {
    mode: 'silent';
} | {
    mode: 'cover';
    index: number;
    pos: number;
    offset?: number;
};
export type FilmPage = {
    step: 'film';
} & (Editor | Display);
export type FilmCommand = {
    step: 'film';
} & (Editor | Change);
export declare function filmTitle(b: Block, i: number): string;
export declare function filmOutput(work: Work, rows: Blocks): {
    shot: string;
    seconds: number | undefined;
    sound: string | undefined;
}[] | {
    place: string;
    lines: ({
        action: string;
        covers: number[] | undefined;
        sound?: undefined;
        speaker?: undefined;
        cue?: undefined;
        line?: undefined;
    } | {
        sound: string;
        covers: number[] | undefined;
        action?: undefined;
        speaker?: undefined;
        cue?: undefined;
        line?: undefined;
    } | {
        speaker: string;
        cue: string | undefined;
        line: string;
        covers: number[] | undefined;
        action?: undefined;
        sound?: undefined;
    })[];
    end: string;
    scene: string;
    silent: boolean;
    cast: string[];
    setting: "内景" | "外景" | "内外景";
    time: string;
};
export declare function filmControl(s: Screen, work: Work, edit: WriteEdit): import("./ui.js").Node;
export declare function filmTools(s: Screen, p: Page, edit: WriteEdit, work: Work, unit: Unit, i: number, title: string): import("./ui.js").Node;
export declare function filmView(s: Screen, p: Extract<Page, {
    kind: 'write';
    step: 'film';
}>, edit: WriteEdit, work: Work, unit: Unit): import("./ui.js").Node;
export declare function filmAction(f: Flow, c: FilmCommand, edit: WriteEdit, work: Work, unit: Unit): import("./ui.js").Effect;
export {};
