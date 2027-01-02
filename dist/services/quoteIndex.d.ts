type Citation = {
    version: string;
    locator: string;
    quote?: string;
};
export declare function lineRange(locator: string): {
    from: number;
    to: number;
} | undefined;
export declare function decodeText(bytes: Uint8Array): {
    text: string;
    version: string;
};
export declare function quoteIndex(bytes: Uint8Array): {
    version: string;
    lines: number;
    check(citation: Citation): "verified" | "version-mismatch" | "invalid-locator" | "missing-quote" | "quote-mismatch";
};
export {};
