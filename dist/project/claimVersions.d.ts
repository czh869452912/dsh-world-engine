import type { View } from '../knowledge/graph.js';
import { type ClaimReport } from './claims.js';
import type { Claim } from './model.js';
export declare function claimVersions(view: Pick<View, 'project' | 'events'>, reports: ClaimReport[], pins: (claim: Claim) => unknown): (c: Claim, report: ClaimReport) => string;
