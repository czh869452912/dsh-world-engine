import { z } from 'zod';
import { bindState, unbindState, stateReader } from '../project/state.js';
import { schema, goalSpec, id, relation, entity, profilePatch, stateBinding } from '../project/model.js';
import { profileFor, profileGuide, relationGuide, stockGuide } from '../project/dossier.js';
import { operation, condition } from '../services/registry.js';
import { goalProgress, received } from '../engine/index.js';
import { put, byId, removeById } from './shared.js';
import { entityBlockers, entityRef, removeEntity } from '../project/removal.js';
import { relationBatch, applyRelations } from '../project/relationBatch.js';
import { consolidate } from '../project/consolidate.js';
const fields = schema.shape;
const time = z.number().int().nonnegative().max(1000000);
export const characters = {
    id: 'characters',
    nodes: [
        'character',
        'location',
        'object',
        'faction',
        'thread',
        'lore',
        'goal',
        'memory',
        'rule',
        'relation'
    ],
    panels: [{ id: 'people', title: '人物', order: 50 }],
    context: ({ view }) => [
        ...(view.project.stateBindings?.length
            ? [
                {
                    priority: 94,
                    text: '续写前用 world_read({refs,at,draft}) 查当时的 profile 与 state 来源。新变化写新事件，漏记补当时行动，勿重复改档。按 consequences 核对被作用者和物品。'
                }
            ]
            : []),
        ...((view.project.entities?.length ?? 0) > 1
            ? [
                {
                    priority: 92,
                    text: '场景或改档依赖现状时用 world_read({related:[完整引用]}) 一次查多方和物品限制，修订加 draft。明确联系用 relation.put，同名且逐项有依据才用 relation.batch。隶属标 membership:true。提及只供核对。人物所知另查 actor。'
                }
            ]
            : []),
        ...(view.project.goals.length ? [{ priority: 45, text: `人物目标 ${view.project.goals.length}。` }] : [])
    ],
    graph(view, at, { add, edge }) {
        const p = view.project;
        const read = stateReader(view, at);
        for (const e of p.entities ?? []) {
            const entry = read(e);
            const ref = add(e.kind, e.id, e.name, entry, e.summary);
            for (const item of entry.state ?? [])
                if ('source' in item)
                    edge(ref, 'fact:' + item.key, 'state', 'event:' + item.source);
        }
        const character = (name) => add('character', name);
        const events = view.events.filter((e) => e.at <= at);
        const occurred = new Map(events.filter((e) => e.status === 'success').map((e) => [e.id, e.at]));
        for (const r of p.relations ?? []) {
            if (r.event && !occurred.has(r.event)) {
                // A future or failed change is still an editable record for the
                // author. It must not create an active edge or leak into past views.
                if (at === view.through)
                    add('relation', r.id, r.label, r, r.from + ' → ' + r.to, undefined, 'inactive');
                continue;
            }
            const ref = add('relation', r.id, r.label, r, r.from + ' → ' + r.to, r.event ? occurred.get(r.event) : 0, r.ended ? 'ended' : 'recorded');
            edge(r.from, ref, 'from', ref);
            edge(ref, r.to, 'to', ref);
            if (r.event)
                edge('event:' + r.event, ref, 'changes', ref);
        }
        for (const e of events) {
            const ref = 'event:' + e.id;
            if (e.actor)
                edge(character(e.actor), ref, 'acted', ref);
            if (e.fragment)
                edge(ref, add('thread', e.fragment.track), 'thread', ref);
            const rel = e.fragment?.relation;
            if (rel) {
                const [a, b, kind] = rel;
                edge(character(a), character(b), kind, ref);
                for (const name of [a, b])
                    edge(ref, character(name), 'participant', ref);
            }
            e.messages.forEach((m, i) => {
                const t = e.at + (m.delay ?? 0);
                if (t > at)
                    return;
                edge(ref, character(m.to), 'informs', ref);
                if (m.memory) {
                    const mem = add('memory', e.id + ':' + i, m.via, m.memory, m.memory.note, t);
                    edge(ref, mem, 'delivered', ref);
                    edge(character(m.to), mem, 'remembers', ref);
                    if (m.memory.trust)
                        edge(mem, character(m.memory.trust.person), 'trust', ref);
                }
            });
        }
        for (const g of p.goals) {
            if (g.at > at)
                continue;
            const intent = goalProgress(p, events, g, at);
            const ref = add('goal', g.id, g.id, { ...g, intent }, intent.steps.join(' → '), g.at, intent.state);
            edge(character(g.actor), ref, 'pursues');
        }
        for (const rule of p.rules)
            edge(character(rule.actor), add('rule', rule.id, rule.id, rule), 'can');
        for (const e of events)
            if (e.goal)
                edge('goal:' + e.goal, 'event:' + e.id, 'attempt', 'event:' + e.id);
    },
    removals: {
        entity: removeEntity,
        relation: (p, id) => removeById(p.relations ?? [], id),
        goal: (p, id) => removeById(p.goals, id),
        rule: (p, id) => removeById(p.rules, id)
    },
    commands: {
        'state.bind': operation(stateBinding
            .omit({ archived: true, attribute: true })
            .extend({
            op: z.literal('state.bind'),
            attribute: id.optional(),
            values: fields.domains.valueSchema.optional()
        })
            .strict(), 'state.bind(ref,field,key,values?,aliases?,ordered?,attribute?) 将本书单值档案字段绑定事实，已有值域省略 values。attribute 默认 field，同类同编号沿用别名及有序值域。ordered:true 按值域排序，可降阶。显式别名及同名旧资料收存，不推断初值。初值与变化用事件 sets，查 world_read({refs,at,draft}) 的 state。', (p, { op: _, values, attribute, ...b }) => bindState(p, { ...b, attribute: attribute ?? b.field }, values)),
        'state.unbind': operation(z.object({ op: z.literal('state.unbind'), ref: stateBinding.shape.ref, key: id }).strict(), 'state.unbind(ref,key) 解除指定绑定并还原旧档资料，保留值域和所有事件。仅用于整理资料。', (p, c) => unbindState(p, c.ref, c.key)),
        'relation.batch': operation(relationBatch, '批量前逐项核对独立依据。共同出现在清单或适用同一通则只需记在档案或世界观中。' +
            'relation.batch(id,from,to:[完整引用],label,membership?,event?,replaces?,ended?) 一次给同一起点登记 1–40 条同名联系。编号为批次id#1、#2 等。改写须用新批次、成功事件和 replaces 原关系名，解除用新批次、成功事件、原 label 和 ended:true。整批核对，任何冲突都不保存。', applyRelations),
        'relation.put': operation(z.object({ op: z.literal('relation.put'), item: relation }).strict(), relationGuide +
            stockGuide +
            'relation.put(item:{id,from:"character:人物ID",to:"faction:势力ID",label:"成员",membership:true,event?,ended?}) 两端可为任意已建档实体。可分别登记多个明确归属。初始关系省略 event。变化用新 id 绑定成功事件，同方向最新状态生效，剧情中解除加 ended:true。纠正误录用 {op:"remove",type:"relation",id:"记录ID"}，可能恢复前一条关系。', (p, op) => put((p.relations ??= []), op.item, byId)),
        'entity.put': operation(z.object({ op: z.literal('entity.put'), item: entity }).strict(), profileGuide +
            'profile 最多 32 项，扩展值可用文字、数字或布尔值。用 lore 记世界观、禁忌、自然规律，thread 记未解线索。按 kind 和 id 整条替换，局部改动用 entity.patch。误建用 {op:"remove",type:"entity",id:"character:人物ID"}，同删直接关系。勿改名作废。', (p, op) => {
            const { kind, id } = op.item;
            const old = p.entities?.find((e) => e.kind === kind && e.id === id);
            const profile = profileFor(kind, op.item.profile ?? old?.profile);
            put((p.entities ??= []), { ...op.item, profile }, (v) => v.kind + ':' + v.id);
        }),
        'entity.patch': operation(z
            .object({
            op: z.literal('entity.patch'),
            ref: z.string().max(210).regex(entityRef),
            name: id.optional(),
            aliases: z.array(id).optional(),
            summary: z.string().optional(),
            profile: profilePatch.optional()
        })
            .strict()
            .refine((v) => Object.keys(v).length > 2, '请指定要修订的字段'), 'entity.patch(ref,name?,aliases?,summary?,profile?) 按完整引用局部更正静态资料，如 {op:"entity.patch",ref:"character:lin",profile:{籍贯:"海州",旧称:null}}。剧情变化用 state.bind 与事件。只改指定项，null 只可移除扩展字段。姓名更改不改引用。', (p, op) => {
            const old = p.entities?.find((e) => e.kind + ':' + e.id === op.ref);
            if (!old)
                throw Error('找不到档案 ' + op.ref + '，派生节点请先用原 id 建档');
            const { op: _, ref, profile: patch, ...fields } = op;
            const profile = profileFor(old.kind, old.profile);
            for (const [key, value] of Object.entries(patch ?? {})) {
                if (value === null)
                    delete profile[key];
                else
                    profile[key] = value;
            }
            Object.assign(old, entity.parse({ ...old, ...fields, profile }));
        }),
        'entity.merge': operation(z
            .object({
            op: z.literal('entity.merge'),
            from: z.string().regex(entityRef),
            into: z.string().regex(entityRef),
            prefer: z.enum(['from', 'into']).optional()
        })
            .strict(), 'entity.merge(from,into,prefer?) 合并同类重复档案，保留 into 编号与名称，迁移别名、关系、陈述引用。冲突请明确 prefer:from|into 或先逐项修正。不会暗改历史。', (p, op) => consolidate(p, op.from, op.into, op.prefer)),
        'relation.patch': operation(z
            .object({
            op: z.literal('relation.patch'),
            id,
            changes: relation
                .omit({ id: true })
                .partial()
                .extend({ event: id.nullable().optional() })
                .strict()
                .refine((c) => Object.keys(c).length > 0, '缺少关系修改字段')
        })
            .strict(), 'relation.patch(id,changes:{from?,to?,label?,membership?,event?,ended?}) 只改指定字段。event:null 解除事件依据。可与 entity.put 同批拆分误合并的关系。', (p, op) => {
            const r = p.relations?.find((r) => r.id === op.id);
            if (!r)
                throw Error('未登记关系 relation:' + op.id);
            const { event, ...fields } = op.changes;
            Object.assign(r, fields);
            if (event === null)
                delete r.event;
            else if (event !== undefined)
                r.event = event;
        }),
        'message.add': operation(z
            .object({
            op: z.literal('message.add'),
            event: id,
            message: fields.actions.element.shape.messages.unwrap().element
        })
            .strict(), 'message.add(event,message:{to,via,delay?,citation?,believes?,memory?:{note,attitude?:{person,aspects:{维度:文字或数值或布尔}},trust?}}) citation 是可告知收件人的署名', (p, op) => {
            const e = p.actions.find((a) => a.id === op.event);
            if (!e)
                throw Error('找不到预设事件 ' + op.event);
            (e.messages ??= []).push(op.message);
        }),
        'message.remove': operation(z
            .object({
            op: z.literal('message.remove'),
            event: id,
            index: z.number().int().nonnegative(),
            to: id,
            via: id,
            onFailure: z.boolean().optional()
        })
            .strict(), 'message.remove(event,index,to,via,onFailure?) 先读 action:事件ID，按从 0 起的序号、收件人和渠道核对。多条从后往前删，失败消息加 onFailure:true。', (p, op) => {
            const e = p.actions.find((a) => a.id === op.event);
            const messages = op.onFailure ? e?.onFailure?.messages : e?.messages;
            const m = messages?.[op.index];
            if (!messages || !m || m.to !== op.to || m.via !== op.via)
                throw Error('消息不存在或序号、收件人、渠道不符，请重读 action:' + op.event);
            for (const a of p.actions) {
                const r = a.response;
                if (r?.source !== op.event || r.index === undefined || r.index < op.index)
                    continue;
                const target = messages[r.index];
                if (!target || target.to !== a.actor || target.via !== r.via)
                    continue;
                if (r.index === op.index || (e?.messages?.length && e.onFailure?.messages?.length))
                    throw Error('请先修正受该消息序号影响的回应 action:' + a.id);
                r.index--;
            }
            messages.splice(op.index, 1);
        }),
        'goal.put': operation(z.object({ op: z.literal('goal.put'), item: goalSpec }).strict(), 'goal.put(item:{id,actor,at,until,target,priority?,trigger?,withdraw?,trust?,paused?,motive?:{id,stage,thread}}) 同一动机从阶段 1 连续编号', (p, op) => {
            put(p.goals, op.item, byId);
        }),
        'rule.put': operation(z.object({ op: z.literal('rule.put'), item: fields.rules.element }).strict(), 'rule.put(item:{id,actor,needs,sets,duration?,produce?,interruptWhen?,consume?,uses?,cost?,...}) 仅定义人物为达成目标可选的行动。needs/sets 为已定义的属性值，如 {灯亮:true}。duration 为耗时，interruptWhen 需搭配 duration 且格式同 needs。说明文字用 fragment:{title,track,detail}。cost 仅影响选路。可选 offer:{via,label,aim?} 给场外人物在收到该渠道消息时选择即时行动。label 与 aim 只能含本人可知内容，须作者采纳规则并另行开启委派', (p, op) => {
            put(p.rules, op.item, byId);
        })
    },
    checks: {
        absent: condition(z
            .object({
            kind: z.literal('absent'),
            ref: z
                .string()
                .max(210)
                .refine((s) => entityRef.test(s) || /^relation:.+$/s.test(s))
        })
            .strict(), 'absent(ref) 验收完整实体引用已无档案及结构化来源，或某条 relation:记录ID 已不存在。可防止修订时意外重建。', ({ project: p }, { ref }, registry) => {
            if (ref.startsWith('relation:'))
                return { ok: !p.relations?.some((r) => 'relation:' + r.id === ref) };
            if (p.entities?.some((e) => e.kind + ':' + e.id === ref))
                return { ok: false, reason: '实体仍存在' };
            if (!registry)
                return { ok: false, reason: '缺少领域注册表，无法核对派生来源' };
            const blocked = entityBlockers(p, new Set([ref]), registry)[0];
            return blocked ? { ok: false, source: blocked.source, field: blocked.field } : { ok: true };
        }),
        undisclosed: condition(z.object({ kind: z.literal('undisclosed'), actor: id, key: id, through: time }).strict(), 'undisclosed(actor,key,through) 仅查结构化消息', (view, c) => {
            const p = view.project;
            if (c.through > view.through || !Object.hasOwn(p.domains, c.key))
                return { ok: false, reason: '时间或属性不在验收范围' };
            if (![
                p.entities?.some((v) => v.kind === 'character' && v.id === c.actor),
                p.goals.some((g) => g.actor === c.actor),
                view.events.some((e) => e.actor === c.actor ||
                    e.messages.some((m) => m.to === c.actor) ||
                    e.fragment?.relation?.slice(0, 2).includes(c.actor))
            ].some(Boolean))
                return { ok: false, reason: '未知人物' };
            const leak = received(view.events, c.actor, c.through).find((r) => Object.hasOwn(r.message.believes ?? {}, c.key));
            return { ok: !leak, source: leak?.source, at: leak?.delivered };
        })
    }
};
