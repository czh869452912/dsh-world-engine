import type { View } from '../knowledge/graph.js'
import { digest } from '../project/digest.js'
import { beatsBySource, eventChanges, type Difference } from '../project/evidence.js'
import { stepSource, stepsOf } from '../project/history.js'
import { stateAt, stateSeries } from '../project/state.js'
import type { Checkpoint } from '../project/checkpoints.js'
import type { Beat } from '../project/model.js'
import type { Outcome } from '../engine/model.js'

const person = (id: string) => 'character:' + id
const clip = (s: string, n = 110) => (s.length > n ? s.slice(0, n) + '…' : s)
const owner = (v: unknown) => (typeof v === 'string' && v ? [v.startsWith('faction:') ? v : person(v)] : [])
const site = (v: unknown) => (typeof v === 'string' && v && v !== '在途' ? ['location:' + v] : [])
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

// Author-only evidence. A previous holder can be off stage, an actor can
// have multiple roles, and a delivered belief never proves a physical change.
function index(v: View, definitions: View = v) {
  const endpoints = new Map<Difference, string[]>()
  const evidence = eventChanges(v, v.through, endpoints)
  // Evaluate both histories with the same dossier definitions. Registering
  // a display field on an existing fact does not rewrite any scene.
  const bindings = new Map(definitions.project.stateBindings?.map((b) => [b.key, b.ref]))
  const series = stateSeries({ ...v, project: definitions.project })
  const entities = new Map(v.project.entities?.map((e) => [e.kind + ':' + e.id, e]))
  const beats = beatsBySource(v.project)
  const events = new Map(v.events.filter((e) => e.at <= v.through).map((e) => [e.id, e]))
  const editable = new Set(v.project.actions.map((a) => a.id))
  function references(d: Difference) {
    if (d.kind === 'relation') return endpoints.get(d) ?? []
    if (d.kind === 'occupation') return [person(d.key)]
    if (d.kind !== 'fact') return [d.actor, d.person].flatMap((s) => (s ? [person(s)] : []))
    const bound = bindings.get(d.key)
    if (d.key.startsWith('持有/')) return ['object:' + d.key.slice(3), ...owner(d.before), ...owner(d.after)]
    if (d.key.startsWith('位置/')) return [person(d.key.slice(3)), ...site(d.before), ...site(d.after)]
    return bound ? [bound] : []
  }
  function result(e: Outcome) {
    const changes = (evidence.get(e.id)?.changes ?? []).map((d) => ({
      ...d,
      refs: [...new Set(references(d))]
    }))
    const deliveries = e.messages.flatMap((m) => {
      const at = e.at + (m.delay ?? 0)
      return at <= v.through ? [{ at, ref: person(m.to), via: m.via }] : []
    })
    return { event: e.id, at: e.at, status: e.status, actor: e.actor, changes, deliveries }
  }
  function prior(ref: string, at: number) {
    const rows = series.get(ref)
    return rows ? stateAt(rows, at - 1) : []
  }
  return { events, beats, entities, editable, prior, result }
}

type Result = ReturnType<ReturnType<typeof index>['result']>
type Hint = { step?: string; role: string; text?: string; keys?: string[]; direct?: boolean }
type Item = {
  event: string
  at: number
  beat?: string
  ref?: string
  name?: string
  role: string
  step?: string
  text?: string
  key?: string
  id?: string
  reason?: string
  reviewed?: string
  source?: string
  result?: Result['changes'][number]
  previous?: Result['changes'][number]
  before?: ReturnType<typeof stateAt>
  previousState?: ReturnType<typeof stateAt>
  via?: string
  staticNotes?: Record<string, string | boolean | number>
  effectKeys?: string[]
  outcome?: Outcome['status']
}
function participants(b: Beat, e: Outcome) {
  const people = new Map<string, Hint[]>()
  function add(ref: string, h: Hint) {
    const hints = people.get(ref) ?? []
    hints.push(h)
    people.set(ref, hints)
  }
  if (b.place) add(b.place, { role: '场地' })
  if (b.sources.length === 1) {
    for (const link of b.cast ?? []) add(link.ref, { role: link.role })
    if (b.history?.kind === 'scene')
      for (const id of b.history.present ?? []) add(person(id), { role: '在场' })
  }
  for (const s of stepsOf(b)) {
    if (stepSource(b, s) !== 'event:' + e.id) continue
    const cue = { step: s.id, text: s.text }
    if (s.actor) add(person(s.actor), { ...cue, role: s.kind === 'dialogue' ? '发言' : '动作' })
    for (const r of s.links ?? []) add(r.ref, { ...cue, role: r.role, keys: r.keys, direct: true })
  }
  return people
}

