import { z } from 'zod';
import { id } from '../project/model.js';
import { received, trustHistory } from '../engine/index.js';
import { operation, condition } from '../services/registry.js';
import { put, byId, removeById, reportsByActor } from './shared.js';
const name = id.max(60), tick = z.number().int().min(0).max(1000000);
const window = { at: tick, until: tick };
const member = z
    .object({ actor: name, role: name, at: tick.default(0), until: tick.default(1000000) })
    .strict();
const faction = z.object({ id: name, purpose: id, members: z.array(member).min(1).max(100) }).strict();
const report = z
    .object({
    id: name,
    faction: name,
    actor: name,
    role: name,
    via: id,
    key: id,
    channel: id,
    cite: z.boolean().optional(),
    delay: tick,
    ...window,
    trust: z
        .object({ person: id, min: z.number().int().min(-100).max(100) })
        .strict()
        .optional()
})
    .strict();
const score = z.number().int().min(1).max(100);
const audit = z
    .object({
    id: name,
    actor: name,
    report: name,
    via: id,
    reward: score,
    penalty: score,
    distinctCitations: z.boolean().optional(),
    ...window
})
    .strict();
const definition = z
    .object({
    factions: z.array(faction).max(100),
    reports: z.array(report).max(250),
    audits: z.array(audit).max(250)
})
    .strict();
