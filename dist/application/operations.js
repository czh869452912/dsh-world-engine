import { assessAnchors } from '../project/anchors.js';
import { claimDiagnostics } from '../project/claims.js';
import { checkResults, gateReceipt, projectResults } from '../project/gates.js';
import { pinSelection, scriptIndex } from '../project/script.js';
import { digest } from '../project/digest.js';
import { productionIssues } from '../project/productionReview.js';
import { responseProblems } from '../project/responses.js';
import { evaluate } from '../project/schema.js';
import { defaults } from '../plugins/index.js';
import { entityBlockers } from '../project/removal.js';
import { verifyRelationBatches } from '../project/relationBatch.js';
export const command = defaults.parser('op');
export const check = defaults.parser('kind');
export function applyBatch(source, ops, version, registry = defaults) {
    const view = evaluate(editProject(source, ops, version, registry), registry);
    if (ops.every((o) => o.op.startsWith('work.')) &&
        source.extensions &&
        Object.keys(source.extensions).length) {
        const baseline = evaluate(source, registry);
        if (JSON.stringify([baseline.events, baseline.waiting]) !== JSON.stringify([view.events, view.waiting]))
            throw Error('作品改写影响推演，请先检查推演插件是否依赖正文');
    }
    verifyRelationBatches(view, ops);
    return view;
}
export function editProject(source, ops, version, registry = defaults) {
    const p = structuredClone(source);
    const removed = new Set();
    let index;
    const context = {
        registry,
        digest,
        stepVersions: new WeakMap(),
        script: () => (index ??= scriptIndex(evaluate(p, registry)))
    };
    for (const op of ops) {
        if (op.op !== 'work.write')
            index = undefined;
        registry.command(op.op).run(p, op, version, context);
        if (op.op === 'remove' && op.type === 'entity')
            removed.add(String(op.id).trim());
        if (op.op === 'entity.merge')
            removed.add(String(op.from).trim());
    }
    // Check the final draft, so corrections can be made in either order and a
    // later command in the batch cannot quietly recreate an implicit node.
    if (removed.size) {
        for (const e of p.entities ?? [])
            removed.delete(e.kind + ':' + e.id);
        const blockers = entityBlockers(p, removed, registry, source);
        if (blockers.length) {
            const ref = blockers[0].ref;
            throw Error('无法删除 ' +
                ref +
                '，仍有引用。用 world_read({removal:"' +
                ref +
                '"}) 核对来源，修订时带 draft。同批修正后重试，勿改名作废。' +
                blockers
                    .slice(0, 6)
                    .map((b) => b.source + ' · ' + b.field)
                    .join('、'));
        }
    }
    // Freeze new evidence only on a write, never by loading old projects.
    for (const work of p.works ?? [])
        for (const unit of work.units) {
            if (unit.version !== version ||
                unit.selection !== undefined ||
                (!unit.reports?.length && !unit.picks?.length))
                continue;
            const current = context.script();
            try {
                pinSelection(unit, current);
            }
            catch {
                /* A partial plan is saved with a concrete production issue below. */
            }
        }
    return p;
}
export function validate(view, checks, registry = defaults) {
    const results = [...checkResults(view, checks, registry), ...projectResults(view, registry)];
    const anchors = assessAnchors(view);
    const problems = responseProblems(view);
    const production = productionIssues(view);
    const claims = claimDiagnostics(view);
    return {
        ...(results.length && { receipt: gateReceipt(view, checks) }),
        ...(claims && { claims }),
        ...(production.length && { production: production.slice(0, 12), totalProduction: production.length }),
        ...(problems.length && { responses: problems }),
        ...(anchors.length && { anchors }),
        ok: !anchors.some((r) => r.blocked) &&
            !problems.length &&
            !production.length &&
            !view.review.stale.length &&
            results.every((r) => r.ok),
        stale: view.review.stale,
        results
    };
}
