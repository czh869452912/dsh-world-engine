import { observe } from '../engine/index.js';
import { neighborhood, nodeRef } from './neighborhood.js';
import { eventScenes, sceneHeadline, sceneSummary } from './eventScenes.js';
export function visibleEntries(view, time, viewer) {
    const scenes = viewer ? undefined : eventScenes(view, time);
    const log = { ...view, world: view.project.world, branch: view.project.branch };
    return viewer
        ? observe(log, viewer, time).map((o) => ({
            at: o.at,
            name: o.fragment?.title ?? o.via,
            track: o.fragment?.track ?? '消息',
            text: [o.memory?.note, o.fragment?.detail].filter(Boolean).join(' · ') || JSON.stringify(o.beliefs),
            positions: o.beliefs,
            relation: o.fragment?.relation
        }))
        : view.events
            .filter((e) => e.at <= time)
            .map((e) => {
            const scene = scenes.get(e.id);
            return {
                scene,
                at: e.at,
                name: sceneHeadline(scene, e.fragment?.title ?? e.decision?.rule ?? e.id),
                track: scene.moments.length
                    ? scene.tracks.join(' / ')
                    : (e.fragment?.track ?? e.goal ?? scene.actor ?? '世界'),
                text: sceneSummary(scene, e.fragment?.detail),
                relation: e.fragment?.relation,
                recipients: [
                    ...new Set(e.messages.filter((m) => e.at + (m.delay ?? 0) <= time).map((m) => m.to))
                ],
                event: e
            };
        });
}
export function describeSelection(view, focus) {
    const { time, viewer, kind, key, base } = focus;
    if (view.base + 1 !== base)
        throw Error('正史已更新，请重新选择星图对象');
    if (!Number.isSafeInteger(time) || time < 0 || time > view.through)
        throw Error('无效的星图时刻');
    const entries = visibleEntries(view, time, viewer);
    const graph = neighborhood(entries);
    const entry = viewer ? entries[Number(key)] : entries.find((e) => e.event?.id === key);
    if (kind === 'event' ? !entry : !graph.namesByKind[kind].has(key))
        throw Error('该时刻和视角下找不到对象');
    const target = kind === 'event' ? { kind, entry: entry } : { kind, name: key };
    function summarize(t) {
        if (t.kind === 'event') {
            const e = t.entry;
            return {
                kind: t.kind,
                title: e.name,
                at: e.at,
                track: e.track,
                detail: e.text.slice(0, 320),
                relation: e.relation,
                ...(e.event && { ref: 'event:' + e.event.id, actor: e.event.actor, status: e.event.status })
            };
        }
        return {
            kind: t.kind,
            title: graph.title(t),
            location: t.kind === 'person' ? graph.here.get(t.name) : undefined,
            ...(!viewer && { ref: nodeRef(t.kind, t.name) })
        };
    }
    const links = graph.explore(target);
    return {
        base,
        horizon: time,
        viewer: viewer || null,
        selection: summarize(target),
        related: links.slice(0, 10).map((l) => ({ via: l.caption, ...summarize(l.target) })),
        total: links.length
    };
}
