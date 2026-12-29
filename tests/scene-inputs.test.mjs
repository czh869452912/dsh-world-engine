import assert from 'node:assert/strict'
import test from 'node:test'
import { authorTools } from './world-tools-fixture.mjs'
import { blank } from '../dist/project/schema.js'

const cast = [
  { op: 'entity.put', id: 'lan', kind: 'character', name: '林岚' },
  { op: 'entity.put', id: 'zhou', kind: 'character', name: '周叔' },
  { op: 'entity.put', id: 'gate', kind: 'location', name: '渡口' }
]
const example = async (a) => (await a.read({ capabilities: ['script'] }))[0].historyExample
const step = (a, draft, step = 'drawer') => a.read({ draft, script: true, beat: 'window', step })

const getShort = async (a) => (await a.read({ capabilities: ['beat.put'] }))[0].inputs[0].short.example
const people = ['林岚', '周远'].map((name) => ({ op: 'entity.put', kind: 'character', name }))

test('short scenes expand only at creation, survive replay and give no knowledge merely for being present', async (t) => {
  const a = authorTools(t, blank('雨夜'))
  const beat = await getShort(a)
  const changes = [...people, beat, { op: 'advance', to: 2 }]
  const frozen = structuredClone(changes)
  const options = { key: 'storm', checks: [{ kind: 'history.delivery', beats: [beat.title] }] }
  const { draft, status } = await a.edit(changes, options)
  assert.equal(status, 'validated')
  assert.equal((await a.edit(changes, options)).draft, draft)
  assert.deepEqual(changes, frozen)
  const scene = { draft, script: true, beat: beat.title }
  const page = await a.read(scene)
  assert.deepEqual(page.rows.find((r) => r.header).header, {
    format: 1,
    kind: 'scene',
    act: beat.title,
    heading: beat.title,
    start: beat.start,
    silent: false,
    end: beat.end
  })
  const speech = await a.read({ ...scene, step: 's1' })
  assert.equal(speech.source, 'event:e-雨夜来信')
  assert.deepEqual(speech.step, { id: 's1', kind: 'dialogue', actor: '周远', text: beat.steps[1].say })
  assert.doesNotMatch(JSON.stringify(await a.read({ draft, actor: '林岚' })), /不该打开|可能暴露/)
  await assert.rejects(a.edit([beat], { draft }), /已有节点/)
  const next = await a.edit(
    [{ op: 'beat.step', id: beat.title, step: 's1', version: page.version, changes: { text: '别拆。' } }],
    { draft }
  )
  assert.equal((await a.read({ ...scene, draft: next.draft, step: 's1' })).step.text, '别拆。')
  assert.equal(a.db.head(a.book).through, 0)
})

test('short scenes keep explicit checks, preserve user ids and report the original bad field', async (t) => {
  const a = authorTools(t, blank('渡口'))
  const beat = await getShort(a)
  const perform = (fields, extra = []) =>
    a.edit([...people, { ...beat, ...fields }, ...extra, { op: 'advance', to: 2 }])
  await assert.rejects(perform({ steps: [{ actor: '林岚', say: false }] }), /changes\.2\.steps\.0\.say/)
  for (const fields of [
    { history: {} },
    { attempt: { id: 'a', actor: '林岚', at: 1 } },
    { present: ['林岚'] },
    { sources: ['event:e'] },
    { steps: [{ actor: '林岚', say: '别拆。', action: '收信。' }] },
    {
      steps: [
        { actor: '林岚', say: '别拆。' },
        { id: 's0', sound: '嗒。' }
      ]
    }
  ])
    await assert.rejects(perform(fields))
  await assert.rejects(perform({}, [{ op: 'event.put', id: 'e-' + beat.title, at: 2 }]), /已占用/)
  assert.deepEqual((await a.read()).drafts, [])
  const gap = await perform({ silent: true })
  assert.equal(gap.status, 'blocked')
  const withheld = await perform({
    steps: [
      {
        id: 'read',
        actor: '林岚',
        action: '林岚摊开信纸。',
        facets: [{ viewer: '林岚', via: 'sight', text: '纸上没有字。' }]
      }
    ]
  })
  assert.equal(withheld.status, 'validated')
  const detail = await a.read({ draft: withheld.draft, script: true, beat: beat.title, step: 'read' })
  assert.equal(detail.step.facets[0].id, 'f0')
  assert.doesNotMatch(JSON.stringify(await a.read({ draft: withheld.draft, actor: '周远' })), /纸上没有字/)
})

