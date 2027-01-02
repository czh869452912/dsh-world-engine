import { z } from 'zod';
import { id, schema } from '../project/model.js';
import { operation } from '../services/registry.js';
import { put, byId } from './shared.js';
import { storyTracks, threads } from '../project/threads.js';
import { authorSources } from '../project/receipts.js';
import { condition } from '../services/registry.js';
import { goalProgress } from '../engine/index.js';
const labels = {
    locked: '等待前一阶段',
    ready: '待确认',
    dormant: '等待消息',
    planned: '准备行动',
    satisfied: '已达成',
    paused: '已暂停',
    withdrawn: '已撤销',
    expired: '已过期',
    waiting: '等待条件',
    limited: '搜索达到上限',
    suspended: '信任不足'
};
function stages(view, at = view.through) {
    const p = view.project;
    const visible = view.events.filter((e) => e.at <= at);
    return p.goals
        .flatMap((g) => {
        if (!g.motive || (g.at > at && at < view.through))
            return [];
        const intent = goalProgress(p, visible, g, at);
        return [
            {
                ...g.motive,
                actor: g.actor,
                goal: g.id,
                at: g.at,
                until: g.until,
                priority: g.priority ?? 0,
                intent
            }
        ];
    })
        .sort((a, b) => (a.id === b.id ? a.stage - b.stage : a.id < b.id ? -1 : 1));
}
function lines(view) {
    const rows = stages(view);
    const { beats, lanes } = storyTracks(view);
    const events = view.events.filter((e) => e.at <= view.through && (e.fragment || beats.has(e.id)));
    const latest = new Map(events.flatMap((e) => lanes(e).map((track) => [track, e])));
    const tracks = new Set([...rows.map((r) => r.thread), ...latest.keys()]);
    const byId = new Map(view.events.map((e) => [e.id, e]));
    const sources = authorSources(view.events, view.project);
    return [...tracks].map((thread) => {
        const steps = rows.filter((r) => r.thread === thread);
        const recent = latest.get(thread);
        const from = new Set([...(recent ? sources(recent) : []), ...(recent?.causes ?? [])]
            .flatMap((id) => {
            const e = byId.get(id);
            return e && (e.fragment || beats.has(id)) ? lanes(e) : [];
        })
            .filter((t) => t && t !== thread));
        const progress = steps.length
            ? ' · 阶段 ' + steps.filter((s) => s.intent.completed).length + '/' + steps.length
            : '';
        const detail = steps.map((s) => [
            s.actor + ' · ' + s.id + ' · 第 ' + s.stage + ' 阶段 · ' + s.goal,
            s.at > view.through
                ? 'T' + s.at + ' 开始 · 截止 T' + s.until
                : labels[s.intent.state] + ' · 截止 T' + s.until,
            s.intent.steps.join(' → ')
        ]
            .filter(Boolean)
            .join('　'));
        if (recent) {
            const beat = beats.get(recent.id)?.find((b) => b.threads.includes(thread));
            detail.push('最近 T' + recent.at + ' · ' + (beat?.title ?? beat?.choice ?? recent.fragment?.title ?? recent.id));
        }
        if (from.size)
            detail.push('关联故事线 · ' + [...from].join('、'));
        return { title: thread + progress, detail: detail.join('\n'), event: recent?.id };
    });
}
export const storylines = {
    id: 'storylines',
    appliesTo: (v, at) => !!v.project.beats?.length ||
        v.project.entities?.some((e) => e.kind === 'thread') ||
        v.project.goals.some((g) => g.motive) ||
        v.events.some((e) => e.at <= at && e.fragment),
    commands: {
        'thread.detach': operation(z.object({ op: z.literal('thread.detach'), event: id, origin: id }).strict(), 'thread.detach(event,origin) 解除误挂的主场景，保留场外事件、时刻、故事线和因果依赖。', (p, c) => {
            const fragment = p.actions.find((a) => a.id === c.event)?.fragment;
            if (fragment?.origin !== c.origin)
                throw Error('场景关联不存在或已变化 ' + c.event);
            delete fragment.origin;
        }),
        'thread.attach': operation(z
            .object({
            op: z.literal('thread.attach'),
            event: id,
            origin: id,
            thread: id.optional(),
            sync: z.boolean().optional()
        })
            .strict(), 'thread.attach(event,origin,thread?,sync?) 关联已存在的场外事件与正文场景，保留原效果。仅在确属同时发生时用 sync:true 改至场景时刻，另建普通修订稿。', (p, op) => {
            const event = p.actions.find((a) => a.id === op.event);
            const origin = p.actions.find((a) => a.id === op.origin);
            if (!event?.fragment ||
                !origin ||
                event === origin ||
                p.passages.some((t) => t.event === event.id) ||
                event.fragment.track === '正文' ||
                op.thread === '正文')
                throw Error('请指定独立的场外行动和正文场景');
            if (op.sync)
                event.at = origin.at;
            event.fragment = {
                ...event.fragment,
                track: op.thread ?? event.fragment.track,
                origin: origin.id,
                offstage: true
            };
        }),
        'thread.step': operation(z
            .object({
            op: z.literal('thread.step'),
            id,
            thread: id,
            origin: id.optional(),
            at: schema.shape.horizon.optional(),
            actor: id.optional(),
            title: id,
            detail: z.string().trim().min(1),
            relation: z.tuple([id, id, id]).optional(),
            messages: schema.shape.actions.element.shape.messages,
            sets: schema.shape.actions.element.shape.sets,
            after: schema.shape.actions.element.shape.after
        })
            .strict(), 'thread.step(id,thread,origin?,at?,actor?,title,detail,relation?,messages?,sets?,after?) 场外事件。thread 用具体故事线 ID。origin 为主场景事件 ID，默认同刻，仅表示叙事关联。独立事件给 at。实际因果用 after 指定更早的事件。不会自动推进时间或写正文。', (p, op) => {
            const origin = p.actions.find((a) => a.id === op.origin);
            const at = op.at ?? origin?.at;
            if (at === undefined)
                throw Error('请指定暗线时刻 at 或先建立对应的主场景 origin');
            if (p.actions.some((a) => a.id === op.id && !a.fragment?.offstage))
                throw Error('暗线事件请用独立 id，不能覆盖已有场景');
            if (op.thread === '正文')
                throw Error('请用具体的暗线名称');
            put(p.actions, {
                id: op.id,
                at,
                actor: op.actor,
                sets: op.sets,
                messages: op.messages,
                after: op.after,
                fragment: {
                    title: op.title,
                    track: op.thread,
                    detail: op.detail,
                    relation: op.relation,
                    origin: op.origin,
                    offstage: true
                }
            }, byId);
        })
    },
    nodes: ['motive'],
    graph(v, at, { add, edge }) {
        const rows = stages(v, at);
        for (const id of new Set(rows.map((r) => r.id))) {
            const steps = rows.filter((r) => r.id === id);
            const active = steps.find((s) => !s.intent.completed);
            const ref = add('motive', id, id, steps, steps.map((s) => s.goal).join(' → '), undefined, active?.intent.state ?? 'satisfied');
            edge(add('character', steps[0].actor), ref, 'motivated');
            for (const [i, s] of steps.entries()) {
                const goal = 'goal:' + s.goal;
                edge(ref, goal, 'stage');
                edge(ref, add('thread', s.thread), 'storyline');
                if (i)
                    edge('goal:' + steps[i - 1].goal, goal, 'precedes');
                if (s.intent.completed)
                    edge('event:' + s.intent.completed, ref, 'milestone', s.intent.completed);
            }
        }
    },
    checks: {
        milestone: condition(z.object({ kind: z.literal('milestone'), id, stage: z.number().int().positive() }).strict(), 'milestone(id,stage) 长期动机阶段已达成', (view, c) => {
            const entry = stages(view).find((s) => s.id === c.id && s.stage === c.stage);
            return {
                ok: !!entry?.intent.completed,
                actual: entry?.intent.state ?? 'missing',
                source: entry?.intent.completed
            };
        })
    },
    context: ({ view }) => {
        const goals = view.project.goals.filter((g) => g.motive);
        const open = threads(view);
        const reminder = open.length
            ? [
                {
                    priority: 94,
                    text: '已有 ' +
                        open.length +
                        ' 条故事线。检查核心问题、谁能行动和实际后果。同期可各自等待。仅旧稿 evolution.check 为真且无合理进展时填 pause。'
                }
            ]
            : [];
        if (!goals.length)
            return reminder;
        const done = new Set(view.events.filter((e) => e.status === 'success' && e.decision?.milestone).map((e) => e.goal));
        return [
            {
                priority: 70,
                text: '动机阶段完成 ' +
                    done.size +
                    '/' +
                    goals.length +
                    '，两刻内到期且未完成 ' +
                    goals.filter((g) => !done.has(g.id) && g.until >= view.through && g.until <= view.through + 2)
                        .length +
                    '。可用 world_query 查询 motive。'
            },
            ...reminder
        ];
    },
    panels: [{ id: 'storylines', placement: 'timeline', title: '故事线', order: 45, rows: lines }]
};
