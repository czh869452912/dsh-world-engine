import assert from 'node:assert/strict'
import test from 'node:test'
import { Library } from '../dist/project/store.js'
import { editTask } from '../dist/application/tasks.js'
import { fixture, roleTools as setup } from './role-fixture.mjs'
import { checked } from './preflight-fixture.mjs'
import { advanceTo } from '../scripts/fixture-progression.mjs'

test('one authorized advance, one draft step, one model question, zero canon writes or duplicate retries', async (t) => {
  const a = setup(t)
  a.grant()
  const args = { key: 'one', objective: '作者的秘密终点' }
  const r = await a.edit([advanceTo(3)], args)
  assert.equal(a.calls.length, 1)
  assert.equal(a.system.complete, true)
  const { spec } = a.calls[0]
  assert.equal(spec.agentPreset, 'world-offstage')
  assert.equal(spec.provider, 'spawn')
  assert.equal(spec.maxDepth, 1)
  assert.equal(spec.delivery, 'caller')
  assert.doesNotMatch(JSON.stringify(spec.prompt), /作者的秘密终点|不公开的动机|private-origin|hidden|窗口/)
  assert.equal(r.offstage.decisions.selected, 1)
  assert.equal(r.offstage.main[0].status, 'failed')
  assert.doesNotMatch(JSON.stringify(r.offstage), /pei|private-origin|不公开的动机/)
  assert.match(r.draft, /@1$/)
  assert.equal(a.db.currentRevision(a.book), 1)
  assert.deepEqual(
    a.data(r.draft).operations.map((o) => o.op),
    ['advance', 'goal.put']
  )
  assert.equal((await a.read(r.offstage.read)).rows.find((row) => row.kind === 'choice').state, 'selected')
  assert.equal((await a.edit([advanceTo(3)], args)).draft, r.draft)
  assert.deepEqual((await a.read({ draft: r.draft })).offstage, r.offstage)
  assert.match(a.guard({ agent: { session: { id: spec.childId } } }), /授权/)
  const next = await a.edit([advanceTo(4)], { draft: r.draft })
  assert.equal(next.offstage.decisions.selected, 1)
  assert.equal(next.status, 'validated')
  const argsForReview = next.preflight ? await checked(a.call, next.draft) : { draft: next.draft }
  const sent = await a.call('world_submit', argsForReview)
  assert.equal(sent.status, 'pending')
  assert.equal(a.db.head(a.book).through, 0)
  a.db.decide(sent.request, true)
  assert.equal(a.db.head(a.book).through, 4)
  assert.equal(a.db.head(a.book).events.find((e) => e.id === 'pick').status, 'failed')
  assert.equal(a.calls.length, 1)
})

test('defaults, old tasks, non-story modes, non-advancing writes and reads never spend a call', async (t) => {
  const a = setup(t)
  const r = await a.edit([advanceTo(1)])
  a.grant()
  const old = await a.edit([advanceTo(3)], { draft: r.draft })
  assert.equal(old.offstage.decisions, undefined)
  for (const mode of ['analysis', 'general', 'setting']) {
    a.db.setWritingMode('author', mode)
    await a.edit([advanceTo(3)])
  }
  a.db.setWritingMode('author', 'story')
  await a.edit([{ op: 'rule.put', item: fixture('pei').rules[0] }])
  await a.read({ offstage: true })
  await a.read(old.offstage.read)
  const first = await a.edit([advanceTo(1)])
  a.grant(false)
  await a.edit([advanceTo(3)], { draft: first.draft })
  assert.equal(a.calls.length, 0)
})

test('revoke, pause, concurrent edit and cancellation discard a late response without saving the proposed step', async (t) => {
  for (const mode of ['revoke', 'pause', 'edit', 'cancel']) {
    let task
    const a = setup(t, ({ grant, controller, db, book }) => {
      if (mode === 'revoke') grant(false)
      if (mode === 'pause') db.access.pause(book, task, true)
      if (mode === 'edit')
        editTask(db, book, { base: 1, task, step: 1, operations: [advanceTo(2)] }, true, 'author')
      if (mode === 'cancel') controller.abort()
      return { choice: 1 }
    })
    a.grant()
    const r = await a.edit([advanceTo(1)])
    task = r.draft.split('@')[0]
    await assert.rejects(a.edit([advanceTo(3)], { draft: r.draft }))
    assert.equal(a.calls.length, 1)
    assert.equal(a.calls[0].disposed, true)
    assert.equal(a.db.taskState(a.book, task).step, mode === 'edit' ? 2 : 1)
    assert.equal(JSON.parse(a.db.task(a.book, task).payload).project.goals.length, 0)
    assert.equal(a.db.currentRevision(a.book), 1)
  }
})

test('a resumed child, unauthorized tools, unsolicited output and failed service cannot write or leak', async (t) => {
  for (const respond of [
    ({ send }) => {
      send({ kind: 'user' })
      return { choice: 1 }
    },
    ({ use }) => {
      use({}, 'world_edit')
      return { choice: 1 }
    },
    () => ({ raw: { stopReason: 'completed', structured: { choice: 1 } } }),
    () => ({ choice: 1, injected: '不能转给作者' }),
    () => {
      throw Error('不能转给作者')
    }
  ]) {
    const a = setup(t, respond)
    a.grant()
    const r = await a.edit([advanceTo(3)])
    assert.equal(r.offstage.decisions.unavailable, 1)
    assert.equal(r.offstage.autonomous, 0)
    assert.doesNotMatch(JSON.stringify([r, a.data(r.draft)]), /不能转给作者/)
  }
})

