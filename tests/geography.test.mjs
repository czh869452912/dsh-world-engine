import test from 'node:test'
import assert from 'node:assert/strict'
import { openWorld, authorContext } from '@czh869452912/dsh-world-engine/services'
import { blank, scenario, evaluate } from '../dist/project/schema.js'
import { editTask, submit, candidate } from '../dist/application/tasks.js'
import { dispatch } from '../dist/dsh/remote.js'
import { forecast, observe } from '@czh869452912/dsh-world-engine/engine'
import { query } from '../dist/knowledge/query.js'

const item = { id: 'trip', actor: '沈澄', from: '港口', to: '灯塔', depart: 2, duration: 3 }
const task = {
  task: 't',
  base: 1,
  step: 0,
  objective: '抵达灯塔',
  checks: [{ kind: 'arrived', id: item.id }],
  operations: [
    { op: 'position.put', actor: item.actor, location: item.from },
    { op: 'journey.put', item },
    { op: 'advance', to: 3 }
  ]
}
test('travel composes with agent drafts, graph, forecast, prompt, review and remote panels', async () => {
  const a = await openWorld(':memory:'),
    { db } = a
  try {
    db.createBound('s', blank('港'))
    const book = db.bound('s')
    const r = editTask(db, book, task)
    assert.equal(r.status, 'blocked')
    assert.equal(r.validation.results[0].actual, '在途')
    assert.ok(r.changes.fields.includes('extensions'))
    const view = candidate(db, book, 't')
    assert.equal(forecast(scenario(view.project, db.registry), 3, 9).at, 5)
    assert.equal(query(view, { type: 'journey', at: 1 }, db.registry).results.length, 0)
    assert.equal(
      query(view, { from: 'character:沈澄', to: 'location:灯塔', depth: 2 }, db.registry).results[0].path
        .length,
      2
    )
    assert.equal(db.head(book).through, 0)
    const final = editTask(db, book, { task: 't', base: 1, step: 1, operations: [{ op: 'advance', to: 5 }] })
    assert.equal(final.status, 'validated')
    const sent = submit(db, book, 't', 2)
    db.decide(sent.request, true)
    const head = db.head(book)
    assert.match(authorContext(db, head, 's').text, /行程在途 0/)
    const state = dispatch(db, { session: 's', action: { op: 'state' } })
    const row = state.panels.find((p) => p.id === 'journeys').rows[0]
    assert.match(row.title, /已抵达/)
    assert.equal(row.event, 'geography:trip:arrive')
    assert.deepEqual(observe(head, '陌生人'), [])
    assert.equal(observe(head, item.actor).at(-1).beliefs['位置/沈澄'], '灯塔')
  } finally {
    await a.close()
  }
})
test('overlapping travel is invalid and starting elsewhere prevents arrival', async () => {
  const a = await openWorld(':memory:'),
    { db } = a
  try {
    db.createBound('s', blank('港'))
    const book = db.bound('s')
    assert.throws(
      () =>
        editTask(db, book, {
          ...task,
          operations: [...task.operations, { op: 'journey.put', item: { ...item, id: 'other' } }]
        }),
      /时间重叠/
    )
    const wrong = structuredClone(task)
    wrong.operations[0].location = '城门'
    wrong.operations[2].to = 6
    const r = editTask(db, book, wrong)
    assert.equal(r.validation.results[0].actual, '受阻')
    assert.equal(submit(db, book, 't', 1).status, 'blocked')
    assert.deepEqual(
      candidate(db, book, 't').events.map((e) => e.status),
      ['success', 'failed', 'expired']
    )
  } finally {
    await a.close()
  }
})
test('voyages compete for a real boat, debit stores, and delay on-site work through arrival', async () => {
  const app = await openWorld(':memory:')
  try {
    const { db } = app
    db.createBound('s', blank('雾港'))
    const book = db.bound('s')
    const journey = { ...item, uses: ['渡船'], consume: { 灯油: 2 } }
    const shared = [
      { op: 'position.put', actor: item.actor, location: item.from },
      { op: 'position.put', actor: '舟娘', location: item.from },
      { op: 'domain.set', key: '灯油', values: [0, 1, 2, 3] },
      { op: 'domain.set', key: '修灯', values: [true] },
      { op: 'event.put', item: { id: '仓库', at: 0, sets: { 灯油: 3 } } },
      { op: 'journey.put', item: { ...journey, id: 'guest', actor: '舟娘' } },
      { op: 'journey.put', item: { ...journey, priority: 1 } },
      {
        op: 'event.put',
        item: {
          id: '修灯',
          actor: item.actor,
          at: 3,
          duration: 2,
          needs: { '位置/沈澄': '灯塔' },
          consume: { 灯油: 1 },
          sets: { 修灯: true }
        }
      },
      { op: 'advance', to: 9 }
    ]
    const checks = [
      { kind: 'arrived', id: item.id },
      { kind: 'event', id: 'geography:guest:depart', status: 'failed' },
      { kind: 'occupied', actor: item.actor, resource: '渡船', busy: true, at: 5 },
      { kind: 'occupied', actor: item.actor, resource: '渡船', busy: false, at: 6 },
      { kind: 'fact', key: '位置/沈澄', equals: '在途', at: 3 },
      { kind: 'fact', key: '灯油', equals: 1, at: 4 },
      { kind: 'fact', key: '灯油', equals: 0, at: 6 },
      { kind: 'fact', key: '修灯', equals: true, at: 8 }
    ]
    const step = editTask(db, book, { ...task, operations: shared, checks })
    assert.equal(step.status, 'validated', JSON.stringify(step.validation))
    const v = candidate(db, book, 't')
    assert.equal(v.events.find((e) => e.id === '修灯').at, 8)
    const lookup = (at) => query(v, { type: 'occupation', at }, db.registry).results
    assert.equal(lookup(1).length, 0)
    assert.match(lookup(3)[0].summary, /渡船/)
    assert.match(lookup(6)[0].title, /修灯/)
    assert.equal(lookup(9).length, 0)
    assert.equal(
      v.events.find((e) => e.id === 'geography:guest:depart').issues[0].source,
      'geography:trip:depart'
    )
    assert.equal(db.head(book).through, 0)
  } finally {
    await app.close()
  }
})
test('legacy v1 routes keep their original simultaneous actor events until explicitly updated', () => {
  const p = blank('港')
  p.horizon = 5
  p.domains = { '位置/沈澄': ['港口', '在途', '灯塔'] }
  p.actions = [
    { id: '初始', at: 0, sets: { '位置/沈澄': '港口' } },
    { id: '回信', actor: item.actor, at: 3 }
  ]
  p.extensions = { geography: { version: '1', data: [item] } }
  const legacy = evaluate(p)
  assert.equal(legacy.events.find((e) => e.id === '回信').at, 3)
  assert.equal(
    legacy.events.some((e) => e.occupation),
    false
  )
  p.extensions.geography.data = [{ ...item, reserve: true }]
  assert.equal(evaluate(p).waiting.find((w) => w.id === '回信').issues[0].kind, 'busy')
})
