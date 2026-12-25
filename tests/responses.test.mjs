import { checkedTask } from './preflight-fixture.mjs'
import { highlights } from '../dist/plugins/responses.js'
import { query } from '../dist/knowledge/query.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import { campus } from '../dist/sample/campus.js'
import { evaluate } from '../dist/project/schema.js'
import { validate } from '../dist/application/operations.js'
import { editTask, submit } from '../dist/application/tasks.js'
import { openWorld } from '@czh869452912/dsh-world-engine/services'
import { mind } from '@czh869452912/dsh-world-engine/engine'

const response = {
  source: 'clarify',
  via: '夏禾的语音',
  delivered: 4,
  reason: '想拿回纸条，又怕当众承认误会'
}
const action = { id: 'borrow', actor: '小满', at: 5, response, expects: { 邀约对象: '小满' } }
test('response is bound to a prior event, recipient, channel and delivery tick; reasons remain author-only', () => {
  const project = campus('文化祭')
  const run = (item, horizon = 5) => evaluate({ ...project, horizon, actions: [...project.actions, item] })
  const v = run(action)
  assert.deepEqual(v.events.at(-1).informedBy, ['clarify'])
  assert.doesNotMatch(JSON.stringify(mind(v, '夏禾')), /当众承认/)
  for (const invalid of [
    { ...action, at: 3 },
    { ...action, actor: '林澈' },
    { ...action, response: { ...response, via: '纸条背面' } },
    { ...action, response: { ...response, delivered: 2 } }
  ]) {
    const view = run(invalid, invalid.at)
    assert.equal(validate(view, []).ok, false)
    assert.ok(view.waiting.find((w) => w.id === 'borrow').issues.some((i) => i.source === 'clarify'))
  }
  assert.equal(
    validate(
      run(
        {
          ...action,
          at: 1,
          expects: undefined,
          response: { ...response, source: 'fold', via: '纸条背面', delivered: 1 }
        },
        1
      ),
      []
    ).ok,
    false
  )
})
test('blocked drafts can repair the response; approval rechecks the basis independently', async () => {
  const app = await openWorld(':memory:')
  try {
    const { db } = app
    db.createBound('s', campus('会场'))
    const book = db.bound('s')
    const invalid = { ...action, actor: '林澈' }
    const blocked = editTask(
      db,
      book,
      {
        task: '试探',
        step: 0,
        base: 1,
        objective: '取回纸条',
        operations: [
          { op: 'event.put', item: invalid },
          { op: 'advance', to: 5 }
        ]
      },
      true
    )
    assert.equal(blocked.status, 'blocked')
    assert.equal(blocked.validation.responses[0].id, 'borrow')
    assert.equal(submit(db, book, '试探', 1).status, 'blocked')
    const p = campus('会场')
    p.actions.push(invalid)
    p.horizon = 5
    const raw = db.propose(book, 1, '错用他人消息', p)
    assert.throws(() => db.decide(raw.request, true), /人物回应/)
    const fixed = editTask(
      db,
      book,
      { task: '试探', step: 1, base: 1, operations: [{ op: 'event.put', item: action }] },
      true
    )
    assert.equal(fixed.status, 'validated')
    const sent = submit(db, book, '试探', 2, undefined, checkedTask(db, book, '试探', 2))
    assert.equal(db.head(book).through, 3)
    db.decide(sent.request, true)
    assert.equal(db.head(book).events.at(-1).response.reason, response.reason)
  } finally {
    await app.close()
  }
})
test('the late message opens a lead, the early branch and a grounded reply do not', () => {
  const p = campus('夜'),
    v = evaluate({ ...p, horizon: 4 })
  const leads = (highlight) => highlights(highlight.events, highlight.through)
  assert.equal(
    highlights(v.events, 3).some((s) => s.basis.source === 'clarify'),
    false
  )
  assert.equal(leads(v)[0].last.event, 'pass')
  assert.match(leads(v)[0].summary, /夏禾 → 小满/)
  const answered = evaluate({ ...p, horizon: 5, actions: [...p.actions, action] })
  assert.equal(leads(answered).length, 0)
  const linked = query(answered, { type: 'signal', state: 'answered' }).results
  assert.equal(linked.length, 1)
  assert.ok(query(answered, { from: linked[0].ref, to: 'event:borrow' }).results.length)
  assert.equal(query(answered, { type: 'signal', state: 'answered', at: 4 }).results.length, 0)
  p.actions[2].messages[0].delay = 1
  const early = evaluate(p)
  assert.equal(early.events.at(-1).id, 'date')
  assert.equal(leads(early).length, 0)
})
test('author highlights stay bounded and distinguish disagreement from a correction', () => {
  const p = campus('台')
  p.actions[2].messages[0].delay = 0
  for (let i = 0; i < 10; i++)
    p.actions[1].messages.push({ to: '学生' + i, via: '传话', memory: { note: '有张纸条' } })
  const rows = highlights(evaluate(p).events, 1)
  assert.equal(rows.length, 3)
  assert.match(rows[0].summary, /同时收到不同说法/)
})
test('a reply cannot survive a branch where the note was never passed on', () => {
  const p = campus('改写')
  p.horizon = 5
  p.actions.push({ ...action, after: ['pass'] })
  assert.equal(validate(evaluate(p), []).ok, true)
  p.actions[2].messages[0].delay = 1
  const early = evaluate(p)
  assert.ok(early.events.some((e) => e.id === 'date'))
  assert.equal(validate(early, []).ok, false)
  p.actions.at(-1).response = { ...response, delivered: 2 }
  assert.equal(validate(evaluate(p), []).ok, false)
})
test('same-channel simultaneous memories require a unique receipt and stay individually queryable', () => {
  const p = campus('两条语音')
  p.actions[2].messages.push({ to: '小满', via: response.via, delay: 3, memory: { note: '钟楼在修缮' } })
  p.horizon = 5
  p.actions.push(action)
  assert.equal(validate(evaluate(p), []).ok, false)
  const lead = highlights(evaluate(p).events, 4)[0]
  assert.equal(lead.basis.index, 0)
  p.actions[p.actions.length - 1] = { ...action, response: { ...lead.basis, reason: response.reason } }
  const view = evaluate(p)
  assert.equal(validate(view, []).ok, true)
  assert.equal(query(view, { type: 'signal', state: 'answered' }).results.length, 1)
  assert.match(JSON.stringify(query(view, { type: 'signal', state: 'open' }).results), /钟楼在修缮/)
})
