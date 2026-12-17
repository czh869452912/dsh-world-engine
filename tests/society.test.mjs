import test from 'node:test'
import assert from 'node:assert/strict'
import { openWorld } from '@czh869452912/dsh-world-engine/services'
import { observe, mind } from '@czh869452912/dsh-world-engine/engine'
import { blank } from '../dist/project/schema.js'
import { editTask, submit, candidate } from '../dist/application/tasks.js'
import { dispatch } from '../dist/dsh/remote.js'
import { query } from '../dist/knowledge/query.js'
import { applyBatch } from '../dist/application/operations.js'
const setup = [
  { op: 'domain.set', key: '潮', values: ['涨', '退'] },
  {
    op: 'event.put',
    item: { id: '报', at: 0, messages: [{ to: '甲', via: '听潮', believes: { 潮: '涨' } }] }
  },
  {
    op: 'faction.put',
    item: {
      id: '渡船会',
      purpose: '护送渡客',
      members: [
        { actor: '甲', role: '探子' },
        { actor: '乙', role: '船工', at: 3, until: 4 },
        { actor: '丙', role: '掌柜' }
      ]
    }
  },
  {
    op: 'dispatch.put',
    item: {
      id: '潮讯',
      actor: '甲',
      role: '船工',
      faction: '渡船会',
      via: '听潮',
      channel: '哨声',
      key: '潮',
      delay: 2,
      at: 1,
      until: 6
    }
  },
  {
    op: 'verify.put',
    item: { id: '核对', actor: '乙', report: '潮讯', via: '实测', reward: 10, penalty: 30, at: 1, until: 8 }
  },
  {
    op: 'event.put',
    item: { id: '实测', at: 6, messages: [{ to: '乙', via: '实测', believes: { 潮: '退' } }] }
  }
]
test('duty windows gate distribution, receipt and trust evidence survive agent review', async () => {
  const a = await openWorld(':memory:'),
    { db } = a
  try {
    db.createBound('s', blank('港'))
    const b = db.bound('s')
    const step = editTask(db, b, {
      task: 't',
      objective: '核对',
      base: 1,
      step: 0,
      operations: [...setup, { op: 'advance', to: 4 }],
      checks: [
        { kind: 'delivered', report: '潮讯', actor: '乙' },
        { kind: 'trust', actor: '乙', person: '甲', min: -30, max: -30 }
      ]
    })
    assert.equal(step.status, 'blocked')
    const view = candidate(db, b, 't')
    assert.equal(query(view, { type: 'dispatch' }).results[0].state, '传递中')
    assert.deepEqual(observe(view, '乙'), [])
    assert.equal(
      editTask(db, b, { task: 't', step: 1, base: 1, operations: [{ op: 'advance', to: 9 }] }).status,
      'validated'
    )
    db.decide(submit(db, b, 't', 2).request, true)
    const head = db.head(b)
    assert.equal(mind(head, '乙', 5).beliefs.潮, '涨')
    assert.deepEqual(observe(head, '丙'), [])
    assert.equal(query(head, { type: 'trust', at: 6 }).results.length, 0)
    assert.equal(query(head, { type: 'trust', from: 'character:乙' }).results[0].summary, '-30')
    const panels = dispatch(db, { session: 's', action: { op: 'state' } }).panels
    assert.ok(panels.find((p) => p.id === 'society').rows.some((r) => r.title.includes('-30')))
  } finally {
    await a.close()
  }
})
test('invalid duties, missing evidence and expired dispatch never create trust', () => {
  const ops = structuredClone(setup)
  ops[3].item.role = '无'
  assert.throws(() => applyBatch(blank('港'), ops, 'v'), /收件人/)
  const view = applyBatch(
    blank('港'),
    [...setup.filter((o) => o.item?.id !== '报'), { op: 'advance', to: 10 }],
    'v'
  )
  assert.deepEqual(mind(view, '乙').trust, [])
  assert.equal(query(view, { type: 'dispatch' }).results[0].state, '已过期')
})
