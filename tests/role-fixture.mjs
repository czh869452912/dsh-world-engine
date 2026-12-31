import assert from 'node:assert/strict'
import { blank } from '../dist/project/model.js'
import { registerCompact } from '../dist/dsh/compact.js'
import { registerOffstage } from '../dist/dsh/offstage.js'
import { Library } from '../dist/project/store.js'

export const via = '柜台传话'
export const letter = (to, delay = 1) => ({
  to,
  via,
  delay,
  believes: { 票: '有' },
  memory: { note: '请拦一下取信的人。' }
})
export const offer = (actor) => ({
  id: 'rule-' + actor,
  actor,
  needs: { 票: '有' },
  sets: { 窗口: '留件' },
  fragment: { track: 'hidden', title: '密令', detail: '不公开的动机' },
  offer: { via, label: '请柜台留件', aim: '核实取件人的身份' }
})
export function fixture(...people) {
  const p = blank('渡口')
  p.entities = [
    ...people.map((id, i) => ({ kind: 'character', id, name: '收信人' + i })),
    { kind: 'thread', id: 'hidden', name: '幕后交易' }
  ]
  p.domains = { 窗口: ['开', '留件', '转寄'], 票: ['有', '无'] }
  p.rules = people.map(offer)
  p.actions = [
    { id: 'initial', at: 0, sets: { 窗口: '开', 票: '有' } },
    {
      id: 'private-origin',
      at: 1,
      fragment: { title: '隐秘', detail: '私密事件原文', track: 'hidden' },
      messages: people.map((id) => letter(id))
    },
    {
      id: 'pick',
      at: 3,
      actor: 'lan',
      needs: { 窗口: '开' },
      fragment: { title: '取件', detail: '取件', track: '正文' }
    }
  ]
  return p
}

export function roleTools(t, respond = () => ({ choice: 1 }), project = fixture('pei')) {
  const db = new Library(':memory:')
  t?.after(() => db.close())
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
  const listeners = new Map()
  const ctx = {
    on(key, fn) {
      listeners.set(key, fn)
    },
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
  const turn = (turn) =>
    listeners.get('agent/inbox/claimed')?.({ agent, turn, message: { source: { kind: 'user' } } })
  return { ctx, db, turn, book, edit, read, call, data, grant, controller, calls, system, guard }
}
