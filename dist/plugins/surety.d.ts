import { z } from 'zod';
import type { Influence, Outcome } from '../engine/index.js';
import type { View } from '../knowledge/graph.js';
import { type Domain } from '../services/registry.js';
declare const contract: z.ZodObject<{
    id: z.ZodString;
    asset: z.ZodString;
    borrower: z.ZodObject<{
        actor: z.ZodString;
        balance: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        actor: string;
        balance: string;
    }, {
        actor: string;
        balance: string;
    }>;
    guarantor: z.ZodObject<{
        actor: z.ZodString;
        balance: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        actor: string;
        balance: string;
    }, {
        actor: string;
        balance: string;
    }>;
    lender: z.ZodObject<{
        actor: z.ZodString;
        balance: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        actor: string;
        balance: string;
    }, {
        actor: string;
        balance: string;
    }>;
    amount: z.ZodNumber;
    partial: z.ZodOptional<z.ZodNumber>;
    at: z.ZodNumber;
    due: z.ZodNumber;
    recover: z.ZodOptional<z.ZodNumber>;
    when: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodBoolean, z.ZodNumber]>>>;
    witness: z.ZodOptional<z.ZodString>;
    minimum: z.ZodOptional<z.ZodNumber>;
    scope: z.ZodOptional<z.ZodString>;
}, "strict", z.ZodTypeAny, {
    at: number;
    id: string;
    amount: number;
    due: number;
    asset: string;
    borrower: {
        actor: string;
        balance: string;
    };
    guarantor: {
        actor: string;
        balance: string;
    };
    lender: {
        actor: string;
        balance: string;
    };
    minimum?: number | undefined;
    scope?: string | undefined;
    partial?: number | undefined;
    when?: Record<string, string | number | boolean> | undefined;
    recover?: number | undefined;
    witness?: string | undefined;
}, {
    at: number;
    id: string;
    amount: number;
    due: number;
    asset: string;
    borrower: {
        actor: string;
        balance: string;
    };
    guarantor: {
        actor: string;
        balance: string;
    };
    lender: {
        actor: string;
        balance: string;
    };
    minimum?: number | undefined;
    scope?: string | undefined;
    partial?: number | undefined;
    when?: Record<string, string | number | boolean> | undefined;
    recover?: number | undefined;
    witness?: string | undefined;
}>;
type Contract = z.infer<typeof contract>;
declare function ledger(c: Contract, path: Outcome[]): {
    contract: {
        at: number;
        id: string;
        amount: number;
        due: number;
        asset: string;
        borrower: {
            actor: string;
            balance: string;
        };
        guarantor: {
            actor: string;
            balance: string;
        };
        lender: {
            actor: string;
            balance: string;
        };
        minimum?: number | undefined;
        scope?: string | undefined;
        partial?: number | undefined;
        when?: Record<string, string | number | boolean> | undefined;
        recover?: number | undefined;
        witness?: string | undefined;
    };
    state: "expired" | "waiting" | "deferred" | "partial" | "unpaid" | "requested" | "guaranteed" | "declined" | "unfunded" | "lent" | "returned" | "overdue" | "claimed" | "covered" | "recovered";
    source: string | undefined;
    lent: number;
    returned: number;
    covered: number;
    recovered: number;
    owedToLender: number;
    owedToGuarantor: number;
    decisions: {
        event: string;
        at: number;
        actor: string | undefined;
        phase: string;
        status: "success" | "failed" | "expired";
        score: number | undefined;
        influences: (Influence & {
            source: string;
        })[] | undefined;
    }[];
    events: string[];
};
type Ledger = ReturnType<typeof ledger>;
type Choice = Ledger['decisions'][number] & {
    contract: string;
};
type Reversal = {
    role: 'guarantor' | 'lender';
    before: Choice;
    after: Choice;
};
export declare function suretiesAt(v: View, at?: number): {
    changedDecision: boolean;
    reversals: Reversal[];
    contract: {
        at: number;
        id: string;
        amount: number;
        due: number;
        asset: string;
        borrower: {
            actor: string;
            balance: string;
        };
        guarantor: {
            actor: string;
            balance: string;
        };
        lender: {
            actor: string;
            balance: string;
        };
        minimum?: number | undefined;
        scope?: string | undefined;
        partial?: number | undefined;
        when?: Record<string, string | number | boolean> | undefined;
        recover?: number | undefined;
        witness?: string | undefined;
    };
    state: "expired" | "waiting" | "deferred" | "partial" | "unpaid" | "requested" | "guaranteed" | "declined" | "unfunded" | "lent" | "returned" | "overdue" | "claimed" | "covered" | "recovered";
    source: string | undefined;
    lent: number;
    returned: number;
    covered: number;
    recovered: number;
    owedToLender: number;
    owedToGuarantor: number;
    decisions: {
        event: string;
        at: number;
        actor: string | undefined;
        phase: string;
        status: "success" | "failed" | "expired";
        score: number | undefined;
        influences: (Influence & {
            source: string;
        })[] | undefined;
    }[];
    events: string[];
}[];
export declare const surety: Domain;
export {};
