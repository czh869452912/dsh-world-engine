import { z } from 'zod';
import { assess, plan } from '../engine/index.js';
import { commitment, id, schema } from '../project/model.js';
import { condition, operation } from '../services/registry.js';
import { put, byId, removeById } from './shared.js';
import { mandate } from './society.js';
const weights = z.record(id, z.number().int().min(0).max(100));
const profile = z.object({ id, values: weights, fears: weights, limits: z.array(id).max(64) }).strict();
export const tick = z.number().int().min(0).max(1000000);
export const factors = z.object({ benefits: z.array(id).max(32), risks: z.array(id).max(32) }).strict();
const drive = factors
    .extend({
    id: id.max(120),
    actor: id,
    faction: id.optional(),
    at: tick,
    until: tick,
    when: schema.shape.goals.element.shape.target,
    target: schema.shape.goals.element.shape.target,
    commitment,
    trust: schema.shape.goals.element.shape.trust
})
    .strict();
const shape = z.object({ profiles: z.array(profile).max(300), drives: z.array(drive).max(100) }).strict();
export function agencyData(p) {
    const pin = p.extensions?.agency;
    if (pin && pin.version !== '1')
        throw Error('动机版本不符');
    const data = shape.parse(pin ? pin.data : { profiles: [], drives: [] });
    for (const items of [data.profiles, data.drives])
        if (new Set(items.map((v) => v.id)).size !== items.length)
            throw Error('性格或倾向重复');
    return data;
}
function edit(p, update) {
    const data = agencyData(p);
    update(data);
    p.extensions ??= {};
    p.extensions.agency = { version: '1', data };
}
export function weigh(data, actor, faction, terms) {
    const person = data.profiles.find((p) => p.id === actor);
    if (!person)
        throw Error('缺少人物偏好 ' + actor);
    const group = faction ? data.profiles.find((p) => p.id === 'faction:' + faction) : undefined;
    const owners = group ? [person, group] : [person];
    const sum = (kind, tags) => Object.fromEntries(tags.map((k) => [k, owners.reduce((n, p) => n + (Object.hasOwn(p[kind], k) ? p[kind][k] : 0), 0)]));
    const veto = owners
        .flatMap((o) => o.limits)
        .find((t) => terms.risks.includes(t) || terms.benefits.includes(t));
    return { gains: sum('values', terms.benefits), fears: sum('fears', terms.risks), veto };
}
function compile(p) {
    const data = agencyData(p);
    return data.drives.map((d) => {
        if (d.faction)
            mandate(p, d.faction, d.actor, d.at, d.until);
        return {
            id: 'agency:' + d.id,
            actor: d.actor,
            at: d.at,
            until: d.until,
            expects: d.when,
            policy: {
                ...weigh(data, d.actor, d.faction, d),
                target: d.target,
                trust: d.trust,
                ...(d.commitment && { commitment: d.commitment })
            }
        };
    });
}
const label = {
    withdrawn: '已撤回',
    early: '尚未开始',
    expired: '已过期',
    veto: '触及底线',
    unaware: '缺少触发认知',
    satisfied: '自认达成',
    distrust: '信任不足',
    active: '已形成目标',
    averse: '风险过高',
    blocked: '没有可行计划'
};
export function drivesAt(view, at = view.through) {
    const p = view.project;
    const events = view.events
        .filter((e) => e.at <= at)
        .map((e) => ({ ...e, messages: e.messages.filter((m) => e.at + (m.delay ?? 0) <= at) }));
    return compile(p)
        .filter((a) => a.at <= at || at === view.through)
        .map((a) => {
        const score = assess(a, events, at);
        const next = score.state === 'active'
            ? plan(p, events, {
                id: a.id,
                actor: a.actor,
                at: a.at,
                until: a.until,
                target: score.pursuit?.target ?? a.policy.target
            }, at + 1)
            : undefined;
        const latest = events.filter((e) => e.goal === a.id).at(-1);
        const state = next && next.state !== 'planned' ? 'blocked' : score.state;
        return {
            id: a.id.slice(7),
            actor: a.actor,
            policy: a.policy,
            when: a.expects,
            until: a.until,
            ...score,
            state,
            steps: next?.steps ?? [],
            ...(score.pursuit && {
                revision: latest?.decision?.pursuit?.changedFrom,
                rule: latest?.decision?.rule,
                planTrust: next?.trust
            }),
            event: latest?.id
        };
    });
}
export const agency = {
    id: 'agency',
    appliesTo: (v, at) => !!v.project.extensions?.agency,
    nodes: ['profile', 'drive'],
    entityLinks(p, link) {
        if (!p.extensions?.agency)
            return;
        const { profiles, drives } = agencyData(p);
        for (const a of profiles) {
            const group = a.id.startsWith('faction:');
            link(group ? 'faction' : 'character', group ? a.id.slice(8) : a.id, 'profile:' + a.id, 'id');
        }
        for (const d of drives) {
            const source = 'drive:' + d.id;
            link('character', d.actor, source, 'actor');
            link('character', d.trust?.person, source, 'trust.person');
            link('faction', d.faction, source, 'faction');
            link('thread', d.commitment?.thread, source, 'commitment.thread');
        }
    },
    commands: {
        'profile.put': operation(z.object({ op: z.literal('profile.put'), item: profile }).strict(), 'profile.put(item:{id,values:{标签:0..100},fears:{标签:0..100},limits:[标签]}) id 用人物名或 faction:势力名', (p, c) => edit(p, (d) => put(d.profiles, c.item, byId))),
        'drive.put': operation(z.object({ op: z.literal('drive.put'), item: drive }).strict(), 'drive.put(item:{id,actor,faction?,at,until,when,target,benefits:[标签],risks:[标签],trust?,commitment?:{thread,milestones:[事实集],withdrawVia?}}) when 触发动机，配套 rule.put。持续动机首次行动后按阶段追求目标', (p, c) => edit(p, (d) => put(d.drives, c.item, byId)))
    },
    removals: {
        drive: (p, id) => edit(p, (d) => removeById(d.drives, id)),
        profile: (p, id) => edit(p, (d) => removeById(d.profiles, id))
    },
    simulation: { version: '1', compile: (_, p) => compile(p) },
    checks: {
        drive: condition(z
            .object({
            kind: z.literal('drive'),
            id,
            stage: z.number().int().positive().optional(),
            state: z.enum([
                'withdrawn',
                'active',
                'blocked',
                'unaware',
                'distrust',
                'satisfied',
                'veto',
                'expired',
                'averse',
                'early'
            ])
        })
            .strict(), 'drive(id,state,stage?) withdrawn/active/blocked/unaware/distrust/satisfied/veto/expired/averse/early', (v, c) => {
            const item = drivesAt(v).find((d) => d.id === c.id);
            return {
                ok: item?.state === c.state && (c.stage === undefined || c.stage === item?.pursuit?.stage),
                actual: item?.state,
                stage: item?.pursuit?.stage,
                score: item?.score,
                source: item?.event
            };
        })
    },
    graph(v, at, { add, edge }) {
        const data = agencyData(v.project);
        for (const p of data.profiles) {
            const ref = add('profile', p.id, p.id, p);
            edge(p.id.startsWith('faction:') ? p.id : add('character', p.id), ref, 'values');
        }
        for (const d of drivesAt(v, at)) {
            const summary = [
                label[d.state],
                d.pursuit && '阶段 ' + d.pursuit.stage + '/' + d.pursuit.total,
                d.revision && '改道 ' + d.revision + ' → ' + d.rule,
                d.steps.join(' → ')
            ]
                .filter(Boolean)
                .join(' · ');
            const ref = add('drive', d.id, d.id, d, summary, undefined, d.state);
            if (d.pursuit) {
                edge(ref, add('thread', d.pursuit.thread), 'pursues');
                for (const check of [...d.checks, ...(d.planTrust ?? [])])
                    for (const source of check.sources)
                        edge('event:' + source, ref, 'trust', source);
            }
            edge('profile:' + d.actor, ref, 'motivates');
            const faction = data.drives.find((r) => r.id === d.id)?.faction;
            if (faction)
                edge('faction:' + faction, ref, 'strategy');
            for (const source of d.assessment.sources)
                edge('event:' + source, ref, 'trigger', source);
            for (const e of v.events)
                if (e.at <= at && e.goal === 'agency:' + d.id)
                    edge(ref, 'event:' + e.id, 'attempt', e.id);
        }
    },
    panels: [
        {
            id: 'drives',
            title: '动机',
            order: 51,
            rows: (v) => drivesAt(v).map((d) => ({
                title: d.actor + ' · ' + d.id + ' · ' + label[d.state],
                detail: [
                    '取舍得分 ' + d.score + ' · 截止 T' + d.until,
                    d.policy.veto ? '底线 · ' + d.policy.veto : '',
                    d.pursuit && d.pursuit.thread + ' · 阶段 ' + d.pursuit.stage + '/' + d.pursuit.total,
                    d.revision && '调整计划 · ' + d.revision + ' → ' + d.rule,
                    d.steps.join(' → ')
                ]
                    .filter(Boolean)
                    .join('\n'),
                event: d.event
            }))
        }
    ]
};
