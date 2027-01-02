import { eventEvidence, sourceId } from '../project/evidence.js';
import { stepSource, stepsOf } from '../project/history.js';
import { storyTracks } from '../project/threads.js';
const clipped = (s, n = 128) => (s.length > n ? s.slice(0, n) + '…' : s);
export function eventScenes(view, time = view.through, tracks = storyTracks(view)) {
    const p = view.project;
    const result = new Map();
    const proof = eventEvidence(view, time);
    const names = new Map(p.entities?.map((e) => [e.kind + ':' + e.id, e.name]));
    const label = (ref) => names.get(ref) ?? ref.slice(ref.indexOf(':') + 1);
    const person = (id) => label('character:' + id);
    const line = (key) => (key === '正文' ? '明线' : label('thread:' + key));
    const render = (d) => {
        const who = [d.actor, d.person]
            .filter((n) => !!n)
            .map(person)
            .join(' → ');
        const position = d.key.startsWith('位置/');
        const holding = d.key.startsWith('持有/');
        const key = d.kind === 'relation'
            ? d.key.split(' → ').map(label).join(' → ')
            : position
                ? person(d.key.slice(3)) + '的位置'
                : holding
                    ? label('object:' + d.key.slice(3)) + '的持有人'
                    : d.key;
        const value = (v) => typeof v === 'string' && position
            ? label('location:' + v)
            : typeof v === 'string' && holding
                ? person(v)
                : String(v);
        const from = d.before === undefined ? '未定' : value(d.before);
        const to = d.conflict ? '说法冲突' : d.after === undefined ? '解除' : value(d.after);
        return clipped([who, d.kind === 'belief' ? '相信' : '', key, from + ' → ' + to].filter(Boolean).join(' · '), 180);
    };
    const tied = new Map();
    for (const r of p.relations ?? [])
        if (r.event) {
            const list = tied.get(r.event) ?? [];
            list.push({ from: r.from, to: r.to, label: r.label, ended: r.ended });
            tied.set(r.event, list);
        }
    const at = new Map(view.events.filter((e) => e.at <= time).map((e) => [e.id, e.at]));
    for (const e of view.events) {
        if (e.at > time)
            continue;
        const credits = new Map();
        const include = (ref, role) => {
            if (!credits.has(ref))
                credits.set(ref, { ref, name: label(ref), role });
        };
        if (e.actor)
            include('character:' + e.actor, '行动者');
        const ties = e.status === 'success' ? [...(tied.get(e.id) ?? [])] : [];
        if (e.status === 'success' && e.fragment?.relation) {
            const [a, b, role] = e.fragment.relation;
            ties.push({ from: 'character:' + a, to: 'character:' + b, label: role });
        }
        const moments = [];
        for (const b of tracks.beats.get(e.id) ?? []) {
            const h = b.history?.kind === 'scene' ? b.history : undefined;
            const steps = stepsOf(b).filter((s) => stepSource(b, s) === 'event:' + e.id);
            const last = b.sources.every((s) => (at.get(sourceId(s)) ?? Infinity) <= e.at);
            if (b.place)
                include(b.place, '场地');
            if (b.sources.length === 1) {
                for (const r of b.cast ?? [])
                    include(r.ref, r.role);
                for (const id of h?.present ?? [])
                    include('character:' + id, '在场');
            }
            for (const s of steps) {
                if (s.actor)
                    include('character:' + s.actor, s.kind === 'dialogue' ? '发言' : '参与');
                for (const r of s.links ?? [])
                    include(r.ref, r.role);
            }
            const display = (s) => {
                if (!s.actor)
                    return s.text;
                const name = person(s.actor);
                if (s.kind === 'dialogue')
                    return name + '说“' + s.text + '”';
                return s.text.startsWith(name) ? s.text : name + ' · ' + s.text;
            };
            const performance = steps.filter((s) => s.kind === 'action' || s.kind === 'dialogue');
            const cues = performance.length ? performance : steps;
            const action = cues.length
                ? [cues[0], ...(cues.length > 1 ? [cues.at(-1)] : [])]
                    .map((s) => clipped(display(s), 78))
                    .join(cues.length > 2 ? ' … ' : ' ')
                : last
                    ? clipped(b.history?.kind === 'note' ? (b.history.text ?? b.choice) : b.choice)
                    : undefined;
            moments.push({
                beat: b.id,
                title: b.title ?? h?.heading ?? clipped(action ?? b.id, 36),
                heading: h?.heading,
                action,
                end: last && h?.end ? clipped(h.end) : undefined
            });
        }
        for (const tie of ties) {
            include(tie.from, '关系起点');
            include(tie.to, '关系对象');
        }
        const actual = proof.get(e.id)?.changes ?? [];
        // A holder update is an explicit object link, even when the prose has
        // no step link. Never infer ownership from the wording of an action.
        for (const d of actual)
            if (d.kind === 'fact' && d.key.startsWith('持有/')) {
                const item = 'object:' + d.key.slice(3);
                if (names.has(item))
                    include(item, '持有变化');
                if (typeof d.after === 'string' && names.has('character:' + d.after))
                    include('character:' + d.after, '持有人');
            }
        const changes = actual.map((d) => ({ at: d.at, kind: d.kind, text: render(d) }));
        const deliveries = e.messages.flatMap((m) => {
            const delivered = e.at + (m.delay ?? 0);
            return delivered <= time ? [{ at: delivered, to: person(m.to), via: m.via }] : [];
        });
        result.set(e.id, {
            actor: e.actor && person(e.actor),
            tracks: tracks.lanes(e).map(line),
            moments,
            credits: [...credits.values()],
            changes,
            ties,
            deliveries
        });
    }
    return result;
}
export function eventLabel(e) {
    const fallback = e.at === 0 && !e.actor && Object.keys(e.sets).length ? '开篇设定' : e.id;
    return e.fragment?.title ?? e.decision?.rule ?? fallback;
}
export function sceneHeadline(scene, fallback) {
    return scene.moments[0]?.title ?? fallback;
}
export function sceneSummary(scene, fallback = '') {
    return scene.moments[0]?.action || fallback || scene.changes[0]?.text || '';
}
export function sceneConsequences(scene, time) {
    const changed = scene.changes.filter((d) => d.at <= time).map((d) => d.text);
    const receipts = scene.deliveries
        .filter((m) => m.at <= time)
        .map((m) => 'T' + m.at + '　' + m.to + ' 收到 · ' + m.via);
    return [...changed, ...receipts];
}
