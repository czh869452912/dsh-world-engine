import { storyTracks } from './threads.js';
import { historyState, stepsOf, stepSource } from './history.js';
import { usageEvidence } from './historyReview.js';
import { currentBasis } from './works.js';
import { scriptIndex } from './script.js';
import { scriptCoverage } from './coverage.js';
import { bindingQueue } from './bindings.js';
export { scriptCoverage } from './coverage.js';
import { sourceId } from './evidence.js';
function page(items, offset, budget = 9400, limit = 32) {
    const rows = [];
    for (const row of items.slice(offset, offset + Math.min(32, limit))) {
        budget -= JSON.stringify(row).length + 1;
        if (rows.length && budget < 0)
            break;
        rows.push(row);
    }
    const nextOffset = offset + rows.length;
    return { offset, total: items.length, rows, ...(nextOffset < items.length && { nextOffset }) };
}
export function scriptReading(v, args) {
    const { beat, step, event, coverage, offset = 0, limit } = args;
    if (!Number.isSafeInteger(offset) || offset < 0)
        throw Error('offset 须为非负整数');
    if ([beat, event, coverage].filter(Boolean).length !== 1 || (step && !beat))
        throw Error('请选 beat、event 或 coverage 之一，step 只与 beat 搭配');
    if (coverage) {
        const c = scriptCoverage(v);
        if (coverage !== 'missing' &&
            coverage !== 'unbound' &&
            coverage !== 'summaries' &&
            coverage !== 'deferred')
            throw Error('coverage 可选 missing、unbound、summaries 或 deferred');
        const rows = coverage === 'unbound' ? bindingQueue(v.project, scriptIndex(v), c.unbound) : c[coverage];
        return { coverage, ...page(rows, offset, undefined, limit) };
    }
    const index = scriptIndex(v);
    if (event) {
        const e = index.events.get(event);
        if (!e)
            throw Error('请按事件 ID 核对已发生的原事件');
        const tracks = storyTracks(v);
        const rows = v.project.passages.flatMap((p, i) => (p.event === event ? [{ ...p, position: i + 1 }] : []));
        return {
            event,
            at: e.at,
            status: e.status,
            actor: e.actor,
            threads: tracks.lanes(e),
            beats: tracks.beats.get(event)?.map((b) => b.id) ?? [],
            ...page(rows, offset, undefined, limit)
        };
    }
    const b = index.beats.get(beat);
    if (!b)
        throw Error('请用 script:true 查找节点编号 beat');
    const h = b.history;
    const rows = stepsOf(b).filter((s) => !step || s.id === step);
    if (step && !rows.length)
        throw Error('找不到原步骤，请按 beat 重新读取步骤 ID');
    const state = historyState(b, index);
    const base = {
        beat: b.id,
        version: b.version,
        summary: state && { ...state, gaps: state.gaps.slice(0, 2).map((s) => s.slice(0, 160)) }
    };
    if (step) {
        const item = rows[0];
        const source = stepSource(b, item);
        const when = source && index.events.get(sourceId(source))?.at;
        const positions = new Map(v.project.passages.map((p, i) => [p.id, i + 1]));
        const links = (v.project.works ?? []).flatMap((w) => w.units.flatMap((u) => {
            if (!u.beats.includes(b.id) || !u.result?.uses?.length)
                return [];
            const current = currentBasis(w, u, index);
            // Legacy results have no saved pick identities. Never guess them from
            // the replacement plan when the old basis is no longer verifiable.
            if (!current && !u.result.evidence)
                return [];
            return usageEvidence(v.project, w, u, index.pages).flatMap((e) => e.reference?.beat === b.id && e.reference.step === step
                ? [
                    {
                        work: w.id,
                        unit: u.id,
                        resultVersion: u.result?.version,
                        facet: e.reference.facet,
                        pick: e.link.pick,
                        quote: e.link.quote,
                        page: e.page,
                        ...(e.page && { position: positions.get(e.page) }),
                        pageVersion: u.result?.pageVersions?.[e.link.row - 1],
                        row: e.link.row,
                        shot: e.shot,
                        active: e.active && current
                    }
                ]
                : []);
        }));
        return { ...base, step: item, source, at: when, uses: page(links, offset, 1800, limit) };
    }
    const { id, version, history, sources, cast, ...details } = b;
    const { steps, present, ...header } = h?.kind === 'scene' ? h : { steps: undefined, present: undefined, ...h };
    // Separate header, cast and intact steps so stable IDs and dialogue are
    // never split. A follow-up read with step returns its exact revisions.
    const parts = [
        ...(h ? [{ header }] : []),
        ...Object.entries(details).map(([key, value]) => ({ [key]: value })),
        ...sources.map((source) => ({ source })),
        ...(cast ?? []).map((person) => ({ cast: person })),
        ...(present ?? []).map((actor) => ({ present: actor })),
        ...rows.map((s) => {
            const source = stepSource(b, s);
            return { step: s, source, at: source && index.events.get(sourceId(source))?.at };
        })
    ];
    return {
        ...base,
        ...(h?.kind !== 'scene' && { story: b.story ?? b.choice, history: h }),
        ...page(parts, offset, undefined, limit)
    };
}
