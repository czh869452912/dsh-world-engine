import { z } from 'zod';
import { mind, observe, snapshot, readWork } from '../engine/index.js';
import { id } from '../project/model.js';
import { visibleEntries } from './selection.js';
export const observation = z
    .object({
    request: id,
    at: z.number().int().nonnegative(),
    cut: z.number().int().nonnegative(),
    mode: z.enum(['reader', 'author', 'character']),
    actor: id.optional(),
    query: z.string().max(400).optional()
})
    .strict();
export function scopedRead(db, book, input) {
    const scope = observation.parse(input);
    const v = db.ancestor(book, scope.request);
    const { at, cut, mode, actor, query = '' } = scope;
    const { project: p } = v;
    if (at > v.through || cut > p.passages.length)
        throw Error('超出版本范围');
    const stamp = { line: v.book, revision: v.base + 1, at, cut, mode };
    const timeById = new Map(v.events.map((e) => [e.id, e.at]));
    const prefix = p.passages.slice(0, cut);
    // Disclosure order is independent of event order. Never index the unseen suffix.
    const visible = prefix.filter((t) => (timeById.get(t.event) ?? Infinity) <= at);
    const passages = prefix.flatMap((t, i) => {
        const when = timeById.get(t.event);
        if (when === undefined || when > at || ![t.chapter, t.text].some((x) => x?.includes(query)))
            return [];
        return [{ number: i + 1, chapter: t.chapter, text: t.text, at: when }];
    });
    if (mode === 'reader')
        return { ...stamp, passages };
    const log = { ...v, world: p.world, branch: p.branch };
    if (mode === 'character') {
        if (!actor)
            throw Error('请指定人物');
        // Restrict the character's knowledge to reports from explicitly disclosed events.
        const known = new Set(visible.flatMap((t) => t.reveals));
        const events = v.events.filter((e) => known.has(e.id) && e.at <= at);
        const limited = { ...log, events };
        return {
            ...stamp,
            actor,
            mind: mind(limited, actor, at),
            observations: observe(limited, actor, at).filter((o) => JSON.stringify(o).includes(query))
        };
    }
    return {
        ...stamp,
        passages,
        events: visibleEntries(v, at, '')
            .filter((e) => [e.name, e.track, e.text, e.event?.actor].some((x) => x?.includes(query)))
            .map((e) => ({ at: e.at, title: e.name, actor: e.event?.actor, text: e.text, track: e.track })),
        facts: Object.fromEntries([...snapshot(log, at)].map(([k, x]) => [k, x.value])),
        promises: readWork({ ...p, id: p.world }, log, cut).promises.filter((promise) => promise.anchors.every((id) => (timeById.get(id) ?? Infinity) <= at) && promise.title.includes(query))
    };
}
