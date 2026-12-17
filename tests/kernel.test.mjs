import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  advance,
  beliefs,
  history,
  snapshot,
  impact,
  explain,
  observe,
  readWork,
  compareRuns
} from '@czh869452912/dsh-world-engine/engine'
import { harbor, hero, edition } from '../dist/sample/harbor.js'
import { theatre } from '../dist/sample/theatre.js'

const option = (s, id) => s.actions.find((a) => a.id === id)
const outcome = (run, id) => run.events.find((e) => e.id === id)
const roundtrip = (x) => JSON.parse(JSON.stringify(x))
const at = (run, t) => snapshot(run, t).get('快艇')

test('A contradictory declarations stop the whole tick with both sources', () => {
  const s = harbor(true)
  s.actions.push({ id: '另一道命令', at: 3, sets: { 航道: '开放' } })
  assert.throws(() => advance(s, 8), /Conflicting facts 航道: port, 另一道命令/)
  assert.equal(advance(s, 2).through, 2)
})
test('B a closed loop lists its members, unknown prerequisites fail validation', () => {
  const s = harbor(false)
  option(s, 'boat').after = ['sail']
  option(s, 'sail').after = ['boat']
  assert.throws(() => advance(s, 8), /boat -> sail -> boat/)
  option(s, 'boat').after = ['missing']
  assert.throws(() => advance(s, 8), /Unknown prerequisite/)
})
test('C borrowed then returned, historically true but no longer usable', () => {
  const run = advance(harbor(false, { returned: true }), 8)
  assert.equal(at(run, 3).value, '陆七')
  assert.equal(at(run, 4).value, '船主')
  assert.equal(at(run, 5).source, 'return')
  assert.equal(outcome(run, 'sail').status, 'failed')
  assert.deepEqual(outcome(run, 'sail').issues, [
    { kind: 'mismatch', key: '快艇', expected: '陆七', actual: '船主', source: 'return' }
  ])
  assert.equal(outcome(run, 'offshore'), undefined)
  assert.equal(outcome(advance(harbor(false), 8), 'sail').status, 'success')
  const prefix = run.events.findIndex((e) => e.id === 'return')
  assert.equal(snapshot(run, 5, prefix).get('快艇').value, '陆七')
  assert.deepEqual(
    history(run)
      .filter((f) => f.key === '快艇')
      .map((f) => [f.from, f.to]),
    [
      [0, 3],
      [3, 4],
      [4, null]
    ]
  )
  assert.throws(() => snapshot(run, 4, 2), /Partial tick/)
})
test('D letter at the tower does not give the absent heroine possession or knowledge', () => {
  const r = advance(harbor(true, { away: true }), 8)
  assert.equal(snapshot(r).get('信件').value, '灯塔')
  assert.equal(outcome(r, 'letter').status, 'failed')
  assert.equal(outcome(r, 'match'), undefined)
  assert.equal(r.waiting.find((w) => w.id === 'match').issues[0].kind, 'belief')
  assert.equal(beliefs(r.events, hero, 8).has('信件'), false)
  const s = harbor(true)
  option(s, 'letter').messages = []
  const unseen = advance(s, 8)
  assert.equal(snapshot(unseen).get('信件').value, hero)
  assert.equal(outcome(unseen, 'match'), undefined)
})
test('E private prose, metadata and dependency ids cannot piggyback on observations', () => {
  const s = harbor(true)
  const before = observe(advance(s, 8), hero)
  option(s, 'light').fragment.detail += '沈舟秘密托信'
  option(s, 'light').messages[0].fragment.secret = '幕后消息'
  option(s, 'parcel').fragment.title = '隐秘情报'
  const view = observe(advance(s, 8), hero)
  assert.deepEqual(view, before)
  assert.doesNotMatch(JSON.stringify(view), /密信|秘密|情报|幕后|parcel|hide|陆七/)
})
test('F edited, deleted, or outdated evidence cannot settle a promise', () => {
  const s = harbor(true)
  const r = advance(s, 8)
  for (const change of [
    (w) => {
      w.passages[3].text = '收起信，明天再看。'
    },
    (w) => {
      w.passages[3].version = '2'
    },
    (w) => {
      w.passages.splice(2, 1)
    },
    (w) => {
      w.passages.reverse()
    }
  ]) {
    const w = edition(s, true)
    change(w)
    assert.equal(readWork(w, r).promises[0].state, '待复核')
  }
})
test('two cuts reveal different facts without changing the event log', () => {
  const s = harbor(true)
  const r = advance(s, 8)
  const copy = structuredClone(r)
  const early = edition(s, true)
  const late = edition(s, true)
  late.id = '改编'
  const passage = { id: 'prologue', version: '1', event: 'parcel', text: '父亲交出信封。', reveals: ['托信'] }
  early.passages.unshift(passage)
  late.passages.push(passage)
  assert.deepEqual(readWork(early, r, 1).disclosed, ['托信'])
  assert.deepEqual(readWork(late, r, 1).disclosed, ['seal'])
  assert.deepEqual(r, copy)
  assert.throws(() => readWork(early, advance(harbor(false), 8)), /Wrong world/)
})
test('delayed news permits a reasonable but unsuccessful attempt', () => {
  const informed = advance(harbor(true), 8)
  const late = advance(harbor(true, { informed: false }), 8)
  assert.equal(outcome(informed, 'sail'), undefined)
  assert.equal(outcome(informed, 'hide').status, 'success')
  assert.equal(outcome(late, 'sail').status, 'failed')
  assert.equal(outcome(late, 'sail').issues[0].key, '航道')
  assert.equal(beliefs(late.events, '陆七', 5).get('航道').value, '开放')
  assert.equal(beliefs(late.events, '陆七', 7).get('航道').value, '封港')
  assert.deepEqual(outcome(late, 'sail').informedBy, ['initial'])
})
test('cross-genre contention has stable winners and a missed deadline', () => {
  const s = theatre(true)
  const r = advance(s, 6)
  assert.equal(outcome(r, '领衣-甲').status, 'success')
  assert.equal(outcome(r, '领衣-乙').issues[0].kind, 'busy')
  assert.equal(outcome(r, '赶往剧场').status, 'expired')
  assert.equal(snapshot(r).get('登台').value, false)
  assert.equal(snapshot(advance(theatre(false), 6)).get('登台').value, true)
  s.actions.reverse()
  assert.deepEqual(advance(s, 6).events, r.events)
})
test('replay, incremental execution and serialized budget resumption agree', () => {
  for (const s of [theatre(), harbor(true), harbor(false, { returned: true })]) {
    const direct = advance(s, 10)
    let r = advance(s, 10, { budget: 0 })
    for (let i = 0; r.paused && i < 20; i++) r = advance(s, 10, { budget: 1, from: roundtrip(r) })
    assert.deepEqual(r, direct)
    for (let i = 0; i <= 10; i++) {
      const prefix = advance(s, i)
      assert.deepEqual(snapshot(roundtrip(direct), i), snapshot(prefix))
      assert.deepEqual(advance(s, 10, { from: prefix }), direct)
    }
  }
  assert.throws(() => advance(harbor(false), 8, { from: advance(harbor(true), 4) }), /Stale/)
})
test('knowledge dependencies and physical provenance remain distinct', () => {
  const r = advance(harbor(true), 8)
  const path = impact(r, ['port'])
  assert.ok(path.paths.some((p) => p.type === 'observation' && p.to === 'hide'))
  assert.ok(path.paths.some((p) => p.type === 'cause' && p.to === 'letter'))
  assert.ok(path.affected.includes('match'))
  assert.ok(!path.affected.includes('seal'))
  assert.ok(explain(r, 'match').some((e) => e.id === 'port'))
})
test('a counterfactual changes only dependent outcomes and preserves the original', () => {
  const r = advance(theatre(), 6)
  const before = structuredClone(r)
  const comparison = compareRuns(r, advance(theatre(false), 6))
  assert.ok(
    comparison.changes.some((c) => c.id === '替补登台' && c.before === 'expired' && c.after === 'success')
  )
  assert.ok(!comparison.changes.some((c) => c.id.startsWith('领衣')))
  assert.deepEqual(r, before)
  for (const fact of history(r)) {
    assert.equal(snapshot(r, fact.from, fact.revision).get(fact.key).source, fact.source)
  }
})
test('contradictory reports and missing conditions lead to a wait with reasons', () => {
  const s = theatre(false)
  option(s, '准备').messages.push({ to: '替补', via: '电话', believes: { 首演: '取消' } })
  delete option(s, '准备').sets.戏服
  const r = advance(s, 2)
  assert.equal(r.waiting.find((w) => w.id === '赶往剧场').issues[0].kind, 'belief')
  assert.equal(r.waiting.find((w) => w.id === '领衣-甲').issues[0].kind, 'unknown')
  assert.equal(outcome(r, '领衣-乙'), undefined)
})
