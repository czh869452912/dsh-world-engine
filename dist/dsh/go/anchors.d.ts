import type { StoryAnchor } from '../../project/model.js';
import { type Page, type Screen, type Flow } from './ui.js';
declare const kinds: {
    event: string;
    actor: string;
    sets: string;
    fact: string;
    belief: string;
};
type Mode = keyof typeof kinds;
type Setup = {
    id?: string;
    mode?: Mode;
    actor?: string;
    event?: string;
    key?: string;
    value?: string | number | boolean;
    forbid?: boolean;
    strength?: StoryAnchor['strength'];
    after?: string;
    tracks?: string[];
};
export type AnchorsPage = {
    kind: 'anchors';
} & ({
    step: 'list';
} | {
    step: 'read';
    id: string;
} | {
    step: 'type' | 'actor' | 'event' | 'key' | 'value' | 'options' | 'strength' | 'after' | 'tracks' | 'write';
    setup: Setup;
});
export type AnchorsCommand = {
    op: 'anchors';
} & ({
    step: 'write';
    setup: Setup;
} | {
    step: 'remove';
    id: string;
});
export declare function anchorsView(s: Screen, p: Extract<Page, {
    kind: 'anchors';
}>): import("./ui.js").Node;
export declare function anchorsAction(f: Flow, c: AnchorsCommand): import("./ui.js").Effect;
export {};
