import test from 'node:test'
import assert from 'node:assert/strict'
import { authorTools } from './world-tools-fixture.mjs'
import { dispatch } from '../dist/dsh/remote.js'
import { blank, evaluate } from '../dist/project/schema.js'
import { assessClaims } from '../dist/project/claims.js'
import { claimVersions } from '../dist/project/claimVersions.js'

const put = (id, fields = {}) => ({ op: 'claim.put', id, text: id, ...fields })
const story = () => ({
  ...blank('来信'),
  horizon: 2,
  domains: { sign: [true, false] },
  actions: [
    { id: 'e1', at: 1, sets: { sign: true } },
    { id: 'e2', at: 2 }
  ],
  passages: [
    { id: 'p1', version: 'v1', event: 'e1', text: '晚了一天。', reveals: [], chapter: '第一章' },
    { id: 'p2', version: 'v2', event: 'e2', text: '缺了一个角。', reveals: [], chapter: '第二章' }
  ]
})

function desk(t) {
  const a = authorTools(t, story())
  a.db.setWritingMode('author', 'analysis')
  const send = (op, draft, data) => {
    const [task, step] = draft.split('@')
    const target = { task, step: Number(step) }
    return dispatch(a.db, { session: 'author', action: { book: a.book, op, target, ...data } })
  }
  const get = (draft) =>
    send('evidencePage', draft, { select: 'B', query: '', offset: 0, scope: 'all' }).rows[0].report
  const note = (draft, version) => send('claimOpinion', draft, { id: 'B', version, note: '保留分歧' })
  function retain(draft) {
    const report = get(draft)
    assert.ok(report.review)
    note(draft, report.evidenceVersion)
    assert.equal(get(draft).review, false)
    return report.evidenceVersion
  }
  function reopened(draft, old) {
    const report = get(draft)
    assert.notEqual(report.evidenceVersion, old)
    assert.equal(report.review, true)
    assert.equal(report.decision, undefined)
    assert.throws(() => note(draft, old), /证据已经变化/)
    return report
  }
  return { ...a, get, retain, reopened }
}

test('a promise gaining a new piece of evidence reopens an author decision on its witness', async (t) => {
  const a = desk(t)
  const item = {
    id: 'mail',
    question: '为何？',
    seed: { passage: 'p1', quote: '晚了一天' },
    evidence: [],
    earliest: 4,
    due: 8
  }
  const { draft } = await a.edit([
    { op: 'promise.put', item },
    put('B', { counters: [{ ref: 'promise:mail' }] })
  ])
  const old = a.retain(draft)
  const next = await a.edit(
    [
      {
        op: 'promise.put',
        item: {
          ...item,
          evidence: [{ passage: 'p2', quote: '缺了一个角' }]
        }
      }
    ],
    { draft }
  )
  a.reopened(next.draft, old)
  assert.equal(next.validation.claims.total, 1)
})

test('a fact reference tracks the relevant prefix and ignores a later change', async (t) => {
  const a = desk(t)
  const { draft } = await a.edit([put('B', { at: 1, counters: [{ ref: 'fact:sign' }] })])
  const old = a.retain(draft)
  const change = (draft, event) =>
    a.edit([{ op: 'event.patch', event, changes: { sets: { sign: false } } }], { draft })
  const later = await change(draft, 'e2')
  assert.equal(a.get(later.draft).evidenceVersion, old)
  assert.equal(a.get(later.draft).review, false)
  const earlier = await change(later.draft, 'e1')
  a.reopened(earlier.draft, old)
})

test('a cycle of witnesses reacts to indirect quotation edits but ignores unrelated prose', async (t) => {
  const a = desk(t)
  const { draft } = await a.edit([
    put('A', { supports: [{ passage: 'p1', version: 'v1', quote: '晚了一天' }], about: ['claim:C'] }),
    put('B', { counters: [{ ref: 'claim:C' }] }),
    put('C', { about: ['claim:A'] })
  ])
  const old = a.retain(draft)
  const unrelated = await a.edit(
    [{ op: 'passage.write', id: 'p2', chapter: '第二章', text: '缺了一个角。还有邮戳。' }],
    { draft }
  )
  assert.equal(a.get(unrelated.draft).review, false)
  const revised = await a.edit([{ op: 'passage.write', id: 'p1', chapter: '第一章', text: '提前一天。' }], {
    draft: unrelated.draft
  })
  a.reopened(revised.draft, old)
  assert.equal(a.get(unrelated.draft).review, false)
})

test('the ninth alternative matters when added and when revised outside the preview', async (t) => {
  const a = desk(t)
  const fact = { kind: 'fact', at: 1, key: 'sign', equals: true }
  const rival = (id) => put('R' + id, { test: { ...fact, equals: false } })
  const first = await a.edit([put('B', { test: fact }), ...Array.from({ length: 8 }, (_, i) => rival(i + 1))])
  const old = a.retain(first.draft)
  const ninth = await a.edit([rival(9)], { draft: first.draft })
  const report = a.reopened(ninth.draft, old)
  assert.equal(report.alternativeCount, 9)
  assert.equal(report.alternatives.length, 8)
  const version = a.retain(ninth.draft)
  const sameSide = await a.edit([put('aligned', { test: fact })], { draft: ninth.draft })
  assert.equal(a.get(sameSide.draft).review, false)
  const edited = await a.edit([{ op: 'claim.patch', id: 'R9', changes: { text: '证词已订正' } }], {
    draft: sameSide.draft
  })
  a.reopened(edited.draft, version)
})

test('a 20,000-claim chain includes its terminal asset without recursion', () => {
  const claims = Array.from({ length: 20000 }, (_, i) => ({
    id: 'w' + i,
    text: '证人',
    status: 'reported',
    counters: [{ ref: i === 19999 ? 'asset:photo@1' : 'claim:w' + (i + 1) }]
  }))
  const view = evaluate({
    ...blank('照片'),
    claims,
    assets: [
      { mediaId: 'photo', name: '图', kind: 'image', target: '地点', uri: 'local-image', credit: '甲' }
    ]
  })
  const reports = assessClaims(view)
  const first = () => claimVersions(view, reports, () => [])(view.project.claims[0], reports[0])
  const initial = first()
  view.project.assets[0].credit = '乙'
  assert.notEqual(first(), initial)
})
