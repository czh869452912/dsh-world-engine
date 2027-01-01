import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, mind, observe, snapshot, history } from '../dist/engine/index.js'
import { applyBatch, validate } from '../dist/application/operations.js'
import { blank, scenario, evaluate } from '../dist/project/schema.js'
import { eventEvidence } from '../dist/project/evidence.js'
import { query } from '../dist/knowledge/query.js'
import { suretiesAt } from '../dist/plugins/surety.js'
import { authorTools } from './world-tools-fixture.mjs'

const profile = (id, values, fears = {}, limits = []) => ({
  op: 'profile.put',
  item: { id, values, fears, limits }
})
const event = (id, at, rest) => ({ op: 'event.put', item: { id, at, ...rest } })
const party = (actor) => ({ actor, balance: actor + '钱' })
const loan = (extra = {}) => ({
  op: 'surety.put',
  item: {
    id: '渡资',
    borrower: party('乙'),
    guarantor: party('甲'),
    lender: party('丙'),
    asset: '钱',
    amount: 4,
    at: 1,
    due: 5,
    recover: 9,
    witness: '丁',
    ...extra
  }
})
const domain = (actor) => ({
  op: 'domain.set',
  key: actor + '钱',
  values: Array.from({ length: 11 }, (_, i) => i)
})
const setup = (values = {}, extra = {}) => [
  profile('甲', { 担保: 15 }),
  profile('乙', values),
  profile('丙', { 出借: 20 }),
  ...['甲', '乙', '丙'].map(domain),
  event('count', 0, { sets: { 甲钱: 4, 乙钱: 0, 丙钱: 4 } }),
  loan(extra)
]
const run = (ops, to = 11) => applyBatch(blank('港'), [...ops, { op: 'advance', to }], 'v')
const check = (v, state, owedToLender = 0, owedToGuarantor = 0) => {
  const result = validate(v, [{ kind: 'surety', id: '渡资', state, owedToLender, owedToGuarantor }])
  assert.equal(result.ok, true, JSON.stringify(result))
}
const records = (v, at) => suretiesAt(v, at)[0]
const phase = (v, name) => v.events.find((e) => e.id === 'surety:2:渡资:' + name)
const balances = (v, at) => {
  const facts = snapshot(v, at)
  return ['甲钱', '乙钱', '丙钱'].map((k) => facts.get(k).value)
}

test('a receipt commits only once, no collection notices survive a full return or a replay boundary', () => {
  const v = run(setup())
  check(v, 'returned')
  assert.deepEqual(
    v.events.map((e) => e.at),
    [0, 1, 2, 3, 5]
  )
  assert.deepEqual(balances(v, 3), [4, 4, 0])
  assert.match(mind(v, '丙', 3).memories.at(-1).note, /已向乙交付/)
  assert.match(mind(v, '甲', 2).memories.at(-1).note, /我答应/)
  assert.deepEqual(balances(v), [4, 0, 4])
  assert.equal(query(v, { type: 'surety', at: 0 }).total, 0)
  for (const [at, state] of [
    [1, 'requested'],
    [2, 'guaranteed'],
    [3, 'lent'],
    [5, 'returned']
  ]) {
    const [row] = query(v, { type: 'surety', at, fields: ['decisions', 'source'] }).results
    assert.equal(row.state, state)
    assert.deepEqual(row.data.decisions, records(v, at).decisions)
    assert.equal(row.data.source, records(v, at).source)
    assert.ok(row.data.decisions.every((d) => d.at <= at))
  }
  assert.equal(validate(v, [{ kind: 'surety', id: '渡资', state: 'returned', owedToGuarantor: 1 }]).ok, false)
  assert.deepEqual(
    mind(v, '甲').relations.map((r) => r.value),
    ['按期']
  )
  assert.deepEqual(observe(v, '丁'), [{ at: 2, via: '目击', beliefs: {}, memory: { note: '乙和甲交谈过' } }])
  assert.deepEqual(observe(v, '路人'), [])
  const w = scenario(v.project)
  for (let n = 0; n <= 11; n++) assert.deepEqual(advance(w, 11, { from: advance(w, n) }).events, v.events)
})

