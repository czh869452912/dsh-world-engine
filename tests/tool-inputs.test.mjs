import assert from 'node:assert/strict'
import test from 'node:test'
import { normalizeRecords } from '../dist/dsh/authoring.js'
import { sourceDomain } from '../dist/dsh/sources.js'
import { blank } from '../dist/project/schema.js'
import { authorTools } from './world-tools-fixture.mjs'
import { fileURLToPath } from 'node:url'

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
