import { z } from 'zod';
import { id, schema } from '../project/model.js';
import { snapshot } from '../engine/index.js';
import { operation, condition } from '../services/registry.js';
import { agencyData, weigh, tick } from './agency.js';
import { mandate } from './society.js';
import { put, byId, removeById, removeDomain } from './shared.js';
const name = id.max(60);
const party = z.object({ actor: name, faction: name.optional(), give: name }).strict();
const deal = z
    .object({
    id: name,
    from: party,
    to: party,
    extra: name.optional(),
    at: tick,
    until: tick,
    delay: tick,
    minimum: z.number().int().min(-100).max(100),
    bluff: z.boolean().optional(),
    breakWhen: schema.shape.goals.element.shape.target.optional()
})
    .strict();
const stock = z.object({ id: name, owner: name }).strict();
const shape = z.object({ deals: z.array(deal).max(100), stocks: z.array(stock).max(200) }).strict();
const owns = (key) => '持有/' + key;
const alliance = (key) => '同盟/' + key;
const holder = (p) => (p.faction ? 'faction:' + p.faction : p.actor);
function read(p) {
    const pin = p.extensions?.diplomacy;
    if (pin && pin.version !== '1')
        throw Error('协商版本不符');
    const data = shape.parse(pin ? pin.data : { deals: [], stocks: [] });
    for (const list of [data.deals, data.stocks])
        if (new Set(list.map((t) => t.id)).size !== list.length)
            throw Error('资源或协议编号重复');
    return data;
}
function edit(p, update) {
    const d = read(p);
    update(d);
    p.extensions ??= {};
    p.extensions.diplomacy = { version: '1', data: d };
    for (const s of d.stocks)
        p.domains[owns(s.id)] = [...new Set([s.owner, ...d.deals.flatMap((t) => [holder(t.from), holder(t.to)])])];
    for (const t of d.deals)
        p.domains[alliance(t.id)] = [true, false];
}
const prefix = (d) => 'diplomacy:' + d.id.length + ':' + d.id + ':';
function compile(p) {
    const data = read(p), profiles = agencyData(p);
    const actions = data.stocks.map((s) => ({
        id: 'diplomacy:stock:' + s.id,
        at: 0,
        sets: { [owns(s.id)]: s.owner },
        messages: [
            ...new Map(data.deals.flatMap((d) => [d.from, d.to]
                .filter((t) => holder(t) === s.owner)
                .map((t) => [t.actor, t.faction ? mandate(p, t.faction, t.actor, d.at, d.until).at : 0])))
        ].map(([to, delay]) => ({ to, delay, via: '初始库存', believes: { [owns(s.id)]: s.owner } }))
    }));
    for (const d of data.deals) {
        const { from: a, to: b, extra, at, until, delay } = d;
        const keys = [a.give, b.give, ...(extra ? [extra] : [])];
        if (a.actor === b.actor ||
            holder(a) === holder(b) ||
            at >= until ||
            new Set(keys).size !== keys.length ||
            keys.some((k) => !data.stocks.some((s) => s.id === k)))
            throw Error('交易双方、时间或资源无效 ' + d.id);
        for (const party of [a, b])
            if (party.faction)
                mandate(p, party.faction, party.actor, at, until);
        const key = prefix(d);
        const initiate = key + 'offer';
        const terms = (party, benefits, risks) => weigh(profiles, party.actor, party.faction, { benefits, risks });
        const frag = (title) => ({ track: d.id, title, detail: a.give + ' ↔ ' + b.give });
        const via = '协商/' + d.id;
        const proposal = {
            to: b.actor,
            via,
            delay,
            believes: { [owns(a.give)]: holder(a) },
            memory: { note: a.actor + '提议用' + a.give + '交换' + b.give }
        };
        actions.push({
            id: initiate,
            actor: a.actor,
            at,
            until,
            expects: d.bluff ? undefined : { [owns(a.give)]: holder(a) },
            policy: terms(a, [b.give, '结盟'], [a.give, ...(d.bluff ? ['欺骗'] : [])]),
            messages: [proposal],
            fragment: frag(a.actor + (d.bluff ? '虚报筹码' : '提出交换'))
        });
        const answer = (id, actor, other, notice, title, choice, benefits, risks, base = 0) => ({
            id: key + id,
            actor: actor.actor,
            at,
            until,
            priority: base,
            choice: key + choice,
            policy: {
                ...terms(actor, benefits, risks),
                notice,
                ...(base ? {} : { trust: { person: other.actor, min: d.minimum } })
            },
            fragment: frag(actor.actor + title)
        });
        const reject = (id, actor, other, notice, choice) => {
            actions.push({
                ...answer(id, actor, other, notice, '拒绝交易', choice, ['保留'], [], 1),
                messages: [{ to: other.actor, via, delay, memory: { note: actor.actor + '拒绝交易' } }]
            });
        };
        const settle = (id, actor, other, notice, choice, premium) => {
            const give = [a.give, ...(premium ? [premium] : [])];
            const needs = Object.fromEntries([...give.map((k) => [owns(k), holder(a)]), [owns(b.give), holder(b)]]);
            const sets = {
                ...Object.fromEntries([...give.map((k) => [owns(k), holder(b)]), [owns(b.give), holder(a)]]),
                [alliance(d.id)]: true
            };
            const decision = answer(id, actor, other, notice, '确认交换并结盟', choice, actor === b ? ['结盟', a.give] : ['结盟', b.give], actor === b ? [b.give] : give);
            actions.push({
                ...decision,
                needs,
                sets,
                messages: [a, b].map((side) => ({
                    to: side.actor,
                    via,
                    believes: sets,
                    memory: { note: '交换完成，缔结同盟', trust: { person: side === a ? b.actor : a.actor, delta: 15 } }
                })),
                onFailure: {
                    messages: [a, b].map((side) => ({
                        to: side.actor,
                        via,
                        memory: {
                            note: '交割未能完成',
                            ...(side === b && d.bluff ? { trust: { person: a.actor, delta: -30 } } : {})
                        }
                    }))
                }
            });
            if (d.breakWhen)
                actions.push({
                    id: key + 'break-' + id,
                    actor: a.actor,
                    at,
                    until,
                    policy: { ...terms(a, ['背约'], ['背约']), notice: key + id },
                    expects: d.breakWhen,
                    needs: { [alliance(d.id)]: true },
                    sets: { [alliance(d.id)]: false },
                    fragment: frag(a.actor + '背弃盟约'),
                    messages: [a, b].map((side) => ({
                        to: side.actor,
                        via,
                        delay: side === a ? 0 : delay,
                        believes: { [alliance(d.id)]: false },
                        memory: { note: '盟约破裂', ...(side === b ? { trust: { person: a.actor, delta: -50 } } : {}) }
                    }))
                });
        };
        settle('accept', b, a, initiate, 'response');
        reject('reject', b, a, initiate, 'response');
        if (extra) {
            actions.push({
                ...answer('counter', b, a, initiate, '要求追加' + extra, 'response', ['结盟', a.give, extra], [b.give, '拖延']),
                messages: [{ to: a.actor, via, delay, memory: { note: b.actor + '要求追加' + extra } }]
            });
            settle('agree', a, b, key + 'counter', 'final', extra);
            reject('decline', a, b, key + 'counter', 'final');
        }
    }
    return actions;
}
export function dealsAt(v, at = v.through) {
    return read(v.project)
        .deals.filter((d) => d.at <= at || at === v.through)
        .map((d) => {
        const path = v.events.filter((e) => e.at <= at &&
            ['offer', 'accept', 'counter', 'agree', 'reject', 'decline', 'break-accept', 'break-agree'].some((phase) => e.id === prefix(d) + phase));
        const last = path
            .filter((e) => !(e.status === 'expired' && e.id.startsWith(prefix(d) + 'break-')))
            .at(-1);
        const phase = last?.id.slice(prefix(d).length);
        const state = last?.status === 'failed'
            ? 'failed'
            : last?.status === 'expired'
                ? 'expired'
                : phase?.startsWith('break-')
                    ? 'broken'
                    : phase === 'accept' || phase === 'agree'
                        ? 'allied'
                        : phase === 'decline' || phase === 'reject'
                            ? 'rejected'
                            : at > d.until
                                ? 'expired'
                                : phase === 'counter'
                                    ? 'counter'
                                    : phase === 'offer'
                                        ? 'offered'
                                        : 'waiting';
        return { deal: d, state, source: last?.id, events: path.map((e) => e.id) };
    });
}
export const dealLabel = {
    failed: '交割失败',
    expired: '已过期',
    broken: '已背约',
    allied: '已结盟',
    rejected: '已拒绝',
    counter: '要求加价',
    offered: '已提议',
    waiting: '待提议'
};
export const diplomacy = {
    id: 'diplomacy',
    appliesTo: (v, at) => !!v.project.extensions?.diplomacy,
    nodes: ['deal', 'holding'],
    entityLinks(p, link) {
        if (!p.extensions?.diplomacy)
            return;
        const { stocks, deals } = read(p);
        for (const s of stocks) {
            const group = s.owner.startsWith('faction:');
            link(group ? 'faction' : 'character', group ? s.owner.slice(8) : s.owner, 'stock:' + s.id, 'owner');
            link('object', s.id, 'stock:' + s.id, 'id');
        }
        for (const d of deals) {
            link('thread', d.id, 'deal:' + d.id, 'id');
            for (const side of ['from', 'to']) {
                link('character', d[side].actor, 'deal:' + d.id, side + '.actor');
                link('faction', d[side].faction, 'deal:' + d.id, side + '.faction');
            }
        }
    },
    commands: {
        'stock.put': operation(z.object({ op: z.literal('stock.put'), item: stock }).strict(), 'stock.put(item:{id,owner}) T0 登记后续会交接的唯一实物。id 为物品档案的裸 ID，owner 为人物裸 ID 或 faction:势力ID。此处记录实际持有人，所有权需另有依据。', (p, c) => edit(p, (d) => put(d.stocks, c.item, byId))),
        'deal.put': operation(z.object({ op: z.literal('deal.put'), item: deal }).strict(), 'deal.put(item:{id,from,to,extra?,at,until,delay,minimum,bluff?,breakWhen?}) 双方 {actor,faction?,give}，profile 按资源名及结盟、保留、背约、拖延、欺骗评分', (p, c) => edit(p, (d) => put(d.deals, c.item, byId)))
    },
    removals: {
        deal: (p, id) => {
            edit(p, (d) => removeById(d.deals, id));
            if (Object.hasOwn(p.domains, alliance(id)))
                removeDomain(p, alliance(id));
        },
        stock: (p, id) => {
            edit(p, (d) => removeById(d.stocks, id));
            if (Object.hasOwn(p.domains, owns(id)))
                removeDomain(p, owns(id));
        }
    },
    simulation: { version: '1', compile: (_, p) => compile(p) },
    checks: {
        deal: condition(z
            .object({
            kind: z.literal('deal'),
            id,
            state: z.enum([
                'failed',
                'expired',
                'broken',
                'allied',
                'rejected',
                'counter',
                'offered',
                'waiting'
            ])
        })
            .strict(), 'deal(id,state) waiting/offered/counter/allied/rejected/failed/expired/broken', (v, c) => {
            const d = dealsAt(v).find((d) => d.deal.id === c.id);
            return { ok: d?.state === c.state, actual: d?.state, source: d?.source };
        })
    },
    graph(v, at, { add, edge }) {
        const stocks = read(v.project).stocks;
        if (stocks.length) {
            const facts = snapshot({ ...v, world: v.project.world, branch: v.project.branch }, at);
            for (const s of stocks) {
                const fact = facts.get(owns(s.id));
                if (!fact)
                    continue;
                const holder = String(fact.value);
                const ref = add('holding', s.id, s.id, fact, holder);
                edge(holder.startsWith('faction:') ? holder : add('character', holder), ref, 'owns');
                edge('event:' + fact.source, ref, 'transfer');
            }
        }
        for (const item of dealsAt(v, at)) {
            const d = item.deal;
            const ref = add('deal', d.id, d.id, item, dealLabel[item.state], d.at, item.state);
            for (const side of [d.from, d.to]) {
                edge(add('character', side.actor), ref, 'negotiates');
                edge(ref, 'holding:' + side.give, 'terms');
            }
            if (d.extra)
                edge(ref, 'holding:' + d.extra, 'premium');
            for (const e of item.events)
                edge(ref, 'event:' + e, 'round', e);
        }
    },
    panels: [
        {
            id: 'deals',
            title: '协商',
            order: 54,
            rows: (v) => dealsAt(v).map(({ deal: d, state, source }) => ({
                title: d.id + ' · ' + dealLabel[state],
                detail: d.from.actor +
                    '（' +
                    d.from.give +
                    '） ↔ ' +
                    d.to.actor +
                    '（' +
                    d.to.give +
                    '） · 截止 T' +
                    d.until,
                event: source
            }))
        }
    ]
};
