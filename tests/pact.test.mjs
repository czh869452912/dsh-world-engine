import test from 'node:test'
import assert from 'node:assert/strict'
import { openWorld, authorContext } from '@czh869452912/dsh-world-engine/services'
import { dispatch } from '../dist/dsh/remote.js'
import { editTask, submit, candidate } from '../dist/application/tasks.js'
import { query } from '../dist/knowledge/query.js'
import { snapshot, mind } from '@czh869452912/dsh-world-engine/engine'
test('a rescue displaces treaty settlement, writing resolves only the selected turn and trust changes on delivery', async () => {
  const a = await openWorld(':memory:'),
    { db } = a
  try {
    const { book, head } = dispatch(db, {
      session: 's',
      action: { op: 'create', name: '雾港', sample: 'pact' }
    })
    const active = (view) => query(view, { type: 'opportunity', state: 'open' }, db.registry).results
    const rescue = head.events.at(-1)
    assert.equal(rescue.goal, 'agency:先救滩头')
    assert.equal(active(head).length, 3)
    assert.match(authorContext(db, head, 's').text, /转折 3/)
    const report = editTask(db, book, {
      task: '转折',
      step: 0,
      base: 1,
      objective: '写救援并试演同盟',
      operations: [
        { op: 'passage.write', id: '救援', event: rescue.id, text: '沈澄解开筏绳。', chapter: '雾港' },
        { op: 'advance', to: 8 }
      ],
      checks: [
        { kind: 'drive', id: '先救滩头', state: 'satisfied' },
        { kind: 'deal', id: '雾港同盟', state: 'broken' }
      ]
    })
    assert.equal(report.status, 'validated')
    const v = candidate(db, book, '转折')
    assert.ok(!active(v).some((n) => n.ref === 'opportunity:' + rescue.id))
    assert.equal(query(v, { type: 'opportunity', state: 'used' }).results.length, 1)
    assert.equal(snapshot(v, 5).get('持有/快艇').value, 'faction:渡船会')
    assert.equal(snapshot(v, 6).get('持有/快艇').value, 'faction:观潮局')
    assert.equal(snapshot(v).get('同盟/雾港同盟').value, false)
    assert.equal(mind(v, '罗岚').beliefs['同盟/雾港同盟'], true)
    assert.equal(db.head(book).through, 5)
    db.decide(submit(db, book, '转折', 1).request, true)
    assert.equal(db.head(book).through, 8)
  } finally {
    await a.close()
  }
})
