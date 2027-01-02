import { earlierScene } from '../knowledge/viewContext.js';
import { matchesPages, readableBlocks, scriptIndex, scriptTimeline, unitById } from '../project/script.js';
import { historyGaps, stepsOf } from '../project/history.js';
import { usageEvidence } from '../project/historyReview.js';
import { currentBasis } from '../project/works.js';
import { opening, tail } from '../project/excerpts.js';
import { sourceId } from '../project/evidence.js';
// Shared by the author comparison and the independent writer. No excerpts,
// counts, positions or search tokens from other viewpoints may cross here.
export function* priorWriting(v, index, work, unit, beat, start) {
    const position = work.units.indexOf(unit);
    const timeline = scriptTimeline(index);
    const positions = new Map(timeline.map(({ beat }, i) => [beat.id, i]));
    const current = positions.get(beat.id);
    // Index once for long primary manuscripts. The accepted reading order
    // can differ from the order in which paragraph ids were allocated.
    const pageOrder = work.id === 'main' ? new Map(v.project.passages.map((p, i) => [p.id, i])) : undefined;
    for (let i = position - 1; i >= 0; i--) {
        const prev = work.units[i];
        if (prev.pov !== unit.pov ||
            prev.view !== unit.view ||
            !prev.result ||
            prev.result.draft ||
            prev.beats.some((b) => (positions.get(b) ?? Infinity) >= current || !earlierScene(index, index.beats.get(b), beat, start)) ||
            (prev.tellingAt ?? prev.at ?? 0) > start ||
            !matchesPages(prev, index.pageVersions) ||
            !currentBasis(work, prev, index) ||
            !usageEvidence(v.project, work, prev, index.pages).some((link) => link.active))
            continue;
        const blocks = pageOrder && prev.result.pages
            ? prev.result.pages
                .map((id) => pageOrder.get(id))
                .sort((a, b) => a - b)
                .map((i) => v.project.passages[i])
            : readableBlocks(v.project, work, prev);
        const when = prev.tellingAt ??
            prev.at ??
            Math.max(...prev.beats.map((id) => (positions.get(id) === undefined ? 0 : timeline[positions.get(id)].at)));
        yield { prev, blocks, when };
    }
}
// Author only. The latest thread to move may be offstage. Keep the actual
// turn at the end of the main scene separate from its introductory summary.
export function scriptEnding(index, timeline = scriptTimeline(index)) {
    for (let i = timeline.length - 1; i >= 0; i--) {
        const { beat, at } = timeline[i];
        const h = beat.history;
        if (at > index.through || !beat.threads.includes('正文') || h?.kind !== 'scene' || h.stage)
            continue;
        if (historyGaps(beat, index).length)
            return { beat: beat.id, at, review: true };
        const last = stepsOf(beat).slice(-2).map((s) => ({
            step: s.id, actor: s.actor, kind: s.kind, text: tail(s.text, 145)
        }));
        return { beat: beat.id, at, last, end: tail(h.end, 165) };
    }
}
// Author-only review uses the actual published order, including legacy
// passages between units. It is never part of a writing brief or lookup.
export function manuscriptContinuity(v, workId, unitId) {
    const { work, unit } = unitById(v.project, workId, unitId);
    if (work.module !== 'novel')
        throw Error('连读请指定已有小说正文的场次。');
    const index = scriptIndex(v);
    const lines = [];
    if (workId === 'main') {
        const owners = new Map();
        for (const u of work.units)
            for (const page of u.result?.pages ?? [])
                owners.set(page, u);
        for (const p of v.project.passages)
            lines.push({ unit: owners.get(p.id), text: p.text, page: p.id, version: p.version, row: lines.length + 1 });
    }
    else {
        for (const u of work.units)
            for (const [i, b] of (u.result?.blocks ?? []).entries())
                lines.push({ unit: u, text: b.text, row: i + 1 });
    }
    const first = lines.findIndex((l) => l.unit === unit);
    if (first < 0)
        throw Error('本场尚无可连读的文字，请先核对场次与原稿。');
    let last = lines.length - 1;
    while (lines[last].unit !== unit)
        last--;
    function edge(line, side) {
        if (!line)
            return;
        const { unit: owner, text, ...position } = line;
        const state = !owner ? 'passage'
            : owner.result?.draft ? 'draft'
                : matchesPages(owner, index.pageVersions) && currentBasis(work, owner, index) ? 'current' : 'review';
        const quote = side === 'end' ? tail(text, 340) : opening(text, 340);
        return {
            ...position,
            unit: owner?.id,
            pov: owner?.pov,
            view: owner?.view,
            state,
            text: quote,
            ...(quote !== text && { excerpt: side })
        };
    }
    const beat = index.beats.get(unit.beats[0]);
    const start = Math.min(...unit.beats.flatMap((id) => {
        const b = index.beats.get(id);
        return b ? b.sources.map((ref) => index.events.get(sourceId(ref))?.at ?? -1) : [-1];
    }));
    const prior = beat && start >= 0 && Number.isFinite(start)
        ? priorWriting(v, index, work, unit, beat, start).next().value
        : undefined;
    return {
        work: workId,
        unit: unitId,
        before: edge(lines[first - 1], 'end'),
        opening: edge(lines[first], 'start'),
        ending: edge(lines[last], 'end'),
        after: edge(lines[last + 1], 'start'),
        ...(prior && {
            sameView: {
                unit: prior.prev.id,
                at: prior.when,
                text: tail(prior.blocks.map((b) => b.text).join('\n'), 500)
            }
        }),
        ...(lines.slice(first, last + 1).some((l) => l.unit !== unit) && { interleaved: true }),
        review: '仅供作者连读。核对紧邻原文与同视角上次停笔处，留意重复、漏答和有意跳切。后文不得倒灌给人物。'
    };
}
