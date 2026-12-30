// Deterministic author tool and Web contract checks. Synthetic lines are
// inputs, not model output or a measure of extraction quality.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { blank } from '../dist/project/schema.js'
import { Library } from '../dist/project/store.js'
import { dispatch } from '../dist/dsh/remote.js'
import { sourceDomain } from '../dist/dsh/sources.js'
import { authorTools } from '../tests/world-tools-fixture.mjs'

const root = mkdtempSync(join(tmpdir(), 'review-flows-'))
const target = (draft) => ({ task: draft.split('@')[0], step: Number(draft.split('@')[1]) })
const size = (data) => JSON.stringify(data).length

async function exercise(chapters, run) {
  const file = join(root, chapters + '-' + run + '.db')
  const bookFile = join(root, 'station.txt')
  const lines = Array.from(
    { length: chapters },
    (_, i) =>
      '第' +
      (i + 1) +
      '章　' +
      (i === chapters - 1 ? '北站昨夜没有鸣钟。' : '第' + (i + 1) + '位旅客听到钟声。')
  )
  writeFileSync(bookFile, lines.join('\n'))
  const goal = {
    id: 'g',
    objective: '查明钟声来源',
    revision: 1,
    phase: 'active',
    activation: 'armed',
    roundsStarted: 1,
    maxGoalRounds: 3
  }
  const services = { goals: { get: () => goal } }
  const open = () => {
    const db = new Library(file)
    db.registry.register(sourceDomain(JSON.stringify({ original: bookFile })))
    return db
  }
  let db = open()
  try {
    const first = authorTools(null, blank('北站'), 'author', db, services)
    const { book } = first
    const web = (session, action) => dispatch(db, { session, action: { book, ...action } })
    const { version, source } = (await first.read({ capabilities: ['source.quotes'] }))[0].resources[0]
    const ids = lines.map((_, i) => 'w' + i)
    const claims = lines.map((quote, i) => ({
      op: 'claim.put',
      id: ids[i],
      status: 'reported',
      text: quote,
      supports: [{ source, version, locator: 'L' + (i + 1), quote }],
      ...(i === chapters - 1 && { counters: [{ ref: 'claim:w0' }] })
    }))
    const missing = (run * 13 + 7) % chapters
    const draft = await first.edit(
      claims
        .filter((_, i) => i !== missing)
        .map(({ counters, ...c }) => (counters && missing !== 0 ? { ...c, counters } : c)),
      {
        objective: goal.objective,
        checks: [
          { kind: 'coverage', refs: ids.map((id) => 'claim:' + id) },
          { kind: 'source.quotes', source, version, ids }
        ],
        checkpoint: { next: '补齐原文', open: ['未交付第' + (missing + 1) + '章'] }
      }
    )
    assert.equal(draft.status, 'blocked')
    assert.deepEqual(draft.validation.results[0].missing, ['claim:' + ids[missing]])
    const repaired = await first.edit([claims[missing], ...(missing === 0 ? [claims.at(-1)] : [])], {
      draft: draft.draft,
      checkpoint: { next: '查证来源', open: [] }
    })
    assert.equal(repaired.validation.claims.total, 1)
    assert.equal(repaired.validation.results[1].verified, chapters)
    const alternative = await first.edit(
      [{ op: 'claim.patch', id: ids.at(-1), changes: { status: 'confirmed' } }],
      {
        fromDraft: repaired.draft,
        objective: '另一种解释',
        checkpoint: { next: '核对当时位置' }
      }
    )
    assert.equal(alternative.validation.claims.total, 1)
    assert.equal((await first.read({ resume: true })).selection, 'required')
    web('author', { op: 'taskControl', ...target(repaired.draft), command: 'select' })
    db.close()
    db = open()
    goal.revision++
    const after = authorTools(null, undefined, 'author', db, services)
    const resume = await after.read({ resume: true })
    assert.equal(resume.selection, 'author')
    assert.equal(resume.draft, repaired.draft)
    assert.deepEqual(resume.validation.receipt, repaired.validation.receipt)
    if (chapters > 20) {
      const page = await after.read(resume.validation.results[1].read)
      assert.equal((await after.read(page.nextRead)).result.check.ids.at(-1), ids.at(-1))
    }
    db.bind('peer', book)
    const peer = authorTools(null, undefined, 'peer', db)
    await assert.rejects(peer.edit([claims[0]], { draft: repaired.draft }), /其他会话/)
    const copy = web('peer', { op: 'taskControl', ...target(repaired.draft), command: 'copy' })
    assert.equal((await peer.read({ task: copy.task })).acceptance.submission, 'unavailable')
    assert.equal((await after.read({ resume: true })).draft, repaired.draft)
    const sent = await after.submit(repaired.draft)
    writeFileSync(bookFile, '修订本\n' + lines.join('\n'))
    assert.throws(() => db.decide(sent.request, true), /未通过/)
    assert.equal(db.currentRevision(book), 1)
    writeFileSync(bookFile, lines.join('\n'))
    assert.equal(db.decide(sent.request, true).status, 'accepted')
    assert.equal(db.head(book).project.claims.length, chapters)
    return { chapters, run, missing: missing + 1, resumeChars: size(resume), verified: chapters }
  } finally {
    db.close()
  }
}

