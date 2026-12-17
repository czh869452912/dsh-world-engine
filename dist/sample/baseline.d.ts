import { type Scenario } from '../engine/world.js';
export declare const days: string[];
export declare const hero = "\u6C88\u6F84";
export declare function harbor(closed: boolean): Scenario;
export declare const preview: (day: number, closed: boolean, author: boolean) => {
    day: number;
    events: {
        id: string;
        title: string;
        detail: string;
        track: string;
        at: number;
        relation: [string, string, string] | undefined;
        causes: string[];
    }[];
    clues: {
        title: string;
        state: string;
        anchors: string[];
    }[];
};
