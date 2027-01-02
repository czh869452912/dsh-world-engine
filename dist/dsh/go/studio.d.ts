import { previewWriting } from '../../application/authorization.js';
import type { Work } from '../../project/model.js';
import { type Target } from './journal.js';
import { type Effect, type Flow, type Page, type Screen } from './ui.js';
type Writing = Parameters<typeof previewWriting>[2];
export type Scene = {
    work: string;
    unit: string;
};
export type StudioPage = {
    kind: 'studio';
    draft?: Target;
} & ({
    step: 'library';
} | {
    step: 'work';
    work: string;
    remaining?: boolean;
} | ({
    step: 'scene' | 'uses' | 'plan' | 'sources' | 'brief' | 'raw';
} & Scene));
export type StudioCommand = {
    op: 'studio';
    target: Writing;
    token: string;
    allow: boolean;
};
export declare const mediaNames: Record<string, string>;
export declare const medium: (w: Work) => string;
export declare const materialLabels: {
    scene: string;
    instructions: string;
    format: string;
    at: string;
    tellingAt: string;
    pov: string;
    entry: string;
    visible: string;
    view: string;
    perceptions: string;
    prompts: string;
    index: string;
    verbatim: string;
    spokenBy: string;
    reports: string;
    via: string;
    believes: string;
    note: string;
    detail: string;
    goal: string;
    stop: string;
    direction: string;
    spec: string;
    style: string;
    guide: string;
    examples: string;
    avoid: string;
    voice: string;
    seconds: string;
    fps: string;
    speech: string;
    keyPoses: string;
    covers: string;
    requires: string;
    unit: string;
    beats: string;
    beat: string;
    step: string;
    facet: string;
    picks: string;
    show: string;
    id: string;
    source: string;
    version: string;
};
export declare function studioView(s: Screen, p: Extract<Page, {
    kind: 'studio';
}>): import("./ui.js").Node;
export declare function studioAction(f: Flow, c: StudioCommand): Effect;
export {};
