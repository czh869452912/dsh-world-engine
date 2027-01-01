import { z } from 'zod'
import { entityRef, fieldLimit, templates, validField } from './dossier.js'

export const id = z.string().trim().min(1).max(200)
const time = z.number().int().min(0).max(1000000)
const value = z.union([z.string(), z.boolean(), z.number().finite()])
const field = z.string().refine(validField, '档案字段名须为 1–40 字，不能有首尾空格或与名称、别名、简介重复')
const fieldValue = z.union([
  z.string().trim().min(1, '未知请填“待定”').max(800),
  z.boolean(),
  z.number().finite()
])
export const profilePatch = z
  .record(field, fieldValue.nullable())
  .refine((v) => Object.keys(v).length > 0 && Object.keys(v).length <= fieldLimit, '每次修改 1–32 个档案字段')
export const entity = z
  .object({
    id,
    kind: z.enum(['character', 'location', 'object', 'faction', 'thread', 'lore']),
    name: id,
    aliases: z.array(id).optional(),
    summary: z.string().optional(),
    // Omitted only in pre-dossier payloads. An explicit profile is always complete.
    profile: z
      .record(field, fieldValue)
      .refine((v) => Object.keys(v).length <= fieldLimit, '每份档案最多 32 个字段')
      .optional()
  })
  .strict()
  .superRefine((item, ctx) => {
    if (!item.profile) return
    for (const key of templates[item.kind].core) {
      if (typeof item.profile[key] !== 'string')
        ctx.addIssue({
          code: 'custom',
          path: ['profile', key],
          message: templates[item.kind].title + '「' + key + '」必填，请用文字，未知填“待定”或“不适用”'
        })
    }
  })
export type Entity = z.infer<typeof entity>
const facts = z.record(id, value)
const party = z.string().max(210).regex(entityRef)
// Attribute IDs are scoped to this book and entity kind. Values live in domains
// and outcomes only. Keep displaced author notes for an explicit unbind.
export const stateBinding = z.object({
  ref: party,
  key: id,
  attribute: id,
  field,
  aliases: z.array(field).max(16).optional(),
  ordered: z.boolean().optional(),
  archived: z.record(field, fieldValue).optional()
}).strict()
export type StateBinding = z.infer<typeof stateBinding>
export const relation = z
  .object({
    id,
    from: party,
    to: party,
    label: id,
    membership: z.boolean().optional(),
    event: id.optional(),
    ended: z.boolean().optional()
  })
  .strict()
const fragment = z
  .object({
    track: id,
    title: id,
    detail: z.string(),
    relation: z.tuple([id, id, id]).optional(),
    origin: id.optional(),
    offstage: z.boolean().optional()
  })
  .strict()
const messages = z
  .array(
    z
      .object({
        to: id,
        via: id,
        citation: id.max(80).optional(),
        memory: z
          .object({
            note: z.string().trim().min(1),
            attitude: z
              .object({ person: id, aspects: facts.refine((a) => Object.keys(a).length > 0) })
              .strict()
              .optional(),
            trust: z
              .object({ person: id, delta: z.number().int().min(-100).max(100) })
              .strict()
              .optional()
          })
          .strict()
          .optional(),
        delay: time.optional(),
        believes: facts.optional(),
        fragment: fragment.optional()
      })
      .strict()
  )
  .optional()
const effect = { messages, sets: facts.optional() }
export const consume = z.record(id, time.positive()).optional()
const shared = {
  produce: consume,
  interruptWhen: facts.optional(),
  consume,
  duration: time.positive().optional(),
  id,
  actor: id.optional(),
  needs: facts.optional(),
  uses: z.array(id).optional(),
  fragment: fragment.optional(),
  onFailure: z.object(effect).strict().optional(),
  ...effect
}
const timing = { at: time, priority: z.number().int().optional(), until: time.optional() }
const action = z
  .object({
    ...shared,
    ...timing,
    response: z
      .object({
        source: z.string().min(1).max(1200),
        via: id,
        delivered: time,
        index: z.number().int().nonnegative().optional(),
        reason: z.string().trim().min(1).max(600)
      })
      .strict()
      .optional(),
    goal: id.optional(),
    choice: id.optional(),
    expects: facts.optional(),
    after: z.array(id).optional()
  })
  .strict()
