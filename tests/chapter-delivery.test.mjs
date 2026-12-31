import assert from 'node:assert/strict'
import test from 'node:test'
import { blank } from '../dist/project/model.js'
import { candidate } from '../dist/application/tasks.js'
import { applyBatch } from '../dist/application/operations.js'
import { authorTools } from './world-tools-fixture.mjs'
import { adapt, advanceTo, cast, sceneAt } from '../scripts/fixture-progression.mjs'

const book = () => ({ ...blank('渡口'), entities: structuredClone(cast) })
const write = (at, chapter = '渡口', draft = false) => {
  const [plan, manuscript] = adapt(at)
  return [sceneAt(at), advanceTo(at), plan, { ...manuscript, chapter, ...(draft && { draft }) }]
}
const check = (count, after) => ({ kind: 'chapters', count, ...(after === undefined ? {} : { after }) })
const heading = (n, chapter) => ({ op: 'work.write', unit: 'old-' + n, chapter })
const project = (a, r) => candidate(a.db, a.book, r.draft.split('@')[0], r.step).project

test('six scenes are not six chapters: repair only the headings, recheck on edit and submission', async (t) => {
  const a = authorTools(t, book())
  const checks = [check(6, 0), { kind: 'work.delivery', work: 'main', count: 6 }]
  const first = await a.edit(
    [1, 2, 3, 4, 5, 6].flatMap((n) => write(n)),
    { checks }
  )
  const initial = project(a, first)
  assert.equal(first.writing.scenes, 6)
  assert.equal(first.writing.newChapters, 1)
  assert.equal(first.status, 'blocked')
  assert.equal(first.validation.results[0].actual, 1)
  assert.match(first.validation.results[0].reason, /1 章.*6 章.*work.write/)
  assert.equal(first.validation.results[1].ok, true)
  const fixed = await a.edit(
    [2, 3, 4, 5, 6].map((n) => heading(n, '第' + n + '章')),
    { draft: first.draft }
  )
  assert.equal(fixed.status, 'validated')
  assert.equal(fixed.writing.newChapters, 6)
  const after = project(a, fixed)
  assert.deepEqual(after.works, initial.works)
  assert.deepEqual(
    after.passages.map(({ chapter, ...p }) => p),
    initial.passages.map(({ chapter, ...p }) => p)
  )
  const v = await a.read({ draft: fixed.draft, script: true, beat: 'main-2', step: 'observe' })
  assert.equal(v.uses.rows[0].active, true)
  const merge = await a.edit([heading(2, '渡口')], { draft: fixed.draft })
  assert.equal(merge.status, 'blocked')
  assert.equal((await a.submit(merge.draft)).status, 'blocked')
  const r = await a.edit([heading(2, '第二章')], { draft: merge.draft })
  assert.equal((await a.read({ draft: r.draft })).writing.newChapters, 6)
  assert.equal((await a.submit(r.draft)).status, 'pending')
  assert.equal(a.db.head(a.book).project.passages.length, 0)
})

test('count contiguous reader headings, not distinct names, stages or a continuation of an old chapter', async (t) => {
  const before = applyBatch(book(), write(1), 'one').project
  const a = authorTools(t, before)
  const r = await a.edit(
    [...write(2), ...write(3, '跳过', true), ...write(4), ...write(5, '船'), ...write(6)],
    { checks: [check(3), check(2, 1)] }
  )
  assert.deepEqual(
    r.validation.results.map((x) => x.actual),
    [3, 2]
  )
  assert.equal(r.writing.newChapters, 2)
  const stage = await a.edit([heading(3, '另起')], { draft: r.draft })
  assert.equal(project(a, stage).works[0].units[2].result.draft, true)
  assert.equal(stage.writing.newChapters, 2)
  const ready = await a.edit([{ ...adapt(3)[1], chapter: '另起' }], { draft: stage.draft })
  assert.equal(ready.writing.newChapters, 4)
  assert.equal(ready.status, 'blocked')
})

test('chapter-only updates require an existing volume and never double as a permission to edit citations', async (t) => {
  const a = authorTools(t, book())
  const [plan] = adapt(1)
  const r = await a.edit([sceneAt(1), advanceTo(1), plan])
  await assert.rejects(a.edit([heading(1, '新章')], { draft: r.draft }), /尚无正文/)
  for (const extra of [
    { uses: [] },
    { disclosed: [] },
    { draft: true },
    { append: true },
    { replaceShot: '镜头' }
  ])
    await assert.rejects(a.edit([{ ...heading(1, '新章'), ...extra }], { draft: r.draft }))
  assert.equal((await a.read({ draft: r.draft })).step, r.step)
  const guides = await a.read({ capabilities: ['history', 'work', 'chapters'] })
  assert.ok(guides.find((d) => d.id === 'script').inputs.some((i) => i.op === 'work.write'))
  assert.ok(guides.find((d) => d.id === 'script').inputs.some((i) => i.op === 'beat.put'))
  assert.equal(guides.find((d) => d.id === 'narrative').checkExamples[0].kind, 'chapters')
})
