import { z } from 'zod'
import { beat, id, schema, sources } from '../project/model.js'
import { condition, operation, type Domain } from '../services/registry.js'
import { arrange, scene, workCommands } from './works.js'
import { byId, put, removeById } from './shared.js'
import { scriptIndex } from '../project/script.js'
import { eventEvidence, sourceId } from '../project/evidence.js'
import { storyTracks } from '../project/threads.js'
import { assessDelivery, placeholder } from '../project/delivery.js'

const putBeat = beat
  .omit({ version: true, sources: true })
  .extend({
    op: z.literal('beat.put'),
    sources: sources.optional(),
    attempt: schema.shape.actions.element.optional(),
    scene: scene.optional()
  })
  .refine((c) => !!c.attempt !== !!c.sources, '新行动用 attempt，已有行动用 sources，二选一')

export const script: Domain = {
  id: 'script',
  appliesTo: (v) => !!v.project.beats?.length || !!v.project.works?.length,
  commands: {
    'beat.put': operation(
      putBeat,
      'beat.put(id,threads:[登记线ID或“正文”],story?,intent,choice,stakes,attempt?|sources?,title?,place?,cast?:[{ref,role}],trigger?,turn?:{before,evidence,after},scene?) story 写作者可见的剧本正文，交代经过与冲突。实际结果看推演。新行动 attempt={id,at,actor,needs?,sets?,messages?,onFailure?}，已有用 sources:["event:事件ID"]。同批 advance。仅制作作品时加 scene:{pov?,show:[可披露场面],goal,stop}，编排编号默认同剧本。',
      (p, { op, attempt, sources, scene: plan, ...item }, version, ctx) => {
        if ([item.intent, item.choice, item.stakes, ...(item.story ? [item.story] : [])].some(placeholder))
          throw Error('请写出剧情人物的目标、选择和代价，不能只写占位文字')
        if (attempt) {
          if (p.actions.some((a) => a.id === attempt.id))
            throw Error('已有行动请用 sources 引用，修改原行动用 event.put')
          if (!attempt.actor && !(item.trigger && item.cast?.length))
            throw Error('行动请给 actor，外力事件请写 trigger 和受影响的 cast')
          p.actions.push(attempt)
        }
        put((p.beats ??= []), { ...item, version, sources: sources ?? ['event:' + attempt!.id] }, byId)
        if (plan)
          arrange(p, { ...plan, unit: plan.unit ?? item.id, beats: [item.id] }, version, ctx!.registry)
      }
    ),
    ...workCommands
  },
  checks: {
    'work.delivery': condition(
      z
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
        .refine(
          (c) =>
            !!c.work || (c.stage !== 'draft' && (c.module === 'screenplay' || c.module === 'storyboard')),
          '请指定作品 work 或待建的影视媒介 module'
        ),
      'work.delivery(work,module?,units?,count?,seconds?,fps?,speech?,keyPoses?,stage?) 默认验全作，部分交付列 units；count 为场数，seconds 为合计秒数，speech 为每场 silent 或 dialogue。只有作者明确要阶段草稿才用 stage:"draft"。',
      (v, c) => {
        const work = v.project.works?.find((w) => w.id === c.work)
        if (!c.work)
          return {
            ok: false,
            reason:
              '本稿还缺' +
              (c.module === 'screenplay' ? '影视剧本' : '分镜') +
              '，请用 work.profile 指定媒介，在同一草稿继续编排和写稿。'
          }
        if (!work) return { ok: false, reason: '还没有指定作品，请先建立作品和编排' }
        const { complete, total, written, ready, seconds, issues } = assessDelivery(work, c)
        const draft = c.stage === 'draft'
        return {
          ok: complete || (draft && (!c.module || c.module === work.module)),
          stage: draft ? 'draft' : 'complete',
          total,
          written,
          ready,
          seconds,
          ...(!complete && { reason: issues[0].reason, issues: issues.slice(0, 6) })
        }
      }
    ),
    'thread.change': condition(
      z
        .object({
          kind: z.literal('thread.change'),
          thread: id,
          after: schema.shape.horizon,
          key: id.optional(),
          used: z.boolean().optional()
        })
        .strict(),
      'thread.change(thread,after,key?,used?) 指定登记线在 Tafter 之后有实际变化，可限定变化键或要求有后续影响。纯叙事判断另由作者核对。',
      (v, c) => {
        const tracks = storyTracks(v)
        const index = eventEvidence(v)
        for (const e of v.events) {
          if (!tracks.linked(e).includes(c.thread)) continue
          const proof = index.get(e.id)
          const change = proof?.changes.find(
            (d, i) =>
              d.at > c.after &&
              (!c.key || d.key === c.key) &&
              (!c.used || proof.uses.some((u) => u.changeIndices.includes(i)))
          )
          if (change) return { ok: true, source: e.id, change }
        }
        return { ok: false, reason: '尚未找到指定线的有效变化。核对原状态、失败后果、消息送达与后续选择。' }
      }
    )
  },
  nodes: ['beat', 'work'],
  removals: {
    beat: (p, id) => removeById(p.beats ?? [], id),
    work: (p, id) => {
      if (id === 'main') throw Error('请保留主手稿')
      removeById(p.works ?? [], id)
    }
  },
  entityLinks(p, link) {
    for (const b of p.beats ?? []) {
      const ref = 'beat:' + b.id
      for (const t of b.threads) if (t !== '正文') link('thread', t, ref, 'threads')
      if (b.place) link('location', b.place.slice(9), ref, 'place')
      for (const c of b.cast ?? []) {
        const i = c.ref.indexOf(':')
        link(c.ref.slice(0, i), c.ref.slice(i + 1), ref, 'cast · ' + c.role)
      }
    }
    for (const w of p.works ?? []) {
      for (const u of w.units) if (u.pov) link('character', u.pov, 'work:' + w.id, 'pov · ' + u.id)
      for (const s of w.style?.voices ?? []) link('character', s.actor, 'work:' + w.id, 'voices')
    }
  },
  graph(v, at, { add, edge }) {
    if (!v.project.beats?.length && !v.project.works?.length) return
    const index = scriptIndex(v, at)
    for (const b of index.beats.values()) {
      const detail = index.inspect(b)
      if (at < v.through && detail.evidence.some((e) => !index.events.has(e.id))) continue
      const ref = add(
        'beat',
        b.id,
        b.title ?? b.id,
        detail,
        b.story ?? b.choice,
        Math.max(...detail.evidence.map((e) => e.at ?? 0)),
        detail.state
      )
      if (b.place) edge(ref, b.place, 'place')
      for (const c of b.cast ?? []) edge(ref, c.ref, c.role)
      for (const t of b.threads) if (t !== '正文') edge(ref, 'thread:' + t, 'storyline')
      for (const source of b.sources) {
        const id = sourceId(source),
          actor = index.events.get(id)?.actor
        edge(source, ref, 'evidence', id)
        if (actor) edge('character:' + actor, ref, 'actor', id)
      }
    }
    if (at !== v.through) return
    for (const w of v.project.works ?? []) {
      const ref = add('work', w.id, w.title, w, w.module + ' · ' + w.units.length + ' 场')
      for (const u of w.units)
        for (const b of u.beats) {
          edge('beat:' + b, ref, 'adaptation')
          for (const id of u.result?.pages ?? []) edge('beat:' + b, 'passage:' + id, 'written')
        }
    }
  },
  context: ({ view }) => {
    const works = view.project.works ?? []
    const pending = works.reduce((n, w) => n + assessDelivery(w).remaining.length, 0)
    return [
      {
        priority: 96,
        text:
          '剧本 ' +
          (view.project.beats?.length ?? 0) +
          ' 节点，作品 ' +
          works.length +
          ' 部，待写 ' +
          pending +
          ' 场。按简报核对未决选择与文风。仅改表达时复用剧本。操作见 world_read({capabilities:["script"]})。'
      }
    ]
  }
}
