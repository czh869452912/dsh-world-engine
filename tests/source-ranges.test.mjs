import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { sourceDomain } from '../dist/dsh/sources.js'
import { Library } from '../dist/project/store.js'
import { blank } from '../dist/project/schema.js'
import { authorTools } from './world-tools-fixture.mjs'

async function setup(t) {
  const dir = mkdtempSync(join(tmpdir(), 'world-ranges-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, 'original.txt')
  writeFileSync(file, '渡船抵达\r\n海雾初散\r\n岸边系着渡船\r\n守卫不见了\r\n')
  const provider = () => sourceDomain(JSON.stringify({ story: file, copy: file }))
  const a = authorTools(t, blank('航行'))
  a.db.registry.register(provider())
  const [capability] = await a.read({ capabilities: ['source.quotes'] })
  const { source, version } = capability.resources[0]
  const cite = (locator, quote) => ({ source, version, locator, quote })
  const check = (ids) => ({ kind: 'source.quotes', source, version, ids })
  const heading = cite('L1', '渡船抵达')
  const body = cite('L2-3', '海雾初散\n岸边系着渡船')
  return { a, file, provider, cite, check, heading, body }
}

test('an optional support range requires a positive in-range citation and still checks the rest', async (t) => {
  const { a, cite, check, heading, body } = await setup(t)
  const target = { id: 'ship', supportIn: 'L2-L3' }
  const put = (id) => ({ op: 'claim.put', id, text: '来过渡船', supports: [heading], counters: [body] })
  let r = await a.edit([put('ship'), put('ordinary')], {
    checks: [check(['ordinary', target])]
  })
  const result = () => r.validation.results[0]
  assert.equal(r.status, 'blocked')
  assert.equal(result().verified, 4)
  assert.deepEqual(result().issues, [{ ...target, state: 'missing-support-in-range' }])
  assert.match(result().reason, /ship.*L2-L3/)
  const replace = async (supports, counters = []) => {
    r = await a.edit([{ op: 'claim.patch', id: 'ship', changes: { supports, counters } }], { draft: r.draft })
    return result().issues[0]?.state
  }
  assert.equal(await replace([cite('L1-L4', '海雾初散')]), 'missing-support-in-range')
  assert.equal(await replace([heading, { ...body, source: 'copy' }]), 'missing-support-in-range')
  assert.equal(await replace([cite('L3', '空港')]), 'quote-mismatch')
  assert.equal(await replace([cite('L3', '渡船')], [cite('L4', '空港')]), 'quote-mismatch')
  assert.equal(await replace([body, heading], [cite('L4', '守卫')]), undefined)
  assert.equal(r.status, 'validated')
  assert.equal(result().verified, 5)
  const pending = await a.submit(r.draft)
  assert.equal(pending.status, 'pending')
  const page = await a.read({ request: pending.request, check: 0 })
  assert.deepEqual(page.result.check.ids, ['ordinary', target])
  assert.ok(page.result.ok)
})

test('bounded and plain entries share IDs and malformed or out-of-file bounds cannot pass', async (t) => {
  const { a, provider, check, body } = await setup(t)
  const schema = provider().checks['source.quotes'].schema
  for (const supportIn of ['L0', 'L3-L2', 'L1,2', 'L1-L01', 'L2-L9007199254740993', '../original.txt']) {
    assert.equal(schema.safeParse(check([{ id: 'a', supportIn }])).success, false)
  }
  const row = { id: 'a', supportIn: 'L2' }
  assert.equal(schema.safeParse(check([row, 'a'])).success, false)
  assert.equal(schema.safeParse(check([row, { ...row, supportIn: 'L3' }])).success, false)
  assert.equal(schema.safeParse(check([{ ...row, path: 'original.txt' }])).success, false)
  const r = await a.edit([{ op: 'claim.put', id: 'a', text: '海雾', supports: [body] }], {
    checks: [check([{ id: 'a', supportIn: 'L1-L5' }])]
  })
  assert.equal(r.status, 'blocked')
  assert.equal(r.validation.results[0].issues[0].state, 'invalid-support-range')
  assert.equal((await a.submit(r.draft)).status, 'blocked')
})

test('a long range list survives paging, approval, an archive and a later revision', async (t) => {
  const { a, provider, check, heading, body, file } = await setup(t)
  const ids = Array.from({ length: 21 }, (_, i) => ({ id: 'item-' + i, supportIn: 'L2-L3' }))
  const claims = ids.map(({ id }, i) => ({
    op: 'claim.put',
    id,
    text: '核对',
    supports: [i === 20 ? heading : body]
  }))
  const r = await a.edit([...claims, { op: 'gate.put', id: 'book', title: '原句', check: check(ids) }])
  assert.equal(r.status, 'blocked')
  const preview = r.validation.results[0]
  assert.equal(preview.check.count, 21)
  assert.equal(preview.check.ids, undefined)
  const page = await a.read(preview.read)
  assert.ok(page.result.ok)
  const last = await a.read(page.nextRead)
  assert.deepEqual(last.result.check.ids, [ids[20]])
  assert.equal(last.result.issues[0].supportIn, 'L2-L3')
  const replace = (item) => ({ op: 'claim.patch', id: 'item-20', changes: { supports: [item] } })
  const fixed = await a.edit([replace(body)], { draft: r.draft })
  const pending = await a.submit(fixed.draft)
  assert.equal(pending.status, 'pending')
  a.db.decide(pending.request, true, undefined, true)
  const archive = a.db.exportProject('author', a.book, a.db.head(a.book).request)
  const db = new Library(':memory:')
  t.after(() => db.close())
  db.registry.register(provider())
  const book = db.importProject('copy', archive.file, '换机')
  const b = authorTools(null, undefined, 'copy', db)
  assert.deepEqual(db.head(book).project.gates[0].check.ids, ids)
  assert.equal((await b.edit([replace(heading)])).status, 'blocked')
  const ok = await b.edit([replace(body)])
  const waiting = await b.submit(ok.draft)
  assert.equal(waiting.status, 'pending')
  writeFileSync(file, '另一版')
  assert.throws(() => db.decide(waiting.request, true), /版本已改变/)
})
