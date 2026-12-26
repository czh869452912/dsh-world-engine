import type { View } from '../knowledge/graph.js';
import type { Project, StoryAnchor } from './model.js';
export type AnchorState = 'dormant' | 'pending' | 'met' | 'violated' | 'unknown';
export declare function assessAnchors(view: Pick<View, 'project' | 'events' | 'through'>, at?: number): {
    remaining?: number | undefined;
    id: string;
    title: string;
    strength: "locked" | "guided" | "preferred" | "exploratory";
    state: AnchorState;
    end: number;
    evidence: string | undefined;
    when: number | undefined;
    blocked: boolean;
}[];
export declare function changedLocks(before: Project | undefined, after: Project): {
    id: string;
    title: string;
    origin: "source" | "author" | "suggestion";
    strength: "locked" | "guided" | "preferred" | "exploratory";
    condition: {
        from: number;
        kind: "event";
        before: number;
        actor?: string | undefined;
        sets?: Record<string, string | number | boolean> | undefined;
        event?: string | undefined;
        forbid?: boolean | undefined;
    } | {
        key: string;
        at: number;
        kind: "fact";
        equals: string | number | boolean;
    } | {
        key: string;
        at: number;
        actor: string;
        kind: "belief";
        equals: string | number | boolean;
    };
    after?: string | undefined;
    tracks?: string[] | undefined;
}[];
export declare const conditionLabel: (a: StoryAnchor) => string;
