import { test } from 'node:test'
import assert from 'node:assert/strict'
import { deliveryChanges } from '../dist/project/deliveries.js'

function at(through) {
  return {
    through,
    events: [
      {
        at: 5,
        id: 'boat',
        messages: [
          {
            to: 'wen',
            via: '渡船',
            delay: 2,
            memory: { note: '尚未收到的内容' },
            believes: { 旧戳: '已封存' }
          }
        ]
      }
    ]
  }
}
test('a silent advance exposes exactly one newly delivered message, without disclosing a future payload', () => {
  const planned = deliveryChanges({ through: 4, events: [] }, at(5))
  assert.equal(planned[0].state, '在途')
  assert.equal(planned[0].note, undefined)
  assert.equal(planned[0].beliefs, undefined)
  assert.deepEqual(deliveryChanges(at(5), at(6)), [])
  const arrived = deliveryChanges(at(6), at(7))
  assert.equal(arrived.length, 1)
  assert.equal(arrived[0].state, '送达')
  assert.deepEqual(arrived[0].beliefs, { 旧戳: '已封存' })
  assert.equal(arrived[0].source, 'boat')
  assert.deepEqual(deliveryChanges(at(7), at(8)), [])
  assert.equal(deliveryChanges(at(7), { through: 8, events: [] })[0].state, '移除')
})
