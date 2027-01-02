import { type WriterBinding } from './writer.js';
import type { Context } from '@deepseek-ai/cordis';
export declare const name = "@czh869452912/dsh-world-engine";
export declare const inject: string[];
export declare function apply(ctx: Context, config?: {
    disabledDomains?: string[];
    legacyTools?: boolean;
    host?: boolean;
    sessions?: boolean;
    database?: string;
    book?: string;
    viewer?: string;
    viewpoint?: boolean;
    offstageRole?: boolean;
    writer?: WriterBinding;
}): Promise<void>;
