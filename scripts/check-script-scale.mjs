// Run after building. Each sample uses a fresh in-memory book with one
// perspective, passage and event per scene. Measure JSON characters, not network bytes or model tokens.
import assert from 'node:assert/strict'
import { performance } from 'node:perf_hooks'
import { Library } from '../dist/project/store.js'
import { project } from './fixture-scale.mjs'
import { validate } from '../dist/application/operations.js'
import { registerCompact } from '../dist/dsh/compact.js'
import { dispatch } from '../dist/dsh/remote.js'
import { productionIssues } from '../dist/project/productionReview.js'
import { scriptIndex } from '../dist/project/script.js'

const data = { node: process.version, measurements: [] }
for (const n of process.argv.length > 2
  ? process.argv.slice(2).map(Number)
  : [20, 100, 500, 1000, 2000, 5000]) {
  assert.ok(Number.isSafeInteger(n) && n >= 1 && n <= 5000, 'Supply a scene count between 1 and 5000')
  const view = project(n)
  const problems = productionIssues(view)
  if (problems.length) throw Error(JSON.stringify(problems[0]))
  const db = new Library(':memory:')
  try {
    db.createBound('author', view.project)
    const book = db.bound('author')
    const table = new Map()
    registerCompact({ tools: { register: (tool) => table.set(tool.name, tool) } }, db, () => book, true)
    let counter = 0
    const call = (name, args) =>
      table
        .get(name)
        .execute(args, { name, agent: { session: { id: 'author' } }, callId: 'measure' + ++counter })
    const read = (args = {}) => call('world_read', args)
    const state = (stamp) =>
      dispatch(db, { session: 'author', action: { op: 'state', book, ...(stamp && { stamp }) } })
    const row = { n, jsonProject: JSON.stringify(view.project).length, repeats: 5 }
    const bench = async (label, fn) => {
      let times = [],
        r
      for (let i = 0; i <= row.repeats; i++) {
        const then = performance.now()
        r = await fn()
        if (i) times.push(performance.now() - then)
      }
      const obj = typeof r === 'string' ? JSON.parse(r) : r
      row[label] = {
        medianMs: +times.sort((a, b) => a - b)[2].toFixed(2),
        chars: typeof r === 'string' ? r.length : JSON.stringify(r).length,
        ...(obj.facets && { facets: obj.facets.length }),
        ...(obj.error && { error: obj.error })
      }
      return obj
    }
    await bench('index', () => {
      const i = scriptIndex(view)
      return { beats: i.beats.size }
    })
    await bench('validation', () => validate(view, []))
    await bench('overview', () => read())
    await bench('script', () => read({ script: true }))
    await bench('actor', () => read({ actor: 'lan' }))
    await bench('scene', () => read({ scene: { unit: 'u1' } }))
    const full = await bench('state', () => state())
    const { stamp } = full
    await bench('serialize', () => JSON.stringify(full))
    await bench('poll', () => state(stamp))
    const panel = (action) => dispatch(db, { session: 'author', workspace: 'directory', action })
    const first = await bench('firstScreen', () => panel({ op: 'state' }))
    await bench('serializeFirstScreen', () => JSON.stringify(first))
    if (n >= 500) {
      assert.equal(first.directory?.passages, n)
      assert.equal(first.directory?.events, n)
      assert.equal(first.head, undefined)
      assert.ok(row.firstScreen.chars < 32768, 'First screen exceeded JSON budget')
      const request = first.directory.request
      const chapter = await bench('lastChapter', () =>
        panel({ op: 'manuscriptPage', book, request, index: n - 1 })
      )
      assert.equal(chapter.items.at(-1).id, 'u' + n + '-1')
      const timeline = await bench('timeline', () => panel({ op: 'timelinePage', book, request }))
      assert.equal(timeline.items[0].id, 'e' + n)
    }
    const edited = await bench('edit', () =>
      call('world_edit', {
        base: 1,
        objective: '修订首段',
        changes: [{ op: 'passage.write', id: 'u1-1', text: '第1盏灯亮了。沙子发亮。', chapter: '第1章' }]
      })
    )
    assert.equal(edited.status, 'validated')
    const knownHead = { book, request: db.head(book).request }
    const refresh = await bench('refreshed', () =>
      dispatch(db, { session: 'author', knownHead, action: { op: 'state', stamp } })
    )
    assert.equal(refresh.head, undefined)
    assert.ok(refresh.tasks.length > 0)
    assert.ok(row.refreshed.chars < 24576)
    const changed = await bench('directoryRefresh', () => panel({ op: 'state', stamp: first.stamp }))
    assert.ok(changed.tasks.length > 0)
    if (n >= 500) assert.ok(changed.directory && row.directoryRefresh.chars < 32768)
    const rows = []
    let next = 0,
      biggest = 0
    do {
      const raw = await read({ actor: 'lan', base: 1, offset: next })
      biggest = Math.max(biggest, raw.length)
      const page = JSON.parse(raw)
      rows.push(...page.facets.map((f) => f.at))
      if (page.nextOffset !== undefined) assert.ok(page.nextOffset > next)
      next = page.nextOffset
    } while (next)
    assert.equal(rows.length, n)
    assert.ok(
      rows.every((at, i) => at === n - i),
      'actor page skipped, duplicated or unsorted'
    )
    assert.ok(biggest <= 12288, 'actor page exceeded JSON budget')
    row.pageCheck = { n: rows.length, biggest }
    data.measurements.push(row)
    console.error('completed', n)
  } finally {
    db.close()
  }
}
console.log(JSON.stringify(data, null, 2))