// Always compare to the accepted baseline, including edited/removed events,
// changed evidence on an unchanged ID and delayed deliveries from old events.
export function consequences(before: View, after: View, scope: string, notes?: Checkpoint['reviewed']) {
  if (
    !after.project.beats?.length &&
    !before.project.beats?.length &&
    !after.project.stateBindings?.length &&
    !before.project.stateBindings?.length &&
    !after.events.length &&
    !before.events.length
  )
    return []
  const old = index(before, after),
    now = index(after)
  const noted = new Map(notes?.map((n) => [n.id, n.reason]))
  const rows: Item[] = []
  const ids = new Set([...now.events.keys(), ...old.events.keys()])
  const stamps = new Map<Beat, string>()
  for (const id of ids) {
    const prior = old.events.get(id),
      e = now.events.get(id)
    const previous = prior && old.result(prior),
      result = e && now.result(e)
    const changed = !same(prior, e) || !same(previous, result)
    const priorBeats = new Map(old.beats.get(id)?.map((b) => [b.id, b]))
    const beats = now.beats.get(id) ?? []
    const active = new Set(beats.map((b) => b.id))
    const at = e?.at ?? prior!.at
    const base = { event: id, at }
    let affected = changed
    for (const b of priorBeats.values())
      if (!active.has(b.id)) {
        rows.push({ ...base, beat: b.id, role: '场次已移除或改挂' })
        affected = true
      }
    if (previous && changed) {
      const retained = new Set(result?.changes.map((row) => JSON.stringify(row)))
      const delivered = new Set(result?.deliveries.map((row) => JSON.stringify(row)))
      for (const d of previous.changes)
        if (!retained.has(JSON.stringify(d))) {
          for (const ref of d.refs.length ? d.refs : [undefined])
            rows.push({ ...base, at: d.at, ref, role: '原结果已撤销或改变', previous: d })
        }
      for (const m of previous.deliveries)
        if (!delivered.has(JSON.stringify(m))) rows.push({ ...base, ...m, role: '原送达已撤销或改变' })
    }
    if (!e || !result) continue
    const facts = result.changes.filter((d) => d.kind === 'fact')
    const effectKeys = facts.map((f) => f.key)
    const knownKeys = new Set(effectKeys)
    const affectedRefs = new Set(facts.flatMap((f) => f.refs))
    let eventStamp: string | undefined
    const actors = new Set<string>()
    for (const b of beats) {
      const origin = priorBeats.get(b.id)
      const edited = changed || !same(origin, b)
      const people = participants(b, e)
      for (const [ref, hints] of people) {
        const state = now.prior(ref, e.at)
        const oldState = prior ? old.prior(ref, prior.at) : []
        const activeStep = hints.find((h) => h.step)
        const dependency = !!(origin && prior && activeStep) && !same(oldState, state)
        if (!edited && !dependency) continue
        affected = true
        const entity = now.entities.get(ref)
        const common = { ...base, beat: b.id, ref, name: entity?.name }
        const direct = hints.filter((h) => h.direct)
        const action = hints.find((h) => !h.direct && h.role === '动作' && h.step)
        // Only surface high-signal gaps. Unlinked ordinary gestures and
        // spectators stay available in details without creating a checklist.
        const review = !edited
          ? []
          : direct.length
            ? direct
            : action && e.actor && ref !== person(e.actor) && (state.length || entity?.profile)
              ? [action]
              : []
        const cues = new Set<string>()
        for (const h of review) {
          const missing =
            h.keys?.filter((k) => !knownKeys.has(k)) ?? (affectedRefs.has(ref) ? [] : [undefined])
          for (const key of missing) {
            const reason = key
              ? '本事件未改变指定事实'
              : h.direct
                ? '关联对象未找到对应事实变化'
                : '动作未关联到事实变化'
            let sceneStamp = stamps.get(b)
            if (!sceneStamp) {
              sceneStamp = digest([b.id, b.sources, b.place, b.history])
              stamps.set(b, sceneStamp)
            }
            eventStamp ??= digest([e, result])
            const token = digest([
              'consequence-v1',
              scope,
              sceneStamp,
              eventStamp,
              ref,
              h.step,
              key,
              state,
              entity?.profile
            ]).slice(0, 24)
            cues.add(h.step!)
            rows.push({
              ...common,
              id: token,
              role: h.role,
              step: h.step,
              key,
              reason,
              text: clip(h.text ?? ''),
              before: state,
              reviewed: noted.get(token),
              outcome: e.status,
              ...(!state.length &&
                entity?.profile && {
                  staticNotes: Object.fromEntries(
                    Object.entries(entity.profile)
                      .filter(([, value]) => value !== '待定')
                      .slice(0, 6)
                      .map(([label, value]) => [label, typeof value === 'string' ? clip(value, 64) : value])
                  )
                }),
              effectKeys,
              ...(now.editable.has(id) && { source: 'action:' + id })
            })
          }
        }
        if (dependency) {
          const changedKeys = state.filter((s, i) => !same(s, oldState[i]))
          const keys = new Set(changedKeys.map((s) => s.key))
          rows.push({
            ...common,
            role: '前置状态已改变',
            step: activeStep?.step,
            text: clip(activeStep?.text ?? ''),
            before: changedKeys,
            previousState: oldState.filter((s) => keys.has(s.key))
          })
        }
        for (const h of hints) {
          if (h.step && cues.has(h.step) && h.direct) continue
          rows.push({ ...common, role: h.role, step: h.step, text: h.text && clip(h.text) })
        }
        actors.add(ref)
      }
    }
    if (!affected) continue
    if (e.actor && !actors.has(person(e.actor))) rows.push({ ...base, ref: person(e.actor), role: '行动者' })
    for (const d of result.changes)
      for (const ref of d.refs.length ? d.refs : [undefined])
        rows.push({ ...base, at: d.at, ref, role: '实际变化', result: d })
    for (const m of result.deliveries) rows.push({ ...base, ...m, role: '消息送达' })
  }
  return rows
}

