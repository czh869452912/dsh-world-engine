/** Proposed exchange contract. Media lives outside the event log. */
export type Ref = {
    world: string;
    branch: string;
    revision: string;
    kind: 'world' | 'rule' | 'entity' | 'place' | 'relation' | 'event' | 'thread' | 'clue' | 'scene' | 'passage' | 'adaptation' | 'asset' | 'claim' | 'chapter';
    id: string;
};
export interface MediaVersion {
    id: string;
    version: string;
    kind: 'image' | 'audio' | 'video' | 'model3d' | 'document' | 'other';
    mime: string;
    sha256: string;
    uri: string;
    provenance: {
        creator: string;
        license: string;
        sources: Ref[];
    };
}
export interface Attachment {
    target: Ref;
    media: Pick<MediaVersion, 'id' | 'version'>;
    role: string;
    audience: 'author' | 'production' | 'public';
    selector?: {
        type: 'time';
        startMs: number;
        endMs: number;
    } | {
        type: 'node';
        path: string;
    } | {
        type: 'region';
        xywh: [number, number, number, number];
    };
}