const trust = z
  .object({ person: id, min: z.number().int().min(-100).max(100) })
  .strict()
  .optional()
export const commitment = z
  .object({
    thread: id,
    milestones: z.array(facts.refine((v) => Object.keys(v).length > 0, '阶段目标不能为空')).max(12),
    withdrawVia: id.optional()
  })
  .strict()
  .optional()
export const influences = z
  .array(
    z.object({ person: id, aspect: id, value, weight: z.number().int().min(1).max(100) }).strict()
  )
  .min(1)
  .max(16)
  .optional()
export const compiledActions = z
  .array(
    action.extend({
      checkpoint: z.object({ unless: z.array(id).max(32) }).strict().optional(),
      repeat: z.object({ every: time.positive(), end: time.optional() }).strict().optional(),
      hold: z.object({ until: time, release: id }).strict().optional(),
      policy: z
        .object({
          target: facts.optional(),
          commitment,
          gains: z.record(id, time),
          fears: z.record(id, time),
          veto: id.optional(),
          trust,
          notice: id.optional(),
          influences
        })
        .strict()
        .optional(),
      reaction: z
        .discriminatedUnion('kind', [
          z
            .object({
              kind: z.literal('forward'),
              cite: z.boolean().optional(),
              key: id,
              via: id,
              channel: id,
              delay: time,
              to: z.array(id).min(1).max(200),
              trust
            })
            .strict(),
          z
            .object({
              kind: z.literal('verify'),
              distinctCitations: z.boolean().optional(),
              key: id,
              via: id,
              source: id,
              reward: time.positive().max(100),
              penalty: time.positive().max(100)
            })
            .strict()
        ])
        .optional()
    })
  )
  .max(5000)
const signal = z.object({ via: id, believes: facts.optional() }).strict()
export const offeredRules = z
  .array(id)
  .min(1)
  .max(6)
  .refine((items) => new Set(items).size === items.length, '选项编号重复')
const exact = z.object({
  source: z.string().min(1).max(1200),
  delivered: time,
  index: time,
  rule: id,
  choices: offeredRules.optional(),
  contextVersion: z.literal(2).optional(),
  proof: z.string().regex(/^[a-f0-9]{64}$/)
}).strict()
const offer = z.object({
  via: id,
  label: id,
  aim: id.optional()
}).strict()
const rule = z
  .object({
    ...shared, actor: id, needs: facts, sets: facts, trust,
    cost: time.positive().optional(), offer: offer.optional()
  })
  .strict()
  .refine(
    (r) => !r.offer || (!r.duration && Object.keys(r.sets).length > 0 && r.fragment?.track !== '正文' &&
      !['行动结果', '领用', '入库'].includes(r.offer.via)),
    'offer 仅用于有 sets 的即时场外行动，不能用系统回报渠道'
  )
export const goalSpec = z
  .object({
    ...timing,
    id,
    actor: id,
    target: facts,
    until: time,
    motive: z
      .object({ id, stage: z.number().int().min(1).max(100), thread: id })
      .strict()
      .optional(),
    paused: z.boolean().optional(),
    trigger: signal.extend({ exact: exact.optional() }).optional(),
    withdraw: signal.optional(),
    trust
  })
  .strict()
const passage = z
  .object({
    id,
    version: id,
    text: z.string(),
    event: z.string().trim().min(1).max(1200),
    reveals: z.array(id),
    chapter: id.optional(),
    outcome: z.enum(['failed', 'expired']).optional()
  })
  .strict()
