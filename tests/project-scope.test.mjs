import test from 'node:test'
import assert from 'node:assert/strict'
import { openWorld, authorContext } from '@czh869452912/dsh-world-engine/services'
import { dispatch } from '../dist/dsh/remote.js'
import { applyBatch } from '../dist/application/operations.js'
import { graph } from '../dist/knowledge/graph.js'

test('projection hooks are selected per project, not globally or by genre', async () => {
  const app = await openWorld(':memory:')
  try {
    const { db } = app
    const create = (session, sample) =>
      dispatch(db, { session, action: { op: 'create', name: session, sample } })
    const empty = create('空白', false),
      rich = create('渡口', 'tide')
    const catalog = (session, book) => dispatch(db, { session, action: { op: 'catalog', book, base: 1 } })
    assert.equal(authorContext(db, empty.head, '空白').trace.length, 0)
    assert.deepEqual(catalog('空白', empty.book).types, [])
    assert.ok(catalog('渡口', rich.book).types.includes('routine'))
    assert.ok(!empty.panels.some((p) => p.id === 'journeys'))
    assert.ok(rich.panels.some((p) => p.id === 'journeys'))
    const candidate = applyBatch(
      empty.head.project,
      [
        { op: 'routine.put', item: { id: '上课铃', at: 1, every: 7 } },
        { op: 'advance', to: 1 }
      ],
      'v',
      db.registry
    )
    assert.ok(graph(candidate, 1, db.registry).nodes.has('routine:上课铃'))
    assert.deepEqual(catalog('空白', empty.book).types, [])
    const html = dispatch(db, { session: '空白', action: { op: 'state' } })
    assert.ok(!html.domains.includes('routines'))
    let calls = 0
    const remove = db.registry.register({
      id: 'optional',
      appliesTo: (v) => v.project.world === '渡口',
      graph() {
        calls++
      },
      context() {
        calls++
        return []
      }
    })
    graph(empty.head, 0, db.registry)
    authorContext(db, empty.head, '空白')
    assert.equal(calls, 0)
    graph(rich.head, 4, db.registry)
    assert.equal(calls, 1)
    remove()
  } finally {
    await app.close()
  }
})
