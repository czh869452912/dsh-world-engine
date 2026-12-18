import { impact } from '../engine/index.js';
import { assetTarget } from './media.js';
import { orderedProfile } from './dossier.js';
/** Trace explicit evidence on both sides. A changed cause can warrant review
 * even if an existing downstream event still has the same successful outcome. */
export function revisionImpact(before, after, events, passages) {
    const roots = new Set(events.map((c) => c.id));
    const edited = new Set(passages.map((c) => c.id));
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
        const log = { ...view, world: view.project.world, branch: view.project.branch };
        const graph = impact(log, view.events.filter((e) => roots.has(e.id)).map((e) => e.id));
        const affected = new Set(graph.affected);
        const refs = view.project.passages.flatMap((p, i) => {
            const evidence = affected.has(p.event);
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
        return { ...graph, passages: refs, promises, assets };
    }
    return { before: scan(before), after: scan(after) };
}