test('partial repayment, guarantee and recovery move only the remaining units to their actual creditors', () => {
  const v = run(setup({ 分期: 10 }, { partial: 1 }))
  check(v, 'recovered')
  assert.deepEqual(balances(v, 5), [4, 3, 1])
  assert.deepEqual(balances(v, 8), [1, 3, 4])
  assert.deepEqual(balances(v, 9), [4, 0, 4])
  assert.equal(phase(v, 'missed'), undefined)
  assert.equal(phase(v, 'claim'), undefined)
  assert.equal(phase(v, 'unpaid-part'), undefined)
  const expected = [
    [5, 'partial', 3, 0],
    [6, 'overdue', 3, 0],
    [7, 'claimed', 3, 0],
    [8, 'covered', 0, 3],
    [9, 'recovered', 0, 0]
  ]
  for (const [at, state, lender, guarantor] of expected) {
    const row = records(v, at)
    assert.deepEqual([row.state, row.owedToLender, row.owedToGuarantor], [state, lender, guarantor])
    assert.equal(row.lent, row.returned + row.covered + row.owedToLender)
    assert.equal(row.covered, row.recovered + row.owedToGuarantor)
  }
  const seen = (actor) => mind(v, actor).relations.map((r) => [r.person, r.aspect, r.value])
  assert.deepEqual(seen('丙'), [
    ['乙', '履约', '逾期'],
    ['甲', '担保', '代偿']
  ])
  assert.deepEqual(seen('甲'), [['乙', '履约', '补偿']])
  assert.deepEqual(seen('乙'), [['甲', '人情', '已偿']])
  assert.deepEqual(mind(v, '丙').trust, [])
  const w = scenario(v.project)
  let cursor
  for (let i = 0; i < 24; i++) {
    cursor = advance(w, 11, { from: cursor, budget: 1 })
    if (!cursor.paused) break
  }
  assert.deepEqual(cursor, advance(w, 11))
  assert.doesNotThrow(() => history(cursor))
})

test('a previous default makes the next refusal traceable, without turning private credit into general distrust', () => {
  const extra = { id: '再借', at: 10, due: 14, recover: 18 }
  const v = run([...setup({ 留用: 8, 拖欠: 10 }), loan(extra)], 18)
  check(v, 'covered', 0, 4)
  const second = suretiesAt(v)[1]
  assert.equal(second.state, 'declined')
  assert.equal(second.decisions.at(-1).actor, '甲')
  assert.deepEqual(second.decisions.at(-1).influences, [
    { person: '乙', aspect: '履约', value: '逾期', weight: 30, source: phase(v, 'missed').id }
  ])
  const evidence = eventEvidence(v).get(phase(v, 'missed').id)
  const refusal = evidence.uses.find((e) => e.id === second.source)
  assert.deepEqual(refusal.keys, ['履约'])
  assert.equal(evidence.changes[refusal.changeIndices[0]].actor, '甲')
  assert.deepEqual(mind(v, '甲').trust, [])
  const other = run([...setup({ 留用: 8, 拖欠: 10 }), loan({ ...extra, scope: '剧社' })], 13)
  assert.equal(suretiesAt(other)[1].state, 'lent')
  const repaid = run([...setup({ 留用: 8 }), loan(extra)], 13)
  const refusal2 = suretiesAt(repaid)[1]
  assert.equal(refusal2.state, 'declined')
  assert.equal(refusal2.decisions.at(-1).actor, '丙')
  assert.equal(refusal2.decisions.at(-1).influences[0].source, phase(repaid, 'missed').id)
})

