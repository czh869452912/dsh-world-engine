import { unitSources } from './script.js';
import { sourceId } from './evidence.js';
import { unboundScenes } from './coverage.js';
// Index once for a whole old manuscript. Both preview and work.bind require
// the actual anchor event, an unbroken run of pages and a free position.
export function bindingIndex(p, work) {
    const groups = new Map();
    const positions = new Map();
    for (const [i, page] of p.passages.entries()) {
        const group = groups.get(page.event) ?? [];
        group.push(page);
        groups.set(page.event, group);
        positions.set(page.id, i);
    }
    const owner = new Map();
    const range = new Map();
    let last = -1;
    for (const u of work.units) {
        range.set(u.id, { start: last + 1, end: p.passages.length });
        for (const id of u.result?.pages ?? []) {
            owner.set(id, u.id);
            last = positions.get(id);
        }
    }
    let next = p.passages.length;
    for (const u of [...work.units].reverse()) {
        range.get(u.id).end = next;
        if (u.result?.pages)
            next = positions.get(u.result.pages[0]);
    }
    return (u, event, anchor) => {
        if (work.id !== 'main' || work.module !== 'novel')
            throw Error('只能把旧正文关联到主手稿小说场次');
        if (anchor.id !== event || anchor.status !== 'success')
            throw Error('请引用本场已经成功发生的原手稿事件 ' + anchor.id);
        if (!u.result && (u.tellingAt ?? u.at ?? anchor.at) !== anchor.at)
            throw Error('关联会改变旧稿披露时刻，请先按原事件 T' + anchor.at + ' 核对编排');
        const pages = groups.get(event) ?? [];
        const start = positions.get(pages[0]?.id);
        if (!pages.length || pages.length > 100 || pages.some((page, i) => page !== p.passages[start + i]))
            throw Error('该事件须有连续的 1–100 段旧正文');
        if (pages.some((page) => page.reveals.length || page.outcome))
            throw Error('含原有披露或特殊结果的段落须先逐段复核，不能直接关联');
        for (const page of pages) {
            const claimed = owner.get(page.id);
            if (claimed && claimed !== u.id)
                throw Error('该段已关联主手稿场次 ' + claimed);
        }
        const slot = range.get(u.id);
        if (start < slot.start || start + pages.length > slot.end)
            throw Error('请按原文顺序编排，必要时用 work.plan 的 before 指定插入位置');
        return pages;
    };
}
// Suggestions are derived from the selected version. Nothing is guessed from
// names or text similarity, and ambiguous candidates never bind automatically.
export function bindingQueue(p, index, scenes = unboundScenes(p)) {
    if (!scenes.length)
        return [];
    const work = p.works?.find((w) => w.id === 'main');
    const check = work && bindingIndex(p, work);
    const deferred = new Map(p.scriptDecisions?.map((d) => [d.event, d]));
    const beats = new Map();
    const candidates = new Map();
    const conflicts = new Map();
    for (const b of index.beats.values()) {
        for (const ref of b.sources) {
            const id = sourceId(ref);
            const list = beats.get(id) ?? [];
            list.push(b.id);
            beats.set(id, list);
        }
    }
    if (work && check) {
        for (const u of work.units) {
            if (u.result)
                continue;
            try {
                const { anchor, at } = unitSources(u, index);
                if ((u.tellingAt ?? at) > index.through)
                    throw Error('讲述时刻尚未到达');
                check(u, anchor.id, anchor);
                const list = candidates.get(anchor.id) ?? [];
                list.push(u.id);
                candidates.set(anchor.id, list);
            }
            catch (error) {
                for (const id of u.beats)
                    for (const ref of index.beats.get(id)?.sources ?? [])
                        conflicts.set(sourceId(ref), error.message);
            }
        }
    }
    return scenes.map((row) => {
        const units = candidates.get(row.event) ?? [];
        const decision = deferred.get(row.event);
        const linked = beats.get(row.event) ?? [];
        const conflict = conflicts.get(row.event);
        const state = decision
            ? 'deferred'
            : units.length > 1 || (!units.length && conflict)
                ? 'conflict'
                : units.length === 1
                    ? 'ready'
                    : linked.length
                        ? 'planned'
                        : 'missing';
        return {
            ...row,
            state,
            beat: linked[0],
            unit: state === 'ready' ? units[0] : undefined,
            reason: decision?.reason ??
                (units.length > 1
                    ? '存在多个可绑定场次 · ' + units.slice(0, 4).join('、')
                    : !units.length
                        ? conflict
                        : undefined)
        };
    });
}
