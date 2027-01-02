import { z } from 'zod';
import { schema, id } from '../project/model.js';
import { operation, condition } from '../services/registry.js';
import { snapshot, occupations } from '../engine/index.js';
import { authorEvent } from '../project/receipts.js';
import { put, byId, removeById, removeDomain } from './shared.js';
const fields = schema.shape;
const time = z.number().int().nonnegative().max(1000000);
const value = z.union([z.string(), z.boolean(), z.number().finite()]);
export const simulation = {
    id: 'simulation',
    nodes: ['event', 'fact', 'domain', 'action', 'occupation'],
    panels: [{ id: 'timeline', title: '世界线', order: 40 }],
    context: ({ view }) => {
        const text = [
            view.waiting.length ? '待决行动 ' + view.waiting.length + '。' : '',
            occupations(view.events, view.through).length
                ? '可用 world_query 查询 occupation 查看当前人物和资源占用。'
                : ''
        ].join('');
        return text ? [{ priority: 80, text }] : [];
    },
    graph(view, at, { add, edge }) {
        const p = view.project;
        const facts = snapshot({ ...view, world: p.world, branch: p.branch }, at);
        for (const [key, v] of facts)
            add('fact', key, key, v, String(v.value));
        const events = view.events.filter((e) => e.at <= at);
        const projectEvent = authorEvent(events, p);
        for (const e of occupations(events, at)) {
            const hold = e.occupation;
            const ref = add('occupation', e.id, e.actor + ' · ' + (e.fragment?.title ?? e.id), { actor: e.actor, start: e.at, ...hold, spent: e.spent }, 'T' + e.at + ' – T' + hold.until + ' · ' + hold.resources.join('、'), e.at, 'busy');
            edge(add('character', e.actor), ref, 'occupied');
            edge(ref, 'event:' + e.id, 'start', e.id);
        }
        for (const e of events) {
            const projected = projectEvent(e);
            const messageIndices = e.messages.flatMap((m, i) => (e.at + (m.delay ?? 0) <= at ? [i] : []));
            const ref = add('event', e.id, e.fragment?.title ?? e.decision?.rule ?? e.id, {
                ...projected,
                messages: messageIndices.map((i) => e.messages[i]),
                ...(messageIndices.some((n, i) => n !== i) && { messageIndices })
            }, e.fragment?.detail, e.at, e.status);
            for (const issue of e.issues)
                if (issue.kind === 'busy' && issue.source)
                    edge('event:' + issue.source, ref, 'blocks', issue.source);
            for (const from of e.causes)
                edge('event:' + from, ref, 'cause', ref);
            if (e.fragment?.origin)
                edge('event:' + e.fragment.origin, ref, 'parallel', ref);
            for (const from of projected.informedBy)
                edge('event:' + from, ref, 'observation', ref);
            for (const k of Object.keys(e.sets))
                edge(ref, 'fact:' + k, 'writes', ref);
        }
        if (at === view.through) {
            // Explicit author definitions may include scheduled effects. Keep them separate from actual outcomes.
            for (const action of p.actions) {
                const node = add('action', action.id, action.fragment?.title ?? action.id, action, '', action.at);
                edge(node, 'event:' + action.id, 'outcome');
            }
            for (const [name, values] of Object.entries(p.domains))
                add('domain', name, name, values);
        }
    },
    removals: {
        event: (p, id) => removeById(p.actions, id),
        domain: removeDomain
    },
    commands: {
        advance: operation(z.object({ op: z.literal('advance'), to: time }).strict(), 'advance(to) 真正推进草稿世界时刻，晚于此时刻的 event.put 只是未来安排', (p, op) => {
            if (op.to < p.horizon)
                throw Error('不能倒退正史时刻');
            p.horizon = op.to;
        }),
        'domain.set': operation(z.object({ op: z.literal('domain.set'), key: id, values: z.array(value).nonempty() }).strict(), 'domain.set(key,values) values 必须为可枚举值的非空数组，如 [true,false] 或 ["开","关"]。只定义取值范围，初始状态由 event.put 的 sets 设定。', (p, op) => {
            if (op.key === '__proto__')
                throw Error('属性名无效');
            p.domains[op.key] = op.values;
        }),
        'event.patch': operation(z
            .object({
            op: z.literal('event.patch'),
            event: id,
            sets: z.record(id, value).optional(),
            failureSets: z.record(id, value).optional(),
            actor: id.nullable().optional(),
            at: time.optional(),
            changes: fields.actions.element
                .omit({ id: true })
                .partial()
                .strict()
                .refine((c) => Object.keys(c).length > 0, '请指定要修改的行动字段')
                .optional(),
            relation: z.tuple([id, id, id]).nullable().optional(),
            title: id.optional(),
            track: id.optional()
        })
            .strict()
            .refine((o) => Object.keys(o).length > 2, '请指定 sets、failureSets、at、changes、actor、relation、title 或 track'), 'event.patch(event,sets?,failureSets?,at?,changes?,actor?,relation?,title?,track?) 补效果用顶层 sets 按键合并，失败效果用 failureSets，保留其他键。changes.sets 整组替换。title 仅改已有片段标题，track 改挂故事线，relation:null 清除场景内简写关系。三者均不能与整段替换 changes.fragment 同填。actor:null 清除行动者。', (p, op) => {
            const a = p.actions.find((a) => a.id === op.event);
            if (!a)
                throw Error('找不到预设事件 ' + op.event);
            const patchFragment = op.relation !== undefined || op.track !== undefined || op.title !== undefined;
            if (op.changes) {
                if ((op.at !== undefined && op.changes.at !== undefined) ||
                    (op.actor !== undefined && op.changes.actor !== undefined) ||
                    (patchFragment && op.changes.fragment))
                    throw Error('请勿同时在 changes 和外层填写同一字段');
                Object.assign(a, op.changes);
            }
            if ((op.sets && op.changes?.sets) || (op.failureSets && op.changes?.onFailure))
                throw Error('按键补充用 sets 或 failureSets，勿与 changes 中的同组替换并用');
            if (op.sets)
                a.sets = { ...a.sets, ...op.sets };
            if (op.failureSets)
                a.onFailure = { ...a.onFailure, sets: { ...a.onFailure?.sets, ...op.failureSets } };
            if (op.at !== undefined)
                a.at = op.at;
            if (op.actor === null && (a.duration || a.response || a.expects || a.consume))
                throw Error('该行动需要行动者，请指定替代人物或用 event.put 核对整条定义 ' + op.event);
            if (op.actor === null)
                delete a.actor;
            else if (op.actor !== undefined)
                a.actor = op.actor;
            if (patchFragment) {
                if (!a.fragment)
                    throw Error('事件没有片段。请核对 action:' + op.event + ' 后用 changes.fragment 提供完整片段。');
                if (op.title !== undefined)
                    a.fragment.title = op.title;
                if (op.relation === null)
                    delete a.fragment.relation;
                else if (op.relation)
                    a.fragment.relation = op.relation;
                if (op.track)
                    a.fragment.track = op.track;
            }
        }),
        'history.shift': operation(z
            .object({
            op: z.literal('history.shift'),
            events: z
                .array(id)
                .min(1)
                .max(5000)
                .refine((v) => new Set(v).size === v.length, '行动编号重复'),
            by: z
                .number()
                .int()
                .min(-1000000)
                .max(1000000)
                .refine((v) => v !== 0, '请给出非零时差')
        })
            .strict(), 'history.shift(events:[行动ID],by:带正负号的时差) 同步平移所选行动的 at 和 until。相对送达延迟不变，绝对锚点和回应依据不移动。按回执复查受影响的后文。', (p, op) => {
            const ids = new Set(op.events);
            for (const a of p.actions)
                if (ids.delete(a.id)) {
                    a.at = time.parse(a.at + op.by);
                    if (a.until !== undefined)
                        a.until = time.parse(a.until + op.by);
                }
            if (ids.size)
                throw Error('未登记的行动 ' + [...ids].slice(0, 8).join('、'));
        }),
        'event.put': operation(z.object({ op: z.literal('event.put'), item: fields.actions.element }).strict(), 'event.put(item:{id,at,actor?,sets?,needs?,after?,messages?,fragment?,duration?,produce?,interruptWhen?,uses?,consume?,response?:{source,via,delivered,index?,reason}}) needs 和 sets 是属性对象。仅回应已收到的消息时用 response，普通行动请省略。consume 按数字属性名扣正整数，uses 独占至完工', (p, op) => {
            put(p.actions, op.item, byId);
        })
    },
    checks: {
        occupied: condition(z
            .object({
            kind: z.literal('occupied'),
            at: time,
            actor: id,
            busy: z.boolean(),
            resource: id.optional()
        })
            .strict(), 'occupied(actor,at,busy,resource?) 核验该时刻人物或其使用的资源是否被占用', (view, c) => {
            if (c.at > view.through)
                return { ok: false, reason: '尚未推演到目标时刻' };
            const entry = occupations(view.events, c.at).find((e) => e.actor === c.actor && (!c.resource || e.occupation.resources.includes(c.resource)));
            return { ok: !!entry === c.busy, actual: !!entry, source: entry?.id };
        }),
        fact: condition(z.object({ kind: z.literal('fact'), at: time, key: id, equals: value }).strict(), 'fact(key,equals,at)', (view, c) => {
            const p = view.project, log = { ...view, world: p.world, branch: p.branch };
            if (c.at > view.through)
                return { ok: false, reason: '尚未推演到目标时刻' };
            const v = snapshot(log, c.at).get(c.key);
            return { ok: v?.value === c.equals, actual: v?.value ?? null, source: v?.source };
        }),
        event: condition(z
            .object({
            kind: z.literal('event'),
            id,
            status: z.enum(['success', 'failed', 'expired']).default('success')
        })
            .strict(), 'event(id,status=success)', (view, c) => {
            const p = view.project;
            const e = view.events.find((e) => e.id === c.id);
            return {
                check: c,
                ok: e?.status === c.status,
                actual: e?.status ?? 'absent',
                issues: e?.issues ?? view.waiting.find((w) => w.id === c.id)?.issues
            };
        })
    }
};
