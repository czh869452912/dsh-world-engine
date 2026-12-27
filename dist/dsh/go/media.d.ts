import { mediaTypes, type Asset } from '../../project/media.js';
import { type Desk, type Flow, type Screen, type Page } from './ui.js';
type Mime = keyof typeof mediaTypes;
export type MediaChoice = {
    step: 'pickMedia';
    ref: string;
    source: string;
    photo: boolean;
    previous?: {
        mediaId: string;
        kind: Asset['kind'];
        name: string;
    };
};
type Upload = MediaChoice & {
    token: string;
    name: string;
    mime: Mime;
    size: number;
};
type Location = {
    request: string;
    ref?: string;
};
export type MediaPage = {
    kind: 'media';
} & (({
    step: 'list';
} & Location) | ({
    step: 'detail';
    key: string;
} & Location) | ({
    step: 'image';
    key: string;
    picture: {
        src: string;
        aspect: number;
    };
} & Location) | {
    step: 'upload';
    upload: Upload;
});
export type MediaCommand = MediaChoice | {
    step: 'submitMedia';
    upload: Upload;
} | {
    step: 'saveMedia';
    request: string;
    key: string;
};
export type PreviewImage = {
    op: 'previewImage';
    request: string;
    key: string;
};
export declare function mediaPreview(s: Desk, cmd: PreviewImage): Promise<{
    src: string;
    aspect: number;
} | undefined>;
export declare function prepareMedia(s: Desk, choice: MediaChoice, bytes: Buffer, file: {
    name?: unknown;
    mediaType?: unknown;
}): {
    page: MediaPage;
    release: () => void;
};
export declare function submitMedia(f: Flow, u: Upload): import("./ui.js").Effect;
export declare function mediaCopy(f: Flow, request: string, key: string): {
    bytes: Buffer<ArrayBuffer>;
    extension: string;
};
export declare function mediaView(s: Screen, p: Extract<Page, {
    kind: 'media';
}>): import("./ui.js").Node;
export {};
