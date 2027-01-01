import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, mind, observe, snapshot } from '../dist/engine/index.js'
import { blank, scenario } from '../dist/project/schema.js'
import { applyBatch, validate } from '../dist/application/operations.js'
import { practicesAt } from '../dist/plugins/practice.js'
import { query } from '../dist/knowledge/query.js'
import { authorTools } from './world-tools-fixture.mjs'

const visit = (at, visitor, host) => ({ at, visitor, host })
const member = (actor, initial, extra = {}) => ({ actor, initial, ...extra })
function practice(extra = {}) {
  return {
    op: 'practice.put',
    item: {
      id: '渡灯',
      at: 0,
      codes: ['单灯', '双灯'],
      members: [member('乙', '单灯'), member('甲', '双灯'), member('丙', '单灯')],
      visits: [visit(1, '乙', '甲'), visit(4, '丙', '乙'), visit(7, '甲', '丙')],
      ...extra
    }
  }
}
const run = (item, ops = [], to = 10) => applyBatch(blank('两岸'), [...ops, item, { op: 'advance', to }], 'v')
const profile = (id, values, limits = []) => ({ op: 'profile.put', item: { id, values, limits, fears: {} } })
const row = (v, at) => practicesAt(v, at)[0]
const habit = (v, actor, at) => mind(v, actor, at).beliefs['习惯/渡灯']

test('an encounter changes one local habit only after feedback and a separate decision', () => {
  const v = run(practice())
  assert.equal(habit(v, '乙', 2), '单灯')
  assert.equal(habit(v, '乙', 3), '双灯')
  assert.equal(habit(v, '丙', 5), '单灯')
  assert.equal(habit(v, '丙', 6), '双灯')
  assert.deepEqual(observe(v, '路人'), [])
  assert.equal(observe(v, '丙', 3).length, 1)
  assert.equal(JSON.stringify(observe(v, '丙')).includes('practice:'), false)
  assert.equal(row(v, 1).visits[0].response, undefined)
  assert.equal(row(v, 2).visits[0].decision, undefined)
  assert.equal(row(v, 3).visits.length, 1)
  assert.equal(row(v, 4).state, 'mixed')
  assert.equal(row(v, 6).state, 'unanimous')
  assert.deepEqual(row(v).distribution, { 单灯: 0, 双灯: 3 })
  assert.deepEqual(
    row(v).visits.map((u) => u.response),
    ['differ', 'differ', 'match']
  )
  assert.deepEqual(
    row(v).visits.map((u) => u.decision),
    ['adopt', 'adopt', undefined]
  )
  assert.ok(validate(v, [{ kind: 'practice', id: '渡灯', state: 'unanimous', adopted: 2, enforced: 0 }]).ok)
  assert.equal(validate(v, [{ kind: 'practice', id: '渡灯', state: 'unanimous', adopted: 3 }]).ok, false)
  const first = row(v).visits[0].events
  const next = v.events.find((e) => e.id === row(v).visits[1].events[1])
  assert.ok(next.informedBy.includes(first[2]))
  const w = scenario(v.project)
  for (let i = 0; i < 10; i++) assert.deepEqual(advance(w, 10, { from: advance(w, i) }).events, v.events)
  assert.deepEqual(advance({ ...w, actions: w.actions.toReversed() }, 10).events, v.events)
})

test('a chain of teaching uses each teacher’s source at that meeting even after a later correction', () => {
  const v = run(practice(), [
    {
      op: 'event.put',
      item: { id: '改令', at: 5, messages: [{ to: '乙', via: '口信', believes: { '习惯/渡灯': '单灯' } }] }
    }
  ])
  const path = (at) =>
    query(v, { type: 'practice', at, fields: ['transmissions'] }).results[0].data.transmissions
  assert.deepEqual(path(2), [])
  assert.equal(path(5).length, 1)
  const [first, second] = path(6)
  assert.deepEqual([first.teacher, first.learner, first.at, first.code], ['甲', '乙', 3, '双灯'])
  assert.deepEqual([second.teacher, second.learner, second.at, second.code], ['乙', '丙', 6, '双灯'])
  assert.equal(first.teacherSource, row(v, 0).members[1].source)
  assert.equal(second.teacherSource, first.event)
  assert.equal(row(v, 6).members[2].source, second.event)
  assert.equal(row(v, 6).members[0].source, '改令')
  assert.equal(habit(v, '乙', 6), '单灯')
  assert.equal(habit(v, '丙', 6), '双灯')
  assert.equal(second.demonstration, row(v, 6).visits[1].events[1])
  assert.deepEqual(path(5), [first])
  assert.ok(!JSON.stringify(observe(v, '丙', 6)).includes('甲'))
})

