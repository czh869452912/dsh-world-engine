import test from 'node:test'
import assert from 'node:assert/strict'
import { Library } from '../dist/project/store.js'
import { blank } from '../dist/project/schema.js'
import { editTask, submit, review, changesSince } from '../dist/application/tasks.js'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
test('recover failed objectives across restart, repair, reject, resubmit, recheck accepted revision', () => {
  const dir = mkdtempSync(join(tmpdir(), 'objective-')),
    file = join(dir, 'test.db')
  let db = new Library(file)
  try {
    db.createBound('A', blank('渡口'))
    const book = db.bound('A')
    db.bind('B', book)
    const task = '灯塔',
      base = 1
    const first = {
      task,
      base,
      step: 0,
      objective: '写到灯塔',
      checks: [{ kind: 'passage', id: 'p', contains: '灯塔' }],
      operations: [{ op: 'passage.write', chapter: '夜雨', id: 'p', text: '雨声' }]
    }
    assert.equal(editTask(db, book, first).status, 'blocked')
    assert.equal(submit(db, book, task, 1).request, null)
    assert.equal(db.list().length, 1)
    db.close()
    db = new Library(file)
    assert.equal(review(db, db.bound('B'), task).step, 1)
    const fix = { task, base, step: 1, operations: [{ ...first.operations[0], text: '灯塔' }] }
    assert.equal(editTask(db, book, fix).validation.ok, true)
    assert.equal(editTask(db, book, fix).step, 2)
    assert.throws(() => editTask(db, book, { ...fix, operations: first.operations }))
    const r = submit(db, book, task, 2)
    assert.equal(r.status, 'pending')
    assert.equal(submit(db, book, task, 2).request, r.request)
    assert.throws(() => editTask(db, book, { ...fix, step: 2 }))
    db.decide(r.request, false, '保留悬念')
    assert.equal(review(db, book, task).feedback, '保留悬念')
    assert.equal(review(db, book, task).status, 'rejected')
    editTask(db, book, { ...fix, step: 2 })
    const candidate = submit(db, book, task, 3)
    editTask(db, book, { ...first, task: '另一条线' })
    db.decide(candidate.request, true)
    assert.equal(review(db, book, task).committed, 2)
    assert.equal(review(db, book, '另一条线').status, 'stale')
    assert.deepEqual(changesSince(db, book, 1).passages, ['p'])
    assert.throws(() => review(db, 'other', task))
    assert.equal(db.tasks(book).length, 2)
  } finally {
    db.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
