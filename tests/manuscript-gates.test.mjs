import test from 'node:test'
import assert from 'node:assert/strict'
import { authorTools } from './world-tools-fixture.mjs'
import { blank, evaluate } from '../dist/project/schema.js'
import { checkResults } from '../dist/project/gates.js'
import { reviewMerge } from '../dist/project/versionReview.js'
import { Library } from '../dist/project/store.js'
import { scriptedScene } from '../scripts/fixture-scene.mjs'

const rule = { kind: 'passage', unit: 'public', contains: '会场', excludes: '林冬' }
const gate = { id: 'privacy', title: '公布地点，保留署名', check: rule }
const scene = (id, at, paragraphs) => scriptedScene({ id, at, actor: 'speaker', chapter: '广播', paragraphs })
const changes = [
  { op: 'entity.put', kind: 'character', name: 'speaker' },
  ...scene('aside', 1, ['后台只有林冬在等。']),
  ...scene('public', 2, ['会场换到了小楼。', '明天见。'])
]
const leak = { op: 'passage.write', id: 'public-2', text: '明天见，林冬。' }

test('a reader-wide exclusion follows later chapters and their titles, including on recovery', async (t) => {
  const a = authorTools(t, blank('小楼'))
  const guard = { kind: 'passage', work: 'main', after: 1, excludes: '林冬' }
  const start = await a.edit(changes, { checks: [guard] })
  assert.equal(start.status, 'validated')
  const later = await a.edit(scene('station', 3, ['林冬下了楼。']), { draft: start.draft })
  assert.equal(later.status, 'blocked')
  assert.equal(later.validation.results[0].evidence, 'passage:station-1')
  const repair = await a.edit(
    [{ op: 'work.write', unit: 'station', chapter: '林冬来了', paragraphs: ['她下了楼。'] }],
    { draft: later.draft }
  )
  assert.match((await a.read({ resume: true })).validation.results[0].reason, /章名/)
  assert.equal((await a.submit(repair.draft)).status, 'blocked')
  const fixed = await a.edit([{ op: 'work.write', unit: 'station', chapter: '下楼' }], {
    draft: repair.draft
  })
  assert.equal(fixed.status, 'validated')
  const view = a.db.decide((await a.submit(fixed.draft)).request, true)
  const results = checkResults(view, [guard, { ...guard, after: 0 }, { ...guard, after: 3 }], a.db.registry)
  assert.deepEqual(
    results.map((r) => r.state),
    [undefined, 'excluded-text', 'missing-target']
  )
  const schema = a.db.registry.check('passage').schema
  for (const bad of [
    { ...guard, unit: 'aside' },
    { ...guard, work: 'other' },
    { ...rule, after: 1 }
  ])
    assert.equal(schema.safeParse(bad).success, false)
})

test('a unit may require and exclude exact prose without fixing a paragraph number', async (t) => {
  const a = authorTools(t, blank('小楼'))
  const first = await a.edit(changes, { checks: [rule] })
  assert.equal(first.status, 'validated')
  const report = await a.edit([leak], { draft: first.draft })
  assert.equal(report.status, 'blocked')
  const [issue] = report.validation.results
  assert.equal(issue.state, 'excluded-text')
  assert.equal(issue.evidence, 'passage:public-2')
  assert.match(issue.reason, /public-2/)
  const resume = await a.read({ resume: true })
  assert.equal(resume.validation.results[0].evidence, 'passage:public-2')
  assert.equal((await a.read({ draft: report.draft, check: 0 })).result.state, 'excluded-text')
  assert.equal((await a.submit(report.draft)).status, 'blocked')
  const fixed = await a.edit(
    [{ op: 'work.write', unit: 'public', chapter: '广播', paragraphs: ['会场换到了小楼。', '明天见。'] }],
    { draft: report.draft }
  )
  assert.equal(fixed.status, 'validated')
  const appended = await a.edit(
    [{ op: 'work.write', unit: 'public', append: true, paragraphs: ['林冬也请来。'] }],
    { draft: fixed.draft }
  )
  assert.equal(appended.status, 'blocked')
  assert.equal(appended.validation.results[0].evidence, 'passage:public-3')
  const revised = await a.edit(
    [{ op: 'work.write', unit: 'public', chapter: '会场', paragraphs: ['会', '场'] }],
    { draft: appended.draft }
  )
  assert.equal(revised.validation.results[0].state, 'missing-text')
  assert.equal(revised.status, 'blocked')
  const moved = await a.edit(
    [{ op: 'work.write', unit: 'public', chapter: '会场', paragraphs: ['先留步。', '会场就在这里。'] }],
    { draft: revised.draft }
  )
  assert.equal(moved.status, 'validated')
})

test('exclusions fail closed on missing text and do not change legacy inclusion or single-write inference', async (t) => {
  const a = authorTools(t, blank('小楼'))
  const root = await a.edit(changes)
  const accepted = a.db.decide((await a.submit(root.draft)).request, true)
  const checks = [
    { kind: 'passage', id: 'public-1', contains: '会场' },
    { kind: 'passage', id: 'aside-1', excludes: '林冬' },
    { kind: 'passage', unit: 'public', excludes: '林冬' },
    { kind: 'passage', unit: 'missing', excludes: '林冬' },
    { kind: 'passage', id: 'missing', excludes: '林冬' },
    { kind: 'passage', unit: 'public', contains: '明天见。' }
  ]
  const results = checkResults(accepted, checks, a.db.registry)
  assert.deepEqual(
    results.map((r) => r.ok),
    [true, false, true, false, false, true]
  )
  assert.deepEqual(
    results.slice(3, 5).map((r) => r.state),
    ['missing-target', 'missing-target']
  )
  const implicit = await a.edit([leak], { checks: [{ kind: 'passage', excludes: '林冬' }] })
  assert.equal(implicit.status, 'blocked')
  assert.equal(implicit.validation.results[0].check.id, 'public-2')
  const schema = a.db.registry.check('passage').schema
  for (const bad of [
    { ...rule, id: 'x' },
    { kind: 'passage', unit: 'public' },
    { kind: 'passage', unit: 'public', excludes: '' },
    { kind: 'passage', excludes: 'x' }
  ])
    assert.equal(schema.safeParse(bad).success, false)
})

test('a persistent text rule survives a move and blocks an otherwise clean Git merge', async (t) => {
  const a = authorTools(t, blank('小楼'))
  const initial = await a.edit(changes)
  const ancestor = a.db.decide((await a.submit(initial.draft)).request, true)
  const guard = await a.edit([{ op: 'gate.put', ...gate }])
  const adopted = a.db.decide((await a.submit(guard.draft)).request, true)
  const edited = structuredClone(ancestor.project)
  edited.passages.at(-1).text = leak.text
  edited.passages.at(-1).version = 'next'
  const merge = reviewMerge(a.db, ancestor, adopted, evaluate(edited))
  assert.equal(merge.summary.unresolved, 0)
  assert.equal(merge.summary.checks.ok, false)
  assert.equal(merge.summary.checks.gates[0].ok, false)
  assert.match(merge.summary.checks.gates[0].reason, /public-2/)
  const archive = a.db.exportProject('author', a.book, adopted.request).file
  const db = new Library(':memory:')
  t.after(() => db.close())
  db.importProject('copy', archive, '小楼')
  const b = authorTools(null, undefined, 'copy', db)
  const r = await b.edit([leak])
  assert.equal(r.status, 'blocked')
  assert.equal(r.validation.results[0].gate.id, gate.id)
  assert.equal((await b.submit(r.draft)).status, 'blocked')
})
