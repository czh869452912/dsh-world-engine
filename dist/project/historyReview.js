import { historyGaps, pickKey, stepsOf, stepSource } from './history.js';
import { sourceId } from './evidence.js';
import { scriptIndex, readableBlocks, unitSources } from './script.js';
export function requestedHistory(label) {
    if (/只(?:讨论|写大纲|要简记)|简记即可|无需现场|不(?:要)?写(?:完整)?现场/.test(label))
        return false;
    if (/完整(?:的)?[^。！？\n]{0,20}现场|可排演的(?:历史|世界剧本)|现场正文|(?:这|一|该)幕(?:现场|世界剧本|历史正文)/.test(label))
        return true;
    return (!/影视剧本|分镜|漫画|小说|舞台剧|改编|镜头/.test(label) &&
        /(?:写|展开|补齐|还原)(?:出|成|好)?(?:这|一|该)幕/.test(label));
}
// A new explicit request applies to the changed nodes, never every old beat in a book.
export function completeHistory(before, v, addedOnly = false) {
    const old = new Map(before?.beats?.map((b) => [b.id, b]));
    const changed = v.project.beats?.filter((b) => (addedOnly ? !old.has(b.id) : b.version !== old.get(b.id)?.version)) ?? [];
    if (!changed.length && addedOnly)
        return;
    if (!changed.length)
        return '本次要求完整现场，请先用 beat.put 写入 history';
    const index = scriptIndex(v);
    for (const b of changed) {
        if (b.history?.kind !== 'scene' || b.history.stage)
            return b.id + ' · 需完整现场，简记、阶段稿和旧格式不能替代';
        const gap = historyGaps(b, index)[0];
        if (gap)
            return b.id + ' · ' + gap;
    }
}
export function historyProblems(v, index) {
    const issues = [];
    for (const b of index.beats.values()) {
        if (!b.history || b.history.stage)
            continue;
        for (const reason of historyGaps(b, index))
            issues.push({ beat: b.id, reason });
    }
    return issues;
}
export function quoteText(block) {
    return [block.text, block.caption, ...(block.shot?.dialogue?.map((d) => d.line) ?? [])]
        .filter(Boolean)
        .join('\n');
}
// Check the exact version of the page which supplied a quote. Changing one
// page suspends its use without erasing other approved evidence in the scene.
export function usageEvidence(p, w, u, lookup) {
    const result = u.result;
    if (!result?.uses?.length)
        return [];
    const pages = result.pages ? (lookup ?? new Map(p.passages.map((row) => [row.id, row]))) : undefined;
    return result.uses.map((link) => {
        const selected = u.picks?.[link.pick];
        const reference = (result.evidence?.picks ?? u.picks)?.[link.pick];
        const samePlan = !result.evidence ||
            (result.evidence.plan === u.version &&
                !!reference &&
                !!selected &&
                pickKey(reference) === pickKey(selected));
        const pos = link.row - 1;
        const page = result.pages?.[pos];
        const raw = page && pages?.get(page);
        const block = result.blocks?.[pos];
        const text = raw ? raw.text : block && quoteText(block);
        const shot = block?.shot?.id;
        const expired = !samePlan || (!!raw && raw.version !== result.pageVersions?.[pos]);
        const located = !!reference && !!text && text.includes(link.quote) && shot === link.shot;
        return {
            reference,
            page,
            shot,
            link,
            expired,
            located,
            active: located && !expired && !result.draft,
            work: w.id,
            unit: u.id
        };
    });
}
export function checkUses(p, w, u, index) {
    const saved = u.result?.evidence;
    if (saved && (saved.plan !== u.version || JSON.stringify(saved.picks) !== JSON.stringify(u.picks)))
        throw Error('编排或取材已变化。请用 work.write 核对原稿和引文。');
    const seen = new Set();
    for (const { reference, link, expired, located } of usageEvidence(p, w, u, index.pages)) {
        if (!reference)
            throw Error('uses.pick 须对应本场 picks 的下标');
        const key = JSON.stringify(link);
        if (seen.has(key))
            throw Error('重复的片段披露证据');
        seen.add(key);
        if (!expired && !located)
            throw Error('第 ' + link.row + ' 行的原句、画格或镜号与片段证据不符');
        const b = index.beats.get(reference.beat);
        const f = stepsOf(b)
            .find((s) => s.id === reference.step)
            ?.facets?.find((f) => f.id === reference.facet);
        if (f?.verbatim && !link.quote.includes(f.text))
            throw Error('逐字对白须引用完整原话 ' + reference.step);
    }
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export function outcome(index, id) {
    const event = index.events.get(id);
    return (event &&
        JSON.stringify([
            event.status,
            event.sets,
            index.evidence
                .get(id)
                ?.changes.filter((d) => d.kind === 'fact')
                .map((d) => [d.key, d.before, d.after])
        ]));
}
function consequences(u, index) {
    return new Map(unitSources(u, index).events.map((e) => [e.id, outcome(index, e.id)]));
}
// Look at the *old* step and quote. Removing the pick or moving the line in
// a replacement manuscript does not dismiss the previous claim.
function retainedClaim(p, w, u, index, changed, next) {
    const texts = next.flatMap((b) => [b.text, b.caption, ...(b.shot?.dialogue ?? []).map((d) => d.line)]);
    for (const e of usageEvidence(p, w, u, index.pages)) {
        // A hand edit suspends disclosure for downstream use, but a surviving
        // literal claim still needs review when its outcome is rewritten.
        if (!e.located || !e.reference)
            continue;
        const b = index.beats.get(e.reference.beat);
        const step = stepsOf(b).find((s) => s.id === e.reference.step);
        if (!step.outcome && !step.changes?.length && !step.facts?.length)
            continue;
        const source = stepSource(b, step);
        if (source && changed.has(sourceId(source)) && texts.some((t) => t?.includes(e.link.quote)))
            return e;
    }
}
// If the author originally pointed to an exact clue (for example the color
// of a thread), an identical quotation cannot justify the replacement clue.
// Do not infer equivalence or contradiction from paraphrases.
function lostClue(p, w, u, old, next, rows) {
    const texts = rows.flatMap((b) => [b.text, b.caption, ...(b.shot?.dialogue ?? []).map((d) => d.line)]);
    for (const e of usageEvidence(p, w, u, old.pages)) {
        const r = e.reference;
        if (!r || !e.located)
            continue;
        const facet = (index) => {
            const b = index.beats.get(r.beat);
            return (b &&
                stepsOf(b)
                    .find((s) => s.id === r.step)
                    ?.facets?.find((f) => f.id === r.facet));
        };
        const a = facet(old), b = facet(next);
        if (!a || a.text === b?.text)
            continue;
        if (a.text.includes(e.link.quote) &&
            !b?.text.includes(e.link.quote) &&
            texts.some((t) => t?.includes(e.link.quote)))
            return e;
    }
}
// A detached passage can still publish the old clue. Check it against the
// original source, even if this batch has removed the entire unit or work.
function checkDetached(before, owners, main, old, ids, prev, next) {
    const retained = ids.flatMap((id) => (next.pages.has(id) ? [next.pages.get(id)] : []));
    if (!retained.length)
        return;
    const problem = (reason) => ({ work: main.id, unit: old.id, reason });
    const at = old.tellingAt ?? old.at;
    if (at !== undefined) {
        if (retained.some((p) => {
            const owner = owners.get(p.id);
            return at > Math.max(next.events.get(p.event)?.at ?? -1, owner?.tellingAt ?? owner?.at ?? -1);
        }))
            return problem('解绑会提前披露正文，请先核对讲述时刻');
    }
    const rows = retained.map((p) => ({ text: p.text }));
    const changed = new Set(old.beats
        .flatMap((id) => prev.beats.get(id)?.sources.map(sourceId) ?? [])
        .filter((id) => outcome(prev, id) !== outcome(next, id)));
    const conflict = lostClue(before.project, main, old, prev, next, rows) ??
        retainedClaim(before.project, main, old, prev, changed, rows);
    if (conflict)
        return problem('解绑后仍保留旧引文“' + conflict.link.quote + '”，请先核对变更的片段或事件结果。');
}
// A blind rewrite can otherwise relabel the same successful paragraph as a
// failed attempt. Only changed claims require new wording.
export function repeatedOutcome(before, after) {
    const oldWorks = new Map(before.project.works?.map((w) => [w.id, w]));
    const issues = [];
    let prev, next;
    const main = oldWorks.get('main');
    if (main) {
        const current = new Map(after.project.works?.find((w) => w.id === 'main')?.units.map((u) => [u.id, u]));
        let owners;
        for (const old of main.units) {
            if (!old.result?.pages)
                continue;
            const kept = current.get(old.id)?.result?.pages;
            if (kept && old.result.pages.every((id, i) => id === kept[i]))
                continue;
            const owner = new Set(kept);
            const ids = old.result.pages.filter((id) => !owner.has(id));
            if (!ids.length)
                continue;
            owners ??= new Map([...current.values()].flatMap((u) => (u.result?.pages ?? []).map((id) => [id, u])));
            const issue = checkDetached(before, owners, main, old, ids, (prev ??= scriptIndex(before)), (next ??= scriptIndex(after)));
            if (issue)
                issues.push(issue);
        }
    }
    for (const w of after.project.works ?? []) {
        const previous = oldWorks.get(w.id);
        if (!previous)
            continue;
        const units = new Map(previous.units.map((u) => [u.id, u]));
        for (const u of w.units) {
            const old = units.get(u.id);
            if (!old?.result || !u.result || old.result.basis === u.result.basis)
                continue;
            try {
                const a = consequences(old, (prev ??= scriptIndex(before)));
                const b = consequences(u, (next ??= scriptIndex(after)));
                const rows = readableBlocks(after.project, w, u);
                const stale = lostClue(before.project, previous, old, prev, next, rows);
                if (stale) {
                    issues.push({
                        work: w.id,
                        unit: u.id,
                        reason: '片段已改或删除，旧稿第 ' +
                            stale.link.row +
                            ' 行的原句“' +
                            stale.link.quote +
                            '”仍在使用。请核对新线索。'
                    });
                    continue;
                }
                const changed = new Set([...a.keys()].filter((id) => a.get(id) !== b.get(id)));
                if (!changed.size)
                    continue;
                const claim = retainedClaim(before.project, previous, old, prev, changed, rows);
                if (claim) {
                    issues.push({
                        work: w.id,
                        unit: u.id,
                        reason: '事件结果改变，旧稿第 ' +
                            claim.link.row +
                            ' 行仍原样保留结果引文“' +
                            claim.link.quote +
                            '”。请核对 ' +
                            claim.reference?.step +
                            ' 和实际后果。'
                    });
                }
                else if (same(readableBlocks(before.project, previous, old), rows)) {
                    issues.push({
                        work: w.id,
                        unit: u.id,
                        reason: '事件结果改变，不能原样重交旧稿改变结果标签。请核对交接和收场后修订。'
                    });
                }
            }
            catch {
                /* Missing sources are rejected by productionIssues. */
            }
        }
    }
    return issues;
}
export function idsOf(b) {
    return stepsOf(b).flatMap((step) => [
        JSON.stringify([step.id]),
        ...(step.facets ?? []).map((f) => JSON.stringify([step.id, f.id]))
    ]);
}
