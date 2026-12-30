import test from 'node:test'
import assert from 'node:assert/strict'
import { blank } from '../dist/project/schema.js'
import { authorTools } from './world-tools-fixture.mjs'

const novel = {
  ...blank('送信'),
  horizon: 10,
  domains: { gate: [true, false] },
  actions: [
    { id: 'depart', at: 1, actor: 'lin' },
    {
      id: 'arrive',
      at: 4,
      actor: 'lin',
      after: ['depart'],
      sets: { gate: true },
      messages: [{ to: 'yang', via: '信', delay: 1, believes: { gate: true } }]
    },
    { id: 'escape', at: 6, until: 6, actor: 'yang', expects: { gate: true } }
  ],
  storyAnchors: [
    {
      id: 'known',
      title: '离开前已读信',
      strength: 'locked',
      condition: { kind: 'belief', key: 'gate', equals: true, actor: 'yang', at: 5 }
    }
  ],
  passages: [{ id: 'last', text: '他按信中指示离开。', reveals: [], version: 'r1', event: 'escape' }]
}
const shift = { op: 'history.shift', events: ['arrive'], by: 3 }

test('a delayed response without a deadline adapts to the later observation and remains possible', async (t) => {
  const p = structuredClone(novel)
  delete p.actions[2].until
  const { simulate } = authorTools(t, p)
  const result = await simulate({ rewind: 2, until: 10, assumptions: [shift] })
  assert.equal(result.timeline.find((e) => e.id === 'escape').at, 8)
  assert.equal(result.anchors[0].state, 'unknown')
  assert.deepEqual(result.stale, [])
  assert.deepEqual(result.impact.after.passages, ['last'])
})

test('rewind compares alternatives, preserves the prefix, traces invalidated downstream prose and never changes canon', async (t) => {
  const { simulate, db, book, edit, read, submit } = authorTools(t, novel)
  const preview = await simulate({ rewind: 2, until: 10, assumptions: [shift] })
  assert.deepEqual(preview.impact.before.passages, ['last'])
  assert.ok(preview.impact.before.events.includes('escape'))
  assert.equal(preview.anchors[0].state, 'unknown')
  assert.ok(preview.stale.includes('last'))
  assert.equal(db.head(book).project.actions[1].at, 4)
  await assert.rejects(simulate({ rewind: 4, until: 10, assumptions: [shift] }), /保留至 T4/)
  const paths = await simulate({
    rewind: 2,
    until: 10,
    shared: ['known'],
    paths: [{ id: 'on time' }, { id: 'late', changes: [shift] }]
  })
  assert.equal(paths.paths[0].valid, true)
  assert.equal(paths.paths[1].valid, false)
  assert.equal(paths.shared[0].allMet, false)
  assert.equal(paths.paths[1].recipe, undefined)
  assert.equal(paths.from, 2)
  const short = await simulate({ rewind: 1, until: 4 })
  assert.deepEqual(
    short.timeline.map((e) => e.id),
    ['arrive']
  )
  const blocked = await edit([shift])
  assert.equal(blocked.status, 'blocked')
  assert.ok(blocked.historyChange.impact.before.events.includes('arrive'))
  const fixed = await edit([{ op: 'event.patch', event: 'arrive', at: 3 }], { draft: blocked.draft })
  assert.equal(fixed.status, 'validated')
  assert.equal(fixed.validation.anchors[0].state, 'met')
  db.decide((await submit(fixed.draft)).request, true)
  assert.equal((await read({ refs: ['action:arrive'], revision: 1 })).results[0].data.at, 4)
  assert.equal(db.head(book).project.actions[1].at, 3)
})

test('minimal records, reversible relation edits, and safe consolidation work in atomic batches', async (t) => {
  const { read, edit, query } = authorTools(t, blank('重名'))
  const person = (name) => ({ op: 'entity.put', kind: 'character', name })
  await assert.rejects(edit([person('兰'), person('兰')]), /占用/)
  const created = await edit([
    person('兰'),
    person('小兰'),
    person('宋'),
    { op: 'relation.put', from: 'character:小兰', to: 'character:宋', label: '同僚' },
    { op: 'claim.put', id: 'met', text: '到过桥头', about: ['character:小兰'] }
  ])
  assert.equal(created.status, 'validated')
  const relation = created.changes.relations[0]
  const merge = { op: 'entity.merge', from: 'character:小兰', into: 'character:兰' }
  const merged = await edit([merge], { draft: created.draft })
  assert.ok(merged.changes.stepRemoved.refs.includes('character:小兰'))
  assert.equal(
    (await query({ draft: merged.draft, query: '小兰', type: 'character' })).results[0].ref,
    'character:兰'
  )
  const result = await read({ refs: [relation, 'claim:met'], draft: merged.draft })
  assert.equal(result.results[0].data.from, 'character:兰')
  assert.deepEqual(result.results[1].data.about, ['character:兰'])
  const split = await edit(
    [
      { ...person('小兰'), id: '小兰' },
      { op: 'relation.patch', id: relation.slice(9), changes: { from: 'character:小兰' } }
    ],
    { draft: merged.draft }
  )
  assert.equal((await read({ refs: [relation], draft: split.draft })).results[0].data.from, 'character:小兰')
})

test('merges expose conflicting profiles and references rather than rewriting a historical actor by name', async (t) => {
  const { edit, read } = authorTools(t, {
    ...novel,
    entities: [
      { id: 'lin', kind: 'character', name: '林', profile: { 身份: '送信人', 性别: '待定' } },
      { id: 'other', kind: 'character', name: '林某', profile: { 身份: '来客', 性别: '待定' } }
    ]
  })
  const command = { op: 'entity.merge', from: 'character:lin', into: 'character:other' }
  await assert.rejects(edit([command]), /字段冲突.*身份/)
  await assert.rejects(edit([{ ...command, prefer: 'from' }]), /action:depart/)
  const draft = await edit([
    { ...command, prefer: 'from' },
    ...['depart', 'arrive'].map((event) => ({ op: 'event.patch', event, actor: 'other' }))
  ])
  assert.equal(
    (await read({ refs: ['character:other'], draft: draft.draft })).results[0].data.profile.身份,
    '送信人'
  )
})
