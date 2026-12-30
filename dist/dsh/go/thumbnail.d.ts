import type { Desk } from './ui.js';
type Picture = {
    src: string;
    aspect: number;
};
export declare function thumbnail(db: Desk['db'], bytes: Uint8Array): Promise<Picture | undefined>;
export {};
