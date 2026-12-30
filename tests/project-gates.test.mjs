import test from 'node:test'
import assert from 'node:assert/strict'
import { z } from 'zod'
import { authorTools } from './world-tools-fixture.mjs'
import { blank, evaluate } from '../dist/project/schema.js'
import { condition } from '../dist/services/registry.js'
import { reviewMerge } from '../dist/project/versionReview.js'
import { dispatch } from '../dist/dsh/remote.js'
import { validate } from '../dist/application/operations.js'

const item = { id: 'letter', text: '署名尚不可辨', status: 'unknown' }
const gate = { id: 'archive', title: '保留原始记载', check: { kind: 'coverage', refs: ['claim:letter'] } }
const seed = { ...blank('灯塔'), claims: [item] }
const remove = { op: 'remove', type: 'claim', id: item.id }

test('an adopted rule applies beyond its originating task and cannot silently disappear', async (t) => {
  const { db, book, edit, submit, query, simulate } = authorTools(t, seed)
  const first = await edit([{ op: 'gate.put', ...gate }])
  assert.equal(first.status, 'validated')
  const initial = db.decide((await submit(first.draft)).request, true)
  assert.deepEqual(initial.project.gates, [gate])
  assert.equal((await query({ type: 'gate' })).results[0].title, gate.title)
  const alt = await simulate({ assumptions: [remove], until: 1 })
  assert.equal(alt.gates[0].ok, false)
  const blocked = await edit([remove])
  assert.equal(blocked.status, 'blocked')
  assert.equal(blocked.validation.results[0].gate.id, 'archive')
  assert.equal((await submit(blocked.draft)).status, 'blocked')
  assert.throws(() => db.propose(book, 2, '越过工具送审', { ...initial.project, claims: [] }), /长期规则/)
  const proposed = await edit([{ op: 'remove', type: 'gate', id: 'archive' }], { draft: blocked.draft })
  assert.deepEqual(proposed.changes.gates.confirm, ['archive'])
  const { request } = await submit(proposed.draft)
  const decide = (confirmLocks) =>
    dispatch(db, {
      session: 'author',
      action: { op: 'decide', book, approve: true, request, confirmLocks }
    })
  assert.throws(() => decide(false), /单独确认长期规则/)
  assert.equal(db.head(book).request, initial.request)
  decide(true)
  assert.equal(db.head(book).project.gates.length, 0)
})

test('a local protection blocks a clean incoming deletion, including when a provider is unavailable', async (t) => {
  const { db, book, edit } = authorTools(t, seed)
  const before = db.head(book)
  const after = db.decide(db.propose(book, 1, '保护', { ...seed, gates: [gate] }).request, true)
  const clean = reviewMerge(db, before, after, evaluate({ ...seed, claims: [] }))
  assert.equal(clean.summary.unresolved, 0)
  assert.equal(clean.summary.checks.ok, false)
  assert.equal(clean.summary.checks.gates[0].gate.title, gate.title)
  const unknown = { ...gate, check: { kind: 'external' } }
  assert.equal(validate(evaluate({ ...seed, gates: [unknown] }), []).results[0].state, 'unverified')
  await assert.rejects(edit([{ op: 'gate.put', ...unknown }]), /Unknown|external/)
  const uninstall = db.registry.register({
    id: 'external',
    checks: {
      external: condition(z.object({ kind: z.literal('external') }), '本机检查', () => ({ ok: true }))
    }
  })
  const pending = db.propose(book, 2, '调整条件', { ...seed, gates: [unknown] })
  uninstall()
  assert.throws(() => db.decide(pending.request, true, undefined, true), /长期规则.*无法执行检查/)
  assert.equal(db.head(book).request, after.request)
})
