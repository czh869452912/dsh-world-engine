import test from 'node:test'
import assert from 'node:assert/strict'
import { mind, observe } from '@czh869452912/dsh-world-engine/engine'
import { campus } from '../dist/sample/campus.js'
import { evaluate } from '../dist/project/schema.js'
import { query } from '../dist/knowledge/query.js'
import { validate } from '../dist/application/operations.js'
test('a private intention, reader disclosure and a mistaken belief remain distinct', () => {
  const p = campus('背面'),
    view = evaluate(p)
  assert.deepEqual(view.review.disclosed, ['fold'])
  assert.equal(view.events.at(-1).id, 'pass')
  assert.equal(mind(view, '小满').relations.length, 3)
  assert.doesNotMatch(JSON.stringify([mind(view, '林澈'), observe(view, '夏禾')]), /暗恋|自作多情/)
  assert.equal(query(view, { type: 'gap' }).results.length, 1)
  assert.equal(query(view, { type: 'attitude', at: 0 }).results.length, 0)
  assert.ok(
    validate(view, [{ kind: 'attitude', actor: '小满', person: '林澈', aspect: '好感', equals: '暗恋' }]).ok
  )
  p.actions[2].messages[0].delay = 1
  const early = evaluate(p)
  assert.equal(early.events.at(-1).id, 'date')
  assert.equal(query(early, { type: 'gap' }).results.length, 0)
  assert.equal(mind(early, '小满').relations.find((r) => r.aspect === '好感').value, '暗恋')
  assert.equal(mind(early, '小满').relations.find((r) => r.aspect === '顾虑').at, 2)
})
test('simultaneous incompatible feelings are not resolved by arbitrary event order', () => {
  const p = campus('背面')
  p.actions[1].messages.push({
    to: '小满',
    via: '自白',
    memory: { note: '心情复杂', attitude: { person: '林澈', aspects: { 好感: false, 约定: 2 } } }
  })
  const rows = mind(evaluate(p), '小满').relations
  assert.equal(
    rows.some((r) => r.aspect === '好感'),
    false
  )
  assert.equal(rows.find((r) => r.aspect === '约定').value, 2)
})
