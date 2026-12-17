// Author-only leads. A receipt is an opportunity, never an instruction to act.
export function signals(events, at) {
    const visible = events.filter((e) => e.at <= at);
    const prior = new Map();
    const handled = new Map();
    const informed = new Map();
    const actors = new Map();
    const key = (actor, source, via, delivered, index) => JSON.stringify([actor, source, via, delivered, index]);
    for (const e of visible) {
        if (!e.actor || e.status !== 'success')
            continue;
        actors.set(e.actor, e);
        for (const id of e.informedBy)
            if (id !== e.response?.source)
                informed.set(JSON.stringify([e.actor, id]), e.at);
        if (e.response)
            handled.set(key(e.actor, e.response.source, e.response.via, e.response.delivered, e.response.index), e.id);
    }
    const receipts = visible
        .flatMap((e) => e.messages.flatMap((m, index) => {
        const delivered = e.at + (m.delay ?? 0);
        return delivered <= at ? [{ e, m, index, delivered }] : [];
    }))
        .sort((a, b) => a.delivered - b.delivered);
    const rows = receipts.flatMap(({ e, m, index, delivered }) => {
        const changes = [];
        for (const [field, value] of Object.entries(m.believes ?? {})) {
            const id = JSON.stringify([m.to, field]);
            const old = prior.get(id);
            if (old && old.value !== value)
                changes.push({ field, from: old.value, to: value, simultaneous: old.at === delivered });
            prior.set(id, { value, at: delivered });
        }
        if (!changes.length && !m.memory)
            return [];
        const basis = { source: e.id, via: m.via, delivered, index };
        const answered = handled.get(key(m.to, e.id, m.via, delivered, index)) ?? handled.get(key(m.to, e.id, m.via, delivered));
        const last = actors.get(m.to);
        const state = answered
            ? 'answered'
            : (informed.get(JSON.stringify([m.to, e.id])) ?? -1) >= delivered
                ? 'acted'
                : 'open';
        const summary = [
            ...changes.map((c) => c.field + (c.simultaneous ? ' 同时收到不同说法' : ' ' + c.from + ' → ' + c.to)),
            m.memory?.note
        ]
            .filter(Boolean)
            .join(' · ');
        return [
            {
                id: JSON.stringify([e.id, index]),
                actor: m.to,
                basis,
                summary: summary.slice(0, 200),
                state,
                answered,
                changes,
                attitude: m.memory?.attitude,
                last: last
                    ? { event: last.id, at: last.at, title: last.fragment?.title ?? last.decision?.rule ?? last.id }
                    : undefined
            }
        ];
    });
    return rows.sort((a, b) => b.basis.delivered - a.basis.delivered || b.changes.length - a.changes.length);
}
export function highlights(events, at, since = -1) {
    const seen = new Set();
    const items = [];
    for (const s of signals(events, at)) {
        if (s.basis.delivered <= since || seen.has(s.actor))
            continue;
        seen.add(s.actor);
        if (s.state !== 'open')
            continue;
        items.push({ actor: s.actor, basis: s.basis, summary: s.summary, last: s.last });
        if (items.length === 3)
            break;
    }
    return items;
}
export const responses = {
    id: 'responses',
    nodes: ['signal'],
    appliesTo: (v, at) => v.events.some((e) => e.messages.some((m) => e.at + (m.delay ?? 0) <= at && (!!m.believes || !!m.memory))),
    graph(view, at, { add, edge }) {
        for (const s of signals(view.events, at)) {
            const ref = add('signal', s.id, s.actor + ' · ' + s.basis.via, s, s.summary, s.basis.delivered, s.state);
            edge('event:' + s.basis.source, ref, 'delivered', s.basis.source);
            edge(ref, add('character', s.actor), 'recipient');
            if (s.answered)
                edge(ref, 'event:' + s.answered, 'response', s.answered);
        }
    },
    context: ({ view }) => {
        const leads = highlights(view.events, view.through);
        return leads.length
            ? [
                {
                    priority: 74,
                    text: '场外线索 ' +
                        leads.map((s) => s.actor + ' T' + s.basis.delivered).join('、') +
                        '。可查 signal 或试演后自主决定是否跟进，核对人物所知，按作者要求送审。'
                }
            ]
            : [];
    }
};
