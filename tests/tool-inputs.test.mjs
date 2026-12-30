import assert from 'node:assert/strict'
import test from 'node:test'
import { normalizeRecords } from '../dist/dsh/authoring.js'
import { sourceDomain } from '../dist/dsh/sources.js'
import { blank } from '../dist/project/schema.js'
import { authorTools } from './world-tools-fixture.mjs'
import { fileURLToPath } from 'node:url'

test('initial definitions stay small without weakening the full contract or accepting a mistyped draft', async (t) => {
  const a = authorTools(t)
  const definitions = Array.from(a.tools.values(), ({ name, description, parameters }) => ({
    name,
    description,
    parameters
  }))
  const chars = definitions.reduce((n, d) => n + JSON.stringify(d).length, 0)
  assert.ok(chars <= 5400, 'initial author schemas: ' + chars)
  const guides = await a.read({ capabilities: [...a.tools.keys(), 'entity.put'] })
  assert.equal(guides.at(-1).inputs[0].op, 'entity.put')
  for (const { name, parameters } of definitions) {
    const guide = guides.find((g) => g.id === name)
    const full = guide.parameters
    assert.deepEqual(parameters.required, full.required)
    for (const field of Object.keys(parameters.properties))
      assert.equal(parameters.properties[field].type, full.properties[field].type)
    for (const key of full.required ?? []) assert.ok(Object.hasOwn(parameters.properties, key))
    for (const [key, value] of Object.entries(full.properties)) {
      if (Object.hasOwn(parameters.properties, key)) continue
      assert.equal(parameters.additionalProperties, true)
      const invalid = value.type === 'string' ? 1 : 'wrong'
      const base = name === 'world_edit' ? { changes: [] } : name === 'world_simulate' ? { until: 1 } : {}
      await assert.rejects(
        a.invoke(name, { ...base, [key]: invalid }),
        (e) => e.code === 'INVALID_ARGS' && e.message.includes(key)
      )
    }
  }
  const change = { op: 'entity.put', kind: 'character', name: '林岚' }
  await assert.rejects(a.edit([change], { drfat: 'other@1' }), /drfat.*world_edit/)
  assert.equal(a.db.bound('author'), undefined)
  const original = await a.edit([change])
  const fork = await a.edit([], { fromDraft: original.draft, objective: '核对原稿' })
  assert.notEqual(fork.draft, original.draft)
  assert.equal((await a.read({ draft: fork.draft, unlinked: true })).total, 1)
})

test('every advertised operation and check has targeted help validated by its registered parser', async (t) => {
  const a = authorTools(t)
  const { registry } = a.db
  registry.register(
    sourceDomain(JSON.stringify({ example: fileURLToPath(new URL('../LICENSE', import.meta.url)) }))
  )
  const catalog = await a.read({ capabilities: [] })
  const commands = catalog.flatMap((d) => d.commands)
  const checks = catalog.flatMap((d) => d.checks)
  assert.ok(commands.length >= 49)
  assert.ok(checks.length >= 23)
  for (const op of [...commands, 'remove']) {
    const [help] = await a.read({ capabilities: [op] })
    const input = help.inputs?.find((row) => row.op === op)
    assert.ok(input?.example, op)
    const { example, required, optional } = input
    assert.equal(example.op, op)
    assert.ok(
      required.every((k) => Object.hasOwn(example, k)),
      op
    )
    assert.ok(
      Object.keys(example).every((k) => [...required, ...optional].includes(k)),
      op
    )
    const [normalized] = normalizeRecords([example], blank('示例'), registry)
    const parsed = registry.command(op).schema.safeParse(normalized)
    assert.ok(parsed.success, op + ' ' + parsed.error?.message)
    if (normalized.item) {
      assert.ok(!required.includes('item'), op)
      assert.deepEqual(normalizeRecords([normalized], blank('示例'), registry)[0], normalized)
    }
  }
  for (const kind of checks) {
    const [help] = await a.read({ capabilities: [kind] })
    const input = help.checkInputs?.find((row) => row.kind === kind)
    assert.ok(input, kind)
    const example = help.checkExamples?.find((row) => row.kind === kind)
    assert.ok(example, kind)
    assert.ok(
      input.required.every((k) => Object.hasOwn(example, k)),
      kind
    )
    const parsed = registry.check(kind).schema.safeParse(example)
    assert.ok(parsed.success, kind + ' ' + parsed.error?.message)
  }
})