const anchor = z.object({ passage: id, version: id, quote: z.string().min(1) }).strict()
const promise = z
  .object({
    id: id.optional(),
    question: id,
    seed: anchor,
    evidence: z.array(anchor.nullable()),
    payoff: anchor.optional(),
    earliest: time,
    due: time
  })
  .strict()
  .refine((p) => p.earliest <= p.due, '回收窗口无效')
// Author metadata only. Never compile story anchors into actions or actor goals.
export const storyAnchor = z
  .object({
    id,
    title: id,
    strength: z.enum(['locked', 'guided', 'preferred', 'exploratory']).default('guided'),
    origin: z.enum(['author', 'suggestion', 'source']).default('suggestion'),
    tracks: z.array(id).max(32).optional(),
    after: id.optional(),
    condition: z.discriminatedUnion('kind', [
      z
        .object({
          kind: z.literal('event'),
          event: id.optional(),
          actor: id.optional(),
          sets: facts.optional(),
          from: time.default(0),
          before: time,
          forbid: z.boolean().optional()
        })
        .strict(),
      z.object({ kind: z.literal('fact'), key: id, equals: value, at: time }).strict(),
      z.object({ kind: z.literal('belief'), actor: id, key: id, equals: value, at: time }).strict()
    ])
  })
  .strict()
  .refine(
    ({ condition: c }) =>
      c.kind !== 'event' || (c.from < c.before && !!(c.event || c.actor || Object.keys(c.sets ?? {}).length)),
    '事件锚点需要非空时间窗及匹配条件'
  )
export type StoryAnchor = z.infer<typeof storyAnchor>

// Statements are author annotations, never actions, observations or actor memories.
// A locator in an external work is a citation, not proof that we checked that work.
const citation = z.union([
  z.object({ passage: id, version: id, quote: z.string().trim().min(1).max(2000) }).strict(),
  z
    .object({ source: id, version: id, locator: id, quote: z.string().trim().min(1).max(2000).optional() })
    .strict(),
  z.object({ ref: z.string().trim().min(3).max(1208) }).strict()
])
export const claim = z
  .object({
    id,
    text: z.string().trim().min(1).max(4000),
    status: z
      .enum(['observed', 'reported', 'hypothesis', 'confirmed', 'refuted', 'unknown'])
      .default('unknown'),
    at: time.optional(),
    tags: z.array(id).max(24).optional(),
    about: z.array(z.string().trim().min(3).max(1208)).max(32).optional(),
    supports: z.array(citation).max(32).optional(),
    counters: z.array(citation).max(32).optional(),
    test: storyAnchor.innerType().shape.condition.optional()
  })
  .strict()
  .refine(
    ({ test }) =>
      !test ||
      test.kind !== 'event' ||
      (test.from < test.before && !!(test.event || test.actor || Object.keys(test.sets ?? {}).length)),
    '事件断言需要非空时间窗及匹配条件'
  )
export type Claim = z.infer<typeof claim>

// Author decisions and approved writing cues live outside the simulation input.
const note = z.string().trim().min(1).max(1200)
const list = (item: z.ZodString, max = 12) =>
  z
    .array(item)
    .min(1)
    .max(max)
    .refine((v) => new Set(v).size === v.length, '引用重复')
const eventRef = z
  .string()
  .trim()
  .regex(/^event:.+$/s, '用 event:事件ID')
  .max(1206)
export const sources = list(eventRef)
// A scene describes an event, it never creates one. Only an explicitly
// selected facet is eligible to leave the author workspace.
const perception = z
  .object({
    id,
    text: note,
    viewer: id.optional(),
    via: z.enum(['sight', 'hearing', 'touch', 'smell', 'taste']).optional(),
    scope: z.enum(['narrator', 'external', 'global']).optional(),
    verbatim: z.literal(true).optional(),
    // Grant only which side of the exchange this line came from.
    spokenBy: z.enum(['pov', 'other']).optional(),
    // Editorial choices apply only to this perception, never to the actor's knowledge.
    pace: z.enum(['linger', 'brief']).optional(),
    transition: z.enum(['continue', 'cut', 'return']).optional()
  })
  .strict()
  .refine(
    (f) => (f.viewer ? !!f.via && !f.scope : !!f.scope && !f.via),
    '片段请给 viewer 和感官 via，或单独指定 scope'
  )
