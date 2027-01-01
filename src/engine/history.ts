import { disclose, tick, type Evidence, type Log, type Memory, type Outcome } from './model.js'

export interface Interval extends Evidence {
  from: number
  to: number | null
  revision: number
}

/** A log prefix is a version. Writes at a given tick become visible atomically. */
export function history(log: Log, revision = log.events.length): Interval[] {
  tick(revision)
  if (revision > log.events.length) throw Error('Unknown revision')
  if (revision && revision < log.events.length && log.events[revision].at === log.events[revision - 1].at)
    throw Error('Partial tick')
  const intervals: Interval[] = []
  const active = new Map<string, Interval>()
  const seen = new Map<string, number>()
  let last = -1
  for (let i = 0; i < revision; i++) {
    const e = log.events[i]
    if (seen.has(e.id) || tick(e.at) < last || e.at > log.through) throw Error('Invalid log order')
    for (const parent of [...e.causes, ...e.informedBy]) {
      if ((seen.get(parent) ?? Infinity) >= e.at) throw Error('Invalid predecessor ' + parent)
    }
    last = e.at
    seen.set(e.id, e.at)
    for (const [key, value] of Object.entries(e.sets)) {
      const prior = active.get(key)
      if (prior?.from === e.at) throw Error('Conflicting writes ' + key)
      if (prior) prior.to = e.at
      const interval = { key, value, from: e.at, to: null, source: e.id, revision: i + 1 }
      active.set(key, interval)
      intervals.push(interval)
    }
  }
  // Each fact points at a readable, complete commit, including its simultaneous peers.
  const boundary = new Map<number, number>()
  for (let i = 0; i < revision; i++) boundary.set(log.events[i].at, i + 1)
  for (const record of intervals) record.revision = boundary.get(record.from)!
  return intervals
}

export function snapshot(log: Log, at = log.through, revision = log.events.length) {
  if (tick(at) > log.through) throw Error('Outside simulated time')
  return new Map(
    history(log, revision)
      .filter((i) => i.from <= at && (i.to === null || at < i.to))
      .map(({ key, value, source }) => [key, { key, value, source }])
  )
}

/** Retain all reports. Later deliveries supersede earlier ones. Simultaneous
 * contradictory reports leave that belief unresolved until a new delivery. */
export function received(events: Outcome[], actor: string, at: number) {
  return events
    .flatMap((e) =>
      e.messages.flatMap((m) => {
        const delivered = e.at + (m.delay ?? 0)
        return m.to === actor && delivered <= at ? [{ delivered, source: e.id, message: m }] : []
      })
    )
    .sort((a, b) => a.delivered - b.delivered)
}

export function beliefs(events: Outcome[], actor: string, at: number) {
  return reportBeliefs(received(events, actor, at))
}
export type Reports = ReturnType<typeof received>
export type Inbox = (actor: string, at: number) => Reports
export function reportBeliefs(reports: ReturnType<typeof received>) {
  const current = new Map<string, Evidence>()
  const times = new Map<string, number>()
  for (const { delivered, source, message } of reports) {
    for (const [key, value] of Object.entries(message.believes ?? {})) {
      if (times.get(key) === delivered && current.get(key)?.value !== value) current.delete(key)
      else current.set(key, { key, value, source })
      times.set(key, delivered)
    }
  }
  return current
}

function recall(m: Memory) {
  const { note, trust, attitude } = m
  return {
    note,
    ...(attitude && { attitude: { person: attitude.person, aspects: { ...attitude.aspects } } }),
    ...(trust && { trust: { person: trust.person, delta: trust.delta } })
  }
}

/** Internal evidence for an actor's decisions. Clamp the sum once per delivery
 * time, so simultaneous testimony has no ordering bias. */
export function trustHistory(reports: ReturnType<typeof received>) {
  const result = new Map<string, { score: number; sources: string[] }>()
  let time = -1
  const deltas = new Map<string, number>()
  function commit() {
    for (const [person, delta] of deltas) {
      const state = result.get(person)!
      state.score = Math.min(100, Math.max(-100, state.score + delta))
    }
    deltas.clear()
  }
  for (const { message, delivered, source } of reports) {
    const trust = message.memory?.trust
    if (!trust) continue
    if (delivered !== time) {
      commit()
      time = delivered
    }
    const entry = result.get(trust.person) ?? { score: 0, sources: [] }
    entry.sources.push(source)
    result.set(trust.person, entry)
    deltas.set(trust.person, (deltas.get(trust.person) ?? 0) + trust.delta)
  }
  commit()
  return result
}

