import { impact } from '../engine/index.js';
import { assetTarget } from './media.js';
import { orderedProfile } from './dossier.js';
import { sourceId } from './evidence.js';
import { authorEvent } from './receipts.js';
import { usageEvidence } from './historyReview.js';
import { stepsOf, stepSource, pickKey } from './history.js';
/** Trace explicit evidence on both sides. A changed cause can warrant review
 * even if an existing downstream event still has the same successful outcome. */
export function revisionImpact(before, after, events, passages) {
    const roots = new Set(events.map((c) => c.id));
    const edited = new Set(passages.map((c) => c.id));
    const oldBeats = new Map(before.project.beats?.map((b) => [b.id, JSON.stringify(b)]));
    const newBeats = new Map(after.project.beats?.map((b) => [b.id, JSON.stringify(b)]));
    const updated = new Set([...oldBeats.keys(), ...newBeats.keys()].filter((id) => oldBeats.get(id) !== newBeats.get(id)));
    const facets = (v) => {
        const result = new Map();
        for (const b of v.project.beats ?? []) {
            if (!updated.has(b.id))
                continue;
            for (const s of stepsOf(b))
                for (const f of s.facets ?? []) {
                    result.set(pickKey({ beat: b.id, step: s.id, facet: f.id }), JSON.stringify([stepSource(b, s), s.outcome, s.changes, s.facts, f]));
                }
        }
        return result;
    };
    const oldFacets = facets(before), newFacets = facets(after);
    const entities = (v) => new Map((v.project.entities ?? []).map((e) => [
        e.kind + ':' + e.id,
        JSON.stringify([e.name, e.aliases, e.summary, orderedProfile(e.profile)])
    ]));
    const old = entities(before), next = entities(after);
    const revisions = new Set([...old.keys(), ...next.keys()].filter((key) => old.get(key) !== next.get(key)));
    const prior = new Map(before.project.passages.map((p, i) => [p.id, i]));
    after.project.passages.forEach((p, i) => {
        if (prior.has(p.id) && prior.get(p.id) !== i)
            edited.add(p.id);
    });
    function scan(view) {
        const byId = new Map(view.project.beats?.map((b) => [b.id, b]));
        const pages = new Map(view.project.passages.map((p) => [p.id, p]));
        const log = {
            ...view,
            world: view.project.world,
            branch: view.project.branch,
            events: view.events.map(authorEvent(view.events, view.project))
        };
        const graph = impact(log, view.events.filter((e) => roots.has(e.id)).map((e) => e.id));
        const affected = new Set(graph.affected);
        const beats = new Set(view.project.beats
            ?.filter((b) => updated.has(b.id) || b.sources.some((ref) => affected.has(sourceId(ref))))
            .map((b) => b.id));
        const units = (view.project.works ?? []).flatMap((w) => w.units.flatMap((u) => {
            if (!u.beats.some((id) => beats.has(id)) && !u.result?.pages?.some((id) => edited.has(id)))
                return [];
            const links = usageEvidence(view.project, w, u, pages).flatMap(({ reference: r, page, shot, link, active }) => {
                if (!r)
                    return [];
                const key = pickKey(r);
                const source = byId.get(r.beat);
                const step = source && stepsOf(source).find((s) => s.id === r.step);
                const ref = source && step && stepSource(source, step);
                if (oldFacets.get(key) === newFacets.get(key) &&
                    !(ref && affected.has(sourceId(ref))) &&
                    !(page && edited.has(page)))
                    return [];
                return [{ ...r, page, shot, row: link.row, quote: link.quote, active }];
            });
            return [{ work: w.id, unit: u.id, pages: u.result?.pages ?? [], ...(links.length && { links }) }];
        }));
        const linked = new Set(units.flatMap((u) => u.pages));
        const refs = view.project.passages.flatMap((p, i) => {
            const evidence = affected.has(p.event) || linked.has(p.id);
            return evidence || edited.has(p.id)
                ? [{ passage: p.id, position: i + 1, event: p.event, evidence, edited: edited.has(p.id) }]
                : [];
        });
        const ids = new Set(refs.map((r) => r.passage));
        const promises = view.project.promises.flatMap((p, index) => {
            const anchors = [p.seed, ...p.evidence, p.payoff].flatMap((a, i) => a && ids.has(a.passage)
                ? [
                    {
                        passage: a.passage,
                        quote: a.quote,
                        role: i === 0 ? 'seed' : i === p.evidence.length + 1 ? 'payoff' : 'evidence'
                    }
                ]
                : []);
            return anchors.length ? [{ index, question: p.question, anchors }] : [];
        });
        const people = new Set(), threads = new Set();
        for (const beat of view.project.beats ?? [])
            if (beats.has(beat.id)) {
                if (beat.history?.kind === 'scene')
                    for (const id of beat.history.present ?? [])
                        people.add(id);
                for (const t of beat.threads)
                    threads.add(t);
                for (const c of beat.cast ?? [])
                    if (c.ref.startsWith('character:'))
                        people.add(c.ref.slice(10));
            }
        for (const e of view.events)
            if (affected.has(e.id)) {
                if (e.fragment)
                    threads.add(e.fragment.track);
                if (e.actor)
                    people.add(e.actor);
                for (const n of e.fragment?.relation?.slice(0, 2) ?? [])
                    people.add(n);
                for (const m of e.messages)
                    people.add(m.to);
            }
        const chapters = new Set(view.project.passages.filter((p) => ids.has(p.id)).map((p) => p.chapter));
        const assets = view.project.assets.flatMap((asset) => {
            const links = asset.links?.filter((l) => {
                if (revisions.has(assetTarget(l)))
                    return true;
                switch (l.kind) {
                    case 'passage':
                        return ids.has(l.id);
                    case 'event':
                        return affected.has(l.id);
                    case 'thread':
                        return threads.has(l.id);
                    case 'person':
                    case 'character':
                        return people.has(l.id);
                    case 'chapter':
                        return chapters.has(l.id);
                    default:
                        return false;
                }
            });
            return links?.length
                ? [{ name: asset.name, mediaId: asset.mediaId, revision: asset.revision, links }]
                : [];
        });
        return {
            ...graph,
            passages: refs,
            promises,
            assets,
            ...((beats.size || units.length) && { beats: [...beats], units })
        };
    }
    return { before: scan(before), after: scan(after) };
}
