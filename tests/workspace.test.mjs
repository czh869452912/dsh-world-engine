import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import test from 'node:test'
import { dispatch } from '../dist/dsh/remote.js'
import { encodeResponse } from '../dist/dsh/response.js'
import { decodeResponse, responseEncoding } from '../src/client/response.js'
import { Library } from '../dist/project/store.js'
import { project } from '../scripts/fixture-scale.mjs'

test('large author responses compress only on negotiation and preserve the legacy JSON exactly', async (t) => {
  const { db } = setup(t)
  const body = dispatch(db, { session: 'author', action: { op: 'state' } })
  const json = JSON.stringify({ ...body, title: 'gzip: 日落 🕯️\n引文“灯”', missing: undefined })
  assert.equal(await encodeResponse(json), json)
  assert.equal(await encodeResponse(json, 'unknown'), json)
  assert.equal(await encodeResponse('{"unchanged":true}', 'gzip'), '{"unchanged":true}')
  const wire = await encodeResponse(json, responseEncoding())
  assert.ok(wire.startsWith('gzip:') && wire.length < json.length / 2)
  assert.equal(JSON.stringify(await decodeResponse(wire)), json)
  assert.equal(JSON.stringify(await decodeResponse(json)), json)
  await assert.rejects(decodeResponse('gzip:broken'))
})

function longBook() {
  const p = project(53).project
  for (const [i, page] of p.passages.entries()) page.chapter = '章' + i
  // A single long paragraph must remain selectable without returning its
  // neighbours or attaching the whole book to the directory.
  p.passages[0].text = '只属于首段' + '灯亮了。'.repeat(25000)
  p.passages[1].chapter = '章0'
  p.passages[2].chapter = '章0'
  return p
}

function setup(t) {
  const db = new Library(':memory:')
  t.after(() => db.close())
  db.createBound('author', longBook())
  const book = db.bound('author')
  const request = db.head(book).request
  const run = (action, options = {}) =>
    dispatch(db, { session: 'author', workspace: 'directory', action, ...options })
  const page = (index, fields = {}) => run({ op: 'manuscriptPage', book, request, index, ...fields })
  const timeline = (fields = {}) => run({ op: 'timelinePage', book, request, ...fields })
  return { db, book, request, run, page, timeline }
}

test('large books start with an author directory only on explicit request and never reuse it as a head', (t) => {
  const { db, book, request, run } = setup(t)
  const first = run({ op: 'state' })
  const { stamp, directory } = first
  assert.equal(directory.request, request)
  assert.equal(directory.excerpt.index, 52)
  assert.equal(directory.chapters, 51)
  assert.equal(directory.cast, 1)
  assert.equal(directory.events, 53)
  assert.equal(directory.beats, 53)
  assert.equal(directory.last.title, '第53盏灯')
  assert.ok(!first.head && !first.pulse && !first.reuseHead)
  assert.ok(JSON.stringify(first).length < 32768)
  assert.doesNotMatch(JSON.stringify(first), /只属于首段|岸边一片漆黑|观察船只/)
  assert.deepEqual(run({ op: 'state', stamp }), { unchanged: true })
  const legacy = run({ op: 'state', stamp }, { workspace: undefined })
  assert.equal(legacy.head.request, request)
  assert.ok(legacy.pulse && !legacy.directory)
  db.setFocus(book, { base: 1, passage: 'u1-1', start: 0, end: 5 }, 'author')
  const update = run({ op: 'state', stamp })
  assert.deepEqual(update.directory.excerpt, { index: 0, chapter: '章0', pinned: true, text: '只属于首段' })
  db.bind('second', book)
  assert.deepEqual(run({ op: 'state' }, { session: 'second' }).directory.excerpt, directory.excerpt)
  const reuse = run({ op: 'state' }, { knownHead: { request, book } })
  assert.equal(reuse.reuseHead, request)
  assert.ok(!reuse.directory && !reuse.head && !reuse.pulse)
  assert.ok(run({ op: 'state' }, { knownHead: { book, request: 'wrong' } }).directory)
  const small = run({ op: 'create', name: '小书', sample: true }, { session: 'small' })
  assert.ok(small.head && small.pulse && !small.directory)
  assert.deepEqual(run({ op: 'state', stamp: small.stamp }, { session: 'small', workspace: undefined }), {
    unchanged: true
  })
})

test('directory pages keep chapter boundaries, search offsets, whole text, timeline order and exact targets', (t) => {
  const { db, book, request, page, timeline } = setup(t)
  const token = db.changeToken()
  const first = page(0)
  assert.equal(first.request, request)
  assert.equal(first.items.length, 1)
  assert.equal(first.items[0].text, db.head(book).project.passages[0].text)
  assert.equal(first.chapter.count, 3)
  const next = page(1)
  assert.equal(next.first, 1)
  assert.deepEqual(
    next.items.map((v) => v.id),
    ['u2-1', 'u3-1']
  )
  assert.equal(next.event.id, 'e2')
  assert.equal(next.event.title, '第2盏灯')
  assert.deepEqual(page(undefined, { passage: 'u2-1' }), next)
  assert.throws(() => page(1, { passage: 'u2-1' }), /标识或序号/)
  assert.throws(() => page(undefined), /标识或序号/)
  assert.throws(() => page(undefined, { passage: 'deleted' }), /段落已变化/)
  assert.doesNotMatch(JSON.stringify(next), /只属于首段|观察船只/)
  assert.equal(page(52).menu.offset, 48)
  assert.equal(page(52).menu.items.length, 3)
  assert.deepEqual(
    page(52, { term: '第22盏灯' }).menu.items.map((r) => r.start),
    [21]
  )
  assert.equal(page(52, { term: '无匹配' }).menu.total, 0)
  assert.equal(page(1, { term: '灯亮了', menu: 24 }).menu.items[0].start, 24)
  assert.equal(timeline({ event: 'e1' }).offset, 40)
  const ids = [0, 20, 40].flatMap((offset) => timeline({ offset }).items.map((e) => e.id))
  assert.deepEqual(
    ids,
    db
      .head(book)
      .events.map((e) => e.id)
      .reverse()
  )
  assert.equal(timeline().items[0].passage, 52)
  assert.throws(() => timeline({ offset: 55 }), /时间线/)
  assert.throws(() => timeline({ event: 'e1', offset: 0 }), /事件或页码/)
  assert.throws(() => timeline({ event: 'no' }), /事件/)
  assert.throws(() => page(-1))
  assert.throws(() => page(53), /段落/)
  assert.throws(() => page(52, { menu: 80 }), /目录/)
  assert.equal(db.changeToken(), token)
})

