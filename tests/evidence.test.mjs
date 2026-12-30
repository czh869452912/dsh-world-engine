import test from 'node:test'
import assert from 'node:assert/strict'
import { z } from 'zod'
import { condition } from '../dist/services/registry.js'
import { blank, evaluate, scenario } from '../dist/project/schema.js'
import { authorTools } from './world-tools-fixture.mjs'
import { dispatch } from '../dist/dsh/remote.js'

const novel = {
  ...blank('风灯'),
  horizon: 3,
  domains: { door: ['open', 'closed'] },
  actions: [{ id: 'lock', at: 2, actor: 'lan', sets: { door: 'closed' } }],
  passages: [{ id: 'page', version: 'v1', event: 'lock', reveals: [], text: '渡口的铁门落锁。' }]
}
const testDoor = { kind: 'fact', key: 'door', equals: 'closed', at: 3 }
const witness = {
  op: 'claim.put',
  id: 'witness',
  text: '她说铁门落锁。',
  status: 'reported',
  at: 2,
  about: ['event:lock'],
  tags: ['明线'],
  test: testDoor,
  supports: [{ passage: 'page', version: 'v1', quote: '铁门落锁' }]
}
const guess = {
  op: 'claim.put',
  id: 'guess',
  text: '或有人替他开了门。',
  status: 'hypothesis',
  at: 3,
  tags: ['暗线', '伏笔'],
  about: ['event:lock'],
  test: { ...testDoor, equals: 'open' },
  counters: [{ ref: 'claim:witness' }],
  supports: [{ source: '渡口', version: '初版', locator: '第二章' }]
}

test('contradictory accounts can coexist, link to the same scene and never grant knowledge or schedule events', async (t) => {
  const { db, book, edit, read, query, submit, simulate } = authorTools(t, novel)
  const first = await edit([witness, guess])
  assert.equal(first.status, 'validated')
  assert.equal(first.validation.claims.total, 2)
  const { draft } = first
  const byEvent = await query({ draft, from: 'event:lock', type: 'claim' })
  assert.equal(byEvent.results.length, 2)
  const byTime = await query({ draft, type: 'claim', at: 2 })
  assert.deepEqual(
    byTime.results.map((r) => r.ref),
    ['claim:witness']
  )
  const row = (await read({ draft, refs: ['claim:guess'] })).results[0]
  assert.equal(row.data.report.result.state, 'violated')
  assert.deepEqual(row.data.report.alternatives, ['witness'])
  assert.equal(row.data.report.citations[0].state, 'external')
  assert.ok(!JSON.stringify(await read({ draft, actor: 'lan' })).includes(guess.text))
  const trial = await simulate({
    draft,
    until: 3,
    assumptions: [{ op: 'event.put', item: { id: 'unlock', at: 3, actor: 'other', sets: { door: 'open' } } }]
  })
  assert.equal(trial.claims.items.find((r) => r.id === 'guess').result.state, 'met')
  assert.equal((await read({ draft, refs: ['claim:guess'] })).results[0].data.report.result.state, 'violated')
  const proposal = await submit(draft)
  assert.equal(proposal.status, 'pending')
  assert.equal(db.head(book).project.claims, undefined)
  const accepted = db.decide(proposal.request, true)
  assert.deepEqual(scenario(accepted.project), scenario(novel))
  assert.deepEqual(accepted.events, evaluate(novel).events)
  assert.equal(accepted.project.claims.length, 2)
})