const sceneLink = z.object({ ref: party, role: id }).strict()
export const historyStep = z
  .object({
    id,
    kind: z.enum(['action', 'dialogue', 'sound', 'environment']),
    actor: id.optional(),
    text: note,
    source: eventRef.optional(),
    links: z
      .array(sceneLink.extend({ keys: list(id).optional() }))
      .min(1)
      .max(12)
      .optional(),
    outcome: z.enum(['success', 'failed', 'expired']).optional(),
    changes: z
      .array(z.object({ key: id, from: value.optional(), to: value }).strict())
      .min(1)
      .max(12)
      .optional(),
    facts: z
      .array(z.object({ key: id, equals: value }).strict())
      .min(1)
      .max(12)
      .optional(),
    facets: z.array(perception).max(16).optional()
  })
  .strict()
  .refine((s) => JSON.stringify(s).length <= 8000, '单步超过 8000 个 JSON 字符，请按行动分步')
const historyBase = {
  format: z.literal(1),
  stage: z.literal('draft').optional(),
  act: id.optional(),
  order: time.optional()
}
export const history = z.discriminatedUnion('kind', [
  z
    .object({
      ...historyBase,
      kind: z.literal('scene'),
      heading: note.optional(),
      present: z.array(id).max(80).optional(),
      start: note.optional(),
      silent: z.boolean().optional(),
      steps: z.array(historyStep).max(256).optional(),
      end: note.optional()
    })
    .strict(),
  z.object({ ...historyBase, kind: z.literal('note'), text: note.optional() }).strict()
])
export type HistoryStep = z.infer<typeof historyStep>
export type History = z.infer<typeof history>
export const beat = z
  .object({
    id,
    version: id,
    title: id.optional(),
    threads: list(id, 8),
    story: z.string().trim().min(1).max(4000).optional(),
    history: history.optional(),
    intent: note,
    choice: note,
    stakes: note,
    trigger: note.optional(),
    place: z
      .string()
      .regex(/^location:.+$/s)
      .max(209)
      .optional(),
    cast: z.array(sceneLink).max(20).optional(),
    turn: z
      .object({ before: note, evidence: note, after: note })
      .strict()
      .refine((v) => v.before !== v.after, '请写出有依据的立场变化')
      .optional(),
    sources
  })
  .strict()
export type Beat = z.infer<typeof beat>
export const style = z
  .object({
    guide: note,
    examples: z.array(note).max(4).optional(),
    avoid: z.array(id).max(12).optional(),
    voices: z
      .array(z.object({ actor: id, voice: note }).strict())
      .max(100)
      .refine((v) => new Set(v.map((s) => s.actor)).size === v.length, '人物声线重复')
      .optional()
  })
  .strict()
// Only author-approved, shareable requirements belong here. The task brief,
// private beat and its sources never enter a restricted writer's context.
export const sceneSpec = z
  .object({
    seconds: z.number().finite().positive().max(360000).optional(),
    fps: z.number().int().min(1).max(240).optional(),
    speech: z.enum(['silent', 'dialogue']).optional(),
    keyPoses: z.boolean().optional(),
    cues: z.array(id).min(1).max(24).optional()
  })
  .strict()
  .refine(
    (s) =>
      !s.fps ||
      !s.seconds ||
      (Math.round(s.fps * s.seconds) > 0 &&
        Math.abs(s.fps * s.seconds - Math.round(s.fps * s.seconds)) < 1e-6),
    '场次时长必须落在指定帧率的整帧上'
  )
