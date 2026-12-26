import { type Project } from './model.js';
export type Asset = Project['assets'][number];
export declare const mediaTypes: {
    readonly 'image/jpeg': "image";
    readonly 'image/png': "image";
    readonly 'image/webp': "image";
    readonly 'audio/mpeg': "audio";
    readonly 'audio/wav': "audio";
    readonly 'audio/ogg': "audio";
    readonly 'video/mp4': "video";
    readonly 'video/webm': "video";
};
export declare const mediaLimit: number;
export declare const acceptMedia: string;
export declare function mediaMime(file: {
    type: string;
    name: string;
}): "image/jpeg" | "image/png" | "image/webp" | "audio/mpeg" | "audio/wav" | "audio/ogg" | "video/mp4" | "video/webm" | undefined;
export declare const localUri: RegExp;
export declare const assetTarget: (l: NonNullable<Asset["links"]>[number]) => string;
export declare function attachments(assets: Asset[], ref: string): {
    key: string;
    target: string;
    kind: "image" | "audio" | "video" | "model3d" | "other";
    credit: string;
    uri: string;
    name: string;
    links?: {
        id: string;
        kind: "object" | "person" | "thread" | "event" | "passage" | "chapter" | "other" | "character" | "faction" | "location" | "lore";
        version?: string | undefined;
    }[] | undefined;
    mediaId?: string | undefined;
    revision?: number | undefined;
}[];