const version = '1';
function read(p) {
    const pin = p.extensions?.society;
    if (pin && pin.version !== version)
        throw Error('势力插件版本不符');
    return definition.parse(pin ? pin.data : { factions: [], reports: [], audits: [] });
}
export function memberships(p) {
    return p.extensions?.society ? read(p).factions : [];
}
function edit(p, update) {
    const data = read(p);
    update(data);
    p.extensions ??= {};
    p.extensions.society = { version, data };
}
const active = (m, at) => m.at <= at && m.until >= at;
const delivery = (r, actor) => 'society:send:' + r.length + ':' + r + ':' + actor;
const verify = (id) => 'society:check:' + id;
function compile(raw) {
    const { factions, reports, audits } = definition.parse(raw);
    for (const list of [factions, reports, audits])
        if (new Set(list.map((t) => t.id)).size !== list.length)
            throw Error('势力、内报或核对编号重复');
    for (const f of factions) {
        if (new Set(f.members.map((m) => m.actor)).size !== f.members.length ||
            f.members.some((m) => m.until < m.at))
            throw Error('成员重复或任期无效 ' + f.id);
    }
    const messages = reports.flatMap((r) => {
        const group = factions.find((f) => f.id === r.faction);
        const sender = group?.members.find((m) => m.actor === r.actor);
        if (!group || !sender)
            throw Error('发信人不属于该势力 ' + r.id);
        const recipients = group.members.flatMap((m) => {
            if (m.role !== r.role || m.actor === r.actor)
                return [];
            const at = Math.max(sender.at, m.at, r.at), until = Math.min(sender.until, m.until, r.until);
            if (at > until)
                return [];
            return [
                {
                    id: delivery(r.id, m.actor),
                    actor: r.actor,
                    at,
                    until,
                    reaction: {
                        kind: 'forward',
                        ...(r.cite && { cite: true }),
                        via: r.via,
                        key: r.key,
                        channel: r.channel,
                        delay: r.delay,
                        to: [m.actor],
                        trust: r.trust
                    },
                    fragment: {
                        track: r.faction,
                        title: r.actor + '传信给' + m.actor,
                        detail: r.channel + ' · ' + r.key
                    }
                }
            ];
        });
        if (!recipients.length)
            throw Error('任期内没有符合职责的收件人 ' + r.id);
        return recipients;
    });
    const verifications = audits.map((a) => {
        const r = reports.find((r) => r.id === a.report);
        if (!r)
            throw Error('核对缺少内报 ' + a.id);
        return {
            id: verify(a.id),
            actor: a.actor,
            at: a.at,
            until: a.until,
            reaction: {
                kind: 'verify',
                ...(a.distinctCitations && { distinctCitations: true }),
                key: r.key,
                via: a.via,
                source: delivery(a.report, a.actor),
                reward: a.reward,
                penalty: a.penalty
            },
            fragment: { track: r.faction, title: a.actor + '核对' + r.key, detail: a.via + ' · ' + r.channel }
        };
    });
    return [...messages, ...verifications];
}
export function socialReactions(p) {
    return new Map(compile(read(p)).map((a) => [a.id, a.reaction]));
}
function status(view, at = view.through) {
    const data = read(view.project);
    const events = new Map(view.events.filter((e) => e.at <= at).map((e) => [e.id, e]));
    const definitions = compile(data);
    const rows = definitions.flatMap((a) => {
        if (a.reaction.kind !== 'forward' || (a.at > at && at < view.through))
            return [];
        const event = events.get(a.id);
        const arrival = event?.status === 'success' ? event.at + a.reaction.delay : undefined;
        const state = arrival !== undefined
            ? arrival <= at
                ? '已送达'
                : '传递中'
            : event
                ? '已过期'
                : a.at > at
                    ? '未开始'
                    : '待转述';
        return [
            {
                id: a.id,
                actor: a.actor,
                to: a.reaction.to[0],
                group: a.fragment.track,
                key: a.reaction.key,
                state,
                arrival,
                event: event?.id
            }
        ];
    });
    // A successful forward stores the report it actually copied first, then
    // any trust evidence. An unrelated opinion must never become a news source.
    const forwarding = new Map(rows.map((r) => [r.id, r.key]));
    function trace(source, key) {
        const path = [];
        let e = events.get(source);
        while (e) {
            path.push(e.id);
            if (forwarding.get(e.id) !== key)
                return { path, root: e.informedBy.length ? undefined : e.id };
            const parent = events.get(e.informedBy[0]);
            if (!parent || parent.at >= e.at)
                break;
            e = parent;
        }
        return { path, root: undefined };
    }
    const verifications = data.audits
        .filter((a) => a.at <= at)
        .map((a) => {
        const e = events.get(verify(a.id));
        const audit = { id: a.id, actor: a.actor, report: a.report, event: e?.id, at: e?.at ?? a.at };
        if (!e || e.status !== 'success')
            return { ...audit, state: e ? 'expired' : 'pending', original: undefined, comparison: undefined };
        const key = data.reports.find((r) => r.id === a.report).key;
        const original = trace(e.informedBy[0], key);
        const comparison = trace(e.informedBy[1], key);
        const state = !original.root || !comparison.root
            ? 'unresolved'
            : original.root === comparison.root
                ? 'shared'
                : 'distinct';
        return { ...audit, state, key, original, comparison, delta: e.messages[0]?.memory?.trust?.delta };
    });
    return { ...data, rows, verifications };
}
const resultLabels = {
    pending: '等待核对',
    expired: '核对逾期',
    shared: '同一来源事件',
    distinct: '不同来源事件',
    unresolved: '来源未明'
};
function opinions(view, at) {
    const actors = reportsByActor(view.events, at, (m) => !!m.memory?.trust);
    return [...actors].flatMap(([actor, reports]) => [...trustHistory(reports)].map(([person, value]) => ({
        actor,
        person,
        ...value
    })));
}
export const society = {
    id: 'society',
    appliesTo: (v, at) => !!v.project.extensions?.society ||
        v.events.some((e) => e.at <= at && e.messages.some((m) => m.memory?.trust && e.at + (m.delay ?? 0) <= at)),
    nodes: ['faction', 'dispatch', 'trust', 'verification'],
    entityLinks(p, link) {
        if (!p.extensions?.society)
            return;
        const { factions, reports, audits } = read(p);
        for (const f of factions) {
            link('faction', f.id, 'faction:' + f.id, 'faction.put');
            for (const m of f.members)
                link('character', m.actor, 'faction:' + f.id, 'members.actor');
        }
        for (const r of reports) {
            link('character', r.actor, 'dispatch:' + r.id, 'actor');
            link('character', r.trust?.person, 'dispatch:' + r.id, 'trust.person');
            link('faction', r.faction, 'dispatch:' + r.id, 'faction');
            link('thread', r.faction, 'dispatch:' + r.id, 'faction');
        }
        for (const a of audits)
            link('character', a.actor, 'verify:' + a.id, 'actor');
    },
    commands: {
        'member.remove': operation(z.object({ op: z.literal('member.remove'), faction: name, actor: name }).strict(), 'member.remove(faction,actor) 纠正错误任职，保留其余成员。最后一人请先补上正确成员，或明确移除整张成员表。', (p, c) => edit(p, (d) => {
            const group = d.factions.find((f) => f.id === c.faction);
            if (!group || !group.members.some((m) => m.actor === c.actor))
                throw Error('任职记录不存在 ' + c.actor);
            if (group.members.length === 1)
                throw Error('不能清空成员表，请用 faction.put 更正或 remove 的 faction 移除该表');
            group.members = group.members.filter((m) => m.actor !== c.actor);
        })),
        'faction.put': operation(z.object({ op: z.literal('faction.put'), item: faction }).strict(), 'faction.put(item:{id,purpose,members:[{actor,role,at?,until?}]}) 移除任职用相同 id 重写成员表。remove 的 faction 只删组织成员表，势力档案另用 entity 和 faction:势力ID。', (p, c) => edit(p, (d) => put(d.factions, c.item, byId))),
        'dispatch.put': operation(z.object({ op: z.literal('dispatch.put'), item: report }).strict(), 'dispatch.put(item:{id,faction,actor,role,via,key,channel,delay,at,until,trust?,cite?}) 按职责转述一个属性。cite 为真才转交消息明确公开的 citation 署名', (p, c) => edit(p, (d) => put(d.reports, c.item, byId))),
        'verify.put': operation(z.object({ op: z.literal('verify.put'), item: audit }).strict(), 'verify.put(item:{id,actor,report,via,reward,penalty,at,until,distinctCitations?}) 奖惩为正数。distinctCitations 要求前后均有且署名不同。作者用 verification 查实际转述路径', (p, c) => edit(p, (d) => put(d.audits, c.item, byId)))
    },
    removals: {
        faction: (p, id) => edit(p, (d) => removeById(d.factions, id)),
        dispatch: (p, id) => edit(p, (d) => removeById(d.reports, id)),
        verify: (p, id) => edit(p, (d) => removeById(d.audits, id))
    },
    simulation: { version, compile },
    checks: {
        verification: condition(z
            .object({
            kind: z.literal('verification'),
            id,
            state: z.enum(['pending', 'expired', 'shared', 'distinct', 'unresolved'])
        })
            .strict(), 'verification(id,state) pending/expired/shared/distinct/unresolved 只核对转述的来源事件，不能证明消息属实', (v, c) => {
            const row = status(v).verifications.find((r) => r.id === c.id);
            return { ok: row?.state === c.state, actual: row?.state, source: row?.event };
        }),
        delivered: condition(z.object({ kind: z.literal('delivered'), report: name, actor: name }).strict(), 'delivered(report,actor) 内报已送达', (v, c) => {
            const row = status(v).rows.find((r) => r.id === delivery(c.report, c.actor));
            return {
                ok: row?.state === '已送达',
                actual: row?.state ?? '无此投递',
                source: row?.event,
                at: row?.arrival
            };
        }),
        trust: condition(z
            .object({
            kind: z.literal('trust'),
            actor: id,
            person: id,
            min: z.number().int().min(-100).max(100),
            max: z.number().int().min(-100).max(100).default(100)
        })
            .strict(), 'trust(actor,person,min,max?) 有证据的定向信任区间', (v, c) => {
            const entry = trustHistory(received(v.events, c.actor, v.through)).get(c.person);
            return {
                ok: !!entry && entry.score >= c.min && entry.score <= c.max,
                actual: entry?.score ?? null,
                sources: entry?.sources
            };
        })
    },
    graph(v, at, { add, edge }) {
        const { factions, rows, verifications } = status(v, at);
        for (const f of factions) {
            const members = f.members.filter((m) => active(m, at));
            const ref = add('faction', f.id, f.id, { ...f, members }, f.purpose);
            for (const m of members)
                edge(add('character', m.actor), ref, 'member');
        }
        for (const row of rows) {
            const node = add('dispatch', row.id, row.key, row, row.actor + ' → ' + row.to, undefined, row.state);
            edge('faction:' + row.group, node, 'dispatch');
            edge(add('character', row.actor), node, 'sender');
            edge(node, add('character', row.to), 'recipient');
            if (row.event)
                edge(node, 'event:' + row.event, 'outcome');
        }
        for (const row of verifications) {
            const ref = add('verification', row.id, row.id, row, resultLabels[row.state], row.at, row.state);
            edge(add('character', row.actor), ref, 'verifies');
            if (row.event)
                edge(ref, 'event:' + row.event, 'outcome');
            for (const side of ['original', 'comparison'])
                for (const event of row[side]?.path ?? [])
                    edge('event:' + event, ref, side, event);
        }
        for (const t of opinions(v, at)) {
            const ref = add('trust', JSON.stringify([t.actor, t.person]), t.actor + ' → ' + t.person, t, String(t.score));
            edge(add('character', t.actor), ref, 'opinion');
            edge(ref, add('character', t.person), 'about');
            for (const event of t.sources)
                edge('event:' + event, ref, 'evidence', event);
        }
    },
    context: ({ view }) => {
        const { factions, rows } = status(view);
        return factions.length
            ? [
                {
                    priority: 64,
                    text: '势力 ' +
                        factions.length +
                        '，待转述 ' +
                        rows.filter((r) => r.state === '待转述').length +
                        '，传递中 ' +
                        rows.filter((r) => r.state === '传递中').length +
                        '。'
                }
            ]
            : [];
    },
    panels: [
        {
            id: 'society',
            title: '势力',
            order: 52,
            rows: (v) => {
                const { factions, rows, verifications } = status(v);
                return [
                    ...factions.map((f) => ({
                        title: f.id + ' · ' + f.purpose,
                        detail: f.members
                            .filter((m) => active(m, v.through))
                            .map((m) => m.actor + '（' + m.role + '）')
                            .join('、') || '暂无在任成员'
                    })),
                    ...rows.map((r) => ({
                        title: r.group + ' · ' + r.state,
                        detail: r.actor +
                            ' → ' +
                            r.to +
                            ' · ' +
                            r.key +
                            (r.arrival === undefined ? '' : ' · T' + r.arrival + ' 送达'),
                        event: r.event
                    })),
                    ...verifications.map((r) => ({
                        title: r.actor + '核对' + r.report + ' · ' + resultLabels[r.state],
                        detail: r.state === 'shared' ? '两路说法来自同一事件，可能是重复转述' : r.id,
                        event: r.event
                    })),
                    ...opinions(v, v.through).map((t) => ({
                        title: t.actor + ' 对 ' + t.person + ' 的信任 ' + t.score,
                        detail: t.sources.length + ' 条依据',
                        event: t.sources.at(-1)
                    }))
                ];
            }
        }
    ]
};
export function mandate(p, faction, actor, at, until) {
    const member = read(p)
        .factions.find((f) => f.id === faction)
        ?.members.find((m) => m.actor === actor);
    if (!member || member.at > at || member.until < until)
        throw Error('行动超出成员任期 ' + actor + ' / ' + faction);
    return member;
}
