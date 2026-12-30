import { z } from 'zod';
import { id, consume } from '../project/model.js';
import { operation, condition } from '../services/registry.js';
import { put, byId, removeById, removeDomain } from './shared.js';
const name = id.max(80);
const place = name.refine((v) => v !== '在途', '在途是保留状态');
const tick = z.number().int().nonnegative().max(1000000);
const journey = z
    .object({
    id: name,
    actor: name,
    from: place,
    to: place,
    depart: tick.positive(),
    duration: tick.positive(),
    uses: z.array(id).optional(),
    consume,
    priority: z.number().int().optional()
})
    .strict();
// Existing v1 projects must replay identically until a route is explicitly edited.
const routes = z.array(journey.extend({ reserve: z.literal(true).optional() })).max(1000);
const version = '1';
const key = (actor) => '位置/' + actor;
const leave = (j) => 'geography:' + j.id + ':depart';
const arrive = (j) => 'geography:' + j.id + ':arrive';
function plans(p) {
    const pin = p.extensions?.geography;
    if (pin && pin.version !== version)
        throw Error('行程插件版本不符');
    return pin ? routes.parse(pin.data) : [];
}
function allow(p, actor, ...values) {
    const k = key(actor);
    p.domains[k] = [...new Set([...(p.domains[k] ?? []), ...values])];
}
function progress(v, at = v.through) {
    const events = new Map(v.events.filter((e) => e.at <= at).map((e) => [e.id, e]));
    return plans(v.project).map((j) => {
        const start = events.get(leave(j)), end = events.get(arrive(j));
        const latest = end ?? start;
        const state = latest && latest.status !== 'success' ? '受阻' : end ? '已抵达' : start ? '在途' : '待出发';
        return { j, state, event: latest?.id };
    });
}
export const geography = {
    id: 'geography',
    appliesTo: (v, at) => !!v.project.extensions?.geography,
    nodes: ['journey'],
    entityLinks(p, link) {
        for (const j of plans(p)) {
            const source = 'journey:' + j.id;
            link('character', j.actor, source, 'actor');
            link('location', j.from, source, 'from');
            link('location', j.to, source, 'to');
            link('thread', '行程', source, 'track');
            for (const item of j.uses ?? [])
                link('object', item, source, 'uses');
        }
    },
    removals: {
        position: (p, actor) => {
            const id = 'geography:origin:' + actor;
            const origin = p.actions.find((a) => a.id === id);
            if (!origin || origin.actor !== actor || origin.at !== 0 || !origin.sets?.[key(actor)])
                throw Error('找不到该人物的初始位置 ' + actor);
            if (plans(p).some((j) => j.actor === actor))
                throw Error('请先修正该人物的行程 ' + actor);
            removeById(p.actions, id);
            removeDomain(p, key(actor));
        },
        journey: (p, id) => {
            const list = plans(p);
            removeById(list, id);
            p.extensions.geography.data = list;
        }
    },
    commands: {
        'position.put': operation(z.object({ op: z.literal('position.put'), actor: name, location: place }).strict(), 'position.put(actor,location) 设置 T0 初始位置。移除用 {op:"remove",type:"position",id:"人物ID"}，先处理该人物行程。', (p, c) => {
            allow(p, c.actor, c.location);
            const sets = { [key(c.actor)]: c.location };
            put(p.actions, {
                id: 'geography:origin:' + c.actor,
                at: 0,
                actor: c.actor,
                sets,
                messages: [{ to: c.actor, via: '亲历', believes: sets }]
            }, byId);
        }),
        'journey.put': operation(z.object({ op: z.literal('journey.put'), item: journey }).strict(), 'journey.put(item:{id,actor,from,to,depart,duration,uses?,consume?,priority?}) 需要先设初始位置，出发和耗时均为正整数', (p, c) => {
            const data = plans(p);
            put(data, { ...c.item, reserve: true }, byId);
            allow(p, c.item.actor, c.item.from, c.item.to, '在途');
            p.extensions ??= {};
            p.extensions.geography = { version, data };
        })
    },
    simulation: {
        version,
        compile(data) {
            const ids = new Set(), occupied = new Map();
            return routes
                .parse(data)
                .sort((a, b) => a.depart - b.depart)
                .flatMap((j) => {
                const end = j.depart + j.duration;
                if (ids.has(j.id) || j.from === j.to || end > 1000000)
                    throw Error('行程无效 ' + j.id);
                if ((occupied.get(j.actor) ?? 0) >= j.depart)
                    throw Error('行程时间重叠 ' + j.actor);
                ids.add(j.id);
                occupied.set(j.actor, end);
                const k = key(j.actor);
                function leg(at, id, from, to, title, after) {
                    const sets = { [k]: to }, fragment = { track: '行程', title, detail: j.actor + ' · ' + j.from + ' → ' + j.to };
                    return {
                        at,
                        until: at,
                        id,
                        actor: j.actor,
                        after,
                        needs: { [k]: from },
                        sets,
                        fragment,
                        messages: [{ to: j.actor, via: '亲历', believes: sets, fragment }]
                    };
                }
                return [
                    {
                        ...leg(j.depart, leave(j), j.from, '在途', j.actor + '离开' + j.from),
                        ...(j.reserve || j.uses || j.consume ? { hold: { until: end, release: arrive(j) } } : {}),
                        uses: j.uses,
                        consume: j.consume,
                        priority: j.priority
                    },
                    leg(end, arrive(j), '在途', j.to, j.actor + '抵达' + j.to, [leave(j)])
                ];
            });
        }
    },
    checks: {
        arrived: condition(z.object({ kind: z.literal('arrived'), id: name }).strict(), 'arrived(id) 核验行程是否成功抵达', (v, c) => {
            const result = progress(v).find(({ j }) => j.id === c.id);
            return { ok: result?.state === '已抵达', actual: result?.state ?? '未安排', source: result?.event };
        })
    },
    graph(v, at, { add, edge }) {
        for (const { j, state, event } of progress(v, at)) {
            if (!event && at < v.through)
                continue;
            const ref = add('journey', j.id, j.from + ' → ' + j.to, j, j.actor, j.depart, state);
            edge(add('character', j.actor), ref, 'travels');
            edge(ref, add('location', j.from), 'origin');
            edge(ref, add('location', j.to), 'destination');
            for (const id of [leave(j), arrive(j)])
                edge(ref, 'event:' + id, 'outcome');
        }
    },
    context({ view }) {
        const list = progress(view);
        if (!list.length)
            return [];
        return [
            {
                priority: 65,
                text: '行程在途 ' +
                    list.filter((r) => r.state === '在途').length +
                    '，受阻 ' +
                    list.filter((r) => r.state === '受阻').length +
                    '。'
            }
        ];
    },
    panels: [
        {
            id: 'journeys',
            order: 55,
            title: '行程',
            rows: (v) => progress(v).map(({ j, state, event }) => ({
                title: j.actor + ' · ' + state,
                detail: 'T' + j.depart + ' ' + j.from + ' → T' + (j.depart + j.duration) + ' ' + j.to,
                event
            }))
        }
    ]
};
