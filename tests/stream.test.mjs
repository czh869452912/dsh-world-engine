import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { Library } from '../dist/project/store.js'
import { createSketch } from '../dist/application/sketch.js'
import { streamSketch } from '../dist/application/live.js'
import { candidate } from '../dist/application/tasks.js'
import { explorePaths } from '../dist/application/worldlines.js'
import { campus } from '../dist/sample/campus.js'
import { dispatch } from '../dist/dsh/remote.js'
function setup(db) {
  db.createBound('s', campus('文化祭'))
  const book = db.bound('s'),
    source = db.head(book).request
  const nodes = [5, 7].map((at) => ({ at, title: '目标' + at, key: randomUUID(), strength: 'guided' }))
  const { task, plan } = createSketch(db, 's', book, { source, intent: '', nodes })
  const view = candidate(db, book, task, 1)
  const paths = [1, 2].map((i) => ({
    id: '路径' + i,
    changes: nodes.slice(0, i).map((n) => ({ op: 'event.put', item: { id: 'beat-' + n.key, at: n.at } }))
  }))
  const scope = { session: 's', book, source, task, base: 1 }
  const watch = (db, cursor, session = 's') =>
    dispatch(db, { session, action: { op: 'sketchWatch', book, source, task, cursor } })
  const start = (signal = new AbortController().signal) =>
    streamSketch(db, { ...scope, signal }, view, 7, paths, plan.anchors)
  return { book, source, task, view, paths, plan, watch, start }
}
test('live progress before completion, cursor resume on another connection, final report parity', async () => {
  const temp = mkdtempSync(join(tmpdir(), 'world-ticks-')),
    file = join(temp, 'db')
  const db = new Library(file)
  let reader = new Library(file)
  try {
    const { start, watch, book, source, task, view, paths, plan } = setup(db)
    assert.ok(watch(reader).waiting)
    const result = start()
    const first = watch(reader)
    assert.equal(first.progress.at, 5)
    assert.equal(first.progress.paths[0].anchors[0].state, 'met')
    assert.equal(first.progress.paths[1].events.length, 1)
    assert.equal(first.progress.firstDifference, null)
    assert.equal(reader.sketch('s', book, source, task).report, null)
    assert.doesNotMatch(JSON.stringify(first), /recipe|proof|目标7/)
    assert.ok(watch(reader, first.cursor).unchanged)
    db.bind('other', book)
    assert.throws(() => watch(reader, undefined, 'other'), /草图/)
    reader.close()
    reader = new Library(file)
    assert.deepEqual(watch(reader), first)
    const report = JSON.parse(await result)
    assert.deepEqual(watch(reader).report, report)
    assert.equal(report.replay, undefined)
    const { replay } = watch(reader)
    assert.deepEqual(replay, reader.sketch('s', book, source, task).replay)
    const firstTick = replay.frames[0]
    assert.equal(firstTick.at, 5)
    assert.deepEqual(firstTick.paths, first.progress.paths)
    assert.doesNotMatch(JSON.stringify(firstTick), /recipe|proof|目标7/)
    assert.equal(replay.frames.at(-1).at, 7)
    assert.ok(replay.frames.at(-1).paths[1].events.length > firstTick.paths[1].events.length)
    assert.deepEqual(watch(reader, report.attempt), { unchanged: true })
    assert.deepEqual(
      report.paths,
      JSON.parse(JSON.stringify(explorePaths(view, db.registry, 7, paths, plan.anchors).paths))
    )
    assert.equal(db.head(book).request, source)
  } finally {
    reader.close()
    db.close()
    rmSync(temp, { recursive: true, force: true })
  }
})
test('aborted, superseded and stale requests cannot publish an incomplete sketch', async () => {
  const db = new Library(':memory:')
  try {
    const { start, watch, book, source, task } = setup(db)
    const ac = new AbortController(),
      pending = start(ac.signal)
    ac.abort()
    await assert.rejects(pending)
    assert.match(watch(db).failure, /取消/)
    const first = db.startStream('s', book, source, task),
      second = db.startStream('s', book, source, task)
    second.publish({ at: 6 })
    assert.throws(() => first.finish('{}'), /替代/)
    first.fail('过期')
    assert.equal(watch(db).progress.at, 6)
    db.decide(db.propose(book, 1, '推进', { ...db.head(book).project, horizon: 4 }).request, true)
    assert.throws(() => second.finish('{}'), /正史/)
    assert.equal(db.sketch('s', book, source, task).report, null)
  } finally {
    db.close()
  }
})
test('scheduled receipts explain a blocked path and a fresh replay can repair it without changing canon', async () => {
  const db = new Library(':memory:')
  try {
    const { book, task, source, view, plan, paths, watch } = setup(db)
    const scheduled = JSON.parse(plan.prompt.split('\n')[1]).scheduled
    assert.deepEqual(scheduled, [
      {
        actor: '小满',
        source: 'clarify',
        via: '夏禾的语音',
        delivered: 4,
        index: 0,
        believes: { 邀约对象: '小满' }
      }
    ])
    const scope = { session: 's', book, task, source, base: 1, signal: new AbortController().signal }
    const run = async () => JSON.parse(await streamSketch(db, scope, view, 7, paths, plan.anchors))
    for (const p of paths)
      Object.assign(p.changes[0].item, {
        actor: '小满',
        expects: { 邀约对象: '夏禾' },
        response: { source: 'fold', via: '纸条背面', index: 0, delivered: 1, reason: '想当面问她' }
      })
    const blocked = await run()
    assert.ok(blocked.repair)
    for (const path of blocked.paths) {
      assert.equal(path.valid, false)
      const [issue] = path.blockers
      assert.equal(issue.kind, 'belief')
      assert.equal(issue.expected, '夏禾')
      assert.equal(issue.actual, '小满')
      assert.equal(issue.basis.delivered, 4)
      assert.equal(issue.basis.source, 'clarify')
    }
    for (const p of paths) p.changes[0].item.expects.邀约对象 = '小满'
    assert.ok(watch(db, blocked.attempt).unchanged)
    const retry = run()
    assert.ok(watch(db, blocked.attempt).progress)
    const fixed = await retry
    assert.notEqual(fixed.attempt, blocked.attempt)
    assert.deepEqual(watch(db, blocked.attempt).report, fixed)
    assert.ok(fixed.paths.every((p) => p.valid && !p.blockers.length))
    assert.equal(fixed.repair, undefined)
    assert.deepEqual(watch(db).report, fixed)
    assert.equal(db.head(book).request, source)
  } finally {
    db.close()
  }
})
