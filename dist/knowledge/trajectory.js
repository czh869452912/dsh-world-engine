import { eventLabel, eventScenes, sceneHeadline, sceneSummary } from './eventScenes.js';
import { graph } from './graph.js';
import { network } from './network.js';
import { storyTracks } from '../project/threads.js';
import { authorSources } from '../project/receipts.js';
import { assessAnchors, conditionLabel } from '../project/anchors.js';
// Both the detailed Web track and the compact Go ruler mark the arrival,
// including simultaneous deliveries, only after it actually occurred.
export function* deliveries(view) {
    for (const e of view.events) {
        for (const [i, message] of e.messages.entries()) {
            const at = e.at + (message.delay ?? 0);
            if (at <= view.through)
                yield { source: e.id, i, at, message };
        }
    }
}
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
        'lore',
        'holding',
        'goal',
        'drive',
        'deal',
        'surety',
        'practice',
        'verification',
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
    const tracks = storyTracks(view);
    const sources = authorSources(view.events, view.project);
    const { lane, lanes, hidden, beats } = tracks;
    const scenes = eventScenes(view, view.through, tracks);
    const happened = new Map(view.events.map((e) => [e.id, e.at]));
    const editable = new Set(view.project.actions.map((a) => a.id));
    const events = view.events.map((e) => {
        const ref = 'event:' + e.id;
        const scene = scenes.get(e.id);
        const refs = new Set(scene.credits.map((c) => c.ref).filter((ref) => known.has(ref)));
        for (const id of tracks.linked(e))
            if (known.has('thread:' + id))
                refs.add('thread:' + id);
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
            scene,
            editable: editable.has(e.id),
            track: lane(e),
            ...(beats.has(e.id) && { tracks: lanes(e), beats: beats.get(e.id).map((b) => b.id) }),
            offstage: hidden(e),
            origin: e.fragment?.origin && (happened.get(e.fragment.origin) ?? Infinity) <= e.at
                ? e.fragment.origin
                : undefined,
            causes: e.causes,
            informedBy: sources(e),
            at: e.at,
            title: sceneHeadline(scene, eventLabel(e)),
            detail: sceneSummary(scene, e.fragment?.detail),
            actor: e.actor,
            status: e.status,
            refs: [...refs],
            sets: e.sets
        };
    });
    const names = new Map(entities.map((e) => [e.ref, e.title]));
    const receipts = Array.from(deliveries(view), ({ source, i, at, message: m }) => ({
        id: source + '#' + i,
        source,
        at,
        title: m.via,
        actor: m.to,
        recipient: names.get('character:' + m.to) ?? m.to,
        detail: m.memory?.note ?? m.fragment?.detail,
        refs: ['character:' + m.to],
        sets: m.believes
    }));
    const anchors = assessAnchors(view).map((a, i) => ({
        ...a,
        condition: conditionLabel(view.project.storyAnchors[i])
    }));
    return { request, entities, events, receipts, anchors, network: network(view) };
}
