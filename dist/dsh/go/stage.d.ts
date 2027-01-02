import { type Beat, type History, type HistoryStep } from '../../project/model.js';
import { type Flow, type Page, type Screen } from './ui.js';
type Step = HistoryStep;
type Facet = NonNullable<Step['facets']>[number];
type Scene = Extract<History, {
    kind: 'scene';
}> & {
    steps: Step[];
    present: string[];
};
export type StageEdit = {
    beat: Omit<Beat, 'history'> & {
        history: Scene;
    };
    original?: Beat;
};
declare const names: {
    act: string;
    heading: string;
    start: string;
    end: string;
    title: string;
    intent: string;
    choice: string;
    stakes: string;
    trigger: string;
};
type Key = keyof typeof names;
type At = {
    index: number;
};
type Entry = At & {
    kindOf: Step['kind'];
    actor?: string;
    source?: string;
    chunk?: number;
};
type Point = At & {
    pos: number;
    viewer?: string;
    via?: Facet['via'];
    scope?: Facet['scope'];
    chunk?: number;
};
type Form = {
    step: 'meta';
    key: Key;
    chunk?: number;
} | {
    step: 'new';
} | {
    step: 'setting';
} | ({
    step: 'write';
} & Entry) | ({
    step: 'word';
} & Point);
export type StagePage = {
    kind: 'stage';
} & (Form | {
    step: 'main' | 'details' | 'present' | 'threads' | 'place' | 'sources' | 'review' | 'steps';
} | (At & {
    step: 'item' | 'facet' | 'type' | 'links';
}) | (Entry & {
    step: 'actor' | 'source';
}) | (Point & {
    step: 'sense';
}) | (At & {
    step: 'link';
    ref: string;
}));
export type StageCommand = {
    op: 'stage';
} & (Form | {
    step: 'open';
    beat: string;
    event?: never;
} | {
    step: 'open';
    event: string;
    beat?: never;
} | {
    step: 'present' | 'threads' | 'place' | 'sources';
    id: string;
} | (At & {
    step: 'delete' | 'up' | 'down' | 'pin';
}) | (At & {
    step: 'link';
    ref: string;
    remove?: boolean;
}) | (At & {
    step: 'remove';
    pos: number;
}) | (Point & {
    step: 'verbatim';
    markSpeaker?: true;
}) | {
    step: 'save';
    draft: boolean;
});
export declare function stageView(s: Screen, p: Extract<Page, {
    kind: 'stage';
}>): import("./ui.js").Node;
export declare function stageAction(f: Flow, c: StageCommand): import("./ui.js").Effect;
export {};
