import type { Context } from '@deepseek-ai/cordis';
export declare const name = "dsh-world-engine";
export declare const inject: string[];
export declare function apply(ctx: Context, config?: {
    disabledDomains?: string[];
    legacyTools?: boolean;
    host?: boolean;
    sessions?: boolean;
    database?: string;
    book?: string;
    viewer?: string;
}): Promise<void>;
