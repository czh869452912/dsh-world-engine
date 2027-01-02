import { matchesPages, readableBlocks, scriptIndex, unitSources } from './script.js';
import { sourceId } from './evidence.js';
import { checkPrerequisites, material, visibleScene } from './works.js';
import { assessDelivery } from './delivery.js';
import { digest } from './digest.js';
import { historyProblems, checkUses } from './historyReview.js';
import { replyProblems } from './reply.js';
// Also enforce version identity for raw project proposals and external editors.
// Publication order and the text of main passages have their own revision rules.
export function verifyProductionVersions(before, after) {
    function check(old, next, label) {
        if (old && next && old.version === next.version && JSON.stringify(old) !== JSON.stringify(next))
            throw Error('修改内容须更新版本 · ' + label);
    }
    const beats = new Map(before?.beats?.map((b) => [b.id, b]));
    for (const b of after.beats ?? []) {
        const previous = beats.get(b.id);
        check(previous, b, '剧本 ' + b.id);
        if (previous?.history && !b.history)
            throw Error('不能用旧格式抹去历史正文 ' + b.id);
        if (previous?.history?.kind === 'scene' &&
            !previous.history.stage &&
            (b.history?.kind !== 'scene' || b.history.stage))
            throw Error('已确认现场不能降为简记或阶段稿 ' + b.id);
    }
    const works = new Map(before?.works?.map((w) => [w.id, w]));
    // A raw proposal cannot publish a staged page by dropping its binding.
    const staged = works.get('main')?.units.filter((u) => u.result?.draft) ?? [];
    if (staged.length) {
        const kept = new Set(after.passages.map((t) => t.id));
        const owners = new Map(after.works
            ?.find((w) => w.id === 'main')
            ?.units.flatMap((u) => u.result?.pages?.map((id) => [id, u.id]) ?? []));
        for (const u of staged)
            if (u.result?.pages?.some((id) => kept.has(id) && owners.get(id) !== u.id))
                throw Error('阶段稿不能通过解除或转移绑定进入读者正文 · ' + u.id);
    }
    for (const w of after.works ?? []) {
        const prev = works.get(w.id);
        if (prev &&
            (prev.module !== w.module || prev.moduleVersion !== w.moduleVersion || !!prev.prose !== !!w.prose))
            throw Error('不能更换已锁定的作品模块，请新建作品 ' + w.id);
        check(prev?.style, w.style, '文风 ' + w.id);
        const units = new Map(prev?.units.map((u) => [u.id, u]));
        // Raw proposals (including a first import) do not pass through editTask.
        // Check only newly written final scenes, leaving historical drafts readable.
        if (w.module === 'screenplay' || (w.module === 'storyboard' && w.moduleVersion === '2')) {
            const written = w.units
                .filter((u) => u.result && !u.result.draft && u.result.version !== units.get(u.id)?.result?.version)
                .map((u) => u.id);
            if (written.length) {
                const issue = assessDelivery(w, { units: written }).issues[0];
                if (issue)
                    throw Error([w.title, issue.unit, issue.reason].filter(Boolean).join(' · '));
            }
        }
        for (const u of w.units) {
            const prevUnit = units.get(u.id);
            // A legacy import or faithful branch copy has no persisted selection.
            // A changed plan on an existing line must explicitly adopt its sources.
            if (before && u.reports?.length && !u.selection && (!prevUnit || prevUnit.version !== u.version))
                throw Error('新编排须用 work.plan 固定消息取材依据 ' + u.id);
            if (!prevUnit)
                continue;
            const { result: oldResult, ...oldPlan } = prevUnit;
            const { result, ...plan } = u;
            check(oldPlan, plan, '编排 ' + w.id + ' / ' + u.id);
            check(oldResult, result, '成稿 ' + w.id + ' / ' + u.id);
        }
    }
}
export const changedBasis = '剧本、编排或实际后果已变化。核对原稿后用 work.write 确认或改写。';
export function productionIssues(v) {
    const issues = replyProblems(v);
    if (!v.project.beats?.length && !v.project.works?.length && !v.project.scriptDecisions?.length)
        return issues;
    const index = scriptIndex(v);
    issues.push(...historyProblems(v, index));
    if (v.project.scriptDecisions?.length) {
        const ids = new Set();
        const covered = new Set(v.project.beats?.flatMap((b) => b.sources));
        for (const d of v.project.scriptDecisions) {
            if (ids.has(d.event) || covered.has('event:' + d.event) || !index.events.has(d.event))
                issues.push({ reason: '暂缓项须引用未入剧本且不重复的已发生事件 ' + d.event });
            ids.add(d.event);
        }
    }
    for (const b of index.beats.values()) {
        let actor = false;
        for (const ref of b.sources) {
            const id = sourceId(ref);
            const item = index.events.get(id) ?? index.actions.get(id);
            if (!item)
                issues.push({ beat: b.id, reason: '缺少剧本来源 ' + ref });
            if (item?.actor)
                actor = true;
        }
        if (!actor && !(b.trigger && (b.cast?.length || b.history?.kind === 'scene')))
            issues.push({ beat: b.id, reason: '来源没有行动者。外力事件请说明 trigger 并登记受影响的 cast。' });
    }
    const pages = index.pages;
    for (const w of v.project.works ?? [])
        for (const u of w.units) {
            try {
                checkPrerequisites(v.project, w, u, index);
                checkUses(v.project, w, u, index);
                if (!u.result) {
                    const beats = u.beats.map((id) => index.beats.get(id));
                    const refs = new Set(beats.flatMap((b) => b.sources));
                    if (u.reports?.some((r) => !refs.has(r.source)))
                        throw Error('消息须来自本场选用的剧本节点');
                    if ([...refs].every((ref) => index.events.has(sourceId(ref)))) {
                        unitSources(u, index);
                        if ((u.picks?.length || (u.reports?.length && beats.some((b) => b.history))) && !u.selection)
                            throw Error('请用 work.plan 固定片段或消息取材依据');
                    }
                    else if (u.picks?.length || (u.reports?.length && beats.some((b) => b.history))) {
                        throw Error('所选片段或消息来源尚未裁决，请先 advance 核对实际结果');
                    }
                    continue;
                }
                const { basis, anchor } = material(w, u, index, v.through);
                if ((u.picks?.length || (u.reports?.length && basis.beats.some((b) => b.history))) && !u.selection)
                    throw Error('缺少已核对的片段或消息取材依据');
                if (basis.beats.some((b) => b.history) &&
                    JSON.stringify(u.result.sources) !==
                        JSON.stringify(basis.beats.map((b) => ({ beat: b.id, version: b.version }))))
                    throw Error('剧本来源版本已变化，请核对原稿或改写。');
                if (u.result.basis !== digest(basis))
                    throw Error(changedBasis);
                if (u.result.disclosed?.some((i) => !u.reports?.[i]))
                    throw Error('披露序号须对应简报 reports 中的消息');
                for (const id of u.result.pages ?? []) {
                    const p = pages.get(id);
                    if (!p || p.event !== anchor.id || (p.outcome ?? 'success') !== anchor.status)
                        throw Error('手稿与这场戏的实际结果不符 ' + id);
                }
            }
            catch (err) {
                issues.push({ work: w.id, unit: u.id, reason: err.message });
            }
        }
    return issues;
}
// The same manuscript echoed through work.write is still the original draft.
// Keep its evidence pending author confirmation instead of silently rebinding.
export function retainOriginalEvidence(original, prior, current) {
    const priorWorks = new Map(prior.works?.map((w) => [w.id, w]));
    const base = new Map(original.project.works?.map((w) => [w.id, w]));
    if (!current.project.beats?.some((b) => b.history))
        return;
    const before = new Map(original.events.map((e) => [e.id, e]));
    const after = new Map(current.events.map((e) => [e.id, e]));
    const beats = new Map(original.project.beats?.map((b) => [b.id, b]));
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    for (const w of current.project.works ?? []) {
        const canonical = base.get(w.id);
        const previous = priorWorks.get(w.id);
        if (!canonical || !previous)
            continue;
        const approved = new Map(canonical.units.map((u) => [u.id, u]));
        const last = new Map(previous.units.map((u) => [u.id, u]));
        for (const unit of w.units) {
            const old = approved.get(unit.id);
            const priorResult = last.get(unit.id)?.result;
            if (!old?.result?.sources ||
                !unit.result?.sources ||
                !priorResult ||
                unit.result.draft ||
                old.result.draft)
                continue;
            if (priorResult.basis !== old.result.basis || unit.result.basis === old.result.basis)
                continue;
            if (!same(old, { ...unit, result: old.result }) || same(old.result.sources, unit.result.sources))
                continue;
            if (!same(old.result.pageVersions, unit.result.pageVersions) ||
                !same(old.result.pages, unit.result.pages))
                continue;
            if (!same(readableBlocks(original.project, canonical, old), readableBlocks(current.project, w, unit)))
                continue;
            // A changed outcome or explicit evidence conflict has its own diagnostics.
            const refs = old.beats.flatMap((id) => beats.get(id)?.sources ?? []);
            if (!refs.every((ref) => same(before.get(sourceId(ref)), after.get(sourceId(ref)))))
                continue;
            unit.result = structuredClone(old.result);
        }
    }
}
// Author-only. A proposal may update provenance in place only if the old
// approved content, visible inputs and actual results still match exactly.
export function reaffirmable(original, current) {
    const rows = [];
    const previous = new Map(original.project.works?.map((w) => [w.id, w]));
    const before = scriptIndex(original), after = scriptIndex(current);
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    for (const w of current.project.works ?? []) {
        const prior = previous.get(w.id);
        if (!prior)
            continue;
        const units = new Map(prior.units.map((u) => [u.id, u]));
        for (const u of w.units) {
            const old = units.get(u.id);
            if (!old?.result || !u.result || !same(old, u) || !matchesPages(u, after.pageVersions))
                continue;
            if (u.result.draft ||
                !u.beats.some((id) => before.beats.get(id)?.version !== after.beats.get(id)?.version))
                continue;
            try {
                checkPrerequisites(current.project, w, u);
                checkUses(current.project, w, u, after);
                const a = material(prior, old, before, original.through);
                const b = material(w, u, after, current.through);
                if (old.result.basis !== digest(a.basis) || u.result.basis === digest(b.basis))
                    continue;
                if (!same(a.basis.events, b.basis.events) || !same(a.facets, b.facets))
                    continue;
                if (!same(visibleScene(original.project, prior, old, a), visibleScene(current.project, w, u, b)))
                    continue;
                if (!same(readableBlocks(original.project, prior, old), readableBlocks(current.project, w, u)))
                    continue;
                rows.push({
                    work: w.id,
                    unit: u.id,
                    prior: u.result.basis,
                    basis: digest(b.basis),
                    sources: b.basis.beats.map(({ id, version }) => ({ beat: id, version }))
                });
            }
            catch {
                /* Conflicts must be repaired, never reaffirmed. */
            }
        }
    }
    return rows;
}