const open = (r: Item) => !!r.id && !r.reviewed
const downstream = (r: Item) => !!r.previousState

// Retain every scene for drill-down, but report a changed interval once.
function intervals(rows: Item[]) {
  const groups = new Map<string, Item & { last: number; scenes: number }>()
  for (const r of rows) {
    if (!downstream(r)) continue
    const key = JSON.stringify([r.ref, r.previousState, r.before])
    const g = groups.get(key)
    if (g) {
      g.last = Math.max(g.last, r.at)
      g.scenes++
    } else groups.set(key, { ...r, scenes: 1, last: r.at })
  }
  return [...groups.values()].map(({ scenes, last, ...r }) => ({
    ...r,
    ...(scenes > 1 && { reason: r.role + ' · T' + r.at + '–T' + last + ' 共 ' + scenes + ' 处' })
  }))
}
type Field = ReturnType<typeof stateAt>[number]
function sampleValue(field: Field) {
  if (!('value' in field)) return null
  return typeof field.value === 'string' ? clip(field.value, 64) : field.value
}

function sample(r: Item, readOnly: boolean, protectedThrough: number) {
  const { id, beat, event, at, step, ref, name, key, text, before, previousState } = r
  const field = key ? before?.find((b) => b.key === key) : before?.length === 1 ? before[0] : undefined
  const editable = !readOnly && r.source && at > protectedThrough && r.outcome !== 'expired'
  return {
    id,
    beat,
    event,
    at,
    step,
    ref,
    name,
    key,
    text,
    reason: r.reason ?? r.role,
    ...(r.effectKeys?.length && { recorded: r.effectKeys.slice(0, 3) }),
    ...(previousState?.length === 1 && { previousValue: sampleValue(previousState[0]) }),
    ...(field && {
      prior: { key: field.key, value: sampleValue(field), from: 'from' in field ? field.from : undefined }
    }),
    ...(editable && {
      target: { op: 'event.patch', event },
      field: r.outcome === 'failed' ? 'failureSets' : 'sets'
    })
  }
}

