import { eventEvidence, sourceId } from './evidence.js';
import { authorEvent } from './receipts.js';
import { assessDelivery } from './delivery.js';
import { checkManuscriptOrder } from './publication.js';
import { sceneOrder } from './sceneOrder.js';
import { checkHistory, historyState, matchesScene, selectedFacets, storyText } from './history.js';
import { coverageCounts, unboundScenes } from './coverage.js';
export { unboundScenes } from './coverage.js';
export function checkStructure(p, known) {
    function requireRef(ref) {
        if (!known.has(ref))
            throw Error('找不到已登记的引用 ' + ref);
    }
    for (const b of p.beats ?? []) {
        if (b.place)
            requireRef(b.place);
        for (const t of b.threads)
            if (t !== '正文')
                requireRef('thread:' + t);
        for (const person of b.cast ?? [])
            requireRef(person.ref);
    }
    const pages = new Map(p.passages.map((t) => [t.id, t]));
    checkHistory(p, requireRef);
    const bound = new Set();
    for (const work of p.works ?? []) {
        if (work.id === 'main' && !work.prose)
            throw Error('main 是主手稿，请为其他作品指定独立 ID');
        const units = new Set();
        for (const s of work.style?.voices ?? [])
            requireRef('character:' + s.actor);
        for (const u of work.units) {
            if (units.has(u.id))
                throw Error('作品内编排编号重复 ' + u.id);
            units.add(u.id);
            for (const b of u.beats)
                requireRef('beat:' + b);
            if (u.pov)
                requireRef('character:' + u.pov);
            if (!u.show?.length && !u.reports?.length && !u.picks?.length)
                throw Error('编排须指定片段 picks、可见材料 show 或已送达消息 reports');
            if (u.reports?.length && !u.pov)
                throw Error('使用人物消息请指定视角人物 pov');
            if (!u.result)
                continue;
            const { pages: ids, blocks } = u.result;
            if (work.id === 'main' ? !ids || blocks : !blocks || ids)
                throw Error('作品内容格式与载体不符 ' + u.id);
            if (blocks) {
                for (const [i, b] of blocks.entries()) {
                    if (work.module === 'screenplay') {
                        const kind = b.part?.type;
                        if (!kind ||
                            (kind === 'heading') !== (i === 0) ||
                            (kind === 'end') !== (i === blocks.length - 1) ||
                            b.shot ||
                            b.caption ||
                            b.seconds ||
                            (b.covers && (kind === 'heading' || kind === 'end')))
                            throw Error('影视剧本需要场头、有序表演和收尾');
                    }
                    else if (b.part ||
                        ((b.shot || b.covers) &&
                            (work.module !== 'storyboard' ||
                                work.moduleVersion !== '2' ||
                                !b.shot ||
                                !b.seconds ||
                                !b.caption)))
                        throw Error('作品内容与镜头格式不符 ' + u.id);
                }
            }
            if (u.result.pageVersions && u.result.pageVersions.length !== ids?.length)
                throw Error('成稿版本须与段落逐一对应 ' + u.id);
            for (const id of ids ?? []) {
                if (!pages.has(id) || bound.has(id))
                    throw Error('手稿段落缺失或重复绑定 ' + id);
                if (pages.get(id).reveals.length)
                    throw Error('剧本段落请用 work.write 的 disclosed 标记本场消息');
                bound.add(id);
            }
        }
    }
    for (const t of pages.values())
        if (t.outcome && !bound.has(t.id))
            throw Error('失败事件须由已核对的剧本和编排支撑 ' + t.id);
    checkManuscriptOrder(p);
}
// A partial rewrite can remove the very sentence which disclosed a report.
// Keep the approved text, but never project its old disclosures onto a different version.
export function matchesPages(u, versions) {
    const r = u.result;
    return !r?.pages || r.pages.every((id, i) => versions.get(id) === r.pageVersions?.[i]);
}
export function scriptIndex(v, at = v.through) {
    const beats = new Map(v.project.beats?.map((b) => [b.id, b]));
    const events = new Map(v.events.filter((e) => e.at <= at).map((e) => [e.id, e]));
    const actions = new Map(v.project.actions.map((a) => [a.id, a]));
    const evidence = eventEvidence(v, at);
    const projectEvent = authorEvent(v.events, v.project);
    // Build a timeline only for facts a scene explicitly depends on.
    const keys = new Set();
    for (const b of beats.values())
        if (b.history?.kind === 'scene')
            for (const step of b.history.steps ?? [])
                for (const f of step.facts ?? [])
                    keys.add(f.key);
    const values = new Map();
    if (keys.size)
        for (const e of events.values())
            for (const [key, value] of Object.entries(e.sets)) {
                if (!keys.has(key))
                    continue;
                const list = values.get(key) ?? [];
                list.push({ at: e.at, value });
                values.set(key, list);
            }
    function factAt(key, at) {
        const list = values.get(key);
        if (!list)
            return;
        let lo = 0, hi = list.length;
        while (lo < hi) {
            const mid = (lo + hi) >>> 1;
            if (list[mid].at <= at)
                lo = mid + 1;
            else
                hi = mid;
        }
        return list[lo - 1]?.value;
    }
    const waiting = new Map(v.waiting.map((w) => [w.id, w]));
    const uses = new Map();
    for (const w of v.project.works ?? []) {
        const { byUnit } = assessDelivery(w);
        for (const u of w.units)
            for (const id of u.beats) {
                const list = uses.get(id) ?? [];
                list.push({ work: w.id, unit: u.id, ready: !byUnit.has(u.id) });
                uses.set(id, list);
            }
    }
    function inspect(b) {
        const eventsInBeat = b.sources.map((ref) => {
            const id = sourceId(ref);
            const e = events.get(id);
            const reviewed = e && projectEvent(e);
            const planned = actions.get(id);
            const proof = evidence.get(id);
            const delivered = e?.messages.flatMap((m, i) => {
                const time = e.at + (m.delay ?? 0);
                return time <= at ? [{ at: time, to: m.to, via: m.via, index: i }] : [];
            }) ?? [];
            return {
                id,
                at: e?.at ?? planned?.at,
                actor: e?.actor ?? planned?.actor,
                status: e?.status ?? (waiting.has(id) ? 'waiting' : planned ? 'planned' : 'missing'),
                issues: e?.issues ?? waiting.get(id)?.issues ?? [],
                changes: proof?.changes ?? [],
                uses: proof?.uses ?? [],
                delivered,
                causes: e?.causes ?? [],
                informedBy: reviewed?.informedBy ?? [],
                ...(reviewed?.considered && { considered: reviewed.considered })
            };
        });
        const state = eventsInBeat.some((e) => ['planned', 'waiting', 'missing'].includes(e.status))
            ? '待决'
            : eventsInBeat.some((e) => e.uses.length)
                ? '有后续影响'
                : eventsInBeat.some((e) => e.changes.length)
                    ? '局面变化'
                    : b.turn
                        ? '叙事判断'
                        : eventsInBeat.some((e) => e.delivered.length)
                            ? '消息已送达'
                            : '仅记录';
        return { ...b, state, evidence: eventsInBeat, works: uses.get(b.id) ?? [] };
    }
    const pages = new Map(v.project.passages.map((p) => [p.id, p]));
    const pageVersions = new Map(v.project.passages.map((p) => [p.id, p.version]));
    return { beats, events, actions, evidence, inspect, pages, pageVersions, factAt, through: at };
}
// World chronology is independent of publication order and manuscript coverage.
// A multi-source beat belongs at its last source, with stable ties.
export function scriptTimeline(index) {
    return sceneOrder(index.beats.values(), (ref) => {
        const id = sourceId(ref);
        return index.events.get(id)?.at ?? index.actions.get(id)?.at ?? -1;
    });
}
// Author only. Never feed story, intent or stakes to a work adapter.
export function scriptPage(v, { thread, limit = 12, offset = 0, query = '' }) {
    if (!Number.isSafeInteger(offset) || offset < 0)
        throw Error('offset 须为非负整数');
    const index = scriptIndex(v);
    const key = query.trim().toLowerCase();
    const labels = new Map(v.project.entities?.map((e) => [e.kind + ':' + e.id, e.name]));
    const label = (ref) => labels.get(ref);
    const rows = scriptTimeline(index).filter(({ beat: b }) => (thread === undefined || b.threads.includes(thread)) && matchesScene(b, key, label));
    const beats = [];
    let budget = 8000;
    for (const { beat: b, at } of rows.slice(offset, offset + Math.min(limit, 12))) {
        const { state, evidence, works } = index.inspect(b);
        const history = historyState(b, index);
        const story = storyText(b, label);
        const row = {
            ref: 'beat:' + b.id,
            at: at < 0 ? undefined : at,
            title: b.title,
            threads: b.threads,
            story: story.slice(0, 480),
            ...(history && { history: { ...history, gaps: history.gaps.slice(0, 2).map((s) => s.slice(0, 120)) } }),
            stakes: b.stakes.slice(0, 160),
            state,
            sources: evidence.slice(0, 3).map(({ id, status }) => ({ id, status })),
            works: works.slice(0, 3),
            ...(story.length > 480 || b.stakes.length > 160 || evidence.length > 3 || works.length > 3
                ? {
                    more: b.history
                        ? '用 world_read({script:true,beat:"' + b.id + '"}) 按 nextOffset 读现场'
                        : '用 world_read 的 refs 读完整节点'
                }
                : {})
        };
        const size = JSON.stringify(row).length + 1;
        if (beats.length && size > budget)
            break;
        beats.push(row);
        budget -= size;
    }
    const next = offset + beats.length;
    const legacy = !thread && !key && !offset ? unboundScenes(v.project) : [];
    return {
        through: v.through,
        offset,
        total: rows.length,
        beats,
        ...(!thread && !key && !offset && { coverage: coverageCounts(v) }),
        ...(next < rows.length && { nextOffset: next }),
        ...(legacy.length && {
            unbound: {
                total: legacy.length,
                scenes: legacy.slice(0, 6),
                next: '旧手稿保留原文。仅在作者要求补建时按原文顺序核对已有剧本，用 sources:["event:原事件ID"] 补缺失节点和编排，再 work.bind(unit,event)。不用重复写原文或重演事件。'
            }
        })
    };
}
export function unitSources(u, index) {
    const beats = u.beats.map((id) => {
        const b = index.beats.get(id);
        if (!b)
            throw Error('编排引用的剧本不存在 ' + id);
        return b;
    });
    const sources = [...new Set(beats.flatMap((b) => b.sources))];
    const events = sources.map((ref) => {
        const e = index.events.get(sourceId(ref));
        if (!e)
            throw Error('剧本尚未裁决 ' + ref + '，核对条件与 advance 时刻');
        return e;
    });
    const anchor = events.reduce((a, b) => (b.at > a.at ? b : a));
    const at = u.at ?? anchor.at;
    const later = events.filter((e) => e.at > at);
    if (later.length &&
        (!u.tellingAt || later.some((e) => !u.reports?.some((r) => r.source === 'event:' + e.id))))
        throw Error('编排早于剧本结果，请按时刻拆分 ' + u.id);
    const facets = selectedFacets(u, beats, index, at);
    const through = u.tellingAt ?? at;
    const reports = (u.reports ?? []).map((r) => {
        const event = index.events.get(sourceId(r.source));
        const m = event?.messages[r.index];
        if (!event || !m || !sources.includes(r.source) || m.to !== u.pov || event.at + (m.delay ?? 0) > through)
            throw Error('所选消息须来自本场节点，且在本场时刻已送达视角人物');
        return {
            at: event.at + (m.delay ?? 0),
            via: m.via,
            believes: m.believes,
            note: m.memory?.note,
            detail: m.fragment?.detail
        };
    });
    const selection = facets.length || reports.length ? JSON.stringify({ facets, reports }) : undefined;
    if (u.selection !== undefined && u.selection !== selection)
        throw Error('所选消息或片段已变化，请用 work.plan 重新选取材料，核对原稿后再写');
    return { beats, events, anchor, at, reports, facets, selection };
}
// A new plan can precede advance in the same batch. Pin it when the source
// first resolves. Reading an old project never fills in an optional field.
export function pinSelection(u, index) {
    if (u.selection !== undefined || (!u.picks?.length && !u.reports?.length))
        return;
    const { selection } = unitSources(u, index);
    if (selection)
        u.selection = selection;
}
export function mainPageId(unit, position, digest) {
    return (unit.length <= 196 ? unit : 'unit-' + digest(unit)) + '-' + position;
}
export function unitById(p, workId, id) {
    const work = p.works?.find((w) => w.id === workId);
    const unit = work?.units.find((u) => u.id === id);
    if (!work || !unit)
        throw Error('找不到编排，请先用 work.plan 指定剧本和披露材料');
    return { work, unit };
}
export function readableBlocks(p, w, u) {
    if (w.id !== 'main')
        return u.result?.blocks ?? [];
    const ids = new Set(u.result?.pages);
    return p.passages.filter((t) => ids.has(t.id)).map((t) => ({ text: t.text }));
}