test('a bound page cannot cross a different book, a fork, a pending proposal or a new acceptance', (t) => {
  const { db, book, request, page, timeline, run } = setup(t)
  const state = run({ op: 'state' })
  const other = run({ op: 'create', name: '另一本', sample: false }, { session: 'other' })
  assert.throws(() => page(2, { book: other.book }), /绑定/)
  assert.throws(() => page(2, { request: other.head.request }), /更新/)
  const project = db.head(book).project
  const [target] = db.publishLines('author', book, [
    { name: '支线', project, origin: { kind: 'fork', parents: [request] } }
  ])
  const switched = run({ op: 'lineSwitch', book, target }, { knownHead: { book, request } })
  assert.equal(switched.directory.branch, '支线')
  assert.notEqual(switched.directory.request, request)
  assert.throws(() => timeline(), /绑定/)
  assert.throws(() => timeline({ book: target }), /更新/)
  run({ op: 'lineSwitch', book: target, target: book })
  const last = project.passages.at(-1)
  last.text += '最新版本。'
  last.version = 'v2'
  const proposed = db.propose(book, 1, '修订', project)
  const waiting = run({ op: 'state', stamp: state.stamp })
  assert.equal(waiting.directory.request, request)
  assert.equal(waiting.pending[0].request, proposed.request)
  assert.throws(() => page(1, { request: proposed.request }), /更新/)
  db.decide(proposed.request, true)
  assert.throws(() => page(1), /更新/)
  assert.throws(() => timeline(), /更新/)
  const refreshed = run({ op: 'state', stamp: waiting.stamp }, { knownHead: { book, request } })
  assert.equal(refreshed.directory.request, proposed.request)
  assert.match(refreshed.directory.excerpt.text, /最新版本/)
  const old = run({ op: 'read', book, request })
  assert.doesNotMatch(old.project.passages.at(-1).text, /最新版本/)
})

test('legacy and indexed catalogues agree after reopening, including staged reader counts, without backfilling', () => {
  const temp = mkdtempSync(join(tmpdir(), 'world-entry-'))
  const file = join(temp, 'catalog.db')
  let db = new Library(file)
  try {
    const p = longBook()
    p.works[0].units[0].result.draft = true
    db.createBound('author', p)
    const book = db.bound('author')
    const entries = db.list()
    const lines = db.lines(book)
    assert.equal(lines[0].versions[0].authorCut, 53)
    assert.equal(lines[0].versions[0].cut, 52)
    const original = db.head(book)
    const draft = {
      project: p,
      session: 'author',
      objective: '创作草稿',
      passed: true,
      operations: [{ op: 'advance' }, { op: 'passage.write', chapter: '原来标题', text: p.passages[0].text }]
    }
    db.saveStep(book, 'old', 1, 1, JSON.stringify(draft))
    db.saveStep(book, 'new', 1, 1, draft)
    db.saveStep(book, 'new', 1, 2, { ...draft, operations: [], passed: false })
    const snapshot = () => ({
      tasks: db.tasks(book),
      history: db.taskHistory(book, 'new', 2),
      live: db.liveDraft(book, 'author', 1)
    })
    const tasks = snapshot()
    assert.deepEqual(
      tasks.tasks.map((r) => [r.caption, r.passed]),
      [
        ['原来标题', 0],
        ['原来标题', 1]
      ]
    )
    assert.equal(tasks.live.step, 2)
    assert.equal(db.liveDraft(book, 'other', 1), undefined)
    assert.deepEqual(
      tasks.history.map((r) => r.state),
      ['validated', 'blocked']
    )
    db.close()
    const old = new DatabaseSync(file)
    assert.ok(old.prepare('SELECT max(length(meta)) n FROM task_catalog').get().n < 300)
    old.exec('DROP TABLE entry_catalog; DROP TABLE task_catalog')
    old.close()
    db = new Library(file)
    const token = db.changeToken()
    assert.deepEqual(db.list(), entries)
    assert.deepEqual(db.lines(book), lines)
    assert.deepEqual(snapshot(), tasks)
    assert.equal(db.summary('author').world, p.world)
    assert.deepEqual(db.head(book), original)
    assert.equal(
      dispatch(db, { session: 'author', workspace: 'directory', action: { op: 'state' } }).directory.base,
      0
    )
    assert.equal(db.changeToken(), token)
  } finally {
    db.close()
    rmSync(temp, { recursive: true, force: true })
  }
})
