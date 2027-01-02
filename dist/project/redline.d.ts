export declare function redline(before: string, after: string): {
    kind: "same" | "add" | "remove";
    text: string;
}[];
