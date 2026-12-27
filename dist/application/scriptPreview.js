import { scriptIndex, scriptTimeline } from '../project/script.js';
import { historyState } from '../project/history.js';
import { usageEvidence } from '../project/historyReview.js';
import { changes } from '../project/changes.js';
import { sourceId } from '../project/evidence.js';
// Use the same count for the compact previews and the script directory.
// Re-timing a source can move a scene without changing any of its text.
export function scriptEdits(before, after) {
    const from = before.project.beats ?? [];
    const to = after.project.beats ?? [];
    const changed = new Set(changes(from, to).map((b) => b.id));
    if (from.length && to.length) {
        const times = (v) => {
            const map = new Map(v.project.actions.map((a) => [a.id, a.at]));
            for (const e of v.events)
                if (e.at <= v.through)
                    map.set(e.id, e.at);
            return map;
        };
        const old = times(before), current = times(after);
        for (const b of to)
            if (!changed.has(b.id) &&
                b.sources.some((ref) => old.get(sourceId(ref)) !== current.get(sourceId(ref))))
                changed.add(b.id);
    }
    return changed;
}
// Only the author reader gets these fragments. Keep the accepted book on
// the client and the draft project, task and other works on the server.
export function scriptPreview(before, after, offset = 0) {
    const from = before.project, to = after.project;
    const changed = scriptEdits(before, after);
    if (!changed.size)
        return { total: 0, scenes: [] };
    const index = scriptIndex(after);
    const order = scriptTimeline(index);
    // Reuse unchanged cards by ID. Send the authoritative order (including
    // same-tick act ordering) and page at scene boundaries, never within a line.
    const pages = new Map(to.passages.map((p, i) => [p.id, i]));
    const citations = (to.works ?? []).flatMap((w) => w.units.flatMap((u) => {
        if (!u.result?.uses?.length || !u.beats.some((id) => changed.has(id)))
            return [];
        return usageEvidence(to, w, u, index.pages).flatMap(({ reference, page, shot, link, active }) => reference && changed.has(reference.beat)
            ? [
                {
                    beat: reference.beat,
                    step: reference.step,
                    w: { id: w.id, title: w.title, prose: w.prose, module: w.module },
                    e: { page, shot, active, link: { row: link.row, quote: link.quote } },
                    position: page ? pages.get(page) : undefined
                }
            ]
            : []);
    }));
    const uses = new Map();
    for (const row of citations) {
        const list = uses.get(row.beat) ?? [];
        list.push(row);
        uses.set(row.beat, list);
    }
    function card({ beat, at }) {
        if (!changed.has(beat.id))
            return beat.id;
        return { beat: index.inspect(beat), at, info: historyState(beat, index), uses: uses.get(beat.id) };
    }
    const scenes = [];
    let length = 0;
    for (let i = offset; i < order.length; i++) {
        const row = card(order[i]);
        const size = JSON.stringify(row).length;
        if (scenes.length && length + size > 64000)
            break;
        scenes.push(row);
        length += size;
    }
    const next = offset + scenes.length;
    const names = new Map(from.entities?.map((e) => [e.kind + ':' + e.id, e.name]));
    return {
        total: changed.size,
        scenes,
        ...(next < order.length && { next }),
        ...(offset === 0 && {
            names: to.entities?.flatMap(({ kind, id, name }) => names.get(kind + ':' + id) === name ? [] : [{ kind, id, name }])
        })
    };
}
