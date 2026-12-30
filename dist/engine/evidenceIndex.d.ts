import { type Evidence, type Log, type Outcome } from './model.js';
export declare function firstAtOrAfter(rows: {
    at: number;
}[], at: number): number;
export declare function evidenceIndex(log: Log, delivered: Outcome[]): {
    fact(key: string, at: number): Evidence | undefined;
    belief(actor: string, key: string, at: number): Evidence | undefined;
};
