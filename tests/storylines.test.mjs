import test from 'node:test'
import assert from 'node:assert/strict'
import { openWorld } from '@czh869452912/dsh-world-engine/services'
import { dispatch } from '../dist/dsh/remote.js'
import { editTask, submit, candidate } from '../dist/application/tasks.js'
import { query } from '../dist/knowledge/query.js'
import { explain, mind } from '@czh869452912/dsh-world-engine/engine'
test('changing only a later report changes trust and who pilots the boat, without rewriting canon', async () => {
  const app = await openWorld(':memory:'),
    { db } = app
  try {
    const initial = dispatch(db, { session: 's', action: { op: 'create', sample: 'tide', name: '渡口' } })
    const book = initial.book
    const panel = (state, id) => state.panels.find((t) => t.id === id).rows
    assert.ok(panel(initial, 'storylines').some((r) => r.title === '渡口 · 阶段 1/1'))
    assert.ok(panel(initial, 'society').some((r) => r.title === '渡船会 · 已送达'))
    for (const [task, value, score, rule] of [
      ['原稿', '落', -30, '亲自引航'],
      ['改稿', '涨', 30, '委托罗岚']
    ]) {
      const gauge = structuredClone(initial.head.project.actions.find((a) => a.id === 'gauge'))
      gauge.messages[0].believes.潮位 = value
      const step = editTask(db, book, {
        task,
        base: 1,
        step: 0,
        objective: '决定引航人',
        operations: [
          { op: 'event.put', item: gauge },
          { op: 'advance', to: 7 }
        ],
        checks: [
          { kind: 'milestone', id: '保住渡口', stage: 2 },
          { kind: 'trust', actor: '沈澄', person: '罗岚', min: score, max: score }
        ]
      })
      assert.equal(step.status, 'validated')
      const draft = candidate(db, book, task)
      const end = draft.events.at(-1)
      assert.equal(end.decision.rule, rule)
      assert.ok(explain(draft, end.id).some((e) => e.id === 'tide'))
      assert.ok(explain(draft, end.id).some((e) => e.id === 'gauge'))
      assert.equal(query(draft, { type: 'motive' }).results[0].state, 'satisfied')
      assert.equal(query(draft, { type: 'motive', at: 2 }).results[0].state, 'dormant')
      assert.equal(mind(draft, '陆七').beliefs.潮位, undefined)
      assert.equal(db.head(book).through, 4)
    }
    const request = submit(db, book, '原稿', 1).request
    const accepted = dispatch(db, { session: 's', action: { op: 'decide', book, request, approve: true } })
    assert.ok(panel(accepted, 'storylines').some((r) => r.detail.includes('亲自引航')))
    assert.ok(panel(accepted, 'society').some((r) => r.title.includes('-30')))
  } finally {
    await app.close()
  }
})
test('a receipt from the dock changes the medicine route without granting tide knowledge', async () => {
  const app = await openWorld(':memory:')
  try {
    const { db } = app
    const { book, head } = dispatch(db, {
      session: 's',
      action: { op: 'create', sample: 'tide', name: '渡口' }
    })
    const end = head.events.find((e) => e.decision?.pursuit?.changedFrom)
    assert.equal(end.decision.rule, '亲自绕行北汊')
    assert.ok(explain(head, end.id).some((e) => e.decision?.rule === '核查名册'))
    const drive = (at) => query(head, { type: 'drive', at }, db.registry).results[0]
    assert.match(drive(2).summary, /托周掌柜送药/)
    assert.doesNotMatch(drive(2).summary, /改道/)
    assert.match(drive(4).summary, /改道/)
    const check = structuredClone(head.project.rules.find((r) => r.id === '核查名册'))
    check.messages[0].delay = 2
    const report = editTask(db, book, {
      task: '回单晚到',
      step: 0,
      base: 1,
      objective: '延迟回单',
      operations: [{ op: 'rule.put', item: check }],
      checks: [{ kind: 'drive', id: '送药上岛', stage: 2, state: 'satisfied' }]
    })
    assert.equal(report.status, 'validated')
    const draft = candidate(db, book, '回单晚到')
    assert.equal(draft.events.at(-1).decision.rule, '托周掌柜送药')
    assert.equal(mind(draft, '陆七').beliefs.潮位, undefined)
    assert.equal(db.head(book).events.at(-1).decision.rule, '亲自绕行北汊')
  } finally {
    await app.close()
  }
})
