import assert from 'node:assert/strict'
import test from 'node:test'
import { applyBatch } from '../dist/application/operations.js'
import { manuscriptPage } from '../dist/application/workspace.js'
import { writingSummary } from '../dist/application/manuscript.js'
import { reviewMap } from '../dist/knowledge/reviewMap.js'
import { blank } from '../dist/project/model.js'
import { chronology, manuscriptScenes } from '../dist/project/chronology.js'
import { scriptReading } from '../dist/project/scriptReading.js'
import { compare } from '../dist/project/changes.js'
import { adapt, advanceTo, cast, sceneAt } from '../scripts/fixture-progression.mjs'

function build(n, written, at = (i) => i) {
  const scenes = Array.from({ length: n }, (_, i) => {
    const s = sceneAt(i + 1)
    s.attempt.at = at(i + 1)
    return s
  })
  return applyBatch(
    { ...blank('柜台'), entities: cast },
    [...scenes, advanceTo(at(n)), ...written.flatMap(adapt)],
    'approved'
  )
}
function supplement(before, positions) {
  return applyBatch(
    before.project,
    positions.flatMap(([n, before]) => {
      const [plan, prose] = adapt(n)
      return [{ ...plan, ...(before && { before: 'old-' + before }) }, prose]
    }),
    'filled'
  )
}
const timeline = (before, after, previous) =>
  chronology(
    after,
    new Set(compare(before, after).passages.map((c) => c.id)),
    before.project,
    previous?.project
  )

test('map text changes by passage identity even when all events predate the manuscript', () => {
  const base = build(3, [2])
  const after = supplement(base, [[1, 2], [3]])
  const diff = compare(base, after)
  assert.equal(diff.events.length, 0)
  const moments = reviewMap(base, after, diff).moments
  assert.deepEqual(
    moments.map((m) => [m.change, m.event, m.proseChanges.added, m.after.pageRange]),
    [
      ['新增', false, 2, '1–2'],
      ['新增', false, 2, '5–6']
    ]
  )
  assert.deepEqual(
    reviewMap(after, base).moments.map((m) => [m.change, m.proseChanges.removed]),
    [
      ['移除', 2],
      ['移除', 2]
    ]
  )
  const changed = structuredClone(after)
  changed.project.passages[3].text = '他把柜门关好。'
  const only = reviewMap(after, changed).moments[0]
  assert.equal(only.change, '改写')
  assert.equal(only.proseChanges.revised, 1)
  assert.equal(timeline(base, changed).insertion, undefined)
  assert.equal(timeline(after, changed).insertion, undefined)
})

test('separate missing spans, new tail and retained paragraphs in one chapter use the accepted baseline', () => {
  const base = build(5, [2, 4])
  const partial = supplement(base, [[1, 2]])
  const after = supplement(partial, [[3, 4], [5]])
  const { groups, insertion } = timeline(base, after, partial)
  assert.deepEqual(
    groups.map((g) => [g.at, g.from, g.to]),
    [
      [1, 1, 2],
      [3, 5, 6],
      [5, 9, 10]
    ]
  )
  assert.deepEqual([insertion.retained, insertion.inserted, insertion.appended, insertion.gaps], [4, 4, 2, 2])
  assert.deepEqual(
    insertion.anchors.map((a) => [a.was, a.now, a.at, a.passage]),
    [
      [1, 3, 2, 'old-2-1'],
      [3, 7, 4, 'old-4-1']
    ]
  )
  assert.equal(timeline(base, supplement(base, [[5]])).insertion, undefined)
  const diff = compare(base, partial)
  assert.equal(writingSummary(base, partial, diff.passages).ending, undefined)
  const swapped = structuredClone(after)
  const pages = swapped.project.passages
  ;[pages[2], pages[3]] = [pages[3], pages[2]]
  assert.equal(timeline(base, swapped).insertion, undefined)
  const relinked = structuredClone(after)
  relinked.project.passages[2].event = 'ev-1'
  assert.equal(timeline(base, relinked).insertion, undefined)
})

test('two scenes at the same tick keep separate titles, linked pages and reader ranges across a page boundary', () => {
  const before = build(6, [2, 4, 6], () => 3)
  const after = supplement(before, [
    [1, 2],
    [3, 4],
    [5, 6]
  ])
  const runs = manuscriptScenes(after)
  assert.equal(runs.length, 6)
  assert.deepEqual(
    runs.map((g) => g.title),
    [1, 2, 3, 4, 5, 6].map((i) => sceneAt(i).title)
  )
  assert.deepEqual(
    runs.map((g) => g.at),
    Array(6).fill(3)
  )
  const changed = chronology(after, new Set(after.project.passages.map((p) => p.id)), before.project)
  assert.equal(changed.groups.length, 6)
  const last = manuscriptPage(after, 11)
  assert.deepEqual([last.first, last.items.length, last.index], [10, 2, 11])
  assert.deepEqual(last.scenes, runs)
  const trace = scriptReading(after, { beat: 'main-6', step: 'observe' }).uses.rows[0]
  assert.equal(trace.position, 11)
  assert.equal(trace.row, 1)
  assert.equal(trace.page, last.items[0].id)
  const disclosure = compare(before, after).production.find((c) => c.kind === 'use' && c.unit === 'old-5')
  assert.equal(disclosure.position, 9)
  assert.equal(disclosure.row, 1)
  assert.equal(disclosure.scene, sceneAt(5).title)
})

test('author headings distinguish the earlier event from an intentional later narration in legacy plans', () => {
  const view = build(3, [1, 2])
  const [first, second] = view.project.works[0].units
  assert.equal(first.at, undefined)
  second.at = 2
  second.tellingAt = 3
  const [start, recall] = manuscriptScenes(view)
  assert.equal(start.at, 1)
  assert.equal(start.sourceAt, undefined)
  assert.equal(recall.at, 3)
  assert.equal(recall.sourceAt, 2)
})

test('long chapters return bounded heading menus and complete passage ranges on the review map', () => {
  const before = build(2, [])
  const [plan, prose] = adapt(1)
  const ops = Array.from({ length: 45 }, (_, n) => {
    const unit = 'scene-' + n
    return [
      { ...plan, unit },
      { ...prose, unit }
    ]
  }).flat()
  const after = applyBatch(before.project, ops, 'bound')
  for (const index of [0, 23, 44, 78, 89]) {
    const window = manuscriptPage(after, index)
    assert.equal(window.scenes.length, 24)
    assert.ok(window.scenes.some((g) => g.from <= index + 1 && g.to > index))
    for (const p of window.items.filter((p, i) => !(i % 2)))
      assert.ok(window.scenes.some((g) => g.first === p.id))
  }
  const [m] = reviewMap(before, after).moments
  assert.equal(m.after.pageRange, '1–90')
  assert.equal(m.proseChanges.added, 90)
  assert.doesNotMatch(JSON.stringify(m), /敲了两下，窗里只回了一声/)
})
