export declare function screenPage<T>(rows: T[], offset: number): {
    items: T[];
    page: {
        next?: number | undefined;
        previous?: number | undefined;
        offset: number;
        size: number;
        total: number;
    };
};
export declare function readPage<T extends Record<string, unknown[]>>(sections: T, offset?: number, limit?: number): {
    data: { [K in keyof T]: T[K][number][]; };
    page: {
        nextOffset?: number | undefined;
        offset?: number | undefined;
        omitted?: number | undefined;
        parts?: {
            section: string;
            row: number;
            part: number;
            count: number;
            text: string;
        }[] | undefined;
        assemble?: string | undefined;
    };
};
