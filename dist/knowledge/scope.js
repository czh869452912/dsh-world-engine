import { z } from 'zod';
import { mind, observe, snapshot, readWork } from '../engine/index.js';
import { id } from '../project/model.js';
import { visibleEntries } from './selection.js';
import { passageTimes } from '../project/chapters.js';
import { sourceId } from '../project/evidence.js';
import { matchesPages } from '../project/script.js';
import { usageEvidence } from '../project/historyReview.js';
import { stepsOf } from '../project/history.js';
import { publishedPages, publishedUnits } from '../project/publication.js';
// Stable IDs win, including actors in old books without a character sheet.
// A display name only works when it identifies exactly one character.
export function resolveActor(v, value) {
    const people = v.project.entities?.filter((e) => e.kind === 'character') ?? [];
    if (people.some((e) => e.id === value))
        return value;
    const matches = people.filter((e) => e.name === value);
    if (!matches.length || v.events.some((e) => e.actor === value || e.messages.some((m) => m.to === value)))
        return value;
    if (matches.length !== 1)
        throw Error('人物重名，请使用人物 ID');
    return matches[0].id;
}
function disclosedFacets(v, workId, actor, units, query, shown) {
    const work = v.project.works?.find((w) => w.id === workId);
    if (!work)
        return {};
    const beats = new Map(v.project.beats?.map((b) => [b.id, b]));
    const pages = new Map(v.project.passages.map((p) => [p.id, p]));
    const facets = units.flatMap((u) => {
        if (u.pov !== actor || !u.result?.uses?.length)
            return [];
        return usageEvidence(v.project, work, u, pages).flatMap(({ reference, active, page, link }) => {
            if (!active || !reference || (shown && (!page || !shown.has(page))))
                return [];
            const b = beats.get(reference.beat);
            if (!b || b.history?.stage)
                return [];
            const f = stepsOf(b)
                .find((s) => s.id === reference.step)
                ?.facets?.find((f) => f.id === reference.facet);
            return f?.viewer === actor && link.quote.includes(query) ? [{ via: f.via, text: link.quote }] : [];
        });
    });
    return facets.length ? { facets } : {};
}
export const observation = z
    .object({
    request: id,
    at: z.number().int().nonnegative(),
    cut: z.number().int().nonnegative(),
    mode: z.enum(['reader', 'author', 'character']),
    actor: id.optional(),
    work: id.optional(),
    query: z.string().max(400).optional()
})
    .strict();
function disclosedLog(v, actor, at, units, legacy = new Set()) {
    const allowed = new Map();
    for (const u of units)
        if (u.pov === actor)
            for (const position of u.result?.disclosed ?? []) {
                const r = u.reports[position];
                const id = sourceId(r.source);
                const set = allowed.get(id) ?? new Set();
                set.add(r.index);
                allowed.set(id, set);
            }
    const events = v.events.flatMap((e) => {
        if (e.at > at)
            return [];
        if (legacy.has(e.id))
            return [e];
        if (!allowed.has(e.id))
            return [];
        const messages = e.messages.flatMap((m, i) => {
            if (!allowed.get(e.id).has(i) || m.to !== actor || e.at + (m.delay ?? 0) > at)
                return [];
            const note = [m.memory?.note, m.fragment?.detail].filter(Boolean).join(' · ');
            return [
                { to: actor, via: m.via, delay: m.delay, believes: m.believes, ...(note && { memory: { note } }) }
            ];
        });
        return [{ ...e, messages }];
    });
    return { world: v.project.world, branch: v.project.branch, through: v.through, events };
}
export function scopedRead(db, book, input) {
    const scope = observation.parse(input);
    const v = db.ancestor(book, scope.request);
    const { at, cut, mode, query = '' } = scope;
    // Existing clients keep their last character when switching lenses.
    const actor = mode === 'character' && scope.actor ? resolveActor(v, scope.actor) : undefined;
    const { project: p } = v;
    if (at > v.through)
        throw Error('超出版本范围');
    const stamp = { line: v.book, revision: v.base + 1, at, cut, mode };
    const timeById = new Map(v.events.map((e) => [e.id, e.at]));
    if (scope.work && scope.work !== 'main') {
        if (mode === 'author')
            throw Error('其他作品只支持读者或人物回看');
        if (mode === 'character' && !actor)
            throw Error('请指定人物');
        const work = p.works?.find((w) => w.id === scope.work);
        const published = work && publishedUnits(work);
        if (!work || !published || cut > published.length)
            throw Error('超出作品范围');
        const beats = new Map(p.beats?.map((b) => [b.id, b]));
        const units = published.slice(0, cut).flatMap((u, i) => {
            const when = u.tellingAt ??
                u.at ??
                Math.max(...u.beats.flatMap((id) => beats.get(id).sources.map((ref) => timeById.get(sourceId(ref)) ?? Infinity)));
            return when <= at ? [{ number: i + 1, at: when, u }] : [];
        });
        if (mode === 'reader')
            return {
                ...stamp,
                units: units.flatMap(({ number, at, u }) => {
                    const blocks = u
                        .result.blocks.map(({ covers: _, ...b }) => b)
                        .filter((b) => {
                        const part = b.part, shot = b.shot;
                        const labels = part?.type === 'heading'
                            ? [part.scene, part.setting, part.time, ...part.cast]
                            : part?.type === 'dialogue'
                                ? [part.speaker, part.cue]
                                : [];
                        return [
                            b.text,
                            b.caption,
                            ...labels,
                            shot?.id,
                            shot?.camera,
                            shot?.framing,
                            shot?.blocking,
                            shot?.cut,
                            ...(shot?.dialogue?.flatMap((d) => [d.speaker, d.line, d.cue]) ?? []),
                            ...(shot?.poses?.map((k) => k.pose) ?? [])
                        ].some((s) => s?.includes(query));
                    });
                    return blocks.length ? [{ number, at, blocks }] : [];
                })
            };
        const log = disclosedLog(v, actor, at, units.map((item) => item.u));
        return {
            ...stamp,
            actor,
            mind: mind(log, actor, at),
            ...disclosedFacets(v, work.id, actor, units.map((i) => i.u), query),
            observations: observe(log, actor, at).filter((o) => JSON.stringify(o).includes(query))
        };
    }
    const published = mode === 'author' ? p.passages : publishedPages(p);
    if (cut > published.length)
        throw Error('超出版本范围');
    const times = passageTimes(v);
    const prefix = published.slice(0, cut);
    // Disclosure order is independent of event order. Never index the unseen suffix.
    const visible = prefix.filter((t) => (times.get(t.id) ?? Infinity) <= at);
    const passages = prefix.flatMap((t, i) => {
        const when = times.get(t.id);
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
        const shown = new Map(visible.map((t) => [t.id, t.version]));
        const units = p.works?.find((w) => w.id === 'main')?.units.filter((u) => u.result?.pages && matchesPages(u, shown)) ??
            [];
        const limited = disclosedLog(v, actor, at, units, known);
        return {
            ...stamp,
            actor,
            mind: mind(limited, actor, at),
            ...disclosedFacets(v, 'main', actor, p.works?.find((w) => w.id === 'main')?.units ?? [], query, new Set(shown.keys())),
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
