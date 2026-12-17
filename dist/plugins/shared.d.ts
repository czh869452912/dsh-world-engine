export declare function put<T>(items: T[], item: T, key: (v: T) => string): void;
export declare const byId: (v: {
    id?: string;
}) => string;
export declare function removeById(list: {
    id?: string;
}[], id: string): void;
