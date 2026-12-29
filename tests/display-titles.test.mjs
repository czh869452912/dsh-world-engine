import assert from 'node:assert/strict'
import test from 'node:test'
import { blank } from '../dist/project/schema.js'
import { authorTools } from './world-tools-fixture.mjs'

const book = () => ({
  ...blank('渡口'),
  entities: [
    { kind: 'character', id: 'lin', name: '林岚' },
    { kind: 'faction', id: 'port', name: '港务局' },
    { kind: 'object', id: 'boat', name: '小艇' }
  ],
  relations: [
    { id: 'r:a', from: 'character:lin', to: 'faction:port', label: '临时引航', membership: false },
    { id: 'r-b', from: 'character:lin', to: 'object:boat', label: '临时借用', event: 'borrow' }
  ],
  actions: [{ id: 'borrow', at: 1, actor: 'lin' }],
  horizon: 1
})
const patch = (id, title) => ({ op: 'relation.patch', id, changes: { title } })
const payload = (a, draft) => {
  const [task, step] = draft.split('@')
  return JSON.parse(a.db.task(a.book, task, Number(step)).payload)
}

test('event.patch renames an existing fragment in place and rejects ambiguous or missing fragments', async (t) => {
  const p = book()
  const fragment = {
    title: '借船',
    track: '正文',
    detail: '登船前交付押金',
    offstage: true,
    relation: ['lin', 'zhou', '借用']
  }
  p.actions[0].fragment = fragment
  p.actions.push({ id: 'depart', at: 2 })
  const a = authorTools(t, p)
  const title = '渡口交接'
  const op = { op: 'event.patch', event: 'borrow', title }
  const { draft } = await a.edit([op])
  assert.deepEqual(payload(a, draft).project.actions[0], {
    ...p.actions[0],
    fragment: { ...fragment, title }
  })
  const refs = ['event:borrow', 'action:borrow']
  assert.deepEqual(
    (await a.read({ refs, draft })).results.map((r) => r.title),
    [title, title]
  )
  await assert.rejects(a.edit([{ ...op, event: 'depart' }], { draft }), /片段/)
  await assert.rejects(a.edit([{ ...op, changes: { fragment } }], { draft }), /同时/)
  await assert.rejects(a.edit([{ ...op, title: ' ' }], { draft }), /title/)
  await a.simulate({ until: 2, assumptions: [op] })
  assert.deepEqual(
    (await a.read({ refs })).results.map((r) => r.title),
    [fragment.title, fragment.title]
  )
})

test('two titles from search can be corrected in one draft without changing endpoints, evidence or canon', async (t) => {
  const a = authorTools(t, book())
  const refs = ['relation:r:a', 'relation:r-b']
  const before = (await a.read({ refs })).results
  assert.deepEqual(
    before.map((r) => r.title),
    ['临时引航', '临时借用']
  )
  const updates = [patch('r:a', '引航'), patch('r-b', '借用')]
  const { draft, status, changes } = await a.edit(updates)
  assert.equal(status, 'validated')
  assert.deepEqual(changes.relations, refs)
  assert.equal(changes.totalRelations, 2)
  const { operations } = payload(a, draft)
  assert.deepEqual(
    operations,
    updates.map(({ op, id, changes }) => ({ op, id, changes: { label: changes.title } }))
  )
  const after = (await a.read({ refs, draft })).results
  for (const [i, r] of after.entries()) {
    assert.equal(r.title, updates[i].changes.title)
    assert.deepEqual(r.data, { ...before[i].data, label: r.title })
  }
  assert.equal((await a.query({ type: 'relation', query: '临时', draft })).total, 0)
  assert.deepEqual((await a.read({ refs })).results, before)
  assert.equal((await a.query({ type: 'relation', query: '临时' })).total, 2)
})

test('receipts deduplicate surviving edits, report the total and bound large batches', async (t) => {
  const p = book()
  const targets = Array.from({ length: 22 }, (_, i) => ({ kind: 'object', name: '桨' + i, id: 'o' + i }))
  p.entities.push(...targets)
  const a = authorTools(t, p)
  const first = await a.edit([
    patch('r:a', '协助'),
    patch('r-b', '临时出租'),
    patch('r:a', '协作'),
    { op: 'remove', type: 'relation', id: 'r-b' }
  ])
  assert.deepEqual(first.changes.relations, ['relation:r:a'])
  assert.equal(first.changes.totalRelations, 1)
  const next = await a.edit(
    [
      {
        op: 'relation.batch',
        id: 'tools',
        from: 'character:lin',
        to: targets.map((t) => 'object:' + t.id),
        title: '保管'
      }
    ],
    { draft: first.draft }
  )
  assert.equal(next.changes.totalRelations, 22)
  assert.deepEqual(
    next.changes.relations,
    Array.from({ length: 20 }, (_, i) => 'relation:tools#' + (i + 1))
  )
})