test('an author can retrieve a reversal across contracts, but only after comparable completed choices', () => {
  const again = { id: '再借', at: 10, due: 14, recover: 18 }
  const find = (v, at) =>
    query(v, {
      type: 'surety',
      at,
      where: { changedDecision: true },
      fields: ['reversals']
    }).results
  for (const repair of [false, true]) {
    const first = setup({ 留用: 8, ...(repair ? {} : { 拖欠: 10 }) })
    // Declare in reverse chronology. Only the clock determines the previous answer.
    const v = run([loan(again), ...first], 18)
    const at = repair ? 12 : 11
    assert.deepEqual(find(v, at - 1), [])
    const [row] = find(v, at)
    assert.equal(row.ref, 'surety:再借')
    assert.match(row.summary, repair ? /丙上次出借，这次拒借/ : /甲上次作保，这次拒保/)
    const [r] = row.data.reversals
    assert.equal(r.role, repair ? 'lender' : 'guarantor')
    assert.equal(r.before.contract, '渡资')
    assert.equal(r.after.contract, '再借')
    assert.equal(r.after.influences[0].source, phase(v, 'missed').id)
    assert.equal(r.after.at, at)
    assert.ok(validate(v, [{ kind: 'surety', id: '再借', state: 'declined', changedDecision: true }]).ok)
    assert.deepEqual(find(v, at - 1), [])
    assert.ok(!JSON.stringify(observe(v, '丁')).includes('逾期'))
    for (const terms of [{ amount: 2 }, { asset: '灯油' }, { minimum: 0 }])
      assert.deepEqual(find(run([...first, loan({ ...again, ...terms })], 18), 18), [])
  }
  const same = run([...setup(), loan(again)], 18)
  assert.deepEqual(find(same, 18), [])
  assert.equal(
    validate(same, [{ kind: 'surety', id: '再借', state: 'returned', changedDecision: true }]).ok,
    false
  )
})

test('no debt when invitation, trust, consent or initial delivery fails', () => {
  const trigger = { when: { 同意: true } }
  const base = [...setup({}, trigger), { op: 'domain.set', key: '同意', values: [true] }]
  check(run(base), 'expired')
  check(
    run([...base, event('yes', 0, { messages: [{ to: '乙', via: '家信', believes: { 同意: true } }] })]),
    'returned'
  )
  for (const v of [
    run(setup({}, { minimum: 1 })),
    run([...setup(), profile('甲', { 担保: 80 }, {}, ['代偿'])]),
    run([...setup(), profile('丙', {}, { 损失: 10 })])
  ]) {
    check(v, 'declined')
    assert.deepEqual(balances(v), [4, 0, 4])
    assert.equal(phase(v, 'missed'), undefined)
  }
  const v = run([...setup(), event('tax', 2, { actor: '吏', consume: { 丙钱: 2 } })])
  check(v, 'unfunded')
  assert.deepEqual(balances(v), [4, 0, 2])
  assert.equal(phase(v, 'missed'), undefined)
  assert.equal(mind(v, '甲').relations, undefined)
})

test('a failed repayment and an occupied borrower both leave a claim, with no fictitious return', () => {
  for (const action of [{ consume: { 乙钱: 3 } }, { duration: 2 }]) {
    const v = run([...setup(), event('away', 4, { actor: '乙', ...action })], 8)
    check(v, 'covered', 0, 4)
    assert.ok(['failed', 'expired'].includes(phase(v, 'return').status))
    assert.equal(phase(v, 'missed').at, 6)
    assert.deepEqual(balances(v), [0, action.duration ? 4 : 1, 4])
    assert.equal(records(v).returned, 0)
    assert.equal(mind(v, '丙', 5).relations, undefined)
  }
})

