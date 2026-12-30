import { test } from 'node:test'
import assert from 'node:assert/strict'
import { authorTools } from './world-tools-fixture.mjs'
import { blank } from '../dist/project/schema.js'

const rows = Array.from({ length: 14 }, (_, i) => ({
  id: 'c' + i,
  at: i,
  text: '门外的传言' + i,
  status: 'reported',
  tags: ['门', i % 2 ? '暗线' : '主线'],
  about: ['character:lan']
}))
const base = {
  ...blank('海'),
  horizon: 15,
  claims: rows,
  entities: [
    { kind: 'character', id: 'lan', name: '兰', aliases: ['南风'], profile: { 身份: '水手', 性别: '女' } }
  ],
  domains: { key: [false, true] },
  actions: [
    { id: 'secret', at: 1, sets: { key: true }, messages: [{ to: 'wu', via: '绝密' }] },
    { id: 'plain', at: 2, messages: [{ to: 'lan', via: '口信', believes: { key: false }, delay: 1 }] },
    { id: 'final', at: 9, messages: [{ to: 'lan', via: '绝密', believes: { key: true }, delay: 4 }] }
  ]
}

test('ranges, scalar and list fields, aliases, sort and edge paging combine on one version', async (t) => {
  const { read, query } = authorTools(t, base)
  const filter = {
    types: ['claim', 'event'],
    start: 2,
    end: 8,
    sort: 'time',
    order: 'desc',
    where: { tags: '暗线' },
    fields: ['text', 'status'],
    limit: 2
  }
  const page = await query(filter)
  assert.equal(page.total, 3)
  assert.deepEqual(
    page.results.map((r) => r.ref),
    ['claim:c7', 'claim:c5']
  )
  assert.deepEqual(page.results[0].data, { text: rows[7].text, status: 'reported' })
  const last = await query({ ...filter, base: page.base, offset: page.nextOffset })
  assert.equal(last.nextOffset, null)
  assert.equal(last.results[0].at, 3)
  const person = await query({
    query: '南风',
    where: { 'profile.身份': '水手' },
    fields: ['profile.身份', 'profile.__proto__']
  })
  assert.deepEqual(person.results[0].data, { 'profile.身份': '水手' })
  const refs = ['character:lan']
  const [one] = (await read({ refs })).results
  const [two] = (await read({ refs, edgeOffset: one.nextEdgeOffset })).results
  assert.equal(
    new Set([...one.edges, ...two.edges].filter((e) => e.kind === 'about').map((e) => e.to)).size,
    14
  )
})

test('version guards stay current while selected fields, additions, edits and deletions can be inspected historically', async (t) => {
  const { read, query, edit, submit, db } = authorTools(t, base)
  const { draft } = await edit([
    { op: 'claim.patch', id: 'c0', changes: { status: 'hypothesis' } },
    { op: 'claim.put', id: 'later', text: '补录' },
    { op: 'remove', type: 'claim', id: 'c1' }
  ])
  const delta = await query({ type: 'claim', draft, since: 1, sort: 'ref' })
  assert.deepEqual(
    delta.results.map((r) => r.change),
    ['modified', 'removed', 'added']
  )
  db.decide((await submit(draft)).request, true)
  const now = await query({ since: 1, sort: 'ref', type: 'claim' })
  assert.deepEqual(now.results, delta.results)
  assert.equal((await query({ revision: 1, refs: ['claim:c1'] })).total, 1)
  const old = await read({ refs: ['claim:c0'], revision: 1 })
  assert.equal(old.results[0].data.status, 'reported')
  assert.equal(old.base, 2)
  assert.equal(old.revision, 1)
  await assert.rejects(query({ base: 1, revision: 1 }), /正史已更新/)
  await assert.rejects(query({ revision: 1, draft }), /同时读取/)
  await assert.rejects(read({ revision: 3, actor: 'lan' }), /已采纳/)
})

test('batch slices share a guarded version, with independent visibility and pagination', async (t) => {
  const { query, book, edit } = authorTools(t, base)
  const { draft } = await edit([{ op: 'claim.put', id: 'new', text: '新推测' }])
  const belief = { actor: 'lan', type: 'belief', fields: ['value'] }
  const batch = [
    { ...belief, at: 2 },
    { ...belief, at: 3 },
    { ...belief, at: 13 },
    { type: 'claim', limit: 100 }
  ]
  const report = await query({ batch, line: book, base: 1, draft })
  assert.equal(report.draft, draft)
  assert.equal(report.batch[0].total, 0)
  assert.equal(report.batch[1].results[0].data.value, false)
  assert.ok(!JSON.stringify(report.batch.slice(0, 2)).match(/绝密|secret|claim/))
  assert.equal(report.batch[2].results[0].data.value, true)
  assert.equal(report.batch[3].total, 15)
  assert.equal(report.batch[3].nextOffset, 8)
  assert.deepEqual((await query({ batch, draft, since: 1 })).batch.map((q) => q.total), [0, 0, 0, 1])
  await assert.rejects(query({ batch, actor: 'lan' }), /batch/)
  await assert.rejects(query({ batch: [...batch, ...batch] }), /batch/)
  await assert.rejects(query({ batch: [{ draft }] }))
  await assert.rejects(query({ batch, line: 'other' }), /世界线/)
  await assert.rejects(query({ batch, base: 7 }), /已更新/)
})

test('actor filters, totals, fields and local references cannot reveal undisclosed records', async (t) => {
  const { query, read } = authorTools(t, base)
  const comparison = authorTools(t, { ...base, claims: [], actions: base.actions.slice(1) }, 'elsewhere')
  const args = { actor: 'lan', at: 8, sort: 'time', fields: ['value', 'via', 'fragment', 'beliefs'] }
  const result = await query(args)
  assert.deepEqual(result, await comparison.query(args))
  assert.equal(result.total, 2)
  assert.equal(result.results.find((r) => r.type === 'belief').data.value, false)
  const hidden = await query({ ...args, query: '绝密' })
  const refs = ['observation:1', 'observation:2', 'belief:key']
  const detail = await read({ actor: 'lan', at: 8, refs })
  assert.deepEqual(detail, await comparison.read({ actor: 'lan', at: 8, refs }))
  assert.equal(detail.results[0].data.via, '口信')
  assert.equal(detail.results[1].missing, true)
  assert.equal(detail.results[2].data.value, false)
  assert.ok(!JSON.stringify(detail).match(/绝密|secret|claim|character:/))
  await assert.rejects(read({ actor: 'lan', at: 8, refs: ['event:secret'] }), /人物视角/)
  assert.equal(hidden.total, 0)
  assert.ok(!JSON.stringify(hidden).includes('claim'))
  assert.equal((await query({ ...args, at: 13, type: 'belief' })).results[0].data.value, true)
  await assert.rejects(query({ ...args, from: 'event:secret' }), /仅含/)
  await assert.rejects(query({ ...args, belief: { key: 'key', state: 'mistaken' } }), /仅含/)
})