test('social contact, feedback, willingness and actual uptake are independent', () => {
  const noFeedback = run(practice({ feedback: false }))
  assert.deepEqual(row(noFeedback).transmissions, [])
  assert.equal(row(noFeedback).adopted, 0)
  assert.equal(row(noFeedback).refused, 0)
  assert.deepEqual(row(noFeedback).distribution, { 单灯: 2, 双灯: 1 })
  assert.equal(JSON.stringify(observe(noFeedback, '乙', 2)).includes('双灯'), false)
  const noContact = run(practice({ visits: [visit(4, '丙', '乙')] }))
  assert.equal(row(noContact).matched, 1)
  assert.equal(row(noContact).adopted, 0)
  const noLearn = practice()
  noLearn.item.members[0].learn = false
  for (const v of [
    run(noLearn),
    run(practice(), [profile('乙', { 守旧: 10 })]),
    run(practice(), [profile('乙', { 跟学: 100 }, ['改习'])])
  ]) {
    assert.equal(row(v, 3).refused, 1)
    assert.equal(habit(v, '乙', 3), '单灯')
    assert.equal(habit(v, '丙', 6), '单灯')
    assert.equal(habit(v, '甲', 9), '单灯')
    assert.equal(row(v).state, 'unanimous')
    assert.equal(row(v).refused, 1)
  }
})

test('two practices sharing a member follow that character’s clock, conflicts and later corrections', () => {
  const message = (code, delay) => ({ to: '乙', via: '来信', believes: { '习惯/岸灯': code }, delay })
  const v = run(practice(), [
    practice({ id: '岸灯', visits: [visit(8, '甲', '丙')] }),
    {
      op: 'event.put',
      item: {
        id: '更正',
        at: 1,
        messages: [message('单灯', 5), message('单灯', 2), message('双灯', 2)]
      }
    }
  ])
  for (let at = 0; at <= v.through; at++)
    for (const row of practicesAt(v, at))
      for (const m of row.members) assert.equal(m.current, mind(v, m.actor, at).beliefs['习惯/' + row.id])
  const state = (at) => practicesAt(v, at).find((s) => s.id === '岸灯').state
  assert.equal(state(3), 'uncertain')
  assert.equal(state(6), 'mixed')
  assert.equal(state(3), 'uncertain')
})

test('a host may spend to enforce, run out or grant an exception, and failed enforcement cannot instruct', () => {
  const p = practice({ visits: [visit(1, '乙', '甲'), visit(4, '丙', '甲')] })
  p.item.members[1].sanction = { balance: '灯油', amount: 1 }
  const ops = [
    { op: 'domain.set', key: '灯油', values: [0, 1] },
    { op: 'event.put', item: { id: '开库', at: 0, sets: { 灯油: 1 } } }
  ]
  const v = run(p, ops)
  assert.equal(row(v).enforced, 1)
  assert.equal(row(v).blocked, 1)
  assert.deepEqual(
    row(v).transmissions.map((r) => r.learner),
    ['乙']
  )
  assert.equal(row(v).adopted, 1)
  assert.equal(row(v).mismatched, 2)
  assert.equal(habit(v, '丙'), '单灯')
  assert.deepEqual(row(v).spent, { 灯油: 1 })
  assert.equal(snapshot(v).get('灯油').value, 0)
  assert.deepEqual(
    row(v).visits.map((u) => u.status),
    ['success', 'failed']
  )
  assert.equal(observe(v, '丙').length, 1)
  const pardon = run(p, [...ops, profile('甲', { 通融: 8 })])
  assert.equal(row(pardon).enforced, 0)
  assert.deepEqual(row(pardon).spent, {})
  assert.equal(snapshot(pardon).get('灯油').value, 1)
  assert.equal(row(pardon).adopted, 2)
  assert.equal(row(pardon).matched, 0)
})

test('occupation or a contradictory report can prevent display without a phantom response', () => {
  const p = practice({ visits: [visit(1, '乙', '甲')] })
  const blocked = run(p, [{ op: 'event.put', item: { id: 'busy', at: 0, actor: '乙', duration: 2 } }])
  const conflicting = run(p, [
    {
      op: 'event.put',
      item: { id: 'other', at: 0, messages: [{ to: '乙', via: '新教法', believes: { '习惯/渡灯': '双灯' } }] }
    }
  ])
  for (const v of [blocked, conflicting]) {
    assert.equal(row(v).matched + row(v).mismatched, 0)
    assert.equal(row(v).adopted, 0)
    assert.equal(observe(v, '甲').length, 1)
  }
  assert.equal(row(conflicting).state, 'uncertain')
  assert.equal(habit(conflicting, '乙'), undefined)
})

