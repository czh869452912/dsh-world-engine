import assert from 'node:assert/strict'
import test from 'node:test'
import { editGuide } from '../dist/dsh/editGuide.js'
import { normalizeRecords } from '../dist/dsh/authoring.js'
import { templates } from '../dist/project/dossier.js'
import { blank } from '../dist/project/schema.js'
import { authorTools } from './world-tools-fixture.mjs'

const book = () => ({
  ...blank('航道'),
  entities: [
    { kind: 'character', id: 'lin', name: '林岚' },
    { kind: 'object', id: 'lamp', name: '旧灯' }
  ],
  relations: [{ id: 'dock:0', from: 'character:lin', to: 'object:lamp', label: '保管' }],
  actions: [
    { id: 'light', actor: 'lin', at: 1, fragment: { track: '正文', title: '亮灯', detail: '航道恢复通行' } },
    { id: 'late', actor: 'han', at: 2 }
  ],
  horizon: 2,
  claims: [{ id: 'heard', text: '远处传来汽笛声。'.repeat(30), status: 'reported' }]
})
const opt = { include: ['edit'] }

test('every built-in node type is classified and each suggested target fits a registered command', async (t) => {
  const a = authorTools(t, book())
  const registry = a.db.registry
  const types = [...new Set(registry.domains.flatMap((d) => d.nodes ?? []))].sort()
  const p = {
    ...blank('目录'),
    entities: Object.keys(templates).map((kind) => ({ kind, id: 'a', name: '甲' })),
    actions: [{ id: 'a', at: 1, fragment: { title: '亮灯', track: '正文', detail: '船来了' } }],
    beats: [{ id: 'a', version: 'v1' }],
    assets: [{ mediaId: 'map@old', revision: 3 }]
  }
  const derived = [
    'attitude',
    'chapter',
    'dispatch',
    'fact',
    'gap',
    'holding',
    'memory',
    'motive',
    'occupation',
    'opportunity',
    'signal',
    'trust'
  ]
  const patches = ['action', 'event', 'relation', 'beat', 'work', 'claim', ...Object.keys(templates)]
  const replace = [
    'goal',
    'rule',
    'routine',
    'profile',
    'drive',
    'deal',
    'surety',
    'practice',
    'verification',
    'journey',
    'anchor',
    'gate',
    'asset',
    'promise',
    'passage',
    'domain'
  ]
  assert.deepEqual(types, [...patches, ...replace, ...derived].sort())
  for (const type of types) {
    const ref = type === 'asset' ? 'asset:map@old@3' : type + ':a'
    const result = editGuide(p, registry, ref, 'success')
    if (derived.includes(type)) {
      assert.equal(result.mode, 'derived', type)
      assert.equal(result.target, undefined, type)
      continue
    }
    assert.equal(result.mode, patches.includes(type) ? 'patch' : 'replace', type)
    const { op } = result.target
    const [guide] = await a.read({ capabilities: [op] })
    const change = { ...guide.inputs[0].example, ...result.target }
    for (const [key, path] of Object.entries(result.fields)) {
      const keys = path.split('.')
      const last = keys.pop()
      const dest = keys.reduce((item, name) => (item[name] ??= {}), change)
      dest[last] = { title: '新题', summary: '简介', state: 'reported', at: 1 }[key]
    }
    const [normalized] = normalizeRecords([change], p, registry)
    assert.doesNotThrow(() => registry.command(op).schema.parse(normalized), ref)
  }
  assert.equal(editGuide(p, registry, 'custom:a').target, undefined)
  assert.equal(editGuide(p, { domains: [] }, 'relation:a').target, undefined)
  assert.equal(editGuide(p, registry, 'event:generated').target, undefined)
})

