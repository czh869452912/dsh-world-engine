type Row = Record<string, unknown>;
export declare function titleAliases(op: string): {
    'changes.title'?: string | undefined;
    title: string;
} | undefined;
export declare function normalizeTitles(rows: Row[], scope?: string): Row[];
export {};
