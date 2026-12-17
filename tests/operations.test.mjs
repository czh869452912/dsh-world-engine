import test from 'node:test'
import assert from 'node:assert/strict'
import { applyBatch, command, check, validate } from '../dist/application/operations.js'
import { blank } from '../dist/project/schema.js'
const ops = command.array().parse([
  { op: 'domain.set', key: '位置', values: ['岸', '岛'] },
  { op: 'entity.put', item: { kind: 'character', id: '林', name: '林' } },
  { op: 'advance', to: 4 },
  { op: 'event.put', item: { id: '船', at: 3, sets: { 位置: '岛' } } },
  { op: 'passage.write', id: 'p', text: '林上岸了。', event: '船', chapter: '渡口' }
])
test('batch edits leave the source untouched and validation returns actionable evidence', () => {
  const p = blank('渡口')
  const r = applyBatch(p, ops, 'v')
  assert.deepEqual(p, blank('渡口'))
  const checks = check.array().parse([
    { kind: 'fact', key: '位置', at: 4, equals: '岛' },
    { kind: 'undisclosed', actor: '林', key: '位置', through: 4 },
    { kind: 'passage', id: 'p', contains: '上岸' }
  ])
  assert.equal(validate(r, checks).ok, true)
  const bad = applyBatch(
    p,
    [
      ...ops,
      { op: 'message.add', event: '船', message: { to: '林', via: '广播', believes: { 位置: '岛' } } }
    ],
    'v'
  )
  assert.equal(validate(bad, checks).results[1].source, '船')
  assert.equal(validate(bad, checks).ok, false)
  assert.throws(() => applyBatch(p, [...ops, { op: 'remove', type: 'event', id: 'missing' }], 'v'))
  assert.throws(() => command.parse({ op: 'approve' }))
  assert.equal(
    validate(applyBatch(p, [...ops, { op: 'remove', type: 'event', id: '船' }], 'v'), []).ok,
    false
  )
})
