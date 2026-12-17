import test from 'node:test'
import assert from 'node:assert/strict'
import { Library } from '../dist/project/store.js'
import { dispatch } from '../dist/dsh/remote.js'
import { readScene } from '../dist/dsh/scene.js'
import { authorContext } from '../dist/services/context.js'

test('a pinned star is time-bound, scoped to a session and re-resolved from the selected viewpoint', () => {
  const db = new Library(':memory:')
  try {
    const run = (action) => dispatch(db, { session: 'A', action })
    const { book, head, stamp } = run({ op: 'create', name: '文化祭', sample: 'campus' })
    db.bind('B', book)
    const focus = { base: 1, kind: 'event', key: 'pass', time: 3, viewer: '' }
    const pin = (f) => run({ op: 'pinNode', book, focus: f })
    const read = (session = 'A') => JSON.parse(readScene(db, book, session, { selected: true }))
    assert.throws(() => pin({ ...focus, time: 1 }), /找不到/)
    assert.throws(() => pin({ ...focus, time: 4 }), /时刻/)
    pin(focus)
    assert.notDeepEqual(run({ op: 'state', stamp }), { unchanged: true })
    assert.match(authorContext(db, head, 'A').text, /星图对象/)
    assert.throws(() => read('B'), /选段/)
    assert.equal(read().selection.ref, 'event:pass')
    pin({ ...focus, kind: 'person', key: '小满' })
    assert.equal(read().selection.ref, 'character:小满')
    assert.throws(() => pin({ ...focus, viewer: '林澈' }), /找不到/)
    pin({ ...focus, viewer: '林澈', key: '0' })
    assert.doesNotMatch(JSON.stringify(read()), /暗恋|夏禾|event:|转交/)
    run({ op: 'pin', book, base: 1, passage: head.project.passages[0].id, start: 0, end: 1 })
    assert.equal(read().selection.quote.length, 1)
    pin(focus)
    assert.equal(db.focus(book, 'A'), undefined)
    const candidate = db.propose(book, 1, '下一版', head.project)
    db.decide(candidate.request, true)
    assert.throws(() => read(), /重新选择/)
    pin(null)
    assert.equal(db.nodeFocus(book, 'A'), undefined)
  } finally {
    db.close()
  }
})
