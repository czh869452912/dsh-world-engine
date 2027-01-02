import { stateReader } from '../project/state.js';
import { eventEvidence, describeChange } from '../project/evidence.js';
import { stepSource, stepsOf } from '../project/history.js';
import { storyTracks, threads } from '../project/threads.js';
import { highlights } from '../plugins/responses.js';
import { placeholder } from '../project/delivery.js';
import { digest } from '../project/digest.js';
export const reviewTopics = ['offstage', 'relations', 'effects'];
// Review resolved events, including deliveries from older events, against the
// accepted baseline. A track label, a failed attempt and a static dossier edge
// do not prove an effective change. Authors may explicitly keep things still.
export function sceneReview(before, after, responses = true) {
    const old = new Set(before.events.map((e) => e.id));
    const fresh = after.events.filter((e) => !old.has(e.id) && e.at <= after.through);
    if (!fresh.length && after.through <= before.through)
        return;
    const tracks = storyTracks(after);
    // Editing a legacy passage can synthesize an unclocked scene marker.
    // Review only actual time advances or newly enacted script scenes.
    if (after.through <= before.through && !fresh.some((e) => tracks.beats.has(e.id)))
        return;
    const evidence = eventEvidence(after);
    // Someone in the first scene can be offstage by the last one. Simultaneous
    // scenes share the cut, and being mentioned or receiving mail is not presence.
    const lastSeen = new Map();
    const names = new Map(after.project.entities?.map((e) => [e.kind + ':' + e.id, e.name]));
    const person = (id) => names.get('character:' + id) ?? id;
    const changes = [];
    const offstage = new Set();
    const progressed = new Set();
    const delivered = [];
    const unchanged = [];
    const moments = [];
    let relations = 0, effects = 0;
    for (const e of after.events) {
        if (e.at > after.through)
            continue;
        if (!tracks.hidden(e)) {
            if (e.actor)
                lastSeen.set(e.actor, e.at);
            for (const b of tracks.beats.get(e.id) ?? []) {
                if (b.history?.kind !== 'scene')
                    continue;
                if (b.sources.length === 1) {
                    for (const actor of b.history.present ?? [])
                        lastSeen.set(actor, e.at);
                }
                else {
                    for (const step of stepsOf(b))
                        if (step.actor && stepSource(b, step) === 'event:' + e.id)
                            lastSeen.set(step.actor, e.at);
                }
            }
        }
        const added = !old.has(e.id);
        const inRange = (at) => at <= after.through && (added || at > before.through);
        const reports = (e.messages ?? []).filter((m) => inRange(e.at + (m.delay ?? 0)));
        const delta = evidence.get(e.id)?.changes.filter((d) => inRange(d.at)) ?? [];
        if (!added && !reports.length && !delta.length)
            continue;
        if (added && !delta.length && !reports.length) {
            unchanged.push(e.id);
            const b = tracks.beats.get(e.id)?.[0];
            if (moments.length < 8)
                moments.push({
                    id: e.id,
                    at: e.at,
                    actor: e.actor,
                    status: e.status,
                    title: (b?.title ?? b?.choice ?? e.fragment?.title ?? e.id).slice(0, 90)
                });
        }
        for (const m of reports)
            delivered.push({ event: e.id, at: e.at + (m.delay ?? 0), to: m.to, name: person(m.to), via: m.via });
        if (delta.length || reports.length) {
            if (tracks.hidden(e))
                offstage.add(e.id);
            for (const name of tracks.linked(e))
                progressed.add(name);
        }
        for (const d of delta) {
            if (d.kind === 'relation' || d.kind === 'trust' || d.kind === 'attitude')
                relations++;
            else
                effects++;
            changes.push({ event: e.id, at: d.at, detail: describeChange(d) });
        }
    }
    const idle = threads(after, tracks, evidence).filter((t) => !progressed.has(t.id));
    const oldRelations = new Map(before.project.relations?.map((r) => [r.id, r]));
    const untimed = (after.project.relations ?? []).filter((r) => !r.event && JSON.stringify(oldRelations.get(r.id)) !== JSON.stringify(r));
    const goals = after.project.goals.filter((g) => !g.paused && g.until >= before.through && g.at <= after.through);
    const signals = responses ? highlights(after.events, after.through, -1, after.project) : [];
    const candidates = new Set([...goals, ...signals].map((s) => s.actor));
    const actors = (after.project.entities ?? [])
        .filter((e) => e.kind === 'character' && lastSeen.get(e.id) !== after.through)
        .map(stateReader(after))
        .map((e) => ({
        id: e.id,
        name: e.name,
        lastSeen: lastSeen.get(e.id),
        goal: String(e.profile?.['动机'] ?? e.profile?.['目标'] ?? '').slice(0, 80)
    }))
        .sort((a, b) => Number(candidates.has(b.id)) - Number(candidates.has(a.id)) ||
        Number(!!b.goal) - Number(!!a.goal) ||
        (a.lastSeen ?? -1) - (b.lastSeen ?? -1));
    const required = [];
    if (!offstage.size || idle.length)
        required.push('offstage');
    if (!relations || untimed.length)
        required.push('relations');
    if (unchanged.length || (!effects && !delivered.length))
        required.push('effects');
    return {
        from: before.through,
        to: after.through,
        events: fresh.length,
        offstage: offstage.size,
        progressed: progressed.size,
        idle: idle.length,
        relations,
        untimed: untimed.length,
        effects,
        delivered: delivered.length,
        recordOnly: unchanged.length,
        required,
        details: {
            evidence: changes.slice(0, 10),
            deliveries: delivered.slice(0, 8),
            recordOnly: unchanged.slice(0, 12),
            offstage: [...offstage].slice(0, 8),
            progressed: [...progressed].slice(0, 8),
            threads: idle
                .slice(0, 6)
                .map(({ id, name, question, last, next, stakes }) => ({ id, name, question, last, next, stakes })),
            outside: actors.slice(0, 6),
            moments,
            goals: goals.slice(0, 5).map(({ actor, id, at, until, target }) => ({
                actor,
                id,
                at,
                until,
                name: person(actor),
                target: Object.entries(target)
                    .slice(0, 3)
                    .map(([k, v]) => (k + ' = ' + v).slice(0, 90))
            })),
            signals: signals.map(({ actor, basis, summary }) => ({
                actor,
                name: person(actor),
                basis,
                summary: summary.slice(0, 120)
            })),
            promises: after.review.promises
                .filter((q) => q.state === '可回收')
                .slice(0, 5)
                .map((q) => q.title),
            untimed: untimed
                .slice(0, 8)
                .map(({ id, from, to, label }) => ({
                id,
                from,
                to,
                label,
                source: names.get(from) ?? from,
                target: names.get(to) ?? to
            }))
        }
    };
}
export const ticketFor = (book, task, base, step, check) => digest([book, task, base, step, check]).slice(0, 24);
const labels = { offstage: '场外行动或未动故事线', relations: '关系与态度', effects: '事实与消息' };
export function reviewNotes(check, ticket, input) {
    if (!input?.preflight || input.preflight !== ticket)
        return { error: '请先用 world_read({draft,preflight:true}) 复核最新草稿，修订后需重新复核。' };
    const notes = {};
    const seen = new Set();
    for (const k of check.required) {
        const note = typeof input[k] === 'string' ? input[k].trim() : '';
        const plain = note.replace(/[\s\p{P}\p{S}]/gu, '');
        const substance = plain.replace(/本轮|本场|场外|行动|关系|态度|事实|消息|均|都|已|未|经|暂无|不变|核对|检查|复核|问题|待定|暂缓|无需|没有|无|变化|改变|更新|推进|进展|同上|略|与|和|ok|none|na|todo/giu, '');
        if (note.length > 500 ||
            plain.length < 6 ||
            placeholder(note) ||
            !substance ||
            seen.has(plain) ||
            new Set(plain).size < 4)
            return {
                error: '请在 ' +
                    k +
                    ' 单独说明' +
                    labels[k] +
                    '为何维持原状，结合本场人物、时间或行动依据。若有遗漏，先修订再复核。'
            };
        notes[k] = note;
        seen.add(plain);
    }
    return { notes };
}
export const reviewGuide = '检查 details。outside 是末刻未在明线出场的人，lastSeen 是最后一次登场，不能据此认定有空或知情。核对目标、未回应消息、未动故事线和可回收伏笔。用 world_read({draft,actor}) 核对所知与机会。关系改变用 relation.put 的新 id 绑定成功事件 event，静态关系只用于初始设定。逐场检查 moments、消息送达和 consequences 提示。确认漏记后用 event.patch 顶层 sets 按键补原行动，失败用 failureSets。修订后重读复核。无依据不要凑数，world_submit 回传 preflight 及 required 中每项维持原状的具体理由，offstage 场外和未动线、relations 关系、effects 事实与消息。';
