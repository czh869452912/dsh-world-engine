import { z } from 'zod';
import { goalSpec, id } from '../project/model.js';
import { condition, operation } from '../services/registry.js';
import { agencyData, tick, weigh } from './agency.js';
import { byId, put, removeById } from './shared.js';
const name = id.max(60);
const side = z.object({ actor: name, balance: id }).strict();
const contract = z
    .object({
    id: name,
    asset: name,
    borrower: side,
    guarantor: side,
    lender: side,
    amount: tick.positive(),
    partial: tick.positive().optional(),
    at: tick,
    due: tick.max(999996),
    recover: tick.optional(),
    when: goalSpec.shape.target.optional(),
    witness: name.optional(),
    minimum: z.number().int().min(-100).max(100).optional(),
    scope: name.optional()
})
    .strict();
const schema = z.object({ contracts: z.array(contract).max(100) }).strict();
function read(p) {
    const pin = p.extensions?.surety;
    if (pin && pin.version !== '1')
        throw Error('担保版本不符');
    const data = schema.parse(pin ? pin.data : { contracts: [] });
    if (new Set(data.contracts.map((c) => c.id)).size !== data.contracts.length)
        throw Error('担保编号重复');
    return data;
}
function edit(p, update) {
    const data = read(p);
    update(data);
    p.extensions ??= {};
    p.extensions.surety = { version: '1', data };
}
const prefix = (c) => 'surety:' + c.id.length + ':' + c.id + ':';
// Each role can choose only after its own invitation. Neither a failed transfer
// nor an expired choice makes another party pay. The clock checks the actual
// receipts in a separate round, including when the debtor was occupied.
function compile(p) {
    const profiles = agencyData(p);
    const actions = [];
    for (const c of read(p).contracts) {
        const { borrower: b, guarantor: g, lender: l, at, due, amount, partial, recover, witness } = c;
        const parties = [b, g, l];
        const actors = parties.map((s) => s.actor);
        if (new Set(actors).size !== 3 ||
            (witness && actors.includes(witness)) ||
            new Set(parties.map((s) => s.balance)).size !== 3)
            throw Error('借方、保人、出借方和证人须不同，三方各用独立余额 · ' + c.id);
        if (due < at + 3 || (recover !== undefined && recover < due + 4))
            throw Error('到期须在发起三刻后，追偿须在到期四刻后 · ' + c.id);
        if (partial !== undefined && partial >= amount)
            throw Error('部分归还须小于本金 · ' + c.id);
        const key = prefix(c);
        if (p.actions.some((a) => a.id.startsWith(key)))
            throw Error('担保行动编号前缀已保留 · ' + c.id);
        const credit = (aspect) => (c.scope ? aspect + '/' + c.scope : aspect);
        const via = '担保/' + c.id;
        const unit = (n) => c.asset + ' × ' + n;
        const fragment = (title) => ({ track: c.id, title, detail: unit(amount) + '，到期 T' + due });
        const note = (to, text, person, aspect = '', value = '') => ({
            to: to.actor,
            via,
            memory: {
                note: text,
                ...(person && { attitude: { person: person.actor, aspects: { [credit(aspect)]: value } } })
            }
        });
        const influence = (person, aspect, value, weight) => ({
            person: person.actor,
            aspect: credit(aspect),
            value,
            weight
        });
        const move = (from, to, n) => ({
            consume: { [from.balance]: n },
            produce: { [to.balance]: n }
        });
        function option(phase, who, time, notice, choice, title, base, benefits, risks, influences, trust) {
            return {
                id: key + phase,
                actor: who.actor,
                at: time,
                until: time,
                priority: base,
                choice: key + choice,
                policy: {
                    ...weigh(profiles, who.actor, undefined, { benefits, risks }),
                    ...(notice && { notice: key + notice }),
                    ...(influences && { influences }),
                    ...(trust && c.minimum !== undefined && { trust: { person: trust.actor, min: c.minimum } })
                },
                fragment: fragment(who.actor + title)
            };
        }
        actions.push({
            ...option('request', b, at, undefined, 'apply', '请求担保', 1, ['借用'], ['负债']),
            ...(c.when && { expects: c.when }),
            messages: [
                note(g, b.actor + '请我为向' + l.actor + '借' + unit(amount) + '作保，到期 T' + due),
                note(b, '我向' + l.actor + '借' + unit(amount) + '，请' + g.actor + '作保')
            ]
        }, {
            ...option('guarantee', g, at + 1, 'request', 'back', '答应作保', 0, ['担保'], ['代偿'], [influence(b, '履约', '按期', 5), influence(b, '履约', '补偿', 2)], b),
            messages: [
                note(b, g.actor + '答应作保'),
                note(g, '我答应为' + b.actor + '担保' + unit(amount)),
                note(l, g.actor + '为' + b.actor + '担保借' + unit(amount) + '，到期 T' + due),
                ...(witness
                    ? [{ to: witness, via: '目击', memory: { note: b.actor + '和' + g.actor + '交谈过' } }]
                    : [])
            ]
        }, {
            ...option('decline', g, at + 1, 'request', 'back', '拒绝作保', 1, ['保留'], [], [influence(b, '履约', '逾期', 30)]),
            messages: [note(b, g.actor + '拒绝作保'), note(g, '我拒绝为' + b.actor + '作保')]
        }, {
            ...option('lend', l, at + 2, 'guarantee', 'offer', '交付' + unit(amount), 0, ['出借'], ['损失'], [influence(b, '履约', '按期', 5), influence(g, '担保', '代偿', 5)], g),
            ...move(l, b, amount),
            messages: parties.map((to) => note(to, l.actor + '已向' + b.actor + '交付' + unit(amount) + '，到期 T' + due)),
            onFailure: { messages: parties.map((to) => note(to, '交付未成，未产生债务')) }
        }, {
            ...option('deny', l, at + 2, 'guarantee', 'offer', '拒绝出借', 1, ['保留'], [], [influence(b, '履约', '逾期', 30), influence(g, '担保', '未代偿', 30)]),
            messages: parties.map((to) => note(to, l.actor + '拒绝向' + b.actor + '出借'))
        }, {
            ...option('return', b, due, 'lend', 'settle', '按期归还', 2, ['守约'], ['归还']),
            ...move(b, l, amount),
            messages: [
                note(b, '已归还' + unit(amount)),
                ...[l, g].map((to) => note(to, b.actor + '按期归还' + unit(amount), b, '履约', '按期'))
            ]
        }, {
            ...option('withhold', b, due, 'lend', 'settle', '不交还', 1, ['留用'], ['失约']),
            messages: [note(b, '我没有归还' + unit(amount))]
        });
        if (partial !== undefined)
            actions.push({
                ...option('part', b, due, 'lend', 'settle', '先还' + unit(partial), 0, ['分期'], ['部分归还']),
                ...move(b, l, partial),
                messages: parties.map((to) => note(to, b.actor + '已归还' + unit(partial) + '，余' + unit(amount - partial)))
            });
        // Exactly one of these mutually exclusive balances can be outstanding.
        function balance(remaining, suffix) {
            const missed = 'missed' + suffix, claim = 'claim' + suffix, cover = 'cover' + suffix;
            actions.push({
                id: key + missed,
                at: due + 1,
                after: suffix ? [key + 'part'] : [key + 'lend'],
                checkpoint: { unless: suffix ? [] : [key + 'return', ...(partial ? [key + 'part'] : [])] },
                fragment: fragment(b.actor + '尚欠' + unit(remaining)),
                messages: [
                    note(b, '到期尚欠' + unit(remaining)),
                    ...[l, g].map((to) => note(to, b.actor + '到期尚欠' + unit(remaining), b, '履约', '逾期'))
                ]
            }, {
                ...option(claim, l, due + 2, missed, 'demand', '向保人追索', 2, ['追索'], ['伤情面']),
                messages: parties.map((to) => note(to, l.actor + '向' + g.actor + '追索' + unit(remaining)))
            }, {
                ...option('defer' + suffix, l, due + 2, missed, 'demand', '暂缓追索', 1, ['宽限'], []),
                messages: parties.map((to) => note(to, l.actor + '暂缓追索，欠款仍在'))
            }, {
                ...option(cover, g, due + 3, claim, 'honor', '代偿' + unit(remaining), 2, ['守保'], ['代付']),
                ...move(g, l, remaining),
                messages: [
                    note(l, g.actor + '已代偿' + unit(remaining), g, '担保', '代偿'),
                    note(g, '我已替' + b.actor + '代偿' + unit(remaining)),
                    note(b, g.actor + '替我代偿' + unit(remaining), g, '人情', '受惠')
                ]
            }, {
                ...option('refuse' + suffix, g, due + 3, claim, 'honor', '拒绝代偿', 1, ['拒付'], ['失保']),
                messages: parties.map((to) => note(to, g.actor + '拒绝代偿'))
            }, {
                id: key + 'unpaid' + suffix,
                at: due + 4,
                after: [key + claim],
                checkpoint: { unless: [key + cover] },
                messages: [note(l, g.actor + '尚未代偿' + unit(remaining), g, '担保', '未代偿')]
            });
            if (recover !== undefined)
                actions.push({
                    ...option('recover' + suffix, b, recover, cover, 'repair', '补偿保人', 2, ['补偿'], ['偿付']),
                    ...move(b, g, remaining),
                    messages: [
                        note(g, b.actor + '已补偿' + unit(remaining), b, '履约', '补偿'),
                        note(b, '已补偿' + g.actor + '垫付的' + unit(remaining), g, '人情', '已偿')
                    ]
                }, {
                    ...option('leave' + suffix, b, recover, cover, 'repair', '暂不补偿', 1, ['拖欠'], ['失约']),
                    messages: [note(g, b.actor + '尚未补偿' + unit(remaining)), note(b, '我尚未补偿' + g.actor)]
                });
        }
        balance(amount, '');
        if (partial !== undefined)
            balance(amount - partial, '-part');
    }
    return actions;
}
const states = [
    'waiting',
    'requested',
    'guaranteed',
    'declined',
    'expired',
    'unfunded',
    'lent',
    'returned',
    'partial',
    'overdue',
    'deferred',
    'claimed',
    'unpaid',
    'covered',
    'recovered'
];
const label = {
    waiting: '待发起',
    requested: '请人作保',
    guaranteed: '已作保',
    declined: '已拒绝',
    expired: '未成约',
    unfunded: '交付未成',
    lent: '已借出',
    returned: '按期归还',
    partial: '部分归还',
    overdue: '已逾期',
    deferred: '暂缓追索',
    claimed: '已追索',
    unpaid: '保人未付',
    covered: '保人已代偿',
    recovered: '已补偿保人'
};
const success = new Map([
    ['request', 'requested'],
    ['guarantee', 'guaranteed'],
    ['decline', 'declined'],
    ['deny', 'declined'],
    ['lend', 'lent'],
    ['return', 'returned'],
    ['part', 'partial'],
    ['missed', 'overdue'],
    ['defer', 'deferred'],
    ['claim', 'claimed'],
    ['unpaid', 'unpaid'],
    ['cover', 'covered'],
    ['recover', 'recovered']
]);
// Balances come from committed debits. A payment by the guarantor settles the
// original creditor but creates a different outstanding claim on the borrower.
function ledger(c, path) {
    let state = 'waiting';
    let source;
    let lent = 0, returned = 0, covered = 0, recovered = 0;
    const decisions = [];
    for (const e of path) {
        const phase = e.id.slice(prefix(c).length).replace(/-part$/, '');
        if (e.status === 'success') {
            if (phase === 'lend')
                lent += e.spent[c.lender.balance];
            if (phase === 'return' || phase === 'part')
                returned += e.spent[c.borrower.balance];
            if (phase === 'cover')
                covered += e.spent[c.guarantor.balance];
            if (phase === 'recover')
                recovered += e.spent[c.borrower.balance];
            const next = success.get(phase);
            if (next) {
                state = next;
                source = e.id;
            }
        }
        else if (phase === 'lend' && e.status === 'failed') {
            state = 'unfunded';
            source = e.id;
        }
        else if (!lent && e.status === 'expired') {
            state = 'expired';
            source = e.id;
        }
        if (e.decision)
            decisions.push({
                event: e.id,
                at: e.at,
                actor: e.actor,
                phase,
                status: e.status,
                score: e.decision.assessment?.score,
                influences: e.decision.assessment?.influences
            });
    }
    return {
        contract: c,
        state,
        source,
        lent,
        returned,
        covered,
        recovered,
        owedToLender: lent - returned - covered,
        owedToGuarantor: covered - recovered,
        decisions,
        events: path.map((e) => e.id)
    };
}
// A change of answer is an editorial lead. Compare the latest completed
// answer on like terms, never infer the cause from a default or a failed debit.
function changesOfMind(rows) {
    const reversals = new Map();
    const last = new Map();
    const choices = rows.flatMap(({ contract, decisions }) => decisions.filter((d) => d.status === 'success').map((d) => ({ contract, d })));
    for (const { contract: c, d } of choices.sort((a, b) => a.d.at - b.d.at)) {
        const role = ['guarantee', 'decline'].includes(d.phase)
            ? 'guarantor'
            : ['lend', 'deny'].includes(d.phase)
                ? 'lender'
                : undefined;
        if (!role)
            continue;
        const key = JSON.stringify([
            role,
            c.borrower.actor,
            c.guarantor.actor,
            c.lender.actor,
            c.asset,
            c.amount,
            c.scope,
            c.minimum
        ]);
        const before = last.get(key);
        const after = { ...d, contract: c.id };
        last.set(key, after);
        if (!before || before.phase === after.phase || before.at >= after.at)
            continue;
        const list = reversals.get(c.id) ?? [];
        list.push({ role, before, after });
        reversals.set(c.id, list);
    }
    return rows.map((row) => {
        const changes = reversals.get(row.contract.id) ?? [];
        return { ...row, changedDecision: !!changes.length, reversals: changes };
    });
}
function describeReversal(r) {
    const actions = {
        guarantee: '作保',
        decline: '拒保',
        lend: '出借',
        deny: '拒借'
    };
    const { before, after } = r;
    const reasons = after.influences?.map((f) => f.person + '的' + f.aspect + '为' + f.value);
    return (after.actor +
        '上次' +
        actions[before.phase] +
        '，这次' +
        actions[after.phase] +
        (reasons?.length ? '，考虑了' + reasons.join('、') : ''));
}
export function suretiesAt(v, at = v.through) {
    const contracts = read(v.project).contracts.filter((c) => c.at <= at);
    const paths = new Map(contracts.map((c) => [prefix(c), []]));
    for (const e of v.events)
        if (e.at <= at && e.id.startsWith('surety:'))
            paths.get(e.id.slice(0, e.id.lastIndexOf(':') + 1))?.push(e);
    return changesOfMind(contracts.map((c) => ledger(c, paths.get(prefix(c)))));
}
export const surety = {
    id: 'surety',
    appliesTo: (v) => !!v.project.extensions?.surety,
    nodes: ['surety'],
    entityLinks(p, link) {
        if (!p.extensions?.surety)
            return;
        for (const c of read(p).contracts) {
            const source = 'surety:' + c.id;
            for (const role of ['borrower', 'guarantor', 'lender'])
                link('character', c[role].actor, source, role + '.actor');
            link('character', c.witness, source, 'witness');
            link('thread', c.id, source, 'id');
        }
    },
    commands: {
        'surety.put': operation(z.object({ op: z.literal('surety.put'), item: contract }).strict(), 'surety.put(item:{id,asset,borrower,guarantor,lender,amount,at,due,partial?,recover?,when?,witness?,scope?,minimum?}) 三方各用 {actor,balance}、profile.put 和已初始化的独立数值余额。偏好 担保、出借、守约、分期、追索、守保、补偿。due≥at+3，recover≥due+4', (p, c) => edit(p, (d) => put(d.contracts, c.item, byId)))
    },
    removals: { surety: (p, id) => edit(p, (d) => removeById(d.contracts, id)) },
    simulation: { version: '1', compile: (_, p) => compile(p) },
    checks: {
        surety: condition(z
            .object({
            kind: z.literal('surety'),
            id,
            state: z.enum(states),
            changedDecision: z.boolean().optional(),
            owedToLender: tick.optional(),
            owedToGuarantor: tick.optional()
        })
            .strict(), 'surety(id,state,owedToLender?,owedToGuarantor?,changedDecision?) ' +
            states.join('/') +
            '。作者查 reversals 可对照改口前后的选择', (v, c) => {
            const row = suretiesAt(v).find((s) => s.contract.id === c.id);
            return {
                ok: row?.state === c.state &&
                    (c.changedDecision === undefined || c.changedDecision === row.changedDecision) &&
                    (c.owedToLender === undefined || c.owedToLender === row.owedToLender) &&
                    (c.owedToGuarantor === undefined || c.owedToGuarantor === row.owedToGuarantor),
                actual: row?.state,
                source: row?.source,
                ...(c.changedDecision !== undefined && { changedDecision: row?.changedDecision }),
                owedToLender: row?.owedToLender,
                owedToGuarantor: row?.owedToGuarantor
            };
        })
    },
    graph(v, at, { add, edge }) {
        for (const row of suretiesAt(v, at)) {
            const c = row.contract;
            const turns = row.reversals.map(describeReversal);
            const ref = add('surety', c.id, c.id, row, [c.asset, label[row.state], ...turns].join(' · '), c.at, row.state);
            for (const role of ['borrower', 'guarantor', 'lender'])
                edge(add('character', c[role].actor), ref, role);
            if (c.witness && row.decisions.some((d) => d.phase === 'guarantee' && d.status === 'success'))
                edge(add('character', c.witness), ref, 'witnessed', prefix(c) + 'guarantee');
            for (const id of row.events)
                edge(ref, 'event:' + id, 'round', id);
        }
    },
    panels: [
        {
            id: 'sureties',
            title: '担保与追偿',
            order: 55,
            rows: (v) => suretiesAt(v).map(({ contract: c, state, source, owedToLender, owedToGuarantor, reversals }) => ({
                title: c.id + ' · ' + label[state],
                detail: c.borrower.actor +
                    '借' +
                    c.asset +
                    '，到期 T' +
                    c.due +
                    '，尚欠' +
                    c.lender.actor +
                    ' ' +
                    owedToLender +
                    '，欠保人' +
                    c.guarantor.actor +
                    ' ' +
                    owedToGuarantor +
                    reversals.map((r) => '。' + describeReversal(r)).join(''),
                event: source
            }))
        }
    ]
};
