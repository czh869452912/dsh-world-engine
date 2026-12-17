import { dispatch } from '../dist/dsh/remote.js'
import { assemble } from '@czh869452912/dsh-world-engine/services'
import { graph } from '../dist/knowledge/graph.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { z } from 'zod'
import { openWorld, domainPlugin, operation, condition, Registry, builtin } from '@czh869452912/dsh-world-engine/services'
import { blank } from '../dist/project/schema.js'
import { editTask, submit } from '../dist/application/tasks.js'
const sample = {
  id: 'test',
  panels: [
    { id: 'inspector', title: '书名', order: 1, rows: (v) => [{ title: '书名', detail: v.project.world }] }
  ],
  graph: (v, at, { add }) => add('sample', 'test'),
  commands: {
    rename: operation(z.object({ op: z.literal('rename'), name: z.string() }), 'rename(name)', (p, c) => {
      p.world = c.name
    })
  },
  checks: {
    named: condition(z.object({ kind: z.literal('named') }), 'named()', (v) => ({
      ok: v.project.world === '海'
    }))
  }
}
test('isolated Cordis roots, task commands, atomic collisions and clean disposal', async () => {
  const a = await openWorld(':memory:'),
    b = await openWorld(':memory:')
  try {
    const fiber = await a.ctx.plugin(domainPlugin(sample))
    assert.throws(() => b.db.registry.command('rename'))
    const r = a.db.registry
    assert.ok(r.describe().operations.includes('rename(name)'))
    assert.throws(() => r.register({ ...sample, id: 'other' }), /Duplicate/)
    a.db.createBound('one', blank('港'))
    const book = a.db.bound('one')
    const result = editTask(a.db, book, {
      task: 't',
      step: 0,
      base: 1,
      objective: '改名',
      operations: [{ op: 'rename', name: '海' }],
      checks: [{ kind: 'named' }]
    })
    assert.equal(result.status, 'validated')
    const visible = () => graph(a.db.head(book), undefined, r).nodes.has('sample:test')
    const state = (stamp) => dispatch(a.db, { session: 'one', action: { op: 'state', stamp } })
    const mounted = state()
    assert.equal(mounted.panels[0].rows[0].detail, '港')
    assert.ok(state(mounted.stamp).unchanged)
    assert.throws(() => r.register({ id: 'other', panels: sample.panels }), /Duplicate panel/)
    assert.ok(visible())
    await fiber.dispose()
    assert.ok(!visible())
    assert.ok(!state(mounted.stamp).panels.some((p) => p.id === 'inspector'))
    assert.throws(() => submit(a.db, book, 't', 1), /Unknown check/)
    assert.throws(() => r.command('rename'))
    assert.equal(a.db.head(book).project.world, '港')
    assert.deepEqual(r.describe(), new Registry([...builtin].reverse()).describe())
  } finally {
    await a.close()
    await b.close()
  }
  assert.throws(() => a.db.list())
})
test('author prompt is bounded, deterministic and traces omitted contributions', async () => {
  const a = await openWorld(':memory:')
  try {
    a.db.createBound('s', blank('港'))
    const input = { view: a.db.head(a.db.bound('s')), base: 1, selected: true, tasks: [] }
    const low = {
      id: 'low',
      context: () => [
        { text: '🌊', priority: 2 },
        { text: '雨', priority: 1 }
      ]
    }
    const high = {
      id: 'high',
      context: () => [
        { text: '🌊', priority: 2 },
        { text: '雪'.repeat(200), priority: 3 }
      ]
    }
    const reg = new Registry([low, high])
    const result = assemble(reg, input, 150)
    assert.equal(result.used, Array.from(result.text).length)
    assert.ok(result.used <= 150)
    assert.match(result.text, /选段/)
    assert.deepEqual(
      result.trace.map((t) => t.result),
      ['budget', 'included', 'duplicate', 'included']
    )
    assert.deepEqual(result, assemble(new Registry([high, low]), input, 150))
    assert.throws(() => assemble(reg, input, 2))
  } finally {
    await a.close()
  }
})
test('only pinned rules run and missing or divergent replay cannot become canon', async () => {
  const a = await openWorld(':memory:')
  try {
    const sim = (version, at) =>
      domainPlugin({ id: 'weather', simulation: { version, compile: () => [{ id: 'weather:rain', at }] } })
    const v1 = await a.ctx.plugin(sim('1', 0))
    const p = blank('海')
    a.db.createBound('s', p)
    const book = a.db.bound('s')
    assert.deepEqual(a.db.head(book).events, [])
    const item = a.db.propose(book, 1, '雨', { ...p, extensions: { weather: { version: '1', data: {} } } })
    assert.equal(item.events[0].id, 'weather:rain')
    assert.equal(item.project.actions.length, 0)
    await v1.dispose()
    assert.throws(() => a.db.decide(item.request, true), /weather@1/)
    const v2 = await a.ctx.plugin(sim('2', 0))
    assert.throws(() => a.db.decide(item.request, true), /weather@1/)
    await v2.dispose()
    const changed = await a.ctx.plugin(sim('1', 1))
    assert.throws(() => a.db.decide(item.request, true), /推演结果变化/)
    await changed.dispose()
    await a.ctx.plugin(sim('1', 0))
    a.db.decide(item.request, true)
    assert.throws(() => a.db.propose(book, 2, '删除', p), /已锁定/)
  } finally {
    await a.close()
  }
})
test('remove only offers types owned by active providers', () => {
  const r = new Registry(builtin.filter((d) => d.id !== 'characters'))
  const schema = r.parser('op')
  const input = { op: 'remove', type: 'goal', id: 'g' }
  assert.equal(schema.safeParse(input).success, false)
  const off = r.register(builtin.find((d) => d.id === 'characters'))
  assert.deepEqual(schema.parse(input), input)
  off()
  assert.equal(schema.safeParse(input).success, false)
})
test('optional context and panel failures stay local, conflicting compositions fail at startup', async () => {
  await assert.rejects(openWorld(':memory:', [sample, sample]), /duplicate plugin/)
  const a = await openWorld(':memory:')
  try {
    const fail = () => {
      throw Error('private diagnostic')
    }
    await a.ctx.plugin(
      domainPlugin({
        id: 'fault',
        context: fail,
        panels: [{ id: 'fault', title: '故障', order: 1, rows: fail }]
      })
    )
    a.db.createBound('one', blank('港'))
    const state = dispatch(a.db, { session: 'one', action: { op: 'state' } })
    assert.match(state.panels[0].rows[0].title, /加载失败/)
    const rows = state.panels.find((p) => p.id === 'context').rows
    assert.match(rows[0].detail, /世界已绑定/)
    assert.ok(rows.some((r) => r.title.includes('fault')))
    assert.doesNotMatch(JSON.stringify(state), /private diagnostic/)
  } finally {
    await a.close()
  }
})
test('catalog respects the session and revision and returns linked objects from the live graph', async () => {
  const app = await openWorld(':memory:')
  try {
    const { book, panels } = dispatch(app.db, {
      session: 's',
      action: { op: 'create', name: '港', sample: 'pact' }
    })
    const lookup = (args) =>
      dispatch(app.db, { session: 's', action: { op: 'catalog', book, base: 1, ...args } })
    const ref = lookup({ type: 'character', query: '沈澄' }).results[0].ref
    assert.ok(lookup({ ref }).related.some((n) => n.type === 'deal'))
    assert.equal(panels.find((p) => p.id === 'opportunities').placement, 'attention')
    assert.throws(() => lookup({ book: 'other' }))
    assert.throws(() => lookup({ base: 2 }))
  } finally {
    await app.close()
  }
})
