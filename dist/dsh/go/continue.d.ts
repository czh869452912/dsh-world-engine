import { type Split } from '../../project/continuation.js';
import { type Flow, type Screen } from './ui.js';
export type ContinuePage = {
    kind: 'continue';
    count?: number;
    split?: Split;
};
export type ContinueCommand = {
    op: 'continue';
    count: number;
    split: Split;
    work: string;
    isolated: boolean;
    through: number;
};
export declare function continueView(s: Screen, p: ContinuePage): import("./ui.js").Node;
export declare function continueAction(f: Flow, cmd: ContinueCommand): {
    insert: string;
    toast: string;
};
