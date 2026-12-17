import test from 'node:test'
import assert from 'node:assert/strict'
import { cast, participants } from '../src/client/characters.js'

test('display names are independent of references and people do not appear via future receipts', () => {
  const project = {
    entities: [
      { kind: 'character', id: 'zhou', name: '周宁' },
      { kind: 'character', id: 'lee-1', name: '阿李' },
      { kind: 'character', id: 'lee-2', name: '阿李' },
      { kind: 'location', id: 'bridge', name: '桥' }
    ]
  }
  const label = cast(project)
  assert.equal(label('zhou'), '周宁')
  assert.equal(label('lee-1'), '阿李 · lee-1')
  assert.equal(label('小周'), '小周')
  const events = [
    {
      at: 3,
      actor: 'zhou',
      fragment: { relation: ['zhou', '杨哥', '同事'] },
      messages: [{ to: '未来访客', delay: 1 }]
    }
  ]
  assert.deepEqual(participants({ project, events, through: 3 }), ['zhou', '杨哥', 'lee-1', 'lee-2'])
  assert.ok(participants({ project, events, through: 4 }).includes('未来访客'))
})