test('author evidence pages flag opposing accounts, preserve removals and page one immutable step', async (t) => {
  const { db, book, edit } = authorTools(t, {
    ...novel,
    claims: [
      { id: 'legend', text: '旧记载' },
      { id: 'witness', text: '老人的证言' }
    ]
  })
  const one = await edit([
    witness,
    guess,
    { op: 'remove', type: 'claim', id: 'legend' },
    ...Array.from({ length: 9 }, (_, i) => ({ op: 'claim.put', id: 'note-' + i, text: '渡口目击' + i }))
  ])
  const task = one.draft.split('@')[0]
  const page = (opts = {}) =>
    dispatch(db, {
      session: 'author',
      action: { op: 'taskClaims', book, task, step: 1, scope: 'changes', query: '', offset: 0, ...opts }
    })
  assert.equal(page().total, 12)
  assert.equal(page().matched, 12)
  assert.equal(page().rows.length, 6)
  assert.equal(page({ scope: 'review' }).matched, 2)
  assert.equal(page({ query: '推测' }).rows[0].claim.id, 'guess')
  assert.deepEqual(page({ query: '推测' }).links, [
    { id: 'witness', text: witness.text, status: witness.status, quote: '铁门落锁' }
  ])
  assert.equal(page({ query: 'witness' }).rows[0].before.text, '老人的证言')
  assert.equal(page({ offset: 6 }).rows.at(-1).change, '删除')
  await edit([{ op: 'claim.patch', id: 'guess', changes: { status: 'refuted' } }], { draft: one.draft })
  // A model label cannot resolve either the counterevidence or the incompatible claims.
  assert.equal(page({ step: 2, scope: 'review' }).matched, 2)
  assert.deepEqual(page({ step: 2, query: '不存在的陈述' }).links, [])
  assert.equal(page({ scope: 'review' }).matched, 2)
  assert.throws(() => page({ book: 'another' }), /绑定/)
})

test('immutable coverage, current quotation and history checks survive repair and reject self-attestation', async (t) => {
  const { edit, submit, db, book } = authorTools(t, novel)
  const checks = [
    { kind: 'coverage', refs: ['claim:witness', 'claim:guess', 'event:lock'] },
    { kind: 'claim.evidence', ids: ['witness'], require: 'quote' },
    { kind: 'history.assert', expected: { id: 'door', title: '第三刻关门', condition: testDoor } }
  ]
  const first = await edit([{ ...witness, status: 'confirmed', supports: guess.supports }], { checks })
  assert.equal(first.status, 'blocked')
  assert.deepEqual(first.validation.results[0].missing, ['claim:guess'])
  assert.equal(first.validation.results[1].ok, false)
  assert.equal((await submit(first.draft)).status, 'blocked')
  const done = await edit(
    [guess, { op: 'claim.patch', id: 'witness', changes: { supports: witness.supports } }],
    { draft: first.draft }
  )
  assert.equal(done.status, 'validated')
  assert.equal(done.validation.receipt.rules, first.validation.receipt.rules)
  assert.notEqual(done.validation.receipt.candidate, first.validation.receipt.candidate)
  const changed = await edit([{ op: 'event.put', item: { ...novel.actions[0], sets: { door: 'open' } } }], {
    draft: done.draft
  })
  assert.equal(changed.status, 'blocked')
  assert.equal(changed.validation.results[2].actual, 'violated')
  await assert.rejects(
    edit([{ op: 'remove', type: 'claim', id: 'witness' }], { draft: changed.draft }),
    /claim:guess.*claim:witness/
  )
  assert.equal(db.head(book).project.claims, undefined)
})

test('scoped checks run on author approval, even after provider failure or removal', async (t) => {
  const { db, book, edit, read, submit } = authorTools(t, novel)
  let fail = false
  const uninstall = db.registry.register({
    id: 'proof',
    checks: {
      proof: condition(z.object({ kind: z.literal('proof') }), 'proof', () => {
        if (fail) throw Error('offline')
        return { ok: true }
      })
    }
  })
  const step = await edit([witness], { checks: [{ kind: 'proof' }] })
  const { request } = await submit(step.draft)
  fail = true
  assert.throws(() => db.decide(request, true), /验收未通过.*proof/)
  uninstall()
  assert.equal((await read({ draft: step.draft })).validation.results[0].state, 'unverified')
  assert.throws(() => db.decide(request, true), /验收未通过.*proof/)
  assert.equal(db.read(request).status, 'pending')
  assert.equal(db.head(book).project.claims, undefined)
})
