import type { View } from './graph.js';
import type { Registry } from '../services/registry.js';
export declare const relatedLimit = 12288;
export declare function readRelated(view: View, args: unknown, stamp: {
    base: number;
    draft?: string;
}): {
    entities: {
        shortened?: string[] | undefined;
        profile?: {
            [k: string]: string | number | boolean;
        } | undefined;
        summary?: string | undefined;
        ref: string;
        name: string;
    }[];
    relations: {
        source?: string | undefined;
        passage?: string | undefined;
        excerpt?: string | undefined;
        hop?: number | undefined;
        via?: string | undefined;
        verify?: {
            fact: string;
            value: string | number | boolean;
            event: string;
            at: number;
        } | undefined;
        from: string;
        to: string;
        layer: "关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与";
        label: string;
        at: number;
        id: string | undefined;
        event: string | undefined;
        fact: string | undefined;
        membership: boolean | undefined;
    }[];
    nextOffset: number | null;
    withMentions?: number | undefined;
    mismatches?: number | undefined;
    warning?: string | undefined;
    directTotal?: number | undefined;
    followTotal?: number | undefined;
    note?: string | undefined;
    at: number;
    scope: string;
    mode: string;
    focus: {
        holder?: string | number | boolean | undefined;
        position?: string | number | boolean | undefined;
        ref: string;
        name: string;
    }[];
    total: number;
    base: number;
    draft?: string;
};
export declare function relationPreviews(view: View, focus: string[], at?: number): {
    ref: string;
    counts: Partial<Record<"object" | "character" | "faction" | "location" | "thread" | "lore", number>>;
    sample: {
        verify?: {
            fact: string;
            value: string | number | boolean;
            event: string;
            at: number;
        } | undefined;
        ref: string;
        direction: string;
        label: string;
        at: number;
        layer: "关系" | "任职" | "提及" | "信任" | "态度" | "位置" | "持有" | "参与";
    }[];
}[];
export declare function contextContacts(registry: Registry, view: View, focus: string[], at?: number): {};
export declare function unlinkedClues(view: View, edited: Set<string>, scenes: Set<string>, passages: Set<string>): {
    total: number;
    refs: string[];
    hint: string;
} | undefined;
