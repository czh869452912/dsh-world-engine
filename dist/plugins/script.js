import { z } from 'zod';
import { beat, history, historyStep, id, schema, sources, scriptDecision } from '../project/model.js';
import { historyGaps, sceneParticipants, stepsOf, storyText } from '../project/history.js';
import { condition, operation } from '../services/registry.js';
import { arrange, scene, workCommands } from './works.js';
import { byId, put, removeById } from './shared.js';
import { scriptIndex } from '../project/script.js';
import { eventEvidence, sourceId } from '../project/evidence.js';
import { storyTracks } from '../project/threads.js';
import { assessDelivery, placeholder } from '../project/delivery.js';
const putBeat = beat
    .omit({ version: true, sources: true })
    .extend({
    op: z.literal('beat.put'),
    sources: sources.optional(),
    attempt: schema.shape.actions.element.optional(),
    scene: scene.optional()
})
    .refine((c) => !!c.attempt !== !!c.sources, '新行动用 attempt，已有行动用 sources，二选一');
const nonempty = (value) => Object.keys(value).length > 0;
const headerPatch = history.options[0]
    .omit({ kind: true, format: true, steps: true, stage: true })
    .partial()
    .refine(nonempty, '请给出要修改的场头字段');
const beatPatch = beat
    .omit({ id: true, version: true, sources: true, history: true })
    .partial()
    .extend({ history: headerPatch.optional() })
    .refine(nonempty, '请给出要修改的节点字段');
const stepPatch = historyStep
    .innerType()
    .omit({ id: true })
    .partial()
    .refine(nonempty, '请给出要修改的步骤字段');
