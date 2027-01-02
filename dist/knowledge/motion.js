import { readWork } from '../engine/index.js';
export function changesAt(view, entries, time, viewer) {
    const changes = [];
    if (viewer) {
        for (const entry of entries)
            if (entry.at === time)
                changes.push({ kind: 'delivery', entry, text: viewer + ' 收到 · ' + entry.name });
        return changes;
    }
    const names = new Map(view.project.entities?.map((e) => [e.kind + ':' + e.id, e.name]));
    const person = (id) => names.get('character:' + id) ?? id;
    const site = (id) => names.get('location:' + id) ?? id;
    const index = new Map(entries.map((v) => [v.event?.id, v]));
    const positions = new Map();
    for (const entry of entries) {
        const e = entry.event;
        if (!e)
            continue;
        for (const m of e.messages) {
            if (e.at + (m.delay ?? 0) === time)
                changes.push({
                    kind: 'delivery',
                    entry,
                    actor: m.to,
                    text: person(m.to) + ' · ' + m.via + ' · ' + entry.name
                });
        }
        if (e.status !== 'success')
            continue;
        for (const [k, value] of Object.entries(e.sets)) {
            if (!k.startsWith('位置/') || typeof value !== 'string')
                continue;
            const actor = k.slice(3), prior = positions.get(actor);
            positions.set(actor, value);
            if (prior && value !== prior && e.at === time) {
                const leaving = value === '在途';
                changes.push({
                    kind: leaving ? 'departure' : 'arrival',
                    actor,
                    site: leaving ? prior : value,
                    entry,
                    text: person(actor) + (leaving ? ' 离开 ' + site(prior) : ' 抵达 ' + site(value))
                });
            }
        }
    }
    const p = view.project;
    if (p.promises.length) {
        // Only consider a contiguous manuscript prefix. A flash-forward may block a later paragraph.
        const firstHidden = p.passages.findIndex((v) => !index.has(v.event));
        const cut = firstHidden < 0 ? p.passages.length : firstHidden;
        const review = readWork({ ...p, id: p.world }, { ...view, world: p.world, branch: p.branch }, cut);
        for (const c of review.promises) {
            const entry = index.get(c.anchors.at(-1));
            if (c.state === '可回收' && entry)
                changes.unshift({ kind: 'promise', entry, text: '伏笔可回收 · ' + c.title });
        }
    }
    return changes;
}
