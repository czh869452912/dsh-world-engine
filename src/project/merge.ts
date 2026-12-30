import { difference, conflictPage, type ConflictRequest } from './conflict.js'
import type { Project } from './model.js'
import { digest } from './digest.js'

type Row = Record<string, unknown>
type Choice = 'local' | 'incoming'
export type Resolutions = Record<string, Choice>
export type MergeConflict = {
  key: string
  path: string[]
  choice?: Choice
} & ReturnType<typeof difference>
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const members = (...rows: Row[]) => [...new Set(rows.flatMap(Object.keys))]
const get = (row: Row, key: string) => (Object.hasOwn(row, key) ? row[key] : undefined)
const identity = (row: Row) => (typeof row.id === 'string' ? row.id : undefined)
const groups: Record<string, (r: Row) => string | undefined> = {
  actions: identity,
  goals: identity,
  rules: identity,
  passages: identity,
  beats: identity,
  works: identity,
  relations: identity,
  claims: identity,
  gates: identity,
  promises: identity,
  storyAnchors: identity,
  scriptDecisions: (r) => String(r.event),
  stateBindings: (r) => JSON.stringify([r.ref, r.attribute]),
  entities: (r) => r.kind + ':' + r.id,
  assets: (r) => (r.mediaId ? JSON.stringify([r.mediaId, r.revision ?? 1]) : undefined)
}

// Values are compared as saved. In particular, a passage and its version,
// a beat and its evidence, and a work unit and its result are indivisible.
// Never fall back to row numbers for legacy objects without stable identity.
export function mergeProjects(
  base: Project,
  local: Project,
  incoming: Project,
  choices: Resolutions = {},
  read?: ConflictRequest
) {
  let detail: ReturnType<typeof conflictPage> | undefined
  const conflicts: MergeConflict[] = []
  const changed: string[][] = []
  function conflict(path: string[], a: unknown, b: unknown, c: unknown) {
    const key = digest([path, a, b, c])
    if (read?.key === key) detail = conflictPage(read, [a, b, c])
    const choice = Object.hasOwn(choices, key) ? choices[key] : undefined
    conflicts.push({ key, path, ...difference(a, b, c), choice })
    return choice === 'incoming' ? c : b
  }
  function value(path: string[], a: unknown, b: unknown, c: unknown, both?: () => unknown): unknown {
    if (same(a, c) || same(b, c)) return b
    if (same(a, b)) {
      changed.push(path)
      return c
    }
    if (both) return both()
    const answer = conflict(path, a, b, c)
    if (!same(answer, b)) changed.push(path)
    return answer
  }
  function fields(path: string[], a: Row, b: Row, c: Row): Row {
    return Object.fromEntries(
      members(a, b, c).flatMap((k) => {
        const [x, y, z] = [a, b, c].map((o) => get(o, k))
        const sub = [...path, k]
        const merge =
          k === 'profile' && path[0] === 'entities' && path.length === 2 && y && z
            ? () => fields(sub, (x ?? {}) as Row, y as Row, z as Row)
            : k === 'units' && path[0] === 'works' && path.length === 2
              ? () => collection(sub, x as Row[], y as Row[], z as Row[], identity, true)
              : undefined
        const result = value(sub, x, y, z, merge)
        return result === undefined ? [] : [[k, result]]
      })
    )
  }
  function collection(
    path: string[],
    a: Row[],
    b: Row[],
    c: Row[],
    id: (r: Row) => string | undefined,
    ordered: boolean
  ) {
    const maps = [a, b, c].map((rows) => new Map(rows.map((r) => [id(r), r])))
    if (maps.some((m, i) => m.has(undefined) || m.size !== [a, b, c][i].length))
      return value([...path, '(collection)'], a, b, c)
    const [ancestor, left, right] = maps as Map<string, Row>[]
    const kept = new Map<string, Row>()
    for (const key of new Set([...ancestor.keys(), ...left.keys(), ...right.keys()])) {
      const x = ancestor.get(key),
        y = left.get(key),
        z = right.get(key)
      const rowPath = [...path, key]
      const merge =
        x && y && z && ['entities', 'works'].includes(path[0]) && path.length === 1
          ? () => fields(rowPath, x, y, z)
          : undefined
      const result = value(rowPath, x, y, z, merge)
      if (result) kept.set(key, result as Row)
    }
    const seq = (map: Map<string, Row>) => [...map.keys()].filter((k) => kept.has(k))
    const old = seq(ancestor),
      l = seq(left),
      r = seq(right)
    const common = (k: string) => ancestor.has(k) && left.has(k) && right.has(k)
    const lChanged = !same(old.filter(common), l.filter(common))
    const rChanged = !same(old.filter(common), r.filter(common))
    let primary = rChanged && !lChanged ? r : l
    const simultaneousInsert =
      ordered && l.some((k) => !ancestor.has(k)) && r.some((k) => !ancestor.has(k)) && !same(l, r)
    if ((lChanged && rChanged && !same(l.filter(common), r.filter(common))) || simultaneousInsert) {
      primary = conflict([...path, '(order)', 'sequence'], old, l, r) as string[]
    }
    // Keep all non-conflicting insertions. A sequence choice controls which
    // side's order wins, never whether to silently drop the other side's rows.
    const order = [...primary]
    for (const other of [primary === l ? r : l, old]) {
      const present = new Set(order)
      let next: string | undefined
      const before = new Map<string | undefined, string[]>()
      for (let i = other.length - 1; i >= 0; i--) {
        const key = other[i]
        if (present.has(key)) {
          next = key
          continue
        }
        const batch = before.get(next) ?? []
        batch.push(key)
        before.set(next, batch)
      }
      const combined = order.flatMap((k) => [...(before.get(k) ?? []).reverse(), k])
      order.splice(0, order.length, ...combined, ...(before.get(undefined) ?? []).reverse())
    }
    // Compare the relative ranks of surviving local rows in the final order.
    // Insertions and deletions have their own paths and must not shift the count.
    let rank = 0
    for (const key of order) {
      if (left.has(key) && l[rank++] !== key) changed.push([...path, key, '(order)'])
    }
    return order.map((k) => kept.get(k)!)
  }
  const merged = Object.fromEntries(
    members(base, local, incoming).flatMap((k) => {
      const [a, b, c] = [base, local, incoming].map((o) => get(o, k))
      const path = [k]
      let result: unknown
      if (Object.hasOwn(groups, k) && !same(a, c) && !same(b, c)) {
        const rows = collection(
          path,
          (a ?? []) as Row[],
          (b ?? []) as Row[],
          (c ?? []) as Row[],
          groups[k],
          k === 'passages' || k === 'beats'
        )
        result = Array.isArray(rows) && !rows.length && !c && !b ? undefined : rows
      } else if ((k === 'domains' || k === 'extensions') && b && c)
        result = fields(path, (a ?? {}) as Row, b as Row, c as Row)
      else result = value(path, a, b, c)
      return result === undefined ? [] : [[k, result]]
    })
  )
  if (Object.keys(choices).some((k) => !conflicts.some((item) => item.key === k)))
    throw Error('冲突已变化，请重新比较')
  return {
    project: structuredClone(merged) as Project,
    conflicts,
    detail,
    changed,
    unresolved: conflicts.filter((v) => !v.choice).length
  }
}
