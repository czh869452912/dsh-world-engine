import { Library } from '../dist/project/store.js'
import { registerCompact } from '../dist/dsh/compact.js'
import { binding } from '../dist/dsh/binding.js'
import { checked } from './preflight-fixture.mjs'

export function authorTools(t, project, session = 'author', db = new Library(':memory:'), services = {}) {
  if (t) t.after(() => db.close())
  if (project) db.createBound(session, project)
  const tools = new Map()
  const listeners = new Map()
  const agent = { session: { id: session } }
  registerCompact(
    {
      tools: { register: (tool) => tools.set(tool.name, tool) },
      get: (name) => services[name],
      on: (name, listener) => listeners.set(name, listener)
    },
    db,
    (exec) => binding(db, exec.agent.session.id),
    true
  )
  let calls = 0
  const invoke = async (name, args = {}, callId = 'test-' + ++calls) =>
    JSON.parse(await tools.get(name).execute(args, { name, agent, callId }))
  const turn = (turn, source = { kind: 'user' }) =>
    listeners.get('agent/inbox/claimed')({ agent, turn, message: { source } })
  const read = (args) => invoke('world_read', args)
  const edit = (changes, args) => invoke('world_edit', { ...args, changes })
  const query = (args) => invoke('world_query', args)
  const simulate = (args) => invoke('world_simulate', args)
  const submit = async (draft) => {
    const report = await read({ draft })
    return invoke('world_submit', report.preflight ? await checked(invoke, draft) : { draft })
  }
  return { db, tools, book: db.bound(session), read, edit, query, simulate, submit, invoke, turn }
}
