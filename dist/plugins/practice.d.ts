import type { View } from '../knowledge/graph.js';
import { type Domain } from '../services/registry.js';
type Transmission = {
    at: number;
    teacher: string;
    learner: string;
    code: string;
    event: string;
    demonstration: string;
    teacherSource: string;
};
export declare function practicesAt(v: View, at?: number): {
    id: string;
    at: number;
    codes: [string, string];
    feedback: boolean;
    location: string | undefined;
    state: string;
    members: {
        current: import("../engine/model.js").Value | undefined;
        source: string | undefined;
        actor: string;
        initial: string;
        learn?: boolean | undefined;
        sanction?: {
            amount: number;
            balance: string;
        } | undefined;
    }[];
    distribution: {
        [k: string]: number;
    };
    visits: {
        displayed: string | undefined;
        displayStatus: "success" | "failed" | "expired" | undefined;
        response: string | undefined;
        status: "success" | "failed" | "expired" | undefined;
        decision: string | undefined;
        cost: Record<string, number> | undefined;
        events: string[];
        at: number;
        visitor: string;
        host: string;
    }[];
    transmissions: Transmission[];
    matched: number;
    mismatched: number;
    enforced: number;
    blocked: number;
    adopted: number;
    refused: number;
    spent: Record<string, number>;
}[];
export declare const practices: Domain;
export {};
