import { z } from 'zod';
import { operation, condition } from '../services/registry.js';
import { id, schema } from '../project/model.js';
import { put, byId, removeById } from './shared.js';
import { actionLinks } from '../project/removal.js';
const tick = z.number().int().min(0).max(1000000);
const routine = schema.shape.actions.element
    .omit({ choice: true, after: true, until: true, goal: true })
    .extend({
    id: id.max(120),
    every: tick.positive(),
    end: tick.optional()
})
    .strict();
const list = z.array(routine).max(100);
function definitions(p) {
    const pin = p.extensions?.routines;
    if (pin && pin.version !== '1')
        throw Error('日程插件版本不符');
    return list.parse(pin?.data ?? []);
}
function edit(p, change) {
    const items = definitions(p);
    change(items);
    p.extensions ??= {};
    p.extensions.routines = { version: '1', data: items };
}
export function routineState(event) {
    return event.issues.some((i) => i.kind === 'interrupted')
        ? 'interrupted'
        : event.status !== 'success'
            ? 'missed'
            : event.occupation
                ? 'running'
                : 'completed';
}
const labels = {
    interrupted: '中断',
    missed: '未执行',
    running: '进行中',
    completed: '已完成',
    scheduled: '已安排'
};
function schedule(view, at = view.through) {
    const history = new Map();
    for (const event of view.events) {
        if (!event.routine || event.at > at)
            continue;
        if (!history.has(event.routine))
            history.set(event.routine, []);
        history.get(event.routine).push(event);
    }
    return definitions(view.project)
        .filter((r) => r.at <= at || at === view.through)
        .map((r) => {
        const events = history.get('routines:' + r.id) ?? [];
        const last = events.at(-1);
        const state = last ? routineState(last) : 'scheduled';
        const next = r.at + Math.max(0, Math.floor((at - r.at) / r.every) + 1) * r.every;
        const due = next <= (r.end ?? 1000000) ? next : undefined;
        const detail = [
            r.actor ?? '环境',
            labels[state],
            last && 'T' + last.at,
            due !== undefined ? '下次 T' + due : '无后续班次'
        ]
            .filter(Boolean)
            .join(' · ');
        return { r, events, last, state, due, detail };
    });
}
export const routines = {
    id: 'routines',
    appliesTo: (v, at) => !!v.project.extensions?.routines,
    nodes: ['routine'],
    entityLinks(p, link) {
        for (const r of definitions(p))
            actionLinks(r, 'routine:' + r.id, link);
    },
    commands: {
        'routine.put': operation(z.object({ op: z.literal('routine.put'), item: routine }).strict(), 'routine.put(item:{id,at,every,end?,actor?,duration?,needs?,sets?,consume?,produce?,uses?,interruptWhen?,messages?,fragment?,priority?}) 每隔 every 刻重复，错过不补。无人物时可设天气或补给', (p, c) => edit(p, (items) => put(items, c.item, byId)))
    },
    removals: { routine: (p, key) => edit(p, (items) => removeById(items, key)) },
    simulation: {
        version: '1',
        compile: (_, p) => definitions(p).map(({ id, every, end, ...action }) => ({
            ...action,
            id: 'routines:' + id,
            repeat: { every, end }
        }))
    },
    checks: {
        routine: condition(z
            .object({
            kind: z.literal('routine'),
            id,
            state: z.enum(['running', 'missed', 'completed', 'interrupted', 'scheduled']),
            at: tick.optional()
        })
            .strict(), 'routine(id,state,at?) 最近班次 running/missed/completed/interrupted/scheduled', (v, c) => {
            const row = (c.at ?? v.through) <= v.through ? schedule(v, c.at).find((s) => s.r.id === c.id) : undefined;
            return { ok: row?.state === c.state, actual: row?.state, source: row?.last?.id };
        })
    },
    graph(view, at, { add, edge }) {
        for (const { r, events, state, due, detail } of schedule(view, at)) {
            const ref = add('routine', r.id, r.id, { ...r, next: due }, detail, r.at, state);
            if (r.actor)
                edge(add('character', r.actor), ref, 'assigned');
            for (const e of events)
                edge(ref, 'event:' + e.id, 'occurrence', e.id);
        }
    },
    context: ({ view }) => {
        const rows = schedule(view);
        const stopped = rows.filter((x) => x.state === 'interrupted' || x.state === 'missed');
        return stopped.length
            ? [{ priority: 72, text: '日程中断或错过 ' + stopped.length + ' 项，可用 world_query 查 routine。' }]
            : [];
    },
    panels: [
        {
            id: 'routines',
            placement: 'timeline',
            order: 47,
            title: '日程',
            rows: (v) => schedule(v).map(({ r, last, detail }) => ({
                title: r.id,
                detail: detail + ' · 每 ' + r.every + ' 刻',
                event: last?.id
            }))
        }
    ]
};
