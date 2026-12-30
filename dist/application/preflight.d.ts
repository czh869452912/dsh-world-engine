import type { View } from '../knowledge/graph.js';
export declare const reviewTopics: readonly ["offstage", "relations", "effects"];
type Topic = (typeof reviewTopics)[number];
export type ReviewNotes = Partial<Record<Topic, string>>;
export type ReviewInput = ReviewNotes & {
    preflight?: string;
};
export declare function sceneReview(before: View, after: View, responses?: boolean): {
    from: number;
    to: number;
    events: number;
    offstage: number;
    progressed: number;
    idle: number;
    relations: number;
    untimed: number;
    effects: number;
    delivered: number;
    recordOnly: number;
    required: ("offstage" | "relations" | "effects")[];
    details: {
        evidence: {
            event: string;
            at: number;
            detail: string;
        }[];
        deliveries: {
            event: string;
            at: number;
            to: string;
            name: string;
            via: string;
        }[];
        recordOnly: string[];
        offstage: string[];
        progressed: string[];
        threads: {
            id: string;
            name: string;
            question: string | undefined;
            last: number | undefined;
            next: number | undefined;
            stakes: string | undefined;
        }[];
        outside: {
            id: string;
            name: string;
            lastSeen: number | undefined;
            goal: string;
        }[];
        moments: {
            id: string;
            at: number;
            actor?: string;
            title: string;
            status: string;
        }[];
        goals: {
            actor: string;
            id: string;
            at: number;
            until: number;
            name: string;
            target: string[];
        }[];
        signals: {
            actor: string;
            name: string;
            basis: {
                source: string;
                via: string;
                delivered: number;
                index: number;
            };
            summary: string;
        }[];
        promises: string[];
        untimed: {
            id: string;
            from: string;
            to: string;
            label: string;
            source: string;
            target: string;
        }[];
    };
} | undefined;
type Check = NonNullable<ReturnType<typeof sceneReview>>;
export declare const ticketFor: (book: string, task: string, base: number, step: number, check: Check) => string;
export declare function reviewNotes(check: Check, ticket: string, input?: ReviewInput): {
    error: string;
    notes?: undefined;
} | {
    notes: Partial<Record<"offstage" | "relations" | "effects", string>>;
    error?: undefined;
};
export declare const reviewGuide = "\u68C0\u67E5 details\u3002outside \u662F\u672B\u523B\u672A\u5728\u660E\u7EBF\u51FA\u573A\u7684\u4EBA\uFF0ClastSeen \u662F\u6700\u540E\u4E00\u6B21\u767B\u573A\uFF0C\u4E0D\u80FD\u636E\u6B64\u8BA4\u5B9A\u6709\u7A7A\u6216\u77E5\u60C5\u3002\u6838\u5BF9\u76EE\u6807\u3001\u672A\u56DE\u5E94\u6D88\u606F\u3001\u672A\u52A8\u6545\u4E8B\u7EBF\u548C\u53EF\u56DE\u6536\u4F0F\u7B14\u3002\u7528 world_read({draft,actor}) \u6838\u5BF9\u6240\u77E5\u4E0E\u673A\u4F1A\u3002\u5173\u7CFB\u6539\u53D8\u7528 relation.put \u7684\u65B0 id \u7ED1\u5B9A\u6210\u529F\u4E8B\u4EF6 event\uFF0C\u9759\u6001\u5173\u7CFB\u53EA\u7528\u4E8E\u521D\u59CB\u8BBE\u5B9A\u3002\u9010\u573A\u6838\u5BF9\u6CA1\u6709\u53D8\u5316\u4F9D\u636E\u7684 moments\uFF0C\u68C0\u67E5\u4E8B\u5B9E\u540E\u679C\u548C\u6D88\u606F\u9001\u8FBE\uFF0C\u5FC5\u8981\u65F6\u7528 event.put \u4FEE\u8BA2\u884C\u52A8\u5E76\u4FDD\u7559\u5176\u4ED6\u5B57\u6BB5\u3002\u9057\u6F0F\u5148 world_edit \u4FEE\u8BA2\u518D\u590D\u6838\u3002\u65E0\u4F9D\u636E\u4E0D\u8981\u51D1\u6570\uFF0Cworld_submit \u56DE\u4F20 preflight \u53CA required \u4E2D\u6BCF\u9879\u7EF4\u6301\u539F\u72B6\u7684\u5177\u4F53\u7406\u7531\uFF0Coffstage \u573A\u5916\u548C\u672A\u52A8\u7EBF\u3001relations \u5173\u7CFB\u3001effects \u4E8B\u5B9E\u4E0E\u6D88\u606F\u3002";
export {};