test('a refusal, a failed cover and a forbearance do not forgive the principal or invent recovery', () => {
  const ops = setup({ 留用: 10 })
  for (const change of [
    profile('甲', { 担保: 10, 拒付: 10 }),
    event('spend', 4, { actor: '甲', consume: { 甲钱: 2 } })
  ]) {
    const v = run([...ops, change])
    check(v, 'unpaid', 4)
    assert.equal(phase(v, 'recover'), undefined)
    assert.equal(mind(v, '丙').relations.at(-1).value, '未代偿')
  }
  const deferred = run([...ops, profile('丙', { 出借: 20, 宽限: 4 })])
  check(deferred, 'deferred', 4)
  assert.equal(phase(deferred, 'unpaid'), undefined)
  assert.equal(mind(deferred, '丙').relations.length, 1)
})

test('two counterparties sharing one balance compete atomically and removing a witness cannot change a decision', () => {
  const ops = setup()
  const v = run([
    ...ops,
    domain('戊'),
    domain('己'),
    domain('庚'),
    profile('戊', {}),
    profile('己', { 担保: 15 }),
    profile('庚', { 出借: 12 }),
    event('other', 0, { sets: { 戊钱: 0, 己钱: 4, 庚钱: 0 } }),
    loan({
      id: '外借',
      borrower: party('戊'),
      guarantor: party('己'),
      lender: { actor: '庚', balance: '丙钱' }
    })
  ])
  assert.deepEqual(
    suretiesAt(v).map((s) => s.state),
    ['returned', 'unfunded']
  )
  assert.equal(snapshot(v, 3).get('戊钱').value, 0)
  assert.equal(snapshot(v).get('丙钱').value, 4)
  const without = applyBatch(v.project, [loan({ witness: undefined })], 'revision')
  assert.equal(observe(v, '丁').length, 2)
  assert.equal(observe(without, '丁').length, 1)
  assert.deepEqual(
    suretiesAt(without).map((s) => s.decisions),
    suretiesAt(v).map((s) => s.decisions)
  )
  for (const actor of ['甲', '乙', '丙', '戊', '己', '庚', '外人'])
    assert.deepEqual(observe(v, actor), observe(without, actor))
  const removed = applyBatch(without.project, [{ op: 'remove', type: 'surety', id: '渡资' }], 'revision')
  assert.equal(suretiesAt(removed).length, 1)
  assert.equal(suretiesAt(removed)[0].state, 'returned')
  assert.equal(suretiesAt(v).length, 2)
})

test('invalid role, timing, identity and extension input is rejected before any event', () => {
  for (const extra of [
    { due: 3 },
    { partial: 4 },
    { recover: 8 },
    { witness: '甲' },
    { borrower: party('甲') },
    { borrower: { actor: '乙', balance: '甲钱' } },
    { guarantor: { actor: '甲', balance: '无余额' } }
  ])
    assert.throws(() => run(setup({}, extra)))
  assert.throws(() => run(setup().slice(1)), /缺少人物偏好/)
  const v = run(setup())
  v.project.extensions.surety.version = '2'
  assert.throws(() => evaluate(v.project), /版本不符/)
  assert.throws(() => run([...setup(), event('surety:2:渡资:missed-part', 1, {})]), /保留/)
})

test('authoring tools preview a surety, validate balances, inspect the ledger and preserve the canon', async (t) => {
  const a = authorTools(t, blank('港'))
  const changes = [...setup({ 分期: 20 }, { partial: 1 }), { op: 'advance', to: 8 }].map(
    ({ op, item, ...rest }) => ({ op, ...rest, ...item })
  )
  const result = await a.edit(changes, {
    objective: '核对借付',
    checks: [{ kind: 'surety', id: '渡资', state: 'covered', owedToLender: 0, owedToGuarantor: 3 }]
  })
  assert.equal(result.status, 'validated', JSON.stringify(result))
  const q = await a.query({
    draft: result.draft,
    type: 'surety',
    fields: ['owedToLender', 'owedToGuarantor']
  })
  assert.equal(q.results[0].data.owedToGuarantor, 3)
  assert.equal(a.db.head(a.book).through, 0)
})