test('practice declarations are bounded, addressable and removable without a stray field', () => {
  for (const obj of [
    { codes: ['双灯', '双灯'] },
    { at: 1 },
    { visits: [visit(1, '乙', '乙')] },
    { visits: [visit(1, '乙', '戊')] },
    { visits: [visit(1, '乙', '甲'), visit(3, '乙', '丙')] },
    { members: [member('乙', '三灯'), member('甲', '双灯')] }
  ])
    assert.throws(() => run(practice(obj)))
  assert.throws(
    () => run(practice(), [{ op: 'domain.set', key: '习惯/渡灯', values: ['单灯', '双灯'] }]),
    /同名属性/
  )
  const v = run(practice())
  const clean = applyBatch(v.project, [{ op: 'remove', type: 'practice', id: '渡灯' }], 'x')
  assert.equal(query(clean, { type: 'practice' }).total, 0)
  assert.equal(clean.events.length, 0)
  assert.equal(Object.hasOwn(clean.project.domains, '习惯/渡灯'), false)
  assert.equal(row(v).adopted, 2)
})

test('compact tools return the time-sliced distribution to authors only', async (t) => {
  const a = authorTools(t, blank('两岸'))
  const { draft, status } = await a.edit(
    [
      { op: 'practice.put', ...practice().item },
      { op: 'advance', to: 9 }
    ],
    {
      objective: '比较渡口',
      checks: [{ kind: 'practice', id: '渡灯', state: 'unanimous', adopted: 2 }]
    }
  )
  assert.equal(status, 'validated')
  const q = await a.query({ draft, type: 'practice', at: 3, fields: ['visits', 'distribution'] })
  assert.equal(q.results[0].data.visits.length, 1)
  assert.deepEqual(q.results[0].data.distribution, { 单灯: 1, 双灯: 2 })
  assert.equal(a.db.head(a.book).through, 0)
})

test('a bounded rotation covers every directed pair once with byes, regardless of names', () => {
  for (const n of [2, 3, 4, 5, 6, 9, 10]) {
    const count = 2 * (n - 1 + (n % 2))
    const names = Array.from({ length: n }, (_, i) => '名' + (n - i))
    const p = practice({
      members: names.map((a, i) => member(a, i % 2 ? '单灯' : '双灯')),
      rotation: { count },
      visits: undefined
    })
    const v = run(p, [], 3 * count)
    const visits = row(v).visits
    assert.equal(visits.length, n * (n - 1))
    assert.ok(visits.every((r) => r.displayed && r.status === 'success'))
    for (const a of names)
      for (const b of names)
        assert.equal(visits.filter((r) => r.visitor === a && r.host === b).length, a === b ? 0 : 1)
  }
  assert.throws(() => run(practice({ rotation: { count: 1 } })), /二选一/)
  assert.throws(() => run(practice({ visits: undefined, rotation: { count: 250, every: 5000 } })), /上限/)
})

test('location-bound meetings cannot disclose a signal while crossing, or send feedback after departure', () => {
  const setup = ['甲', '乙'].map((actor) => ({ op: 'position.put', actor, location: '渡口' }))
  const p = practice({ location: '渡口', visits: [visit(1, '乙', '甲'), visit(4, '乙', '甲')] })
  const away = (depart) => ({
    op: 'journey.put',
    item: { id: '离渡', actor: '甲', from: '渡口', to: '城', depart, duration: 1 }
  })
  const v = run(p, [...setup, away(1)])
  assert.equal(row(v).visits[0].displayStatus, 'success')
  assert.equal(row(v).visits[1].displayStatus, 'failed')
  assert.equal(row(v).visits[1].displayed, undefined)
  assert.equal(row(v).adopted, 0)
  assert.equal(habit(v, '乙'), '单灯')
  assert.equal(observe(v, '乙').filter((m) => m.via === '会面/渡灯').length, 0)
  const back = run(p, [
    ...setup,
    away(1),
    {
      op: 'journey.put',
      item: {
        id: '回渡',
        actor: '甲',
        from: '城',
        to: '渡口',
        depart: 3,
        duration: 1
      }
    }
  ])
  // Arrival and the second display share a tick, so this display is still missed.
  assert.equal(row(back).adopted, 0)
  const after = run(practice({ location: '渡口', visits: [visit(5, '乙', '甲')] }), [
    ...setup,
    away(1),
    { op: 'journey.put', item: { id: '回渡', actor: '甲', from: '城', to: '渡口', depart: 3, duration: 1 } }
  ])
  assert.equal(habit(after, '乙'), '双灯')
  assert.equal(row(after).adopted, 1)
})
