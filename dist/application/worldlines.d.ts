import { type ResolveClaim } from '../project/claims.js';
import type { View } from '../knowledge/graph.js';
import type { Check, Registry } from '../services/registry.js';
export declare function explorePaths(...args: Parameters<typeof exploreRounds>): {
    branch: string;
    from: number;
    until: number;
    firstDifference: number | null;
    shared: {
        id: string;
        allMet: boolean;
    }[];
    differentFacts: string[];
    differentMinds: string[];
    paths: ({
        blockers: {
            hint: string;
            basis?: {
                source: string;
                index: number | undefined;
                via: string;
                delivered: number;
            } | undefined;
            kind: "prerequisite" | "belief" | "unknown" | "mismatch" | "busy" | "deadline" | "interrupted";
            key: string;
            expected?: import("../engine/model.js").Value;
            actual?: import("../engine/model.js").Value;
            source?: string;
            id: string;
            actor: string | undefined;
            title: string;
            planned: number;
        }[];
        stale: string[];
        responses: {
            id: string;
            actor: string | undefined;
            source: string;
            issues: import("../engine/model.js").Issue[];
        }[] | undefined;
        facts: {
            [k: string]: import("../engine/model.js").Value | null;
        };
        events: {
            id: string;
            at: number;
            actor: string | undefined;
            title: string;
            status: "success" | "failed" | "expired";
        }[];
        totalEvents: number;
        waiting: {
            id: string;
            issues: import("../engine/model.js").Issue[];
        }[];
        production?: {
            beat?: string;
            work?: string;
            unit?: string;
            reason: string;
        }[] | undefined;
        claims?: {
            total: number;
            items: {
                review: boolean;
                evidenceVersion?: string | undefined;
                decision?: import("../project/claims.js").Resolution;
                alternativeCount?: number | undefined;
                id: string;
                status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                citations: ({
                    field: "supports" | "counters";
                    index: number;
                    state: "linked";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "external";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "verified" | "stale";
                    passage: string;
                    current: string | undefined;
                })[];
                result: {
                    remaining?: number | undefined;
                    id: string;
                    title: string;
                    strength: "locked" | "guided" | "preferred" | "exploratory";
                    state: import("../project/anchors.js").AnchorState;
                    end: number;
                    evidence: string | undefined;
                    when: number | undefined;
                    blocked: boolean;
                } | undefined;
                alternatives: string[];
            }[];
        } | undefined;
        gates?: {
            kind: string;
            gate: unknown;
            ok: boolean;
            reason: string | undefined;
        }[] | undefined;
        taskChecks?: undefined;
        id: string;
        recipe: {
            kind: string;
            path: string;
            anchors: string[];
            changes: import("./operations.js").Command[];
            until: number;
            proof: string;
        };
        anchors: {
            remaining?: number | undefined;
            id: string;
            title: string;
            strength: "locked" | "guided" | "preferred" | "exploratory";
            state: import("../project/anchors.js").AnchorState;
            end: number;
            evidence: string | undefined;
            when: number | undefined;
            blocked: boolean;
        }[];
        valid: boolean;
        reviewDelta: {
            added: {
                total: number;
                items: {
                    id: string;
                    text: string;
                }[];
            };
            resolved: {
                total: number;
                items: {
                    id: string;
                    text: string;
                }[];
            };
            removed: {
                total: number;
                items: {
                    id: string;
                    text: string;
                }[];
            };
            remaining: number;
        } | undefined;
    } | {
        blockers: {
            hint: string;
            basis?: {
                source: string;
                index: number | undefined;
                via: string;
                delivered: number;
            } | undefined;
            kind: "prerequisite" | "belief" | "unknown" | "mismatch" | "busy" | "deadline" | "interrupted";
            key: string;
            expected?: import("../engine/model.js").Value;
            actual?: import("../engine/model.js").Value;
            source?: string;
            id: string;
            actor: string | undefined;
            title: string;
            planned: number;
        }[];
        stale: string[];
        responses: {
            id: string;
            actor: string | undefined;
            source: string;
            issues: import("../engine/model.js").Issue[];
        }[] | undefined;
        facts: {
            [k: string]: import("../engine/model.js").Value | null;
        };
        events: {
            id: string;
            at: number;
            actor: string | undefined;
            title: string;
            status: "success" | "failed" | "expired";
        }[];
        totalEvents: number;
        waiting: {
            id: string;
            issues: import("../engine/model.js").Issue[];
        }[];
        production?: {
            beat?: string;
            work?: string;
            unit?: string;
            reason: string;
        }[] | undefined;
        claims?: {
            total: number;
            items: {
                review: boolean;
                evidenceVersion?: string | undefined;
                decision?: import("../project/claims.js").Resolution;
                alternativeCount?: number | undefined;
                id: string;
                status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                citations: ({
                    field: "supports" | "counters";
                    index: number;
                    state: "linked";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "external";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "verified" | "stale";
                    passage: string;
                    current: string | undefined;
                })[];
                result: {
                    remaining?: number | undefined;
                    id: string;
                    title: string;
                    strength: "locked" | "guided" | "preferred" | "exploratory";
                    state: import("../project/anchors.js").AnchorState;
                    end: number;
                    evidence: string | undefined;
                    when: number | undefined;
                    blocked: boolean;
                } | undefined;
                alternatives: string[];
            }[];
        } | undefined;
        gates?: {
            kind: string;
            gate: unknown;
            ok: boolean;
            reason: string | undefined;
        }[] | undefined;
        taskChecks: {
            ok: boolean;
            items: ({
                reason?: string | undefined;
                evidence?: string | undefined;
                state?: string | undefined;
                actual: number | boolean;
                index: number;
                kind: string;
                ok: boolean;
            } | {
                reason?: string | undefined;
                evidence?: string | undefined;
                state?: string | undefined;
                actual: string;
                index: number;
                kind: string;
                ok: boolean;
            } | {
                reason?: string | undefined;
                evidence?: string | undefined;
                state?: string | undefined;
                index: number;
                kind: string;
                ok: boolean;
            })[];
        };
        id: string;
        recipe: {
            kind: string;
            path: string;
            anchors: string[];
            changes: import("./operations.js").Command[];
            until: number;
            proof: string;
        };
        anchors: {
            remaining?: number | undefined;
            id: string;
            title: string;
            strength: "locked" | "guided" | "preferred" | "exploratory";
            state: import("../project/anchors.js").AnchorState;
            end: number;
            evidence: string | undefined;
            when: number | undefined;
            blocked: boolean;
        }[];
        valid: boolean;
        reviewDelta: {
            added: {
                total: number;
                items: {
                    id: string;
                    text: string;
                }[];
            };
            resolved: {
                total: number;
                items: {
                    id: string;
                    text: string;
                }[];
            };
            removed: {
                total: number;
                items: {
                    id: string;
                    text: string;
                }[];
            };
            remaining: number;
        } | undefined;
    })[];
};
export declare function exploreRounds(source: View, registry: Registry, until: number, paths: unknown, shared?: unknown, checks?: Check[], resolve?: (view: View) => ResolveClaim | undefined): Generator<{
    at: number;
    firstDifference: number | null;
    paths: {
        id: string;
        events: {
            id: string;
            at: number;
            actor: string | undefined;
            title: string;
            status: "success" | "failed" | "expired";
        }[];
        anchors: {
            remaining?: number | undefined;
            id: string;
            title: string;
            strength: "locked" | "guided" | "preferred" | "exploratory";
            state: import("../project/anchors.js").AnchorState;
            end: number;
            evidence: string | undefined;
            when: number | undefined;
            blocked: boolean;
        }[] | undefined;
    }[];
}, {
    branch: string;
    from: number;
    until: number;
    firstDifference: number | null;
    shared: {
        id: string;
        allMet: boolean;
    }[];
    differentFacts: string[];
    differentMinds: string[];
    paths: ({
        blockers: {
            hint: string;
            basis?: {
                source: string;
                index: number | undefined;
                via: string;
                delivered: number;
            } | undefined;
            kind: "prerequisite" | "belief" | "unknown" | "mismatch" | "busy" | "deadline" | "interrupted";
            key: string;
            expected?: import("../engine/model.js").Value;
            actual?: import("../engine/model.js").Value;
            source?: string;
            id: string;
            actor: string | undefined;
            title: string;
            planned: number;
        }[];
        stale: string[];
        responses: {
            id: string;
            actor: string | undefined;
            source: string;
            issues: import("../engine/model.js").Issue[];
        }[] | undefined;
        facts: {
            [k: string]: import("../engine/model.js").Value | null;
        };
        events: {
            id: string;
            at: number;
            actor: string | undefined;
            title: string;
            status: "success" | "failed" | "expired";
        }[];
        totalEvents: number;
        waiting: {
            id: string;
            issues: import("../engine/model.js").Issue[];
        }[];
        production?: {
            beat?: string;
            work?: string;
            unit?: string;
            reason: string;
        }[] | undefined;
        claims?: {
            total: number;
            items: {
                review: boolean;
                evidenceVersion?: string | undefined;
                decision?: import("../project/claims.js").Resolution;
                alternativeCount?: number | undefined;
                id: string;
                status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                citations: ({
                    field: "supports" | "counters";
                    index: number;
                    state: "linked";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "external";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "verified" | "stale";
                    passage: string;
                    current: string | undefined;
                })[];
                result: {
                    remaining?: number | undefined;
                    id: string;
                    title: string;
                    strength: "locked" | "guided" | "preferred" | "exploratory";
                    state: import("../project/anchors.js").AnchorState;
                    end: number;
                    evidence: string | undefined;
                    when: number | undefined;
                    blocked: boolean;
                } | undefined;
                alternatives: string[];
            }[];
        } | undefined;
        gates?: {
            kind: string;
            gate: unknown;
            ok: boolean;
            reason: string | undefined;
        }[] | undefined;
        taskChecks?: undefined;
        id: string;
        recipe: {
            kind: string;
            path: string;
            anchors: string[];
            changes: import("./operations.js").Command[];
            until: number;
            proof: string;
        };
        anchors: {
            remaining?: number | undefined;
            id: string;
            title: string;
            strength: "locked" | "guided" | "preferred" | "exploratory";
            state: import("../project/anchors.js").AnchorState;
            end: number;
            evidence: string | undefined;
            when: number | undefined;
            blocked: boolean;
        }[];
        valid: boolean;
        reviewDelta: {
            added: {
                total: number;
                items: {
                    id: string;
                    text: string;
                }[];
            };
            resolved: {
                total: number;
                items: {
                    id: string;
                    text: string;
                }[];
            };
            removed: {
                total: number;
                items: {
                    id: string;
                    text: string;
                }[];
            };
            remaining: number;
        } | undefined;
    } | {
        blockers: {
            hint: string;
            basis?: {
                source: string;
                index: number | undefined;
                via: string;
                delivered: number;
            } | undefined;
            kind: "prerequisite" | "belief" | "unknown" | "mismatch" | "busy" | "deadline" | "interrupted";
            key: string;
            expected?: import("../engine/model.js").Value;
            actual?: import("../engine/model.js").Value;
            source?: string;
            id: string;
            actor: string | undefined;
            title: string;
            planned: number;
        }[];
        stale: string[];
        responses: {
            id: string;
            actor: string | undefined;
            source: string;
            issues: import("../engine/model.js").Issue[];
        }[] | undefined;
        facts: {
            [k: string]: import("../engine/model.js").Value | null;
        };
        events: {
            id: string;
            at: number;
            actor: string | undefined;
            title: string;
            status: "success" | "failed" | "expired";
        }[];
        totalEvents: number;
        waiting: {
            id: string;
            issues: import("../engine/model.js").Issue[];
        }[];
        production?: {
            beat?: string;
            work?: string;
            unit?: string;
            reason: string;
        }[] | undefined;
        claims?: {
            total: number;
            items: {
                review: boolean;
                evidenceVersion?: string | undefined;
                decision?: import("../project/claims.js").Resolution;
                alternativeCount?: number | undefined;
                id: string;
                status: "unknown" | "observed" | "reported" | "hypothesis" | "confirmed" | "refuted";
                citations: ({
                    field: "supports" | "counters";
                    index: number;
                    state: "linked";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "external";
                    passage?: undefined;
                    current?: undefined;
                } | {
                    field: "supports" | "counters";
                    index: number;
                    state: "verified" | "stale";
                    passage: string;
                    current: string | undefined;
                })[];
                result: {
                    remaining?: number | undefined;
                    id: string;
                    title: string;
                    strength: "locked" | "guided" | "preferred" | "exploratory";
                    state: import("../project/anchors.js").AnchorState;
                    end: number;
                    evidence: string | undefined;
                    when: number | undefined;
                    blocked: boolean;
                } | undefined;
                alternatives: string[];
            }[];
        } | undefined;
        gates?: {
            kind: string;
            gate: unknown;
            ok: boolean;
            reason: string | undefined;
        }[] | undefined;
        taskChecks: {
            ok: boolean;
            items: ({
                reason?: string | undefined;
                evidence?: string | undefined;
                state?: string | undefined;
                actual: number | boolean;
                index: number;
                kind: string;
                ok: boolean;
            } | {
                reason?: string | undefined;
                evidence?: string | undefined;
                state?: string | undefined;
                actual: string;
                index: number;
                kind: string;
                ok: boolean;
            } | {
                reason?: string | undefined;
                evidence?: string | undefined;
                state?: string | undefined;
                index: number;
                kind: string;
                ok: boolean;
            })[];
        };
        id: string;
        recipe: {
            kind: string;
            path: string;
            anchors: string[];
            changes: import("./operations.js").Command[];
            until: number;
            proof: string;
        };
        anchors: {
            remaining?: number | undefined;
            id: string;
            title: string;
            strength: "locked" | "guided" | "preferred" | "exploratory";
            state: import("../project/anchors.js").AnchorState;
            end: number;
            evidence: string | undefined;
            when: number | undefined;
            blocked: boolean;
        }[];
        valid: boolean;
        reviewDelta: {
            added: {
                total: number;
                items: {
                    id: string;
                    text: string;
                }[];
            };
            resolved: {
                total: number;
                items: {
                    id: string;
                    text: string;
                }[];
            };
            removed: {
                total: number;
                items: {
                    id: string;
                    text: string;
                }[];
            };
            remaining: number;
        } | undefined;
    })[];
}, unknown>;
