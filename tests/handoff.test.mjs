import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { blank } from '../dist/project/schema.js'
import { Library } from '../dist/project/store.js'
import { authorTools } from './world-tools-fixture.mjs'

const seed = { ...blank('灯'), claims: [{ id: 'old', text: '旧说', status: 'reported' }] }
const note = (id, text) => ({ op: 'claim.put', id, text })
const checks = [{ kind: 'coverage', refs: ['claim:first', 'claim:last'] }]
const checkpoint = { next: '核对第三页', open: ['暗线未证实'] }

test('selecting one draft explicitly carries progress to an independent workspace but never canon, grants, logs or approval', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'draft-handoff-'))
  const a = authorTools(t, seed, 'private-session-A', new Library(':memory:', undefined, dir))
  const b = new Library(':memory:', undefined, dir)
  t.after(() => {
    b.close()
    rmSync(dir, { recursive: true, force: true })
  })
  const req = a.db.head(a.book).request
  const v = a.db.versions
  const main = v.save('private-session-A', a.book, req)
  const draft = await a.edit([note('first', '第一页')], { objective: '全书复核', checkpoint, checks })
  await a.edit([note('other', '不公开')], { objective: '另一份草稿' })
  const selection = { task: draft.draft.split('@')[0], step: 1 }
  const source = v.fork('private-session-A', a.book, req, '协作/核证', selection)
  const raw = execFileSync('git', ['show', source.commit + ':draft.json'], {
    cwd: main.directory,
    windowsHide: true,
    encoding: 'utf8'
  })
  assert.match(raw, /全书复核/)
  assert.doesNotMatch(raw, /private-session|另一份草稿|不公开|settings|viewWrites|operations|preflight/)
  const preview = b.versions.inspect(main.repository, source.branch, source.commit)
  assert.equal(preview.draft, '全书复核')
  assert.throws(
    () =>
      v.preview('private-session-A', a.book, { request: req, branch: source.branch, commit: source.commit }),
    /工作稿/
  )
  const book = b.versions.open('B', main.repository, source.branch, source.commit)
  const tools = authorTools(null, undefined, 'B', b)
  assert.deepEqual(b.head(book).project, seed)
  const resumed = await tools.read({ resume: true })
  assert.equal(resumed.status, 'blocked')
  assert.equal(resumed.checkpoint.next, checkpoint.next)
  assert.deepEqual(resumed.validation.results[0].missing, ['claim:last'])
  assert.equal((await tools.submit(resumed.draft)).status, 'blocked')
  const last = await tools.edit([note('last', '尾页')], { draft: resumed.draft })
  const { request } = await tools.submit(last.draft)
  const accepted = b.decide(request, true)
  const ready = b.versions.save('B', book, accepted.request)
  const args = { request: req, branch: source.branch, commit: ready.tip }
  const diff = v.preview('private-session-A', a.book, args)
  assert.equal(diff.canPropose, true)
  const pr = v.propose('private-session-A', a.book, { ...args, proof: diff.proof })
  assert.equal(a.db.head(a.book).project.claims.length, 1)
  a.db.decide(pr.request, true)
  assert.equal(a.db.head(a.book).project.claims.length, 3)
  assert.equal((await a.read({ draft: draft.draft })).status, 'stale')
})

test('stale drafts rebase idempotently onto new canon with their original objective, checkpoint and checks', async (t) => {
  const a = authorTools(t, seed)
  const first = await a.edit([note('first', '甲')], { checkpoint, checks, objective: '核对原文' })
  const other = await a.edit([note('extra', '乙')])
  await assert.rejects(a.edit([], { draft: first.draft, base: 1, rebase: true }), /当前版本/)
  a.db.decide((await a.submit(other.draft)).request, true)
  const args = { draft: first.draft, base: 2, rebase: true }
  const result = await a.edit([], args)
  assert.equal(result.status, 'blocked')
  assert.equal(result.objective, '核对原文')
  assert.equal(result.rebasedFrom.step, 1)
  assert.equal(result.validation.receipt.rules, first.validation.receipt.rules)
  assert.equal((await a.edit([], args)).draft, result.draft)
  assert.equal((await a.read({ resume: true })).checkpoint.next, checkpoint.next)
  const rows = await a.query({ type: 'claim', draft: result.draft })
  assert.deepEqual(rows.results.map((r) => r.ref).sort(), ['claim:extra', 'claim:first', 'claim:old'])
  const done = await a.edit([note('last', '丙')], { draft: result.draft })
  assert.equal(done.status, 'validated')
  assert.equal(done.rebasedFrom.base, 1)
  assert.equal((await a.read({ draft: first.draft })).status, 'stale')
  assert.equal(a.db.head(a.book).project.claims.length, 2)
})

test('a stale same-record edit returns choices without saving, and a peer cannot move someone else’s task', async (t) => {
  const a = authorTools(t, seed)
  const first = await a.edit([note('old', '甲')])
  const other = await a.edit([note('old', '乙')])
  a.db.decide((await a.submit(other.draft)).request, true)
  const args = { draft: first.draft, base: 2, rebase: true }
  const clash = await a.edit([], args)
  assert.equal(clash.status, 'conflict')
  assert.deepEqual(clash.conflicts[0].path, ['claims', 'old'])
  assert.equal(a.db.tasks(a.book).length, 2)
  a.db.bind('B', a.book)
  const b = authorTools(null, undefined, 'B', a.db)
  await assert.rejects(b.edit([], args), /原会话/)
  const resolved = await a.edit([], { ...args, choices: { [clash.conflicts[0].key]: 'incoming' } })
  const record = await a.read({ draft: resolved.draft, refs: ['claim:old'] })
  assert.equal(record.results[0].data.text, '甲')
  assert.equal(a.db.head(a.book).project.claims[0].text, '乙')
})