function checkIntent(item) {
    if ([item.intent, item.choice, item.stakes, ...(item.story ? [item.story] : [])].some(placeholder))
        throw Error('请写出剧情人物的目标、选择和代价，不能只写占位文字');
}
// One prior version for a batch of local edits. Replacing the whole beat
// creates a new object and ends that batch, even when the id stays the same.
function editable(p, input, ctx) {
    const b = p.beats?.find((b) => b.id === input.id);
    if (!b || (ctx?.stepVersions.get(b) ?? b.version) !== input.version)
        throw Error('找不到对应现场或版本已变，请先用 script:true,beat 读取最新 version');
    ctx?.stepVersions.set(b, input.version);
    return b;
}
export const script = {
    id: 'script',
    appliesTo: (v) => !!v.project.beats?.length || !!v.project.works?.length,
    commands: {
        'beat.put': operation(putBeat, 'beat.put(id,threads:[登记线ID或“正文”],intent,choice,stakes,story?,history?,attempt?|sources?,title?,place?,cast?:[{ref,role}],trigger?,turn?:{before,evidence,after},scene?) 整体替换。新行动 attempt={id,at,actor,needs?,sets?,messages?,onFailure?}，已有用 sources:["event:事件ID"]。同批 advance。新场可用 steps 简写或给完整 history，一场内按动作和回应分步，勿按句拆节点。已登记道具或对象用步骤 links:[{ref,role,keys?}] 关联，keys 为可选待核对事实键数组，仅提示，场地用 place，在场人物 ID 填 present，整场角色分工用 cast。步骤 kind 为 action、dialogue、sound 或 environment，动作和对白给 actor，台词给原话。environment 只放光线、天气和布景，sound 只放非语言声响。人物出入、动作、沉默反应、交流分别拆成 action 或 dialogue，不要藏在环境或声音里。有多来源时每步给 source。依赖结果时核对 outcome 和 changes:[{key,from,to}]、facts:[{key,equals}]。可选 facets 用 viewer 和 via:sight/hearing/touch/smell/taste，或 scope:narrator/external/global。逐字原话只在 facets 数组每个片段内标 verbatim:true，步骤本身不填。人物逐字听觉片段可给 spokenBy:pov（本人说）或 other（别人说，不含身份）。片段可另给 pace:linger（停留）或 brief（略写），transition:continue（接续）、cut（跳切）或 return（回到此线），仅影响取用该片段的写法。简记用 history:{format:1,kind:"note",text}，阶段稿另标 stage:"draft"。编排另加 scene，同 work.plan。', (p, { op, attempt, sources, scene: plan, ...item }, version, ctx) => {
            checkIntent(item);
            if (attempt) {
                if (p.actions.some((a) => a.id === attempt.id))
                    throw Error('已有行动请用 sources 引用，修改原行动用 event.put');
                if (!attempt.actor && !(item.trigger && (item.cast?.length || item.history?.kind === 'scene')))
                    throw Error('行动请给 actor，外力事件请写 trigger 和受影响的 cast');
                p.actions.push(attempt);
            }
            const next = beat.parse({ ...item, version, sources: sources ?? ['event:' + attempt.id] });
            const old = p.beats?.find((b) => b.id === item.id);
            if (old?.history && !next.history)
                throw Error('已有历史正文不可省略。局部修改用 beat.step，整体修改请保留 history');
            if (!old || JSON.stringify({ ...old, version }) !== JSON.stringify(next))
                put((p.beats ??= []), next, byId);
            if (p.scriptDecisions)
                p.scriptDecisions = p.scriptDecisions.filter((d) => !next.sources.includes('event:' + d.event));
            if (plan)
                arrange(p, { ...plan, unit: plan.unit ?? item.id, beats: [item.id] }, version, ctx);
        }),
        'script.defer': operation(scriptDecision.extend({ op: z.literal('script.defer') }), 'script.defer(event,status,reason) 只按作者要求标注缺少节点的事件，deferred 暂缓、uncertain 存疑、archived 归档。补建实际节点后自动清除。', (p, { op, ...decision }) => put((p.scriptDecisions ??= []), decision, (x) => x.event)),
        'beat.patch': operation(z.object({ op: z.literal('beat.patch'), id, version: id, changes: beatPatch }).strict(), 'beat.patch(id,version,changes) 局部修改标题、人物意图、选择、代价、故事线或 history 的场头、在场者和起止状态等。数组整项替换。动作或对白用 beat.step。事件依据保持不变。', (p, c, version, ctx) => {
            const b = editable(p, c, ctx);
            const { history: header, ...fields } = c.changes;
            if (header && b.history?.kind !== 'scene')
                throw Error('只有现场可修改场头，请核对 history.kind');
            const next = beat.parse({ ...b, ...fields, ...(header && { history: { ...b.history, ...header } }) });
            checkIntent(next);
            if (JSON.stringify(b) !== JSON.stringify(next))
                Object.assign(b, next, { version });
        }),
        'beat.step': operation(z
            .object({
            op: z.literal('beat.step'),
            id,
            version: id,
            step: id,
            replace: historyStep.optional(),
            changes: stepPatch.optional(),
            remove: z.literal(true).optional(),
            before: id.optional()
        })
            .strict()
            .refine((c) => [c.replace, c.changes, c.remove].filter(Boolean).length === 1 && (!c.remove || !c.before), '指定 changes、replace 或 remove:true 之一'), 'beat.step(id,version,step,changes?|replace?|remove?,before?) 同批修改用同一批前节点版本。只改一句用 changes:{text:"新句"}，保留其余字段。数组整项替换。replace 给相同 ID 的完整步骤，新增可用 before 插入。删除用 remove:true，先清理作品引用。', (p, c, version, ctx) => {
            const b = editable(p, c, ctx);
            if (b.history?.kind !== 'scene')
                throw Error('找不到对应现场，请核对 history.kind');
            const steps = (b.history.steps ??= []);
            const i = steps.findIndex((s) => s.id === c.step);
            const initial = JSON.stringify(steps);
            if (c.replace && c.replace.id !== c.step)
                throw Error('请保留步骤 ID ' + c.step);
            if (c.remove && i < 0)
                throw Error('待删除步骤不存在 ' + c.step);
            if (c.changes && i < 0)
                throw Error('待修改步骤不存在 ' + c.step);
            const next = c.changes ? historyStep.parse({ ...steps[i], ...c.changes }) : c.replace;
            if (i >= 0)
                steps.splice(i, 1);
            if (next) {
                const pos = c.before ? steps.findIndex((s) => s.id === c.before) : i >= 0 ? i : steps.length;
                if (pos < 0)
                    throw Error('请核对插入位置 before');
                steps.splice(pos, 0, next);
            }
            if (initial !== JSON.stringify(steps))
                b.version = version;
        }),
        ...workCommands
    },
    checks: {
        'history.delivery': condition(z.object({ kind: z.literal('history.delivery'), beats: z.array(id).min(1).max(100) }).strict(), 'history.delivery(beats:[节点ID]) 核对这些节点有完整现场与符合裁决的经过。简记、阶段稿和旧格式均不能替代。', (v, c) => {
            const index = scriptIndex(v);
            for (const id of c.beats) {
                const b = index.beats.get(id);
                if (!b || b.history?.kind !== 'scene' || b.history.stage)
                    return { ok: false, reason: id + ' · 需要完整现场 history，不能用简记、旧节点或阶段稿代替' };
                const reason = historyGaps(b, index)[0];
                if (reason)
                    return { ok: false, reason: id + ' · ' + reason };
            }
            return { ok: true };
        }),
        'work.delivery': condition(z
            .object({
            kind: z.literal('work.delivery'),
            work: id.optional(),
            module: id.optional(),
            units: z
                .array(id)
                .min(1)
                .max(100)
                .refine((v) => new Set(v).size === v.length, '场次重复')
                .optional(),
            count: z.number().int().min(1).max(5000).optional(),
            seconds: z.number().finite().positive().max(1800000000).optional(),
            fps: z.number().int().min(1).max(240).optional(),
            speech: z.enum(['silent', 'dialogue']).optional(),
            keyPoses: z.boolean().optional(),
            stage: z.enum(['draft', 'complete']).optional()
        })
            .strict()
            .refine((c) => !!c.work || (c.stage !== 'draft' && (c.module === 'screenplay' || c.module === 'storyboard')), '请指定作品 work 或待建的影视媒介 module'), 'work.delivery(work,module?,units?,count?,seconds?,fps?,speech?,keyPoses?,stage?) 默认验全作，部分交付列 units；count 为场数，seconds 为合计秒数，speech 为每场 silent 或 dialogue。只有作者明确要阶段草稿才用 stage:"draft"。', (v, c) => {
            const work = v.project.works?.find((w) => w.id === c.work);
            if (!c.work)
                return {
                    ok: false,
                    reason: '本稿还缺' +
                        (c.module === 'screenplay' ? '影视剧本' : '分镜') +
                        '，请用 work.profile 指定媒介，在同一草稿继续编排和写稿。'
                };
            if (!work)
                return { ok: false, reason: '还没有指定作品，请先建立作品和编排' };
            const { complete, draftReady, total, written, ready, seconds, issues } = assessDelivery(work, c);
            const draft = c.stage === 'draft';
            return {
                ok: draft ? draftReady : complete,
                stage: draft ? 'draft' : 'complete',
                total,
                written,
                ready,
                seconds,
                ...(!complete && { reason: issues[0].reason, issues: issues.slice(0, 6) })
            };
        }),
        'thread.change': condition(z
            .object({
            kind: z.literal('thread.change'),
            thread: id,
            after: schema.shape.horizon,
            key: id.optional(),
            used: z.boolean().optional()
        })
            .strict(), 'thread.change(thread,after,key?,used?) 指定登记线在 Tafter 之后有实际变化，可限定变化键或要求有后续影响。纯叙事判断另由作者核对。', (v, c) => {
            const tracks = storyTracks(v);
            const index = eventEvidence(v);
            for (const e of v.events) {
                if (!tracks.linked(e).includes(c.thread))
                    continue;
                const proof = index.get(e.id);
                const change = proof?.changes.find((d, i) => d.at > c.after &&
                    (!c.key || d.key === c.key) &&
                    (!c.used || proof.uses.some((u) => u.changeIndices.includes(i))));
                if (change)
                    return { ok: true, source: e.id, change };
            }
            return { ok: false, reason: '尚未找到指定线的有效变化。核对原状态、失败后果、消息送达与后续选择。' };
        })
    },
    nodes: ['beat', 'work'],
    removals: {
        beat: (p, id) => removeById(p.beats ?? [], id),
        work: (p, id) => {
            if (id === 'main')
                throw Error('请保留主手稿');
            removeById(p.works ?? [], id);
        }
    },
    entityLinks(p, link) {
        for (const b of p.beats ?? []) {
            const ref = 'beat:' + b.id;
            for (const t of b.threads)
                if (t !== '正文')
                    link('thread', t, ref, 'threads');
            if (b.place)
                link('location', b.place.slice(9), ref, 'place');
            for (const c of b.cast ?? []) {
                const i = c.ref.indexOf(':');
                link(c.ref.slice(0, i), c.ref.slice(i + 1), ref, 'cast · ' + c.role);
            }
            for (const step of stepsOf(b)) {
                for (const { ref: target, role } of step.links ?? []) {
                    const i = target.indexOf(':');
                    link(target.slice(0, i), target.slice(i + 1), ref, 'steps.' + step.id + ' · ' + role);
                }
            }
            if (b.history?.kind === 'scene')
                for (const who of b.history.present ?? [])
                    link('character', who, ref, 'history.present');
        }
        for (const w of p.works ?? []) {
            for (const u of w.units)
                if (u.pov)
                    link('character', u.pov, 'work:' + w.id, 'pov · ' + u.id);
            for (const s of w.style?.voices ?? [])
                link('character', s.actor, 'work:' + w.id, 'voices');
        }
    },
    graph(v, at, { add, edge }) {
        if (!v.project.beats?.length && !v.project.works?.length)
            return;
        const index = scriptIndex(v, at);
        for (const b of index.beats.values()) {
            const detail = index.inspect(b);
            if (at < v.through && detail.evidence.some((e) => !index.events.has(e.id)))
                continue;
            const ref = add('beat', b.id, b.title ?? b.id, detail, storyText(b), Math.max(...detail.evidence.map((e) => e.at ?? 0)), detail.state);
            if (b.place)
                edge(ref, b.place, 'place');
            for (const c of sceneParticipants(b))
                edge(ref, c.ref, c.role);
            for (const t of b.threads)
                if (t !== '正文')
                    edge(ref, 'thread:' + t, 'storyline');
            for (const source of b.sources) {
                const id = sourceId(source), actor = index.events.get(id)?.actor;
                edge(source, ref, 'evidence', id);
                if (actor)
                    edge('character:' + actor, ref, 'actor', id);
            }
        }
        if (at !== v.through)
            return;
        for (const w of v.project.works ?? []) {
            const ref = add('work', w.id, w.title, w, w.module + ' · ' + w.units.length + ' 场');
            for (const u of w.units)
                for (const b of u.beats) {
                    edge('beat:' + b, ref, 'adaptation');
                    for (const id of u.result?.pages ?? [])
                        edge('beat:' + b, 'passage:' + id, 'written');
                }
        }
    },
    context: ({ view }) => {
        const works = view.project.works ?? [];
        const pending = works.reduce((n, w) => n + assessDelivery(w).remaining.length, 0);
        return [
            {
                priority: 96,
                text: '剧本 ' +
                    (view.project.beats?.length ?? 0) +
                    ' 节点，作品 ' +
                    works.length +
                    ' 部，待写 ' +
                    pending +
                    ' 场。按简报核对未决选择与文风。仅改表达时复用剧本。操作见 world_read({capabilities:["script"]})。'
            }
        ];
    }
};
