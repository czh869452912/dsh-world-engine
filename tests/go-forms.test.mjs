import test from 'node:test'
import assert from 'node:assert/strict'
import { blank } from '../dist/project/schema.js'
import { fixture, bindInputs, controls, findAction } from './go-fixture.mjs'

function editing(t) {
  const api = fixture(t)
  const { db, tap } = api
  const p = blank('渡口')
  p.entities = [
    { id: 'a', kind: 'character', name: '沈澄', summary: '守夜人 🌙' },
    { id: 'b', kind: 'character', name: '陆七', summary: '此处不应出现' }
  ]
  db.createBound('a', p)
  tap('档案与关系')
  tap('沈澄')
  tap('修改档案')
  return { ...api, panel: api.handlers.get('world') }
}

test('Go prefills only the visible bound fields on first read, page changes and live re-subscription', async (t) => {
  const { panel, scope, invoke } = editing(t)
  const initial = await panel.view(scope)
  const fields = controls(initial).filter((n) => n.bind)
  assert.equal(fields.length, 2)
  assert.ok(fields.every((n) => !Object.hasOwn(n, 'value')))
  const messages = []
  const stop = panel.data(scope, (data) => messages.push(data))
  t.after(stop)
  const defaults = Object.fromEntries(fields.map((v, i) => [v.bind.slice(10), ['沈澄', '守夜人 🌙'][i]]))
  assert.deepEqual(messages, [{ form: defaults }])
  const form = bindInputs(initial, messages.at(-1))
  assert.match(invoke(findAction(form, '提交待审稿')).toast, /请填写/)
  await panel.view(scope)
  assert.equal(messages.length, 1, 'unchanged renders must not reset phone edits')
  invoke(findAction(form, '返回'))
  const detail = await panel.view(scope)
  assert.deepEqual(messages.at(-1), {})
  invoke(findAction(detail, '修改档案'))
  const next = await panel.view(scope)
  const fresh = messages.at(-1)
  assert.deepEqual(Object.values(fresh.form), ['沈澄', '守夜人 🌙'])
  assert.ok(Object.keys(fresh.form).every((k) => !(k in defaults)))
  const newData = []
  panel.data(scope, (data) => newData.push(data))()
  assert.deepEqual(newData, [fresh])
  assert.match(invoke(findAction(form, '提交待审稿')).toast, /更新/)
  const edited = findAction(bindInputs(next, fresh), '提交待审稿', { name: '沈清' })
  assert.match(invoke(edited).toast, /待审/)
  await panel.view(scope)
  assert.deepEqual(messages.at(-1), {})
})

test('Go never shares form defaults across sessions, changed lines or withdrawn author access', async (t) => {
  const { db, scope, allowed, panel } = editing(t)
  const book = db.bound('a')
  db.bind('b', book)
  const other = []
  t.after(panel.data({ sessionId: 'b' }, (data) => other.push(data)))
  let visible
  t.after(
    panel.data(scope, (data) => {
      visible = data
    })
  )
  await panel.view(scope)
  assert.deepEqual(Object.values(visible.form), ['沈澄', '守夜人 🌙'])
  assert.deepEqual(other, [{}])
  const head = db.head(book)
  const [line] = db.publishLines('a', book, [
    {
      name: '支线',
      project: head.project,
      origin: { kind: 'fork', parents: [head.request] }
    }
  ])
  db.switchLine('a', book, line)
  panel.data(scope, (d) => assert.deepEqual(d, {}))()
  let tree = await panel.view(scope)
  assert.deepEqual(visible, {})
  for (const label of ['档案与关系', '沈澄', '修改档案']) {
    const action = findAction(tree, label)
    panel.actions.run(scope, action)
    tree = await panel.view(scope)
  }
  assert.match(JSON.stringify(visible), /沈澄/)
  allowed.delete('a')
  assert.doesNotMatch(JSON.stringify(await panel.view(scope)), /沈澄|守夜人/)
  assert.deepEqual(visible, {})
  assert.deepEqual(other, [{}])
})
