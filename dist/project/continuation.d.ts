export type Split = 'continue' | 'new' | 'natural';
export declare function writingRequest({ book, base, through, count, split, work, isolated, direction }: {
    book: string;
    base: number;
    through: number;
    count: number;
    split?: Split;
    work?: string;
    isolated?: boolean;
    direction?: string;
}): string;
