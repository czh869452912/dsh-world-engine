import { type Scenario, type Work } from '../engine/index.js';
export declare const days: string[];
export declare const hero = "\u6C88\u6F84";
export interface HarborOptions {
    returned?: boolean;
    informed?: boolean;
    away?: boolean;
}
export declare function harbor(closed: boolean, options?: HarborOptions): Scenario;
export declare function edition(scenario: Scenario, found: boolean): Work;
export declare function preview(day: number, closed: boolean, author: boolean, options?: HarborOptions): {
    result?: string | undefined;
    day: number;
    events: {
        causes: string[];
        informedBy: string[];
        title: string;
        detail: string;
        track: string;
        origin?: string;
        offstage?: boolean;
        relation?: [string, string, string];
        id: string;
        at: number;
    }[];
    clues: {
        title: string;
        state: string;
        anchors: string[];
        overdue: boolean;
    }[];
};
/** Extend new authoring projects only. Existing manuscripts and the offline
 * comparison fixture keep their original timelines. */
export declare function livingHarbor(): Scenario;
