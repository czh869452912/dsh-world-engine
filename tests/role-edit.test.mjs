import assert from 'node:assert/strict'
import test from 'node:test'
import { registerCompact } from '../dist/dsh/compact.js'
import { registerOffstage } from '../dist/dsh/offstage.js'
import { Library } from '../dist/project/store.js'
import { editTask } from '../dist/application/tasks.js'
import { fixture } from './role-fixture.mjs'
import { checked } from './preflight-fixture.mjs'
import { advanceTo } from '../scripts/fixture-progression.mjs'

function setup(t, respond = () => ({ choice: 1 }), project = fixture('pei')) {
  const db = new Library(':memory:')
  t.after(() => db.close())
  const session = 'author'
  db.createBound(session, project)
  const book = db.bound(session)
  db.setWritingMode(session, 'story')
  const grant = (offstage = true) =>
    db.setAuthorSettings(session, book, 1, { follow: false, perspective: 'external', offstage })
  const agent = { session: { id: session }, model: { current: () => ({ provider: 'fixture' }) } }
  const tools = new Map()
  const controller = new AbortController()
  const calls = []
  let claim, guard, system
  registerOffstage(
    {
      on: (_, fn) => (claim = fn),
      tools: {
        setRoot(root) {
          const names = [
            'structured_output',
            'world_read',
            'world_edit',
            'world_lookup',
            'spawn',
            'cua_run_code'
          ]
          root.include({ get: (name) => ({ name }), getAll: () => names.map((name) => ({ name })) })
          assert.deepEqual(
            root.getAll().map((t) => t.name),
            ['structured_output']
          )
          for (const name of names.slice(1)) assert.equal(root.get(name), undefined)
        },
        guard: (fn) => (guard = fn)
      },
      systemPrompt: { section: (s) => (system = s), suppressRuntimeContext() {} }
    },
    db
  )
  const ctx = {
    on() {},
    effect() {},
    inject(_, fn) {
      fn(this)
    },
    tools: {
      register(tool) {
        tools.set(tool.name, tool)
      }
    },
    subagents: {
      resolveMaxDepth: () => 2,
      async startActivation(spec) {
        const child = { session: { id: spec.childId } }
        const entry = { spec, disposed: false }
        calls.push(entry)
        const source = { kind: 'agent-message', senderSessionId: session }
        const send = (from = source) => claim({ agent: child, message: { source: from } })
        send()
        const use = (args, name = 'structured_output') =>
          guard({
            name,
            arguments: args,
            agent: child,
            signal: spec.signal
          })
        const result = (async () => {
          const data = await respond({ spec, send, use, db, book, grant, controller })
          if (data?.raw) return data.raw
          const denial = use(data)
          if (denial) throw Error(denial)
          return { stopReason: 'completed', structured: data }
        })()
        return {
          childId: spec.childId,
          result,
          async dispose() {
            entry.disposed = true
          }
        }
      }
    }
  }
  registerCompact(ctx, db, () => book, true)
  const call = async (name, args) =>
    JSON.parse(
      await tools.get(name).execute(args, {
        agent,
        name,
        callId: name + '-1',
        signal: controller.signal
      })
    )
  const edit = (changes, args = {}) => call('world_edit', { ...args, changes })
  const read = (args) => call('world_read', args)
  const data = (draft) => {
    const [task, step] = draft.split('@')
    return JSON.parse(db.task(book, task, +step).payload)
  }
  return { ctx, db, book, edit, read, call, data, grant, controller, calls, system, guard }
}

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
