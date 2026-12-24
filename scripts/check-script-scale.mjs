// Run after building. Each sample uses a fresh in-memory book with one
// perspective, passage and event per scene. Measure JSON characters, not network bytes or model tokens.
import assert from 'node:assert/strict'
import { performance } from 'node:perf_hooks'
import { Library } from '../dist/project/store.js'
import { blank } from '../dist/project/schema.js'
import { applyBatch, validate } from '../dist/application/operations.js'
import { registerCompact } from '../dist/dsh/compact.js'
import { dispatch } from '../dist/dsh/remote.js'
import { productionIssues } from '../dist/project/productionReview.js'
import { scriptIndex } from '../dist/project/script.js'

const data = { node: process.version, measurements: [] }
function project(n) {
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  const beats = ids.map((i) => ({
    op: 'beat.put',
    id: 'b' + i,
    title: '第' + i + '盏灯',
    threads: ['正文'],
    intent: '观察船只',
    choice: '亮灯',
    stakes: '会被发现',
    attempt: { id: 'e' + i, actor: 'lan', at: i },
    history: {
      kind: 'scene',
      format: 1,
      act: 'harbor',
      order: i,
      heading: '夜 · 海边',
      present: ['lan'],
      start: '岸边一片漆黑。',
      silent: true,
      steps: [
        {
          id: 'light',
          kind: 'action',
          actor: 'lan',
          text: '林岚伸手按亮第' + i + '盏灯，光线落到水面。',
          facets: [
            {
              id: 'eye',
              viewer: 'lan',
              via: 'sight',
              text: '我看见第' + i + '盏灯亮起来。岸边湿漉漉的沙子被照得雪白，两只螃蟹躲进石头缝里。'
            }
          ]
        }
      ],
      end: '远处有一艘船。'
    }
  }))
  const plans = ids.map((i) => ({
    op: 'work.plan',
    unit: 'u' + i,
    beats: ['b' + i],
    pov: 'lan',
    at: i,
    picks: [{ beat: 'b' + i, step: 'light', facet: 'eye' }],
    goal: '我看见灯光。',
    stop: '灯亮了。'
  }))
  const writes = ids.map((i) => ({
    op: 'work.write',
    unit: 'u' + i,
    chapter: '第' + Math.ceil(i / 10) + '章',
    paragraphs: ['第' + i + '盏灯亮了。岸边的沙子被照得雪白。'],
    uses: [{ pick: 0, row: 1, quote: '灯亮了' }]
  }))
  return applyBatch(
    blank('审查·长篇'),
    [
      { op: 'entity.put', item: { kind: 'character', id: 'lan', name: '林岚' } },
      ...beats,
      { op: 'advance', to: n },
      ...plans,
      ...writes
    ],
    'init'
  )
}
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
    const { stamp } = await bench('state', () => state())
    await bench('poll', () => state(stamp))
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
