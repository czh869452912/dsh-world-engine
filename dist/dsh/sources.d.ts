import { type Domain } from '../services/registry.js';
type Row = Record<string, unknown>;
export declare function pinCitations(changes: Row[], checks?: Row[], scope?: string): Row[];
export declare function sourceDomain(raw: string): Domain;
export declare function authorDomains(domains: Domain[], viewer?: string): Domain[];
export {};