test('a projected beat target keeps the original version and a work target keeps the correct volume', async (t) => {
  const a = authorTools(t, book())
  const { draft } = await a.edit([
    {
      op: 'beat.put',
      id: 'dock',
      title: '旧题',
      threads: ['正文'],
      intent: '等船',
      choice: '亮灯',
      stakes: '误时',
      sources: ['event:light'],
      history: { format: 1, kind: 'note', text: '林岚亮灯' }
    },
    { op: 'work.profile', work: 'other', module: 'novel', title: '旧卷' }
  ])
  const refs = ['beat:dock', 'work:other']
  const rows = await a.query({ refs, draft, fields: ['title'], sort: 'ref', ...opt })
  const [beat, work] = rows.results.map((r) => r.edit)
  assert.ok(beat.target.version)
  assert.deepEqual(work.target, { op: 'work.profile', work: 'other' })
  const changes = [
    { ...beat.target, changes: { title: '渡口' } },
    { ...work.target, title: '灯火' }
  ]
  const next = await a.edit(changes, { draft })
  const read = await a.read({ draft: next.draft, refs, ...opt })
  assert.deepEqual(
    read.results.map((r) => r.title),
    ['渡口', '灯火']
  )
  assert.notEqual(read.results[0].edit.target.version, beat.target.version)
  await assert.rejects(a.edit(changes, { draft: next.draft }), /版本/)
})

test('replacement guidance preserves the full asset identity including @ and revision', async (t) => {
  const a = authorTools(t, book())
  const item = {
    mediaId: 'map@old',
    name: '航道',
    kind: 'image',
    target: '港口',
    credit: '作者',
    uri: '图.png'
  }
  const { draft } = await a.edit([1, 3].map((revision) => ({ op: 'asset.put', ...item, revision })))
  const refs = ['asset:map@old@1', 'asset:map@old@3']
  const [, edit] = await edits(a, refs, { draft })
  assert.equal(edit.mode, 'replace')
  assert.deepEqual(edit.target, { op: 'asset.put', mediaId: 'map@old', revision: 3 })
  const { name, ...data } = item
  const next = await a.edit([{ ...edit.target, ...data, title: '新航道' }], { draft })
  const after = await a.read({ refs, draft: next.draft })
  assert.deepEqual(
    after.results.map((r) => r.title),
    [name, '新航道']
  )
})
const rel = 'relation:dock:0'
const hero = 'character:lin'
const edits = async (a, refs, args = {}) =>
  (await a.read({ refs, ...opt, ...args })).results.map((r) => r.edit)

test('result guidance is opt-in, understands compound IDs and provides reusable write targets', async (t) => {
  const a = authorTools(t, book())
  const refs = [rel, hero]
  for (const page of [await a.read({ refs }), await a.query({ refs })])
    assert.ok(page.results.every((r) => !('edit' in r)))
  const page = await a.query({ refs, sort: 'ref', fields: ['id'], ...opt })
  const [person, relation] = page.results.map((r) => r.edit)
  assert.equal(page.line, a.book)
  assert.equal(person.mode, 'patch')
  assert.deepEqual(person.target, { op: 'entity.patch', ref: hero })
  assert.equal(person.fields.title, 'name')
  assert.equal(relation.fields.title, 'changes.label')
  assert.deepEqual(relation.target, { op: 'relation.patch', id: 'dock:0' })
  const { draft } = await a.edit(
    [
      { ...relation.target, changes: { title: '借用' } },
      { ...person.target, title: '林领航' }
    ],
    { line: page.line, base: page.base }
  )
  const read = await a.read({
    refs: [...refs, 'object:absent'],
    draft,
    include: ['edit', 'event'],
    fields: ['id']
  })
  assert.equal(read.draft, draft)
  assert.equal(read.line, page.line)
  assert.deepEqual(
    read.results.map((r) => r.edit),
    [relation, person, undefined]
  )
  assert.deepEqual(
    read.results.slice(0, 2).map((r) => r.title),
    ['借用', '林领航']
  )
  assert.equal(read.results[1].neighbors.total, 1)
  const joined = await a.read({ refs: [hero], draft, include: ['edit', 'related'] })
  assert.equal(joined.relations[0].label, '借用')
  assert.deepEqual(joined.results[0].edit, person)
  assert.equal(joined.results[0].neighbors, undefined)
  const parallel = await a.query({
    draft,
    batch: [{ type: 'relation', ...opt }, { type: 'character' }, { type: 'character', actor: 'lin' }]
  })
  assert.deepEqual(parallel.batch[0].results[0].edit, relation)
  assert.ok(parallel.batch[1].results.every((r) => !r.edit))
  assert.ok(parallel.batch[2].results.every((r) => !r.edit))
})