// Keep the original review input so the complete and heavily incomplete
// 5,000-item manifests can be compared independently.
async function completeManifest() {
  const claims = Array.from({ length: 5000 }, (_, i) => ({
    id: 'c' + i,
    text: '第' + i + '条',
    status: 'reported',
    tags: ['口供']
  }))
  const a = authorTools(null, { ...blank('规模检查'), claims })
  try {
    const edited = await a.edit([{ op: 'claim.put', id: 'new', text: '站钟响过' }], {
      objective: '核对条目',
      checkpoint: { next: '核对条目' },
      checks: [{ kind: 'coverage', refs: claims.map((c) => 'claim:' + c.id) }]
    })
    const task = dispatch(a.db, {
      session: 'author',
      action: { op: 'task', book: a.book, ...target(edited.draft) }
    })
    const resumed = await a.read({ resume: true })
    const draft = await a.read({ draft: edited.draft })
    for (const report of [draft, task, resumed]) {
      assert.equal(report.validation.results[0].ok, true)
      assert.equal(report.validation.results[0].check.count, 5000)
      assert.equal(report.validation.results[0].check.refs, undefined)
    }
    const definitions = Array.from(a.tools.values(), ({ name, description, parameters }) => ({
      name,
      description,
      parameters
    }))
    return {
      targets: claims.length,
      webChars: size(task),
      resumeChars: size(resumed),
      readChars: size(draft),
      toolChars: definitions.reduce((sum, item) => sum + size(item), 0),
      fields: definitions.reduce((sum, item) => sum + Object.keys(item.parameters.properties).length, 0)
    }
  } finally {
    a.db.close()
  }
}

try {
  const results = []
  for (const n of [2, 30]) for (let run = 0; run < 3; run++) results.push(await exercise(n, run))
  const db = new Library(':memory:')
  try {
    const a = authorTools(null, blank('清单'), 'author', db)
    const refs = Array.from({ length: 5000 }, (_, i) => 'claim:' + i)
    const edited = await a.edit([{ op: 'claim.put', id: '0', text: '第一项' }], {
      checks: [{ kind: 'coverage', refs }],
      checkpoint: { next: '核查缺失项目' }
    })
    const resumed = await a.read({ resume: true })
    const task = dispatch(db, {
      session: 'author',
      action: { op: 'task', book: a.book, ...target(edited.draft) }
    })
    assert.equal(task.validation.results[0].check.count, 5000)
    for (const result of [edited, resumed, task]) {
      const entry = result.validation.results[0]
      assert.equal(entry.check.refs, undefined)
      assert.deepEqual(entry.read, { draft: edited.draft, check: 0 })
      assert.ok(!JSON.stringify(result).includes(refs.at(-1)), 'end of manifest leaked into summary')
    }
    assert.equal(
      (await a.read({ ...resumed.validation.results[0].read, offset: 4980 })).result.check.refs.at(-1),
      refs.at(-1)
    )
    console.log(
      JSON.stringify({
        results,
        complete: await completeManifest(),
        incomplete: {
          targets: 5000,
          webChars: size(task),
          resumeChars: size(resumed),
          editChars: size(edited)
        }
      })
    )
  } finally {
    db.close()
  }
} finally {
  rmSync(root, { recursive: true, force: true })
}
