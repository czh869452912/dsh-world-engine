import type { Project } from '../project/model.js'
import type { Domain } from '../services/registry.js'
import { z } from 'zod'
import { isEntityKind, profileFor, templates } from '../project/dossier.js'
import type { Library } from '../project/store.js'
import { modeGuide } from '../project/preferences.js'
import { threadNames } from '../project/threads.js'

// DSH appends a complete runtime snapshot whenever its text changes, even
// between two tool calls. Draft state and the head revision belong in reads
// and receipts. Only author-controlled changes should replace this snapshot.
export function sessionContext(db: Library, session: string) {
  const mode = modeGuide(db.writingMode(session))
  const book = db.bound(session)
  const focus = book && (db.nodeFocus(book, session) ?? db.focus(book, session))
  return [
    mode,
    book &&
      db.sceneRequired(session, book) &&
      '作者要求本版本新任务交付完整现场。用 world_read({capabilities:["script"]}) 核对 historyExample，写连续步骤和结果依据，简记或阶段稿不能交付。',
    book && db.hasBranches(book) && '当前世界线 ' + book + '。切线后先 world_read() 核对 line、base。',
    focus && '作者曾选中资料，使用前以 world_read({selected:true}) 核对版本和视角。'
  ]
    .filter(Boolean)
    .join('\n')
}

export const scriptGuide =
  '剧情设计、编排、写剧情或剧本，默认只写世界剧本，用 beat.put 记录明暗线与多线交汇，advance 核对结果。' +
  '明确要完整现场时用 history，查 capabilities:["script"]。有 history 不必重写 story。' +
  '作者明确要小说、续写正文或改编时，才按剧本编排 scene 或 work.plan，再用 work.write 写作品。'

// Explicitly requested full-scene path. Keep this out of recurring reminders.
export const historyExample = {
  setup:
    '先登记 character:lan、character:zhou、location:gate。以下只示范无对白的一步。实际交付须逐步写清经过。',
  beat: {
    op: 'beat.put',
    id: 'window',
    threads: ['正文'],
    place: 'location:gate',
    cast: [{ ref: 'character:lan', role: '取件人' }],
    intent: '藏好原信',
    choice: '周叔合上抽屉',
    stakes: '声响引起注意',
    attempt: { id: 'close', actor: 'zhou', at: 8 },
    history: {
      format: 1,
      kind: 'scene',
      act: 'letter',
      order: 2,
      heading: '夜 · 取件窗',
      present: ['lan', 'zhou'],
      start: '玻璃隔着两人，抽屉半开。',
      silent: true,
      steps: [
        {
          id: 'drawer',
          kind: 'action',
          actor: 'zhou',
          text: '周叔用膝盖顶回抽屉。木头磕响。',
          facets: [
            { id: 'knock', viewer: 'lan', via: 'hearing', text: '窗里咚的一声。' },
            { id: 'knee', scope: 'narrator', text: '周叔用膝盖合上抽屉。' }
          ]
        }
      ],
      end: '抽屉关紧，两人仍在窗前。'
    }
  },
  advance: { op: 'advance', to: 8 },
  check: { kind: 'history.delivery', beats: ['window'] },
  adaptation: {
    op: 'work.plan',
    unit: 'hear',
    beats: ['window'],
    pov: 'lan',
    at: 8,
    picks: [{ beat: 'window', step: 'drawer', facet: 'knock' }],
    goal: '写意外听见的响声',
    stop: '声响落下'
  },
  manuscript: {
    op: 'work.write',
    unit: 'hear',
    paragraphs: ['窗里咚的一声。'],
    uses: [{ pick: 0, row: 1, quote: '咚的一声' }]
  }
}

export const beatExample =
  '{op:"beat.put",id:"gate",threads:["正文"],story:"船将离岸，林岚以通行证换取登船机会。",intent:"赶上末班船",choice:"林岚交出通行证",stakes:"返程将无法过关",attempt:{id:"pass",actor:"lin",at:1}}'

type Change = Record<string, unknown>
const examples: Record<string, Change> = {
  'beat.put': historyExample.beat,
  'beat.step': {
    op: 'beat.step',
    id: 'window',
    version: '先读取节点版本',
    step: 'drawer',
    replace: historyExample.beat.history.steps.find((s) => s.id === 'drawer')
  },
  'work.plan': historyExample.adaptation,
  'work.write': historyExample.manuscript,
  'work.bind': { op: 'work.bind', unit: 'hear', event: historyExample.beat.attempt.id },
  'work.remove': { op: 'work.remove', unit: 'hear', mode: 'unbind' },
  'work.order': { op: 'work.order', work: 'main', unit: 'hear', before: 'leave' },
  'work.profile': { op: 'work.profile', work: 'ink', module: 'comic', title: '取信' },
  'script.defer': { op: 'script.defer', event: 'old', status: 'uncertain', reason: '原件缺失' }
}

export const hasScriptExample = (op: unknown): op is string =>
  typeof op === 'string' && Object.hasOwn(examples, op)