test('only unmarked affiliation candidates warn that renaming may change inferred membership', async (t) => {
  const p = book()
  delete p.relations[0].membership
  p.relations[0].label = '成员'
  const a = authorTools(t, p)
  const refs = ['relation:r:a', 'relation:r-b']
  const [group, item] = (await a.read({ refs, include: ['edit'] })).results
  assert.match(group.edit.note, /判断为隶属.*membership/)
  assert.equal(item.edit.note, undefined)
  const { draft } = await a.edit([{ ...group.edit.target, changes: { title: '引航员', membership: true } }])
  const [after] = (await a.read({ refs, include: ['edit'], draft })).results
  assert.equal(after.data.membership, true)
  assert.equal(after.edit.note, undefined)
  const r = await a.read({ related: ['character:lin'], draft })
  assert.equal(r.relations.find((v) => v.id === 'r:a').membership, true)
})

test('title aliases are resolved before generated IDs, batch expansion, and explicit entity patching', async (t) => {
  const a = authorTools(t, book())
  const from = 'character:lin',
    to = 'object:锚'
  const { draft } = await a.edit([
    { op: 'entity.put', kind: 'object', title: '锚' },
    { op: 'entity.put', item: { kind: 'location', id: 'dock', title: '码头', name: '码头' } },
    { op: 'relation.put', item: { from, to, title: '携带' } },
    { op: 'relation.batch', id: 'port', from, to: ['location:dock'], title: '停留' },
    { op: 'entity.patch', ref: from, title: '林船长' },
    { op: 'entity.patch', item: { ref: 'object:boat', title: '夜航艇' } },
    { op: 'relation.patch', id: 'r:a', changes: { label: '值班', title: '值班', membership: false } }
  ])
  const stored = payload(a, draft)
  const control = await a.edit([
    { op: 'entity.put', kind: 'object', name: '锚' },
    { op: 'relation.put', from, to, label: '携带' }
  ])
  assert.deepEqual(stored.operations[2], payload(a, control.draft).operations[1])
  assert.equal(stored.project.entities.find((e) => e.id === 'lin').name, '林船长')
  assert.equal(stored.project.entities.find((e) => e.id === 'boat').name, '夜航艇')
  assert.equal(stored.project.relations.find((r) => r.id === 'port#1').label, '停留')
  assert.doesNotMatch(JSON.stringify(stored.operations), /"title":/)
  const direct = await a.edit([{ op: 'relation.patch', id: 'r-b', title: '雇用' }], { draft })
  assert.deepEqual(payload(a, direct.draft).operations.at(-1), {
    op: 'relation.patch',
    id: 'r-b',
    changes: { label: '雇用' }
  })
  const [help] = await a.read({ capabilities: ['relation.patch'] })
  assert.equal(help.inputs[0].aliases['changes.title'], 'changes.label')
})

test('alias errors name the original path, including simulations, and never save part of a batch', async (t) => {
  const a = authorTools(t, book())
  const bad = { ...patch('r:a', '协作'), changes: { title: '协作', label: '代办' } }
  async function rejected(promise, path, op = 'relation.patch') {
    await assert.rejects(promise, (err) => {
      const info = JSON.parse(err.message.split('\n').at(-1))
      assert.equal(info.code, 'invalid_input')
      assert.equal(info.path, path)
      assert.equal(info.saved, false)
      assert.deepEqual(info.read, { capabilities: [op] })
      return true
    })
  }
  await rejected(a.edit([{ ...patch('r:a', '协作'), title: '代办' }]), 'changes.0.title')
  await rejected(a.edit([patch('r-b', '租用'), bad]), 'changes.1.changes.title')
  await rejected(
    a.edit([{ op: 'entity.put', item: { kind: 'lore', name: '雾', title: '雨' } }]),
    'changes.0.item.title',
    'entity.put'
  )
  await rejected(a.simulate({ until: 2, assumptions: [patch('r-b', '  ')] }), 'assumptions.0.changes.title')
  await rejected(
    a.simulate({ until: 2, paths: [{ id: 'a' }, { id: 'b', changes: [bad] }] }),
    'paths.1.changes.0.changes.title'
  )
  await a.simulate({ until: 2, assumptions: [patch('r:a', '值班')] })
  await a.simulate({ until: 2, paths: [{ id: 'a' }, { id: 'b', changes: [patch('r:a', '值班')] }] })
  await assert.rejects(
    a.edit([{ op: 'relation.patch', id: 'r-b', changes: { title: '租用', extra: 3 } }]),
    /extra/
  )
  assert.deepEqual((await a.read()).drafts, [])
})
