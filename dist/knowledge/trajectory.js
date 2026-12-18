import { graph } from './graph.js';
import { network } from './network.js';
import { storyTracks } from '../project/threads.js';
import { assessAnchors, conditionLabel } from '../project/anchors.js';
// Author map. Read one pinned snapshot, never the mutable head of another line.
export function trajectory(db, book, request) {
    const view = db.ancestor(book, request);
    const g = graph(view, view.through, db.registry);
    const trackable = new Set([
        'character',
        'location',
        'object',
        'faction',
        'thread',
        'holding',
        'goal',
        'drive',
        'deal',
        'journey',
        'fact',
        'routine',
        'promise',
        'occupation'
    ]);
    const entities = [...g.nodes.values()]
        .filter((n) => trackable.has(n.type))
        .map(({ ref, type, title }) => ({ ref, type, title }));
    const known = new Set(entities.map((n) => n.ref));
    const { lane, hidden } = storyTracks(view);
    const happened = new Map(view.events.map((e) => [e.id, e.at]));
    const editable = new Set(view.project.actions.map((a) => a.id));
    const events = view.events.map((e) => {
        const ref = 'event:' + e.id;
        const refs = new Set();
        for (const link of g.links.get(ref) ?? []) {
            if (link.kind === 'informs')
                continue;
            const peer = link.from === ref ? link.to : link.from;
            if (known.has(peer))
                refs.add(peer);
            if (peer.startsWith('journey:') || peer.startsWith('deal:')) {
                for (const other of g.links.get(peer) ?? []) {
                    const next = other.from === peer ? other.to : other.from;
                    if (known.has(next))
                        refs.add(next);
                }
            }
        }
        return {
            id: e.id,
            editable: editable.has(e.id),
            track: lane(e),
            offstage: hidden(e),
            origin: e.fragment?.origin && (happened.get(e.fragment.origin) ?? Infinity) <= e.at
                ? e.fragment.origin
                : undefined,
            causes: [...new Set([...e.causes, ...e.informedBy])],
            at: e.at,
            title: e.fragment?.title ?? e.id,
            detail: e.fragment?.detail,
            actor: e.actor,
            status: e.status,
            refs: [...refs],
            sets: e.sets
        };
    });
    const receipts = view.events.flatMap((e) => e.messages.flatMap((m, i) => {
        const at = e.at + (m.delay ?? 0);
        if (at > view.through)
            return [];
        return [
            {
                id: e.id + '#' + i,
                source: e.id,
                at,
                title: m.via,
                actor: m.to,
                detail: m.memory?.note ?? m.fragment?.detail,
                refs: ['character:' + m.to],
                sets: m.believes
            }
        ];
    }));
    const anchors = assessAnchors(view).map((a, i) => ({
        ...a,
        condition: conditionLabel(view.project.storyAnchors[i])
    }));
    return { request, entities, events, receipts, anchors, network: network(view) };
}