// Only an explicit operation lookup pays for these details. Conditional fields
// (e.g. replace vs remove) are still described by the registered command help.
export function scriptInputs(domain: Domain, requested: string[]) {
  const inputs = []
  for (const [op, command] of Object.entries(domain.commands ?? {})) {
    if (!requested.includes(op)) continue
    let schema: z.ZodTypeAny = command.schema
    while (schema instanceof z.ZodEffects) schema = schema.innerType()
    if (!(schema instanceof z.ZodObject)) continue
    const required: string[] = [],
      optional: string[] = []
    for (const [key, field] of Object.entries<z.ZodTypeAny>(schema.shape))
      (field.isOptional() ? optional : required).push(key)
    const example = examples[op]
    inputs.push({ op, required, optional, ...(example && { example }) })
  }
  return inputs.length ? { inputs } : {}
}

const record = (value: unknown): value is Change =>
  !!value && typeof value === 'object' && !Array.isArray(value)

// Accept shallow records at the tool boundary. The registry still validates
// every normalized operation, and the entire batch remains atomic.
export function normalizeRecord(change: Change, project: Project): Change {
  const { op, ...fields } = change
  if (op !== 'entity.put' && op !== 'relation.put' && op !== 'entity.patch') return change
  if (op === 'entity.patch') {
    // Unwrap only an unambiguous full reference. Never guess a target by name.
    if (
      record(change.item) &&
      Object.keys(fields).length === 1 &&
      typeof change.item.ref === 'string' &&
      (!('op' in change.item) || change.item.op === op)
    )
      return { ...change.item, op }
    return change
  }
  const wrapped = 'item' in change ? change : { op, item: fields }
  const item = wrapped.item
  if (
    op !== 'entity.put' ||
    !record(item) ||
    !record(item.profile) ||
    typeof item.kind !== 'string' ||
    !isEntityKind(item.kind)
  )
    return wrapped
  const profile = item.profile
  if (templates[item.kind].core.every((key) => Object.hasOwn(profile, key))) return wrapped
  const old = project.entities?.find((e) => e.kind === item.kind && e.id === item.id)
  if (old)
    throw Error(
      '已有档案 ' + item.kind + ':' + item.id + '。局部更新请用 entity.patch 和 ref，整条替换请写齐基础字段。'
    )
  return { ...wrapped, item: { ...item, profile: { ...profileFor(item.kind), ...profile } } }
}

export function checkScriptInput(changes: Change[], project: Project) {
  const pages = new Set(project.passages.map((p) => p.id))
  const actions = new Set(project.actions.map((a) => a.id))
  const { resolve } = threadNames(project)
  const sources = new Set(
    changes.flatMap((op) => (op.op === 'beat.put' && Array.isArray(op.sources) ? op.sources : []))
  )
  const newThreads = new Set(
    changes.flatMap((op) =>
      op.op === 'entity.put' && record(op.item) && op.item.kind === 'thread' ? [op.item.id, op.item.name] : []
    )
  )
  for (const [index, change] of changes.entries()) {
    if (
      change.op === 'chapter.append' ||
      (change.op === 'passage.write' && (typeof change.id !== 'string' || !pages.has(change.id)))
    )
      throw Error(
        'changes[' +
          index +
          '] 不能跳过剧本新增正文。' +
          scriptGuide +
          '示例 ' +
          beatExample +
          ' 和 {op:"advance",to:1}。已有剧本用 work.plan 复用节点。passage.write 只改已有段。'
      )
    if (change.op === 'thread.step' && !actions.has(String(change.id)))
      throw Error(
        'changes[' +
          index +
          '] 新的场外情节请用 beat.put，threads 填登记线 ID，省略 scene。' +
          '同刻补叙可用 event.put 并在同批用 beat.put 的 sources:["event:行动ID"] 关联。'
      )
    if (change.op === 'event.put' && record(change.item) && record(change.item.fragment)) {
      const { id, fragment } = change.item
      const track = fragment.track
      if (
        typeof id === 'string' &&
        !actions.has(id) &&
        typeof track === 'string' &&
        (fragment.offstage ||
          fragment.origin ||
          /^(正文|明线|暗线|场外)/.test(track) ||
          resolve(track) ||
          newThreads.has(track)) &&
        !sources.has('event:' + id)
      )
        throw Error(
          'changes[' +
            index +
            '] 故事线行动需要剧本。将 item 放入 beat.put 的 attempt，或在同批用 beat.put 的 sources:["event:' +
            id +
            '"] 关联。'
        )
    }
  }
}

export function draftObjective(operations: Change[], prose: boolean) {
  const has = (...ops: string[]) => operations.some((o) => ops.includes(String(o.op)))
  if (has('remove', 'work.remove', 'message.remove', 'member.remove', 'asset.unlink', 'thread.detach'))
    return '移除与修订'
  if (!prose && has('beat.put', 'beat.step', 'script.defer')) return '剧本创作'
  if (!prose && has('thread.step')) return '暗线推进'
  if (
    operations.every((o) =>
      ['entity.put', 'entity.patch', 'relation.put', 'relation.batch', 'faction.put'].includes(String(o.op))
    )
  )
    return '世界设定'
  return '创作草稿'
}
