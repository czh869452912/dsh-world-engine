import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, mind, observe } from '../dist/engine/index.js'
import { blank, scenario } from '../dist/project/schema.js'
import { applyBatch, validate } from '../dist/application/operations.js'
import { query } from '../dist/knowledge/query.js'
import { eventEvidence } from '../dist/project/evidence.js'
import { receiptUses } from '../dist/project/receipts.js'
import { signals } from '../dist/plugins/responses.js'

const event = (id, at, messages, other = {}) => ({ op: 'event.put', item: { id, at, messages, ...other } })
const tide = (to, via, citation, 潮 = '涨') => ({ to, via, citation, believes: { 潮 } })
const run = (ops, to = 9) => applyBatch(blank('渡口'), [...ops, { op: 'advance', to }], 'test')
function reports({ strict, cite, label = '潮亭', separate } = {}) {
  const d = (id, actor, channel, at) => ({
    op: 'dispatch.put',
    item: {
      id,
      faction: '渡船会',
      actor,
      role: '船工',
      key: '潮',
      at,
      until: 7,
      delay: 1,
      via: '瞭望',
      channel,
      cite,
      trust: { person: '守卫', min: 0 }
    }
  })
  const members = ['甲', '乙', '丙'].map((actor, i) => ({ actor, role: i === 1 ? '船工' : '探子' }))
  return [
    { op: 'domain.set', key: '潮', values: ['涨', '退'] },
    event(
      '私下评价',
      0,
      ['甲', '丙'].map((to) => ({
        to,
        via: '私语',
        memory: { note: '曾救我', trust: { person: '守卫', delta: 2 } }
      }))
    ),
    ...(separate
      ? [event('原甲', 0, [tide('甲', '瞭望', '潮亭')]), event('原丙', 0, [tide('丙', '瞭望', label)])]
      : [event('原消息', 0, [tide('甲', '瞭望', '潮亭'), tide('丙', '瞭望', label)])]),
    { op: 'faction.put', item: { id: '渡船会', purpose: '护渡', members } },
    d('一报', '甲', '口信', 1),
    d('二报', '丙', '复核', 3),
    {
      op: 'verify.put',
      item: {
        id: '核潮',
        actor: '乙',
        report: '一报',
        via: '复核',
        reward: 9,
        penalty: 8,
        at: 1,
        until: 7,
        distinctCitations: strict
      }
    }
  ]
}
const audit = (v, at) =>
  query(v, { type: 'verification', at, fields: ['original', 'comparison', 'delta'] }).results[0]
const check = (v, state) => assert.ok(validate(v, [{ kind: 'verification', id: '核潮', state }]).ok)

test('the author sees the actual common root, not a trust prerequisite, without changing legacy belief updates', () => {
  const v = run(reports())
  assert.equal(audit(v, 0), undefined)
  assert.equal(audit(v, 3).state, 'pending')
  assert.deepEqual(audit(v, 3).data, {})
  check(v, 'shared')
  const data = audit(v).data
  assert.equal(data.delta, 9)
  assert.equal(data.original.root, '原消息')
  assert.equal(data.comparison.root, '原消息')
  assert.equal(data.comparison.path.length, 2)
  assert.ok(!JSON.stringify(data).includes('私下评价'))
  assert.deepEqual(mind(v, '乙').trust, [{ person: '甲', score: 9 }])
  assert.equal(mind(v, '乙').citations, undefined)
  for (const secret of ['私下评价', '原消息', '曾救我', '守卫', '潮亭', 'society:'])
    assert.ok(!JSON.stringify(observe(v, '乙')).includes(secret))
  assert.deepEqual(observe(v, '丁'), [])
})

test('a second channel alone cannot corroborate an attribution when the recipient asks for distinct citations', () => {
  for (const config of [{ cite: false }, { cite: true }, { cite: true, separate: true }]) {
    const v = run(reports({ ...config, strict: true }))
    check(v, 'expired')
    assert.deepEqual(mind(v, '乙').trust, [])
  }
  const ops = reports({ cite: true, strict: true })
  const v = run([...ops, event('测量记录', 5, [tide('乙', '复核', '水尺', '退')])])
  check(v, 'distinct')
  assert.equal(audit(v).data.comparison.root, '测量记录')
  assert.deepEqual(mind(v, '乙', 5).trust, [])
  assert.deepEqual(mind(v, '乙', 6).trust, [{ person: '甲', score: -8 }])
  assert.equal(mind(v, '乙', 1).citations, undefined)
  assert.deepEqual(mind(v, '乙', 2).citations, [{ at: 2, via: '口信', citation: '潮亭', keys: ['潮'] }])
  assert.equal(observe(v, '乙', 4)[1].citation, '潮亭')
  const w = scenario(v.project)
  for (let i = 0; i <= 9; i++) assert.deepEqual(advance(w, 9, { from: advance(w, i) }).events, v.events)
})

test('the same public evidence gives the same character decision even if the author knows the two labels share an event', () => {
  const config = { cite: true, strict: true, label: '岸岗' }
  const one = run(reports(config)),
    two = run(reports({ ...config, separate: true }))
  check(one, 'shared')
  check(two, 'distinct')
  assert.deepEqual(observe(one, '乙'), observe(two, '乙'))
  assert.deepEqual(mind(one, '乙'), mind(two, '乙'))
  assert.equal(mind(one, '乙').trust[0].score, 9)
})