export type SceneSpec = z.infer<typeof sceneSpec>
const pick = z.object({ beat: id, step: id, facet: id }).strict()
export const uses = z
  .array(
    z
      .object({
        pick: z.number().int().min(0).max(63),
        row: z.number().int().min(1).max(100),
        quote: note,
        shot: id.optional()
      })
      .strict()
  )
  .max(128)
export const arrangement = z
  .object({
    beats: list(id),
    pov: id.optional(),
    view: z.enum(['narrator', 'external', 'global']).optional(),
    picks: z.array(pick).min(1).max(64).optional(),
    requires: z
      .array(pick.extend({ unit: id }))
      .min(1)
      .max(16)
      .optional(),
    tellingAt: time.optional(),
    at: time.optional(),
    entry: note.optional(),
    show: z.array(note).max(12).optional(),
    reports: z
      .array(
        z
          .object({
            source: z
              .string()
              .regex(/^event:.+$/s)
              .max(1206),
            index: z.number().int().nonnegative()
          })
          .strict()
      )
      .max(8)
      .refine(
        (rows) => new Set(rows.map((r) => JSON.stringify([r.source, r.index]))).size === rows.length,
        '消息引用重复'
      )
      .optional(),
    goal: note,
    stop: note,
    direction: note.optional(),
    spec: sceneSpec.optional()
  })
  .strict()
export const slate = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9][A-Za-z0-9_.-]{0,47}$/, '场号或镜号请用字母、数字、点、横线或下划线')
export const covers = z
  .array(z.number().int().min(0).max(23))
  .max(24)
  .refine((v) => new Set(v).size === v.length, '动作序号重复')
export const speaker = z.object({ speaker: id, cue: id.optional() }).strict()
export const heading = z
  .object({
    scene: slate,
    setting: z.enum(['内景', '外景', '内外景']),
    time: id,
    cast: z
      .array(id)
      .max(100)
      .refine((names) => new Set(names).size === names.length, '出场人物重复'),
    silent: z.boolean()
  })
  .strict()
export const scriptPart = z.discriminatedUnion('type', [
  heading.extend({ type: z.literal('heading') }),
  z.object({ type: z.literal('action') }).strict(),
  speaker.extend({ type: z.literal('dialogue') }),
  z.object({ type: z.literal('sound') }).strict(),
  z.object({ type: z.literal('end') }).strict()
])
export const shotPlan = z
  .object({
    id: slate,
    framing: id,
    camera: note,
    blocking: note,
    cut: note,
    dialogue: z
      .array(speaker.extend({ line: note }))
      .min(1)
      .max(50)
      .optional(),
    poses: z
      .array(z.object({ frame: z.number().int().min(0), pose: note }).strict())
      .min(1)
      .max(100)
      .optional()
  })
  .strict()
export const block = z
  .object({
    text: z.string().trim().min(1).max(20000),
    caption: note.optional(),
    seconds: z.number().finite().positive().max(3600).optional(),
    part: scriptPart.optional(),
    shot: shotPlan.optional(),
    covers: covers.optional()
  })
  .strict()
export const blocks = z.array(block).min(1).max(100)
const result = z
  .object({
    version: id,
    uses: uses.optional(),
    // Preserve the identities the writer's local pick indices referred to.
    // Accepted versions without this field are read without migration.
    evidence: z
      .object({ plan: id, picks: z.array(pick).min(1).max(64) })
      .strict()
      .optional(),
    sources: z
      .array(z.object({ beat: id, version: id }).strict())
      .max(12)
      .optional(),
    styleVersion: id.optional(),
    disclosed: z
      .array(z.number().int().nonnegative())
      .max(8)
      .refine((rows) => new Set(rows).size === rows.length, '披露序号重复')
      .optional(),
    pageVersions: z.array(id).min(1).max(100).optional(),
    basis: z.string().regex(/^[0-9a-f]{64}$/),
    draft: z.literal(true).optional(),
    pages: list(id, 100).optional(),
    blocks: blocks.optional(),
    notes: z.array(note).max(12).optional()
  })
  .strict()
