import type { DatabaseSync } from 'node:sqlite';
import type { Library } from './store.js';
export type Subscription = {
    url: string;
    tip: string;
};
export declare class Subscriptions {
    private db;
    private sql;
    constructor(db: Library, sql: DatabaseSync);
    recent(): string[];
    status(session: string, book: string): Subscription | undefined;
    remember(book: string, link: Subscription, signature: string): void;
    disconnect(session: string, book: string, tip: string): {
        disconnected: boolean;
    };
    download(session: string, input: string): Promise<{
        file: Buffer<ArrayBufferLike>;
        link: {
            url: string;
            tip: string;
        };
    }>;
    check(session: string, book: string): Promise<{
        tip: string;
        changed: boolean;
    }>;
    publish(session: string, book: string, request: string, input: string, expected?: string, active?: () => void): Promise<{
        url: string;
        tip: string;
        unchanged: boolean;
    } | {
        url: string;
        tip: string;
        unchanged?: undefined;
    }>;
}
