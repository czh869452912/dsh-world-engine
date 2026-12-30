import { Library } from '../dist/project/store.js'
import { registerGo } from '../dist/dsh/go/index.js'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { binding } from '../dist/dsh/binding.js'
import { registerCompact } from '../dist/dsh/compact.js'
import { checked } from './preflight-fixture.mjs'

const sdk = process.env.DSH_GO_ROOT
  ? await import(pathToFileURL(resolve(process.env.DSH_GO_ROOT, 'sdk/plugin-kit/lib/view-check.js')).href)
  : null

export const pixel = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAEElEQVR4AQEFAPr/AFVl0/8FLQKNKUboNgAAAABJRU5ErkJggg==',
  'base64'
)

// Run the shipped tools against a disposable library, without a model.
export function compactCalls(db, session, callId = 'go-submit') {
  const tools = new Map()
  registerCompact(
    { tools: { register: (t) => tools.set(t.name, t) } },
    db,
    (e) => binding(db, e.agent.session.id),
    true
  )
  const call = async (name, args = {}) => {
    const tool = tools.get(name)
    const output = await tool.execute(args, {
      name,
      signal: new AbortController().signal,
      agent: { session: { id: session } },
      callId: name === 'world_submit' ? callId : name
    })
    // The sketch prompt is intentionally plain text, other outputs are JSON.
    return args.sketch ? output : JSON.parse(output)
  }
  return { call, tools }
}

export async function manuscript(db, session, title, callId) {
  const { call, tools } = compactCalls(db, session, callId)
  const draft = await call('world_edit', {
    ...(title && { title }),
    objective: '记录领航员的身份',
    changes: [{ op: 'entity.put', kind: 'character', id: 'lin', name: '林岚', profile: { 身份: '领航员' } }]
  })
  assert.equal(draft.status, 'validated')
  const preview = await call('world_read', { draft: draft.draft })
  const result = await call(
    'world_submit',
    preview.preflight ? await checked(call, draft.draft) : { draft: draft.draft }
  )
  assert.equal(result.status, 'pending')
  return { ...result, call, tools }
}

export function controls(view) {
  return [view, ...(view.children ?? []).flatMap(controls), ...(view.items ?? [])]
}

// Go rewrites every editable value to a lookup on its data binding.
// Never use a literal value on a writable input as a test substitute.
export function bindInputs(view, data) {
  assert.ok(Buffer.byteLength(JSON.stringify(data ?? {})) <= 32768)
  const keys = new Set(Object.keys(data?.form ?? {}))
  for (const field of controls(view)) {
    if (field.type !== 'textField' || !field.bind) continue
    assert.match(field.bind, /^data\.form\.[\w-]+$/)
    assert.equal(field.value, undefined)
    const name = field.bind.slice('data.form.'.length)
    if (keys.delete(name)) field.value = data.form[name]
  }
  assert.deepEqual([...keys], [], 'Form feed must contain only current visible fields')
  return view
}

export function findAction(view, label, fields = {}) {
  const all = controls(view)
  for (const node of all) {
    if (node.type !== 'segmented' && node.type !== 'chips') continue
    const option = node.options.find((item) => item.label === label)
    if (option) return { action: node.onChange.id, value: { bind: node.bind, value: option.value } }
  }
  const target = all.find(
    (n) => ((n.label === label || n.title === label) && n.action) || n.submitLabel === label
  )
  assert.ok(
    target,
    'Missing ' +
      label +
      ' in ' +
      all
        .map((n) => n.label || n.title || n.submitLabel || n.text)
        .filter(Boolean)
        .join(' | ')
        .slice(0, 360)
  )
  const { id, args } = target.action ?? target.submit
  const values = Object.fromEntries(
    (target.children ?? [])
      .filter((x) => x.bind)
      .map((x) => [x.bind, fields[x.bind.split('_').at(-1)] ?? x.value ?? ''])
  )
  return { action: id, value: target.submit ? { ...args, values } : args }
}

export function fixture(t, features = [], overrides = {}, folder, components = []) {
  const db = new Library(':memory:')
  const allowed = new Set(['a', 'b', 'c'])
  const handlers = new Map()
  const save = (id, fn) => handlers.set(id, fn)
  const dispose = registerGo(
    {
      panel: save,
      canvas: save,
      dock: save,
      mention: save,
      on: save,
      strip: (id, f) => save(id + '-feed', f),
      fence: (id, f) => save(id + '-view', f),
      refresh() {},
      ...overrides
    },
    db,
    (scope) => (allowed.has(scope.sessionId) ? scope.sessionId : undefined),
    undefined,
    folder
  )
  t.after(() => {
    dispose()
    db.close()
  })
  const session = (sessionId = 'a') => {
    const scope = { sessionId }
    const view = (id = 'world') => {
      const tree = handlers.get(id).view(scope, { features, components })
      const raw = JSON.stringify(tree)
      let data
      const panel = id === 'world' || id === 'world-detail'
      if (panel) handlers.get(id).data(scope, (current) => (data = current))()
      if (sdk) {
        const { issues } = sdk.checkView(tree, { budget: 'panel', data: data ?? {} })
        assert.deepEqual(
          issues.filter((x) => x.kind !== 'note' || !x.message.includes('对比度')),
          [],
          tree.title
        )
      }
      assert.ok(Buffer.byteLength(raw) < (panel ? 32768 : 12288))
      assert.doesNotMatch(raw, /当前内容已变化/)
      return bindInputs(tree, data)
    }
    const invoke = (event) => handlers.get('world').actions[event.action](scope, event)
    const tap = (label, values) => invoke(findAction(view(), label, values))
    const fence = (content) => handlers.get('world-receipt-view')({ content }, scope)
    const text = () => JSON.stringify(view())
    return { scope, view, tap, invoke, fence, text }
  }
  return { db, allowed, session, handlers, dispose, ...session() }
}