test('dispatch, verification and the mailbox agree on the actual envelope, label and field used', () => {
  const ops = reports({ separate: true, strict: true, cite: true })
  const letter = (to, via, citation, state = '涨') => ({
    ...tide(to, via, citation, state),
    believes: { 潮: state, 天色: '阴' },
    memory: { note: '同时收到的信' }
  })
  ops.unshift({ op: 'domain.set', key: '天色', values: ['阴'] })
  ops.find((o) => o.item?.id === '原甲').item.messages = [
    letter('甲', '闲谈', '市集'),
    letter('甲', '瞭望', '潮亭'),
    { ...letter('甲', '瞭望', '迟报', '退'), delay: 8 }
  ]
  ops
    .find((o) => o.item?.id === '私下评价')
    .item.messages.push({
      to: '甲',
      via: '私语',
      memory: { note: '另一人', trust: { person: '船工', delta: 4 } }
    })
  const v = run([
    ...ops,
    event('测量', 5, [
      letter('乙', '复核', '潮亭', '退'),
      letter('乙', '复核', '水尺', '退'),
      letter('乙', '闲谈', '茶馆', '退')
    ])
  ])
  check(v, 'distinct')
  const used = eventEvidence(v)
  assert.deepEqual(
    used.get('原甲').uses.map((u) => u.keys),
    [['潮']]
  )
  assert.deepEqual(
    used.get('测量').uses.map((u) => u.keys),
    [['潮']]
  )
  const first = audit(v).data.original.path[0]
  assert.deepEqual(
    used.get(first).uses.map((u) => u.keys),
    [['潮']]
  )
  assert.deepEqual(used.get('私下评价').uses.find((u) => u.id === first).keys, ['信任'])
  const read = receiptUses(v.events, v.through, v.project)
  const rows = signals(v.events, v.through, v.project)
  for (const [source, expected] of [
    ['原甲', [1]],
    ['测量', [1]],
    ['私下评价', [0, 1]]
  ]) {
    const messages = v.events.find((e) => e.id === source).messages
    for (const index of messages.keys()) {
      const state = expected.includes(index) ? 'acted' : 'open'
      assert.equal(read({ source, index })?.state ?? 'open', state)
      assert.equal(rows.find((r) => r.basis.source === source && r.basis.index === index).state, state)
    }
  }
  assert.equal(receiptUses(v.events, 5, v.project)({ source: '测量', index: 1 }), undefined)
})

test('a role may react to one directed attitude, not another dimension, a duplicate or contradictory evidence', () => {
  const factor = { person: '周', aspect: '履约', value: '逾期', weight: 12 }
  const note = (value, delay) => ({
    to: '林',
    via: '账房',
    delay,
    memory: { note: '账簿记录', attitude: { person: '周', aspects: { 履约: value, 亲近: 80 } } }
  })
  const ops = [
    { op: 'domain.set', key: '盘问', values: [true] },
    { op: 'profile.put', item: { id: '林', values: {}, fears: { 费时: 5 }, limits: [] } },
    {
      op: 'drive.put',
      item: {
        id: '问账',
        actor: '林',
        at: 1,
        until: 3,
        when: {},
        target: { 盘问: true },
        benefits: [],
        risks: ['费时'],
        influences: [factor]
      }
    },
    { op: 'rule.put', item: { id: '核账', actor: '林', needs: {}, sets: { 盘问: true } } }
  ]
  const v = run([...ops, event('账单', 0, [note('逾期', 2), note('逾期', 2)])])
  const e = v.events.find((e) => e.goal)
  assert.equal(e.at, 2)
  assert.equal(e.decision.assessment.score, 7)
  assert.deepEqual(eventEvidence(v).get('账单').uses[0].keys, ['履约'])
  const conflict = run([...ops, event('账单', 0, [note('逾期', 2), note('按期', 2)])])
  assert.equal(
    conflict.events.some((e) => e.goal),
    false
  )
  const late = run([...ops, event('账单', 0, [note('逾期', 4)])])
  assert.equal(
    late.events.some((e) => e.goal),
    false
  )
  ops[2].item.influences.push(factor)
  assert.throws(() => run(ops), /influence/)
})

test('a passive due-date check cannot act, transfer stock, read simultaneous events or retry later', () => {
  const notice = {
    id: 'notice',
    at: 2,
    after: ['open'],
    checkpoint: { unless: ['return'] },
    messages: [{ to: '乙', via: '到期' }]
  }
  const world = {
    world: '港',
    branch: '一',
    domains: { 币: [0, 1] },
    actions: [{ id: 'open', at: 0 }, { id: 'return', at: 1 }, notice]
  }
  assert.equal(advance(world, 4).events.length, 2)
  for (const extra of [
    { actor: '乙' },
    { at: 1 },
    { sets: { 币: 1 } },
    { after: [] },
    { needs: { 币: 1 } },
    { produce: { 币: 1 } },
    { checkpoint: { unless: ['open'] } },
    { checkpoint: { unless: ['none'] } }
  ])
    assert.throws(() =>
      advance({ ...world, actions: [...world.actions.slice(0, 2), { ...notice, ...extra }] }, 4)
    )
})
