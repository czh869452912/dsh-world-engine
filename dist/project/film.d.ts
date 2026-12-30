import type { Blocks } from '../services/outputs.js';
export declare function duration(value: number): number;
export declare function shotRanges(rows: Readonly<Blocks>, fps?: number): {
    from?: number | undefined;
    to?: number | undefined;
    start: number;
    end: number;
}[];
export declare function lineLabel(person: {
    speaker: string;
    cue?: string;
}): string;
export declare function filmMarkdown(rows: Readonly<Blocks>, fps?: number, plain?: boolean): string;