test('failed checks and short scene inputs point to an executable, narrowly scoped read', async (t) => {
  const a = authorTools(t, blank('初稿'))
  const [patch] = await a.read({ capabilities: ['beat.patch'] })
  assert.ok(JSON.stringify(patch).length < 600)
  assert.equal(patch.inputs[0].op, 'beat.patch')
  const [overview] = await a.read({ capabilities: ['script'] })
  assert.ok(overview.historyExample && overview.modules.length && overview.workflow)
  const person = { op: 'entity.put', kind: 'character', name: '林岚' }
  const check = { kind: 'coverage', refs: [] }
  const beat = { op: 'beat.put', at: 2, title: '来信', steps: [{ action: '推门', say: '请进' }] }
  async function rejected(call, path, key) {
    let report
    await assert.rejects(call, (error) => {
      report = JSON.parse(error.message.split('\n').at(-1))
      return true
    })
    assert.equal(report.code, 'invalid_input')
    assert.equal(report.path, path)
    assert.equal(report.saved, false)
    assert.deepEqual(report.read, { capabilities: [key] })
    const [help] = await a.read(report.read)
    if (key === 'coverage') assert.equal(help.checkExamples[0].kind, key)
    else assert.equal(help.inputs[0].op, key)
  }
  await rejected(a.edit([person], { checks: [check] }), 'checks.0.refs', 'coverage')
  await rejected(a.edit([person, beat]), 'changes.1.steps.0', 'beat.put')
  await rejected(a.simulate({ until: 2, assumptions: [beat] }), 'assumptions.0.steps.0', 'beat.put')
  await rejected(
    a.simulate({ until: 2, paths: [{ id: 'a' }, { id: 'b', changes: [person, beat] }] }),
    'paths.1.changes.1.steps.0',
    'beat.put'
  )
  assert.deepEqual((await a.read()).drafts, [])
})

test('short forms agree with actual writes, legacy wrappers, trials and error locations', async (t) => {
  const a = authorTools(t)
  const [entities] = await a.read({ capabilities: ['entity.put', 'relation.put'] })
  const person = entities.inputs.find((d) => d.op === 'entity.put')
  assert.deepEqual(person.required, ['op', 'kind', 'name'])
  assert.ok(person.optional.includes('id'))
  const [claim] = await a.read({ capabilities: ['claim.put'] })
  assert.deepEqual(claim.inputs[0].required, ['op', 'id', 'text'])
  const r = await a.edit([person.example, { op: 'routine.put', id: 'bell', at: 1, every: 3 }])
  assert.equal(r.status, 'validated')
  const { draft } = r
  const event = { id: 'knock', at: 2 }
  for (const change of [
    { op: 'event.put', ...event },
    { op: 'event.put', item: event }
  ]) {
    const result = await a.simulate({ draft, until: 2, paths: [{ id: 'a' }, { id: 'b', changes: [change] }] })
    assert.equal(result.firstDifference, 2)
  }
  await assert.rejects(
    a.edit([{ op: 'routine.put', id: 'bell', at: 2, every: 0 }], { draft }),
    /changes\.0\.every.*routine\.put/
  )
  await assert.rejects(
    a.edit([{ op: 'routine.put', item: { id: 'bell', at: 2, every: 1 }, every: 3 }], { draft })
  )
  assert.equal((await a.read({ draft })).draft, draft)
})