/** A dimension belongs to one directed pair. Contradictory simultaneous reports remain unresolved. */
export function attitudes(reports: ReturnType<typeof received>) {
  const rows = new Map<
    string,
    {
      person: string
      aspect: string
      value: string | number | boolean
      at: number
      source: string
      conflict: boolean
    }
  >()
  for (const { delivered: at, message, source } of reports) {
    const update = message.memory?.attitude
    if (!update) continue
    const { person } = update
    for (const [aspect, value] of Object.entries(update.aspects)) {
      const key = JSON.stringify([person, aspect]),
        prior = rows.get(key)
      const conflict = prior?.at === at && (prior.conflict || prior.value !== value)
      rows.set(key, { person, aspect, value, at, source, conflict })
    }
  }
  return [...rows.values()].filter((row) => !row.conflict)
}

/** Public recollection omits internal event IDs, future deliveries and other recipients. */
export function mind(log: Log, actor: string, at = log.through) {
  if (!actor || tick(at) > log.through) throw Error('Invalid perspective')
  const reports = received(log.events, actor, at)
  const relations = attitudes(reports).map(({ person, aspect, value, at }) => ({ person, aspect, value, at }))
  const citations = reports.flatMap(({ delivered: at, message: m }) =>
    m.citation ? [{ at, via: m.via, citation: m.citation, keys: Object.keys(m.believes ?? {}) }] : []
  )
  return {
    ...(relations.length && { relations }),
    ...(citations.length && { citations }),
    beliefs: Object.fromEntries([...reportBeliefs(reports)].map(([k, v]) => [k, v.value])),
    trust: [...trustHistory(reports)].map(([person, { score }]) => ({ person, score })),
    memories: reports.flatMap(({ delivered, message }) =>
      message.memory ? [{ at: delivered, via: message.via, ...recall(message.memory) }] : []
    )
  }
}

/** This is the character-facing boundary. Never spread an internal event here. */
export function observe(log: Log, actor: string, at = log.through) {
  if (!actor || tick(at) > log.through) throw Error('Invalid perspective')
  return received(log.events, actor, at).map(({ delivered, message }) => ({
    at: delivered,
    via: message.via,
    ...(message.citation && { citation: message.citation }),
    beliefs: { ...message.believes },
    ...(message.memory && { memory: recall(message.memory) }),
    ...(message.fragment ? { fragment: disclose(message.fragment) } : {})
  }))
}

export function impact(log: Log, changed: string[]) {
  const affected = new Set(changed)
  const paths: { from: string; to: string; type: 'cause' | 'observation' }[] = []
  for (const e of log.events) {
    for (const [type, refs] of [
      ['cause', e.causes],
      ['observation', e.informedBy]
    ] as const) {
      for (const from of refs)
        if (affected.has(from)) {
          paths.push({ from, to: e.id, type })
          affected.add(e.id)
        }
    }
  }
  return { affected: [...affected], paths }
}

export function explain(log: Log, id: string) {
  const dependencies = new Set([id])
  const path: Outcome[] = []
  for (let index = log.events.length - 1; index >= 0; index--) {
    const event = log.events[index]
    if (dependencies.has(event.id)) {
      path.push(event)
      for (const from of [...event.causes, ...event.informedBy]) dependencies.add(from)
    }
  }
  return structuredClone(path.reverse())
}

/** Compare independent runs, matching the same candidate IDs on both branches. */
export function compareRuns(before: Log, after: Log) {
  if (before.world !== after.world || before.through !== after.through)
    throw Error('Compare the same world and story time')
  const left = new Map(before.events.map((e) => [e.id, e]))
  const right = new Map(after.events.map((e) => [e.id, e]))
  const changes = [...new Set([...left.keys(), ...right.keys()])].flatMap((id) => {
    const was = left.get(id)
    const now = right.get(id)
    return JSON.stringify(was) === JSON.stringify(now)
      ? []
      : [{ id, before: was?.status ?? 'absent', after: now?.status ?? 'absent' }]
  })
  const changed = changes.map((c) => c.id)
  return {
    changes,
    oldImpact: impact(
      before,
      changed.filter((id) => left.has(id))
    ),
    newImpact: impact(
      after,
      changed.filter((id) => right.has(id))
    )
  }
}