export function consequenceSummary(rows: Item[], draft: string, readOnly = false, protectedThrough = -1) {
  if (!rows.length) return
  const pending = rows.filter(open)
  const changed = intervals(rows)
  const count = new Set(rows.flatMap((r) => (r.ref ? [r.ref] : []))).size
  return {
    entities: count,
    pending: pending.length,
    dependencies: changed.length,
    ...(pending.length || changed.length
      ? {
          samples: [...pending, ...changed].slice(0, 3).map((r) => sample(r, readOnly, protectedThrough)),
          next: readOnly
            ? '只读。核对原句与实际结果，待作者决定。'
            : '仅提示。核对原句与结果。确认漏记且可修订时才补原行动。表演、传闻或短暂动作不写成事实。'
        }
      : {}),
    read: { draft, consequences: true }
  }
}

function bounded(row: Item) {
  if (JSON.stringify(row).length <= 3000) return row
  const short = (value: unknown) => (typeof value === 'string' ? clip(value, 120) : value)
  const facts = (state: Item['before']) =>
    state?.slice(0, 3).map((b) => ({
      key: b.key,
      field: b.field,
      ...('value' in b ? { value: short(b.value), source: b.source, from: b.from } : { unknown: true })
    }))
  const delta = (d: Item['result']) => d && { ...d, before: short(d.before), after: short(d.after) }
  return {
    ...row,
    before: facts(row.before),
    previousState: facts(row.previousState),
    result: delta(row.result),
    previous: delta(row.previous),
    effectKeys: row.effectKeys?.slice(0, 4),
    staticNotes: row.staticNotes && Object.fromEntries(Object.entries(row.staticNotes).slice(0, 3)),
    shortened: true,
    more: '用 refs 和 at 查实体或原事件。'
  }
}

export function consequencePage(
  rows: Item[],
  filter: { refs?: string[]; beat?: string; event?: string },
  offset: number,
  limit: number,
  readOnly = false
) {
  const sources = new Set(filter.beat ? rows.filter((r) => r.beat === filter.beat).map((r) => r.event) : [])
  const selected = rows.filter(
    (r) =>
      (!filter.refs || (r.ref && filter.refs.includes(r.ref))) &&
      (!filter.beat || (r.beat ? r.beat === filter.beat : sources.has(r.event))) &&
      (!filter.event || r.event === filter.event)
  )
  const pending = selected.filter(open)
  const ordered = [
    ...pending,
    ...selected.filter(downstream),
    ...selected.filter((r) => !open(r) && !downstream(r))
  ]
  const items = []
  // Retain a cursor into the complete set. Long original values remain
  // accessible via refs, rather than being repeated on every scene step.
  let budget = 12000
  for (const row of ordered.slice(offset, offset + limit)) {
    const item = bounded(row)
    const size = JSON.stringify(item).length
    if (items.length && size > budget) break
    items.push(item)
    budget -= size
  }
  const nextOffset = offset + items.length < ordered.length ? offset + items.length : null
  return {
    total: selected.length,
    pending: pending.length,
    items,
    nextOffset,
    next: readOnly
      ? '只读。按 event 对照实际变化。before 是事件前状态。'
      : '按 event 对照实际变化。before 是事件前状态，staticNotes 仅为静态摘录。确认漏记且可修订时才用 event.patch 的 sets 按键补效果，失败用 failureSets。否则可用 checkpoint.reviewed 记判断，不能替代验收。'
  }
}