export const unit = arrangement.extend({
  id,
  version: id,
  result: result.optional(),
  // Internal snapshot of selected evidence. Never accepted as work.plan input.
  selection: z.string().min(1).max(131072).optional()
})
export const work = z
  .object({
    id,
    title: id,
    module: id,
    moduleVersion: id,
    prose: z.boolean().optional(),
    style: style.extend({ version: id }).optional(),
    units: z.array(unit).max(5000)
  })
  .strict()
export type Work = z.infer<typeof work>
export type Unit = Work['units'][number]
export const scriptDecision = z
  .object({ event: id, status: z.enum(['deferred', 'uncertain', 'archived']), reason: note })
  .strict()
// An adopted gate contains only a registered check's input. A project never
// supplies executable code. A missing provider leaves its gate unverified.
export const gate = z.object({ id, title: id, check: z.object({ kind: id }).passthrough() }).strict()
// Exact one-tick attempts are retained for proof and replay. They have their
// own quota so a long history never silently consumes ordinary planning slots.
export const replyLimit = 500
const goalLimit = 100
const goals = z
  .array(goalSpec)
  .max(goalLimit + replyLimit)
  .superRefine((rows, ctx) => {
    const replies = rows.filter((g) => g.trigger?.exact).length
    if (replies > replyLimit) ctx.addIssue({ code: 'custom', message: '场外回应超过 ' + replyLimit + ' 条' })
    if (rows.length - replies > goalLimit)
      ctx.addIssue({ code: 'custom', message: '普通目标超过 ' + goalLimit + ' 个' })
  })
export const schema = z
  .object({
    world: id,
    branch: id,
    claims: z.array(claim).max(20000).optional(),
    gates: z.array(gate).max(32)
      .refine((list) => new Set(list.map((g) => g.id)).size === list.length, '长期规则 ID 重复')
      .optional(),
    storyAnchors: z
      .array(storyAnchor)
      .max(128)
      .refine((list) => new Set(list.map((a) => a.id)).size === list.length, '锚点 ID 重复')
      .optional(),
    horizon: time,
    beats: z.array(beat).max(5000).optional(),
    scriptDecisions: z.array(scriptDecision).max(5000).optional(),
    works: z.array(work).max(100).optional(),
    relations: z.array(relation).max(5000).optional(),
    extensions: z
      .record(z.string().regex(/^[a-z][a-z0-9.-]*$/), z.object({ version: id, data: z.unknown() }).strict())
      .optional(),
    entities: z.array(entity).optional(),
    stateBindings: z.array(stateBinding).max(5000).optional(),
    domains: z.record(id, z.array(value).min(1)),
    actions: z.array(action).max(5000),
    goals,
    rules: z.array(rule).max(200),
    passages: z.array(passage),
    promises: z.array(promise),
    assets: z
      .array(
        z
          .object({
            name: id,
            kind: z.enum(['image', 'audio', 'video', 'model3d', 'other']),
            target: id,
            mediaId: id.optional(),
            revision: time.positive().optional(),
            links: z
              .array(
                z
                  .object({
                    kind: z.enum([
                      'passage',
                      'event',
                      'person',
                      'character',
                      'faction',
                      'location',
                      'object',
                      'lore',
                      'thread',
                      'chapter',
                      'other'
                    ]),
                    id,
                    version: id.optional()
                  })
                  .strict()
              )
              .optional(),
            uri: z.string().min(1),
            credit: z.string()
          })
          .strict()
      )
      .default([])
  })
  .strict()
export type Project = z.infer<typeof schema>
export const assetId = (item: Project['assets'][number], index: number) =>
  (item.mediaId ?? '@' + index) + '@' + (item.revision ?? 1)

export function blank(world: string): Project {
  return {
    world,
    branch: '主线',
    horizon: 0,
    domains: {},
    actions: [],
    goals: [],
    rules: [],
    passages: [],
    promises: [],
    assets: []
  }
}