test('header and dialogue patches share the guarded version and leave every other field intact', async (t) => {
  const a = authorTools(t, blank('渡口'))
  const { beat, advance, check } = await example(a)
  const { draft } = await a.edit([...cast, beat, advance], { checks: [check] })
  const first = await step(a, draft, 'ask')
  const guard = { id: 'window', version: first.version }
  const patch = {
    op: 'beat.patch',
    ...guard,
    changes: { title: '窗后', history: { heading: '渡口 · 雨夜' } }
  }
  const dialogue = { op: 'beat.step', ...guard, step: 'ask', changes: { text: '赶上末班船了吗？' } }
  for (const invalid of [
    { ...patch, changes: {} },
    { ...patch, changes: { choice: '待定' } },
    { ...patch, changes: { sources: ['event:forged'] } },
    { ...patch, changes: { history: { steps: [] } } },
    { ...dialogue, changes: { id: 'another' } },
    { ...dialogue, changes: {} },
    { ...dialogue, remove: true },
    { ...dialogue, step: 'missing' },
    { ...dialogue, version: 'old' }
  ])
    await assert.rejects(a.edit([patch, invalid], { draft }))
  assert.deepEqual(await step(a, draft, 'ask'), first)
  const result = await a.edit([patch, dialogue], { draft })
  assert.equal(result.status, 'validated')
  const revised = await step(a, result.draft, 'ask')
  assert.deepEqual(revised.step, { ...first.step, ...dialogue.changes })
  assert.equal(revised.source, first.source)
  assert.notEqual(revised.version, first.version)
  assert.deepEqual((await step(a, result.draft)).step, (await step(a, draft)).step)
  const page = await a.read({ draft: result.draft, script: true, beat: guard.id })
  assert.equal(page.rows.find((r) => r.header).header.heading, '渡口 · 雨夜')
  assert.equal(page.rows.find((r) => r.title).title, '窗后')
  for (const op of [dialogue, patch]) await assert.rejects(a.edit([op], { draft: result.draft }), /版本已变/)
  const unchanged = await a.edit(
    [dialogue, patch].map((op) => ({ ...op, version: revised.version })),
    { draft: result.draft }
  )
  assert.equal((await step(a, unchanged.draft, 'ask')).version, revised.version)
  assert.equal(a.db.head(a.book).through, 0)
})

test('a patch cannot silently renew an old quotation or leak a private action into a viewpoint', async (t) => {
  const a = authorTools(t, blank('渡口'))
  const { beat, advance, check, adaptation, manuscript } = await example(a)
  const { draft } = await a.edit([...cast, beat, advance, adaptation, manuscript], { checks: [check] })
  const first = await step(a, draft)
  assert.equal(first.uses.rows[0].active, true)
  const patch = {
    op: 'beat.step',
    id: 'window',
    step: 'drawer',
    version: first.version,
    changes: { text: '周叔用鞋尖抵住抽屉，木头磕响。' }
  }
  const changed = await a.edit([patch], { draft })
  const after = await step(a, changed.draft)
  assert.deepEqual(after.step.facets, first.step.facets)
  assert.equal(after.uses.rows[0].active, false)
  assert.doesNotMatch(JSON.stringify(await a.read({ actor: 'lan', draft: changed.draft })), /鞋尖|抽屉|膝盖/)
  const fixed = await a.edit([manuscript], { draft: changed.draft })
  assert.equal(fixed.status, 'validated')
  assert.equal((await step(a, fixed.draft)).uses.rows[0].active, true)
})
