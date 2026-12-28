import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { Library } from '../dist/project/store.js'
import { blank } from '../dist/project/schema.js'
import { editTask } from '../dist/application/tasks.js'
import { recoverTask } from '../dist/application/recovery.js'
import { inspectArchive } from '../dist/project/archive.js'

// Exercise the storage and replay path directly. Synthetic material has no
// literary significance. No DSH credentials or model calls are needed.
const steps = Number(process.argv[2] || 100)
assert.ok(Number.isInteger(steps) && steps >= 20 && steps <= 1000)
const dir = mkdtempSync(join(tmpdir(), 'world-steps-'))
const file = join(dir, 'library.db')
const db = new Library(file)
const task = 'scale',
  session = 'synthetic'
let seed = 11
function passage() {
  return Array.from({ length: 1000 }, () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return String.fromCharCode(0x4e00 + (seed >>> 20))
  }).join('')
}
try {
  db.createBound(session, blank('连续写稿测试'))
  const book = db.bound(session)
  const pages = []
  let expanded = 0
  const start = performance.now()
  for (let i = 0; i < steps; i++) {
    pages.push(passage())
    const r = editTask(
      db,
      book,
      {
        task,
        step: i,
        base: 1,
        ...(i === 0 && {
          objective: '连续保存与恢复',
          checks: [{ kind: 'coverage', refs: Array.from({ length: steps }, (_, n) => 'passage:p' + n) }]
        }),
        checkpoint: { next: '处理第' + (i + 2) + '段' },
        operations: [{ op: 'passage.write', id: 'p' + i, chapter: '第一章', text: pages[i] }]
      },
      true,
      session
    )
    assert.equal(r.status, i === steps - 1 ? 'validated' : 'blocked')
    expanded += Buffer.byteLength(db.task(book, task, i + 1).payload)
  }
  const elapsedMs = Math.round(performance.now() - start)
  const reader = new DatabaseSync(file, { readOnly: true })
  let stored
  try {
    stored = reader
      .prepare(
        'SELECT (SELECT sum(length(CAST(payload AS BLOB))) FROM creative_tasks)+(SELECT sum(length(content)) FROM draft_chunks) bytes'
      )
      .get().bytes
  } finally {
    reader.close()
  }
  const begin = performance.now()
  const result = recoverTask(db, book, session, 1)
  assert.equal(result.validation.ok, true)
  const resumeMs = Math.round(performance.now() - begin)
  for (const step of [1, Math.floor(steps / 2), steps]) {
    const draft = JSON.parse(db.task(book, task, step).payload)
    assert.deepEqual(
      draft.project.passages.map((p) => p.text),
      pages.slice(0, step)
    )
  }
  console.log(
    JSON.stringify({
      steps,
      characters: steps * 1000,
      expandedBytes: expanded,
      storedBytes: stored,
      databaseBytes: statSync(file).size,
      reduction: 1 - stored / expanded,
      elapsedMs,
      resumeMs
    })
  )
  assert.ok(stored < expanded * 0.5)
  if (process.argv.includes('--archive')) {
    const exporting = performance.now()
    const { file: archive } = db.exportProject(session, book, db.head(book).request)
    const exportMs = Math.round(performance.now() - exporting)
    const inspecting = performance.now()
    const info = inspectArchive(archive)
    assert.equal(info.steps, steps)
    assert.equal(info.tasks, 1)
    const inspectMs = Math.round(performance.now() - inspecting)
    console.log(
      JSON.stringify({
        format: archive.subarray(0, 10).toString(),
        archiveBytes: archive.length,
        exportMs,
        inspectMs
      })
    )
    const restoring = performance.now()
    const target = new Library(join(dir, 'second.db'))
    try {
      const copy = target.importProject('other', archive, '测试副本')
      assert.notEqual(copy, book)
      const restoreMs = Math.round(performance.now() - restoring)
      for (const n of [1, Math.floor(steps / 2), steps]) {
        const draft = JSON.parse(target.task(copy, task, n).payload)
        assert.deepEqual(
          draft.project.passages.map((p) => p.text),
          pages.slice(0, n)
        )
      }
      const resumed = recoverTask(target, copy, 'other', 1)
      assert.equal(resumed.validation.ok, true)
      assert.equal(resumed.step, steps)
      assert.equal(resumed.objectiveVersion, result.objectiveVersion)
      assert.deepEqual(resumed.checkpoint, result.checkpoint)
      assert.deepEqual(resumed.validation.receipt, result.validation.receipt)
      console.log(JSON.stringify({ restoreMs, restoredSteps: resumed.step, verified: true }))
    } finally {
      target.close()
    }
  }
} finally {
  db.close()
  rmSync(dir, { recursive: true, force: true })
}
