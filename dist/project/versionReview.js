import { directImpact } from './conflict.js';
import { mergeProjects } from './merge.js';
import { compare, impactSummary } from './changes.js';
import { evaluate } from './schema.js';
import { verifyProductionVersions } from './productionReview.js';
import { changedGates, changedLocks } from './anchors.js';
import { chronology } from './chronology.js';
import { entityBlockers } from './removal.js';
import { sceneCueIssues } from './sceneChecks.js';
import { validate } from '../application/operations.js';
import { gateReceipt } from './gates.js';
export function reviewMerge(db, ancestor, head, incoming, resolutions = {}, read) {
    if ([head, incoming].some((v) => v.project.branch !== ancestor.project.branch))
        throw Error('世界线已变化，请用世界线工具处理剧情分歧');
    const m = mergeProjects(ancestor.project, head.project, incoming.project, resolutions, read);
    const localImpact = m.conflicts.length && directImpact(head.project);
    const sourceImpact = m.conflicts.length && directImpact(incoming.project);
    const summary = {
        ...(read && { detail: m.detail }),
        conflicts: m.conflicts.map((c) => ({
            ...c,
            localImpact: localImpact && localImpact(c.path),
            incomingImpact: sourceImpact && sourceImpact(c.path)
        })),
        unresolved: m.unresolved,
        changes: m.changed.slice(0, 64),
        total: m.changed.length
    };
    if (m.unresolved)
        return { summary };
    try {
        const candidate = evaluate(m.project, db.registry);
        const p = candidate.project;
        const registered = new Set(p.entities?.map((e) => e.kind + ':' + e.id));
        const removed = new Set([...(head.project.entities ?? []), ...(ancestor.project.entities ?? [])]
            .map((e) => e.kind + ':' + e.id)
            .filter((s) => !registered.has(s)));
        if (removed.size) {
            const issue = entityBlockers(p, removed, db.registry, head.project)[0];
            if (issue)
                throw Error('合并将删除被引用的对象 ' + issue.ref + ' · ' + issue.source + ' · ' + issue.field);
        }
        verifyProductionVersions(head.project, p);
        const problems = [...db.quoteIssues(head, candidate), ...sceneCueIssues(head.project, p)];
        const validation = validate(candidate, [], db.registry);
        const diff = compare(head, candidate);
        const times = chronology(candidate, new Set(p.passages.map((page) => page.id)), head.project);
        const checks = {
            ...gateReceipt(candidate, []),
            ok: validation.ok && !problems.length,
            anchors: validation.anchors?.filter((a) => a.state !== 'met').slice(0, 16),
            locks: changedLocks(head.project, p).map((a) => a.id),
            changedGates: changedGates(head.project, p).map((g) => g.title),
            gates: validation.results.map(({ check, ok, reason, gate }) => ({ kind: check.kind, gate, ok, reason })),
            responses: validation.responses?.slice(0, 12),
            stale: validation.stale.slice(0, 16),
            issues: [...problems, ...(validation.production ?? [])].slice(0, 12),
            claims: validation.claims,
            earlyQuotes: times.warnings
        };
        return {
            candidate,
            summary: { ...summary, checks, fields: diff.fields, impact: impactSummary(diff.impact) }
        };
    }
    catch (error) {
        return {
            summary: { ...summary, error: error instanceof Error ? error.message.slice(0, 1200) : '重放失败' }
        };
    }
}