test('an excerpt, implicit character and generated title never masquerade as editable names', async (t) => {
  const a = authorTools(t, book())
  const [claim, person, event, action, plain] = await edits(a, [
    'claim:heard',
    'character:han',
    'event:light',
    'action:light',
    'event:late'
  ])
  assert.deepEqual(claim.target, { op: 'claim.patch', id: 'heard' })
  assert.equal(claim.fields.title, undefined)
  assert.equal(claim.fields.state, 'changes.status')
  assert.match(claim.note, /text/)
  assert.equal(person.mode, 'derived')
  assert.equal(person.target, undefined)
  assert.equal(event.fields.title, 'title')
  assert.deepEqual(event.target, { op: 'event.patch', event: 'light' })
  assert.deepEqual(event.target, action.target)
  assert.equal(plain.target, undefined)
  assert.match(plain.note, /fragment/)
  const { draft } = await a.edit([{ ...event.target, title: '引航灯' }])
  const changed = await a.query({ draft, type: 'event', query: '引航灯', ...opt })
  assert.equal(changed.results[0].title, '引航灯')
  await assert.rejects(a.edit([{ ...claim.target, changes: { title: '缩写' } }]), /title/)
  assert.equal((await a.read({ refs: ['claim:heard'] })).results[0].data.text, book().claims[0].text)
})

test('an expired outcome never suggests renaming the action through its generated title', async (t) => {
  const p = book()
  p.domains = { 灯亮: [true, false] }
  Object.assign(p.actions[0], { until: 1, needs: { 灯亮: true } })
  const a = authorTools(t, p)
  const refs = ['event:light', 'action:light']
  const [outcome, action] = (await a.read({ refs, ...opt })).results
  assert.equal(outcome.state, 'expired')
  assert.equal(outcome.title, 'light')
  assert.equal(outcome.edit.target, undefined)
  assert.match(outcome.edit.note, /action:light/)
  assert.equal(action.edit.fields.title, 'title')
  assert.equal(action.edit.fields.at, 'at')
  const [row] = (await a.query({ refs: [outcome.ref], ...opt })).results
  assert.deepEqual(row.edit, outcome.edit)
})

test('only the current editable author view supplies write targets', async (t) => {
  const a = authorTools(t, book())
  const refs = [rel]
  const readOnly = (edit) => {
    assert.equal(edit.mode, 'readOnly')
    assert.equal(edit.target, undefined)
  }
  for (const opts of [{ revision: 1 }, { at: 0 }]) {
    readOnly((await edits(a, refs, opts))[0])
    readOnly((await a.query({ refs, ...opts, ...opt })).results[0].edit)
  }
  await assert.rejects(a.query({ actor: 'lin', ...opt }), /人物/)
  await assert.rejects(a.query({ batch: [{ actor: 'lin', ...opt }] }), /batch.0/)
  await assert.rejects(a.read({ refs, actor: 'lin', ...opt }), /人物/)
  await assert.rejects(a.read({ refs, request: 'old', ...opt }), /不能同时使用/)
  await assert.rejects(a.query({ include: ['typo'] }), /edit/)
  const { draft } = await a.edit([{ op: 'relation.patch', id: 'dock:0', title: '携带' }])
  const latest = await a.edit([{ op: 'entity.patch', ref: hero, title: '林领航' }], { draft })
  readOnly((await edits(a, refs, { draft }))[0])
  readOnly((await a.query({ draft: latest.draft, since: 1, ...opt })).results[0].edit)
  assert.equal((await edits(a, refs, { draft: latest.draft }))[0].mode, 'patch')
  const task = draft.split('@')[0]
  a.db.access.pause(a.book, task, true)
  readOnly((await edits(a, refs, { draft: latest.draft }))[0])
  a.db.access.pause(a.book, task, false)
  a.db.access.setTerms(a.book, 'author', '', { mode: 'read' })
  readOnly((await edits(a, refs))[0])
  readOnly((await a.query({ draft: latest.draft, refs, ...opt })).results[0].edit)
  a.db.access.setTerms(a.book, 'author', '')
  await a.submit(latest.draft)
  readOnly((await edits(a, refs, { draft: latest.draft }))[0])
})
