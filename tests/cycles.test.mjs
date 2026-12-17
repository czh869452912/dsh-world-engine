import { openWorld } from '@czh869452912/dsh-world-engine/services'
import { dispatch } from '../dist/dsh/remote.js'
import { editTask, candidate, submit } from '../dist/application/tasks.js'
import { query } from '../dist/knowledge/query.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import { advance, snapshot, occupations, forecast, observe, history } from '@czh869452912/dsh-world-engine/engine'
function factory() {
  return {
    world: '灯塔',
    branch: '港',
    domains: { 风: [true, false], 油: [0, 1, 2, 3], 籽: [0, 1, 2] },
    actions: [
      { id: '仓', at: 0, sets: { 风: false, 籽: 2, 油: 0 } },
      {
        id: '榨油',
        at: 1,
        duration: 4,
        actor: '苏',
        consume: { 籽: 1 },
        produce: { 油: 2 },
        uses: ['磨'],
        interruptWhen: { 风: true },
        messages: [{ to: '商', via: '回执', believes: { 油: 2 } }]
      },
      { id: '风起', at: 2, sets: { 风: true } },
      { id: '修磨', at: 2, actor: '苏', uses: ['磨'] }
    ]
  }
}
test('an interruption keeps consumed inputs, cancels outputs and messages and frees the shift next tick', () => {
  const w = factory(),
    run = advance(w, 9)
  const stop = run.events.find((e) => e.id === '榨油')
  assert.equal(stop.at, 3)
  assert.equal(stop.status, 'failed')
  assert.deepEqual(stop.causes, ['@start/榨油', '风起'])
  assert.equal(stop.issues[0].kind, 'interrupted')
  assert.equal(snapshot(run).get('油').value, 0)
  assert.equal(snapshot(run).get('籽').value, 1)
  assert.equal(run.events.at(-1).at, 4)
  assert.equal(occupations(run.events, 3)[0].occupation.until, 3)
  assert.equal(occupations(run.events, 2)[0].occupation.until, 5)
  assert.equal(occupations(run.events, 4).length, 0)
  assert.deepEqual(observe(run, '商'), [])
  assert.equal(forecast(w, 2, 7).at, 3)
  history(run)
  for (let at = 0; at < 8; at++) assert.deepEqual(advance(w, 9, { from: advance(w, at) }), run)
})
test('production adds to current balance at completion, simultaneous weather cannot rewrite the tick', () => {
  const w = factory()
  w.actions[0].sets.油 = 1
  w.actions[2].at = 5
  const run = advance(w, 8)
  assert.equal(snapshot(run, 4).get('油').value, 1)
  assert.equal(snapshot(run, 5).get('油').value, 3)
  assert.equal(observe(run, '商').length, 1)
  w.actions[0].sets.油 = 2
  const full = advance(w, 8)
  assert.equal(full.events.find((e) => e.id === '榨油').status, 'failed')
  assert.equal(snapshot(full).get('籽').value, 2)
})
test('recurrence is lazy, time-stable and never queues a missed shift', () => {
  const w = factory()
  w.actions[1].repeat = { every: 5, end: 12 }
  w.actions[2].repeat = { every: 10 }
  w.actions.push({ id: '风停', at: 4, repeat: { every: 10 }, sets: { 风: false } })
  const run = advance(w, 17)
  const shifts = run.events.filter((e) => e.routine === '榨油' && !e.occupation)
  assert.deepEqual(
    shifts.map((e) => [e.at, e.status]),
    [
      [3, 'failed'],
      [10, 'success'],
      [11, 'failed']
    ]
  )
  assert.equal(snapshot(run).get('油').value, 2)
  for (let at = 0; at < 17; at++) assert.deepEqual(advance(w, 17, { from: advance(w, at) }), run)
  let cursor = advance(w, 17, { budget: 1 })
  while (cursor.paused) cursor = advance(w, 17, { budget: 1, from: cursor })
  assert.deepEqual(cursor, run)
  assert.equal(forecast(w, 5, 10).at, 6)
  assert.equal(advance(w, 1e9, { budget: 2 }).paused, true)
  assert.throws(
    () => advance({ ...w, actions: [{ id: 'bad', at: 1, repeat: { every: 0 } }] }, 2),
    /recurrence/
  )
})
test('a recurring duty missed during another activity fails once, then resumes at its next scheduled tick', () => {
  const w = factory()
  w.actions = w.actions.slice(0, 2)
  w.actions.push({ id: '值班', at: 2, actor: '苏', repeat: { every: 2, end: 6 } })
  const shifts = advance(w, 9).events.filter((e) => e.routine === '值班')
  assert.deepEqual(
    shifts.map((e) => [e.at, e.status]),
    [
      [2, 'failed'],
      [4, 'failed'],
      [6, 'success']
    ]
  )
  assert.equal(shifts[0].issues[0].source, '@start/榨油')
})
test('DSH schedules expose the last occurrence, its cause, next shift and accepted inventory', async () => {
  const app = await openWorld(':memory:')
  try {
    const { db } = app
    const { book, head } = dispatch(db, {
      session: 's',
      action: { op: 'create', name: '渡口', sample: 'tide' }
    })
    const read = (v, at) =>
      query(v, { type: 'routine', at }, db.registry).results.find((n) => n.title === '油坊早班')
    assert.equal(read(head, 0), undefined)
    assert.equal(read(head, 2).state, 'running')
    assert.equal(read(head, 4).state, 'interrupted')
    assert.match(read(head, 4).summary, /下次 T8/)
    const task = editTask(db, book, {
      task: '复工',
      base: 1,
      step: 0,
      objective: '等风停后复工',
      operations: [{ op: 'advance', to: 11 }],
      checks: [
        { kind: 'routine', id: '油坊早班', state: 'interrupted', at: 3 },
        { kind: 'routine', id: '油坊早班', state: 'running', at: 8 },
        { kind: 'routine', id: '油坊早班', state: 'completed' },
        { kind: 'fact', at: 11, key: '桐油', equals: 1 },
        { kind: 'fact', at: 11, key: '油籽', equals: 1 }
      ]
    })
    assert.equal(task.status, 'validated', JSON.stringify(task.validation))
    assert.equal(read(candidate(db, book, '复工'), 11).state, 'completed')
    assert.equal(db.head(book).through, 4)
    db.decide(submit(db, book, '复工', 1).request, true)
    assert.equal(read(db.head(book), 11).state, 'completed')
  } finally {
    await app.close()
  }
})
test('weather already present prevents a shift from starting without consuming stock', () => {
  const w = factory()
  w.actions[0].sets.风 = true
  const run = advance(w, 1)
  const missed = run.events.at(-1)
  assert.equal(missed.status, 'failed')
  assert.equal(missed.issues[0].kind, 'mismatch')
  assert.ok(missed.causes.includes('仓'))
  assert.equal(snapshot(run).get('籽').value, 2)
  assert.deepEqual(occupations(run.events, 1), [])
})
test('long-running schedules with different cadences are stable across a distant resume', () => {
  const w = {
    world: '港',
    branch: '主',
    domains: {},
    actions: [
      { id: '哨', actor: '青', at: 1, duration: 2, repeat: { every: 5 } },
      { id: '钟', at: 0, repeat: { every: 13 } }
    ]
  }
  const prefix = advance(w, 5001),
    run = advance(w, 10001)
  assert.equal(run.events.filter((e) => e.routine === '哨' && e.occupation).length, 2001)
  assert.deepEqual(advance(w, 10001, { from: prefix }), run)
})
