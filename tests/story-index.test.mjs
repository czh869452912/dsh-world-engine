import { test } from 'node:test'
import assert from 'node:assert/strict'
import { storyIndex, trackNames } from '../src/client/story.js'

const note = { to: 'wen', via: '晚班船', memory: { note: '旧戳已封存' }, delay: 2 }
const event = { id: 'send', actor: 'he', at: 5, messages: [note] }
const head = {
  through: 5,
  project: {
    entities: [
      { kind: 'character', name: '闻笙', id: 'wen' },
      { kind: 'thread', name: '未拆的信', id: 'letter' }
    ],
    actions: [{ at: 9, id: 'future', actor: 'he' }],
    passages: [
      { chapter: '黎明', text: '信。' },
      { chapter: '黎明', text: '船。' },
      { chapter: '夜', text: '钟。' }
    ]
  },
  events: [event],
  review: { promises: [{ state: '已埋设' }, { state: '已回收' }] }
}
test('the author overview draws from accepted events and keeps a scheduled delivery separate from an action', () => {
  const before = storyIndex(head)
  assert.equal(before.chapters, 2)
  assert.equal(before.characters, 6)
  assert.equal(before.open, 1)
  assert.equal(before.cast.find((v) => v.id === 'he').action, event)
  assert.equal(before.cast.find((v) => v.id === 'he').message, undefined)
  assert.equal(before.cast.find((v) => v.id === 'wen').message, undefined)
  assert.deepEqual(
    before.upcoming.map((v) => v.at),
    [7, 9]
  )
  assert.doesNotMatch(JSON.stringify(before.upcoming), /旧戳已封存/)
  const atDelivery = storyIndex({ ...head, through: 7 })
  assert.equal(atDelivery.cast[0].message.note, '旧戳已封存')
  assert.equal(atDelivery.cast[0].message.source, 'send')
  assert.deepEqual(
    atDelivery.upcoming.map((v) => v.at),
    [9]
  )
  assert.equal(trackNames(head.project)('letter'), '未拆的信')
  assert.equal(trackNames(head.project)('未登记'), '未登记')
})
