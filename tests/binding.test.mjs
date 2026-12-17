import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Library } from '../dist/project/store.js'
import { blank } from '../dist/project/schema.js'
import { binding } from '../dist/dsh/binding.js'
test('session choice cannot silently cross books or fall back to a global default', () => {
  const db = new Library(':memory:')
  try {
    for (const name of ['A', 'B']) db.decide(db.propose(name, 0, name, blank(name)).request, true)
    db.bind('one', 'A')
    db.bind('two', 'B')
    db.bind('three', 'A')
    assert.equal(binding(db, 'one'), 'A')
    assert.equal(binding(db, 'two'), 'B')
    assert.equal(binding(db, 'three'), 'A')
    assert.throws(() => binding(db, 'four'))
    assert.throws(() => binding(db))
    db.record('A', 'one', 'world_preview', 'call1')
    assert.equal(db.trace('A')[0].call, 'call1')
    assert.equal(db.trace('B').length, 0)
  } finally {
    db.close()
  }
})
