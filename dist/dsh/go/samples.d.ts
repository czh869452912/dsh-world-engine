import { previewSample } from '../../application/samples.js';
import type { Scene } from './studio.js';
import { type Flow, type Page, type Screen } from './ui.js';
type Target = Parameters<typeof previewSample>[2];
export type SamplesPage = {
    kind: 'samples';
} & ({
    step: 'library';
} | ({
    step: 'select';
} & Scene) | {
    step: 'history';
    scene: Scene;
    id?: string;
    details?: boolean;
} | {
    step: 'reference' | 'preview' | 'details';
    target: Target;
});
export type SamplesCommand = {
    op: 'samples';
    target: Target;
    token: string;
    input: boolean;
};
export declare function samplesView(s: Screen, p: Extract<Page, {
    kind: 'samples';
}>): import("./ui.js").Node;
export declare function samplesAction(f: Flow, c: SamplesCommand): import("./ui.js").Effect;
export {};
