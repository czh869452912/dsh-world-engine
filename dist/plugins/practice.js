import { z } from 'zod';
import { reportBeliefs } from '../engine/index.js';
import { id } from '../project/model.js';
import { condition, operation } from '../services/registry.js';
import { agencyData, tick, weigh } from './agency.js';
import { byId, put, removeById, removeDomain, reportsByActor } from './shared.js';
const name = id.max(60);
const member = z
    .object({
    actor: name,
    initial: name,
    learn: z.boolean().optional(),
    sanction: z.object({ balance: id, amount: tick.positive() }).strict().optional()
})
    .strict();
const visit = z.object({ at: tick.positive().max(999998), visitor: name, host: name }).strict();
const practice = z
    .object({
    id: name,
    at: tick,
    codes: z.tuple([name, name]),
    feedback: z.boolean().optional(),
    location: id
        .max(80)
        .refine((v) => v !== '在途', '需指定会面地点')
        .optional(),
    members: z.array(member).min(2).max(80),
    visits: z.array(visit).min(1).max(250).optional(),
    rotation: z
        .object({ count: tick.positive().max(250), every: tick.min(3).optional() })
        .strict()
        .optional()
})
    .strict();
const shape = z.object({ practices: z.array(practice).max(40) }).strict();
const field = (id) => '习惯/' + id;
const prefix = (s) => 'practice:' + s.id.length + ':' + s.id + ':';
const encounter = (s, v) => prefix(s) + v.at + ':' + v.visitor.length + ':' + v.visitor + ':';
function read(p) {
    const pin = p.extensions?.practice;
    if (pin && pin.version !== '1')
        throw Error('惯例版本不符');
    const data = shape.parse(pin ? pin.data : { practices: [] });
    if (new Set(data.practices.map((s) => s.id)).size !== data.practices.length)
        throw Error('惯例编号重复');
    return data;
}
function edit(p, update) {
    const data = read(p);
    update(data);
    p.extensions ??= {};
    p.extensions.practice = { version: '1', data };
}
// Circle scheduling with one bye for an odd group. A second cycle swaps
// the two roles of every pair. No sorting by actor ID or reputation.
function meetings(s) {
    if (!!s.rotation === !!s.visits)
        throw Error('请提供 visits 或 rotation，二选一 · ' + s.id);
    if (!s.rotation)
        return s.visits;
    const { count, every = 3 } = s.rotation;
    const ring = s.members.map((m) => m.actor);
    if (Math.floor(ring.length / 2) * count > 250 || s.at + (count - 1) * every + 3 > 1000000)
        throw Error('轮换超过 250 次会面或故事时间上限 · ' + s.id);
    if (ring.length % 2)
        ring.push(undefined);
    const visits = [];
    for (let r = 0; r < count; r++) {
        const round = r % (ring.length - 1);
        const swap = Math.floor(r / (ring.length - 1)) % 2;
        for (let i = 0; i < ring.length / 2; i++) {
            const a = ring[i], b = ring[ring.length - 1 - i];
            if (!a || !b)
                continue;
            const reverse = (i === 0 ? round : i) % 2 !== swap;
            visits.push({ at: s.at + 1 + r * every, visitor: reverse ? b : a, host: reverse ? a : b });
        }
        ring.splice(1, 0, ring.pop());
    }
    return visits;
}
function validate(s, p, visits) {
    const members = new Map(s.members.map((m) => [m.actor, m]));
    const domain = p.domains[field(s.id)];
    if (members.size !== s.members.length ||
        s.codes[0] === s.codes[1] ||
        s.members.some((m) => !s.codes.includes(m.initial)) ||
        domain?.length !== 2 ||
        !s.codes.every((k) => domain.includes(k)))
        throw Error('惯例需要两个不同做法、对应取值和不重复的成员，各有一个初始做法 · ' + s.id);
    if (p.actions.some((a) => a.id.startsWith(prefix(s))))
        throw Error('惯例行动编号前缀已保留 · ' + s.id);
    const occupied = new Set();
    for (const v of visits) {
        if (v.at <= s.at || v.visitor === v.host || !members.has(v.visitor) || !members.has(v.host))
            throw Error('会面须晚于初始时刻，双方须是不同的已登记成员 · ' + s.id);
        for (const [at, actor] of [
            [v.at, v.visitor],
            [v.at + 1, v.host],
            [v.at + 2, v.visitor]
        ]) {
            const slot = JSON.stringify([at, actor]);
            if (occupied.has(slot))
                throw Error('同一惯例的会面行动重叠 · ' + actor + ' T' + at);
            occupied.add(slot);
        }
    }
    return members;
}
// A meeting binds people and time, never a winner. Each branch requires the
// preceding display or instruction to have actually reached its addressee.
function compile(p) {
    const profiles = agencyData(p);
    const output = [];
    const terms = (m, benefits, risks) => profiles.profiles.some((r) => r.id === m.actor)
        ? weigh(profiles, m.actor, undefined, { benefits, risks })
        : { gains: {}, fears: {} };
    for (const s of read(p).practices) {
        const visits = meetings(s);
        const members = validate(s, p, visits);
        const habit = field(s.id);
        const via = '会面/' + s.id;
        output.push({
            id: prefix(s) + 'begin',
            at: s.at,
            messages: s.members.map(({ actor, initial }) => ({
                to: actor,
                via: '旧习',
                believes: { [habit]: initial },
                memory: { note: s.id + '，我习惯用' + initial }
            }))
        });
        for (const v of visits) {
            const key = encounter(s, v);
            const visitor = members.get(v.visitor), host = members.get(v.host);
            const present = s.location
                ? {
                    needs: {
                        ['位置/' + v.visitor]: s.location,
                        ['位置/' + v.host]: s.location
                    }
                }
                : {};
            const fragment = (title) => ({ track: s.id, title, detail: v.visitor + '与' + v.host + '会面' });
            const tell = (to, note) => ({ to, via, memory: { note } });
            for (const [i, code] of s.codes.entries()) {
                const other = s.codes[1 - i];
                const display = key + 'show-' + i;
                output.push({
                    id: display,
                    actor: v.visitor,
                    at: v.at,
                    until: v.at,
                    choice: key + 'show',
                    ...present,
                    priority: 1,
                    policy: { gains: {}, fears: {} },
                    expects: { [habit]: code },
                    fragment: fragment(v.visitor + '用' + code),
                    messages: [tell(v.host, v.visitor + '用' + code)]
                });
                const answer = {
                    actor: v.host,
                    at: v.at + 1,
                    until: v.at + 1,
                    priority: 1,
                    choice: key + 'reply',
                    ...present
                };
                output.push({
                    ...answer,
                    id: key + 'match-' + i,
                    expects: { [habit]: code },
                    policy: { notice: display, gains: {}, fears: {} },
                    fragment: fragment('双方都用' + code),
                    messages: [tell(v.visitor, v.host + '认可' + code)]
                });
                function respond(enforce) {
                    const phase = (enforce ? 'enforce-' : 'differ-') + i;
                    const correction = key + phase;
                    const cost = enforce && host.sanction;
                    const reply = v.host + (enforce ? '拒绝' : '通融了') + code;
                    const note = reply + (s.feedback === false ? '' : '，示范了' + other);
                    output.push({
                        ...answer,
                        id: correction,
                        expects: { [habit]: other },
                        priority: enforce ? 2 : 1,
                        policy: {
                            notice: display,
                            ...(enforce ? terms(host, ['执行'], ['执罚']) : terms(host, ['通融'], []))
                        },
                        fragment: fragment(reply),
                        ...(cost && {
                            consume: { [cost.balance]: cost.amount },
                            onFailure: { messages: [tell(v.host, '我这次未能执行')] }
                        }),
                        messages: [tell(v.visitor, note)]
                    });
                    if (s.feedback === false)
                        return;
                    const choice = {
                        at: v.at + 2,
                        until: v.at + 2,
                        actor: v.visitor,
                        choice: key + 'learn',
                        expects: { [habit]: code }
                    };
                    if (visitor.learn !== false)
                        output.push({
                            ...choice,
                            id: key + 'adopt-' + phase,
                            priority: 2,
                            policy: { notice: correction, ...terms(visitor, ['跟学'], ['改习']) },
                            fragment: fragment(v.visitor + '改用' + other),
                            messages: [{ ...tell(v.visitor, '我决定改用' + other), believes: { [habit]: other } }]
                        });
                    output.push({
                        ...choice,
                        id: key + 'refuse-' + phase,
                        priority: 1,
                        policy: { notice: correction, ...terms(visitor, ['守旧'], []) },
                        fragment: fragment(v.visitor + '保留' + code),
                        messages: [tell(v.visitor, '我仍用' + code)]
                    });
                }
                respond(false);
                if (host.sanction)
                    respond(true);
            }
        }
        if (output.length > 5000)
            throw Error('惯例行动超过 5000，请减少会面');
    }
    return output;
}
function visitAt(s, v, path, transmissions) {
    const key = encounter(s, v);
    const phase = (e) => e.id.slice(key.length).split('-')[0];
    const byPhase = (names) => path.find((e) => names.includes(phase(e)) && e.status !== 'expired');
    const display = byPhase(['show']);
    const answer = byPhase(['match', 'differ', 'enforce']);
    const learn = byPhase(['adopt', 'refuse']);
    const cost = answer?.spent;
    // Reconstruct the teacher's source at demonstration time. The teacher
    // may later switch back, forget or receive a correction from elsewhere.
    if (learn?.status === 'success' && phase(learn) === 'adopt' && answer?.status === 'success') {
        const teacherSource = answer.informedBy.find((id) => id !== display?.id);
        const code = learn.messages[0]?.believes?.[field(s.id)];
        if (teacherSource && typeof code === 'string' && learn.informedBy.includes(answer.id))
            transmissions.push({
                at: learn.at,
                teacher: v.host,
                learner: v.visitor,
                code,
                event: learn.id,
                demonstration: answer.id,
                teacherSource
            });
    }
    return {
        ...v,
        displayed: display?.status === 'success' ? s.codes[Number(display.id.at(-1))] : undefined,
        displayStatus: display?.status,
        response: answer && phase(answer),
        status: answer?.status,
        decision: learn?.status === 'success' ? phase(learn) : undefined,
        cost,
        events: path.map((e) => e.id)
    };
}
// Counts are a projection for the author only. Neither a population majority
// nor this graph is available to the next visitor.
export function practicesAt(v, at = v.through) {
    const definitions = read(v.project).practices.filter((s) => s.at <= at);
    const actors = new Set(definitions.flatMap((s) => s.members.map((m) => m.actor)));
    const inbox = reportsByActor(v.events, at, (m) => !!m.believes && actors.has(m.to));
    const current = new Map([...inbox].map(([actor, reports]) => [actor, reportBeliefs(reports)]));
    const paths = new Map();
    for (const e of v.events) {
        if (e.at > at || !e.id.startsWith('practice:'))
            continue;
        const key = e.id.slice(0, e.id.lastIndexOf(':') + 1);
        const group = paths.get(key) ?? [];
        group.push(e);
        paths.set(key, group);
    }
    return definitions.map((s) => {
        const members = s.members.map((m) => {
            const known = current.get(m.actor)?.get(field(s.id));
            return { ...m, current: known?.value, source: known?.source };
        });
        const transmissions = [];
        const visits = meetings(s)
            .filter((m) => m.at <= at)
            .sort((a, b) => a.at - b.at)
            .map((m) => visitAt(s, m, paths.get(encounter(s, m)) ?? [], transmissions));
        const count = (code) => members.filter((m) => m.current === code).length;
        const distribution = Object.fromEntries(s.codes.map((code) => [code, count(code)]));
        const state = members.some((m) => m.current === undefined)
            ? 'uncertain'
            : new Set(members.map((m) => m.current)).size === 1
                ? 'unanimous'
                : 'mixed';
        const spent = {};
        for (const visit of visits)
            for (const [k, n] of Object.entries(visit.cost ?? {}))
                spent[k] = (Object.hasOwn(spent, k) ? spent[k] : 0) + n;
        return {
            id: s.id,
            at: s.at,
            codes: s.codes,
            feedback: s.feedback !== false,
            location: s.location,
            state,
            members,
            distribution,
            visits,
            transmissions,
            matched: visits.filter((m) => m.response === 'match' && m.status === 'success').length,
            mismatched: visits.filter((m) => m.response === 'differ' || m.response === 'enforce').length,
            enforced: visits.filter((m) => m.response === 'enforce' && m.status === 'success').length,
            blocked: visits.filter((m) => m.response === 'enforce' && m.status === 'failed').length,
            adopted: visits.filter((m) => m.decision === 'adopt').length,
            refused: visits.filter((m) => m.decision === 'refuse').length,
            spent
        };
    });
}
export const practices = {
    id: 'practice',
    appliesTo: (v) => !!v.project.extensions?.practice,
    nodes: ['practice'],
    entityLinks(p, link) {
        if (!p.extensions?.practice)
            return;
        for (const s of read(p).practices) {
            link('thread', s.id, 'practice:' + s.id, 'id');
            link('location', s.location, 'practice:' + s.id, 'location');
            for (const m of s.members)
                link('character', m.actor, 'practice:' + s.id, 'members.actor');
        }
    },
    commands: {
        'practice.put': operation(z.object({ op: z.literal('practice.put'), item: practice }).strict(), 'practice.put(item:{id,at,codes:[做法甲,做法乙],members:[{actor,initial,learn?,sanction?:{balance,amount}}],visits?:[{at,visitor,host}],rotation?:{count,every?},location?,feedback?}) 会面表或轮换二选一。可要求同地。profile 可指定 跟学、守旧、执行、通融', (p, c) => edit(p, (d) => {
            const key = field(c.item.id);
            if (!d.practices.some((s) => s.id === c.item.id) && Object.hasOwn(p.domains, key))
                throw Error('已有同名属性 · ' + key);
            put(d.practices, c.item, byId);
            p.domains[key] = [...c.item.codes];
        }))
    },
    removals: {
        practice: (p, id) => edit(p, (d) => {
            removeById(d.practices, id);
            if (Object.hasOwn(p.domains, field(id)))
                removeDomain(p, field(id));
        })
    },
    simulation: { version: '1', compile: (_, p) => compile(p) },
    checks: {
        practice: condition(z
            .object({
            kind: z.literal('practice'),
            id,
            state: z.enum(['mixed', 'unanimous', 'uncertain']),
            adopted: tick.optional(),
            refused: tick.optional(),
            enforced: tick.optional(),
            blocked: tick.optional()
        })
            .strict(), 'practice(id,state,adopted?,refused?,enforced?,blocked?) mixed/unanimous/uncertain。作者查 transmissions 可追溯谁向谁学会', (v, c) => {
            const row = practicesAt(v).find((r) => r.id === c.id);
            const fields = ['adopted', 'refused', 'enforced', 'blocked'];
            return {
                ok: row?.state === c.state && fields.every((k) => c[k] === undefined || c[k] === row[k]),
                actual: row?.state,
                ...Object.fromEntries(fields.map((k) => [k, row?.[k]]))
            };
        })
    },
    graph(v, at, { add, edge }) {
        for (const row of practicesAt(v, at)) {
            const ref = add('practice', row.id, row.id, row, '跟学 ' + row.adopted + '，保留 ' + row.refused, row.at, row.state);
            for (const m of row.members)
                edge(add('character', m.actor), ref, 'participates');
            for (const visit of row.visits)
                for (const event of visit.events)
                    edge(ref, 'event:' + event, 'round', event);
        }
    },
    panels: [
        {
            id: 'practices',
            title: '地方惯例',
            order: 56,
            rows: (v) => practicesAt(v).map((row) => ({
                title: row.id + ' · ' + row.codes.map((k) => k + ' ' + row.distribution[k]).join(' / '),
                detail: '一致 ' +
                    row.matched +
                    '，分歧 ' +
                    row.mismatched +
                    '，跟学 ' +
                    row.adopted +
                    '，保留 ' +
                    row.refused +
                    '，执罚 ' +
                    row.enforced +
                    '，执罚未成 ' +
                    row.blocked
            }))
        }
    ]
};