test('invalid input fails before delegation and a pending question holds no transaction', async (t) => {
  let release, started
  const signal = new Promise((resolve) => {
    started = resolve
  })
  const a = setup(t, () => {
    started()
    return new Promise((resolve) => {
      release = resolve
    })
  })
  a.grant()
  await assert.rejects(a.edit([advanceTo(3), { op: 'missing' }]))
  assert.equal(a.calls.length, 0)
  const pending = a.edit([advanceTo(3)], { key: 'in-flight' })
  await signal
  assert.equal((await a.read({ offstage: true })).to, 0)
  await assert.rejects(a.edit([advanceTo(3)], { key: 'in-flight' }), /等待/)
  release({ choice: 0 })
  const r = await pending
  assert.equal(r.offstage.decisions.waiting, 1)
  assert.equal(a.calls.length, 1)
})

test(
  'cancellation releases an unresolved activation even if a provider publishes it late',
  { timeout: 3000 },
  async (t) => {
    for (const late of [true, false]) {
      const started = Promise.withResolvers()
      const release = Promise.withResolvers()
      const a = setup(t)
      a.grant()
      const first = await a.edit([advanceTo(1)])
      let disposed = 0
      a.ctx.subagents.startActivation = async (spec) => {
        started.resolve()
        if (late) await release.promise
        return {
          childId: spec.childId,
          result: new Promise(() => {}),
          async dispose() {
            disposed++
          }
        }
      }
      const pending = a.edit([advanceTo(3)], { draft: first.draft })
      await started.promise
      await new Promise((resolve) => setImmediate(resolve))
      a.controller.abort()
      await assert.rejects(pending)
      release.resolve()
      await new Promise((resolve) => setImmediate(resolve))
      assert.equal(disposed, 1)
      assert.equal(a.db.taskState(a.book, first.draft.split('@')[0]).step, 1)
    }
  }
)

test('an edited letter invalidates a waiting response without leaking the stored proof or spending twice', async (t) => {
  const a = setup(t, () => ({ choice: 0 }))
  a.grant()
  const r = await a.edit([advanceTo(3)])
  const item = fixture('pei').actions[1]
  item.messages[0].memory.note = '别留了。'
  const n = await a.edit([{ op: 'event.put', item }], { draft: r.draft })
  const check = await a.read(n.offstage.read)
  assert.equal(check.decisions.invalidated, 1)
  assert.equal(check.decisions.waiting, 0)
  assert.equal(check.rows.find((row) => row.kind === 'choice').basis, undefined)
  assert.equal(a.calls.length, 1)
})

test('project transfer retains operations and choice history but strips live and frozen delegation permission', async (t) => {
  const a = setup(t)
  a.grant()
  const r = await a.edit([advanceTo(3)])
  const { file } = a.db.exportProject('author', a.book, a.db.head(a.book).request)
  const copy = new Library(':memory:')
  t.after(() => copy.close())
  const book = copy.importProject('new', file, '另一处渡口')
  const data = JSON.parse(copy.task(book, r.draft.split('@')[0]).payload)
  assert.equal(copy.authorSettings('new', book).offstage, undefined)
  assert.equal(data.settings.offstage, undefined)
  assert.equal(data.roles.rows[0].state, 'selected')
  assert.deepEqual(data.project.goals, a.data(r.draft).project.goals)
  assert.deepEqual(data.operations, a.data(r.draft).operations)
  assert.equal(JSON.stringify(data).includes(a.calls[0].spec.childId), false)
})

test('automatic progression also delegates an eligible decision in the same saved step', async (t) => {
  const a = setup(t)
  a.grant()
  a.db.setWritingMode('author', 'auto')
  const r = await a.edit([advanceTo(3)], { milestones: ['她去取信'] })
  assert.equal(r.offstage.decisions.selected, 1)
  assert.equal(r.validation.journey.done, 0)
  assert.equal(r.status, 'blocked')
  assert.equal(a.calls.length, 1)
})

test('waiting or failing is distinct from an overlooked letter, and revised rules invalidate old choices', async (t) => {
  const waiting = setup(t, () => ({ choice: 0 }))
  waiting.grant()
  const w = await waiting.edit([advanceTo(3)])
  assert.equal(w.offstage.open, 0)
  const p = fixture('pei')
  p.actions[0].sets.票 = '无'
  const a = setup(t, () => ({ choice: 1 }), p)
  a.grant()
  const r = await a.edit([advanceTo(3)])
  assert.equal(r.offstage.open, 0)
  const inspect = await a.read(r.offstage.read)
  assert.ok(inspect.rows.some((row) => row.kind === 'mail' && row.state === 'attempted'))
  p.rules[0].offer.label = '改主意'
  const revised = await a.edit([{ op: 'rule.put', item: p.rules[0] }], { draft: r.draft })
  assert.equal(revised.offstage.decisions.selected, 0)
  assert.equal(revised.offstage.decisions.invalidated, 1)
  assert.equal(revised.status, 'blocked')
  assert.equal(a.calls.length, 1)
})
