import test from 'node:test'
import assert from 'node:assert/strict'
import { blank, evaluate } from '../dist/project/schema.js'
import { compare } from '../dist/project/changes.js'

function book() {
  const p = blank('月台')
  p.horizon = 5
  p.domains = { 时刻: ['清晨', '傍晚'] }
  p.actions = [
    {
      id: '改点',
      at: 1,
      sets: { 时刻: '清晨' },
      messages: [{ to: '小林', via: '广播', believes: { 时刻: '清晨' } }]
    },
    { id: '出门', at: 2, actor: '小林', expects: { 时刻: '清晨' } },
    { id: '上车', at: 3, after: ['出门'], fragment: { title: '空座', track: '寻人', detail: '空无一人' } },
    { id: '雨停', at: 4 }
  ]
  p.passages = ['上车', '雨停'].map((event) => ({
    id: event,
    version: '1',
    event,
    text: event,
    chapter: event,
    reveals: []
  }))
  p.promises = [
    {
      question: '谁没来？',
      seed: { passage: '上车', version: '1', quote: '上车' },
      evidence: [],
      earliest: 2,
      due: 4
    }
  ]
  p.assets = ['上车', '雨停'].map((id) => ({
    name: id,
    kind: 'video',
    target: id,
    uri: 'local',
    credit: '作者',
    links: [{ kind: 'passage', id }]
  }))
  return p
}
test('changed upstream report flags unchanged text, quotes and media through two different edge types', () => {
  const p = book(),
    before = evaluate(p)
  p.actions[0].messages[0].via = '短信'
  const change = compare(before, evaluate(p))
  assert.deepEqual(
    change.events.map((e) => e.id),
    ['改点']
  )
  assert.deepEqual(change.stale, [])
  for (const impact of Object.values(change.impact)) {
    assert.deepEqual(
      impact.paths.map((e) => e.type),
      ['observation', 'cause']
    )
    assert.deepEqual(
      impact.passages.map((p) => p.passage),
      ['上车']
    )
    assert.equal(impact.passages[0].edited, false)
    assert.deepEqual(
      impact.assets.map((a) => a.name),
      ['上车']
    )
    assert.equal(impact.promises[0].anchors[0].quote, '上车')
  }
})
test('removed trigger retains old evidence, lost scene blocks adoption, reordered prose leaves events alone', () => {
  const p = book(),
    before = evaluate(p)
  p.actions[0].messages = []
  const change = compare(before, evaluate(p))
  assert.deepEqual(change.stale, ['上车'])
  assert.equal(change.impact.before.promises.length, 1)
  assert.deepEqual(change.impact.after.paths, [])
  const reordered = book()
  reordered.passages.reverse()
  const order = compare(before, evaluate(reordered))
  assert.deepEqual(order.events, [])
  assert.equal(order.impact.after.passages[0].passage, '雨停')
  assert.equal(order.impact.after.passages[0].evidence, false)
  assert.deepEqual(compare(before, before).impact.after.passages, [])
})
