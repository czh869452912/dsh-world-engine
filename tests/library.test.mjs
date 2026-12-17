import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { Library } from '../dist/project/store.js'
import { blank } from '../dist/project/schema.js'
test('atomic proposal lifecycle across processes and concurrent reviewers', () => {
  const dir = mkdtempSync(join(tmpdir(), 'engine-')),
    path = join(dir, 'test.db')
  const a = new Library(path),
    b = new Library(path)
  try {
    const p = blank('星港')
    p.actions.push({ id: '雨', at: 0 })
    p.passages.push({ id: '一', version: '1', text: '雨停了', event: '雨', reveals: [] })
    a.propose('book', 0, '初稿', p, 'req')
    b.propose('book', 0, '另一稿', p, 'other')
    assert.equal(b.head('book'), null)
    a.decide('req', true)
    assert.equal(b.decide('req', true).status, 'accepted')
    assert.throws(() => b.decide('other', true), /过期/)
    b.decide('other', false)
    p.passages[0].text = '雨下大了'
    assert.throws(() => a.propose('book', 1, '改稿', p), /版本/)
    p.passages[0].version = '2'
    a.propose('book', 1, '改稿', p, 'pending')
    assert.throws(() => a.propose('book', 1, '不同请求', p, 'pending'), /冲突/)
  } finally {
    a.close()
    b.close()
  }
  const c = new Library(path)
  try {
    assert.equal(c.head('book').project.passages[0].text, '雨停了')
    assert.equal(c.read('pending').status, 'pending')
    c.decide('pending', true)
    assert.equal(c.head('book').project.passages[0].text, '雨下大了')
    assert.equal(c.list().length, 3)
  } finally {
    c.close()
    rmSync(dir, { recursive: true })
  }
})
