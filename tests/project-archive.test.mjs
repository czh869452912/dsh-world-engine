import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { brotliDecompressSync } from 'node:zlib'
import { Library } from '../dist/project/store.js'
import { blank } from '../dist/project/schema.js'
import { inspectArchive, openArchive, packArchive } from '../dist/project/archive.js'
import { dispatch } from '../dist/dsh/remote.js'
import { applyBatch } from '../dist/application/operations.js'
import { editTask, candidate, review, submit } from '../dist/application/tasks.js'
import { keepSample, sampleHistory, previewSample } from '../dist/application/samples.js'
import { createSketch } from '../dist/application/sketch.js'
import { streamSketch } from '../dist/application/live.js'
import { authorized } from '../dist/application/viewWriter.js'
import { planLines } from '../dist/application/lineage.js'
import { campus } from '../dist/sample/campus.js'
import { historyOps, planning, historyWrites } from '../scripts/fixture-history.mjs'

const author = 'original-conversation-do-not-copy'
const pixel =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFgAI/ScL2WQAAAABJRU5ErkJggg=='
function library(t) {
  const db = new Library(':memory:')
  t.after(() => db.close())
  return db
}
function pack(db, session = author) {
  const book = db.bound(session)
  return db.exportProject(session, book, db.workingHead(book).request).file
}
function send(db, session, transfer) {
  return dispatch(db, { session, action: { op: 'projectFile', transfer } })
}
function submitImport(db, session, token, title) {
  return dispatch(db, { session, action: { op: 'projectImport', token, title } })
}
function upload(db, session, file, start = 0, end = file.length, token) {
  return send(db, session, {
    kind: 'upload',
    size: file.length,
    offset: start,
    token,
    data: file.subarray(start, end).toString('base64')
  })
}
function rewrite(file, modify) {
  const { info, rows } = openArchive(file)
  const records = [...rows()]
  modify(records, info)
  return packArchive(info, records)
}

test('one family round trips across restart with its lines, quotes, works, media and author notes', (t) => {
  const source = library(t)
  const project = applyBatch(blank('取信'), [...historyOps, ...planning, ...historyWrites], 'h1').project
  source.createBound(author, project)
  source.createBound('other', blank('这本书绝不能出现在文件中'))
  const book = source.bound(author)
  source.setAuthorSettings(author, book, 1, {
    follow: true,
    perspective: 'external',
    primary: 'main',
    views: [{ work: 'main', voice: '简洁', perspective: 'character', actor: 'lan', isolated: true }]
  })
  source.decideBrief(author, book, 'grant-key', 'do-not-export-grant', true)
  source.setWritingMode(author, 'auto')
  source.requireScene(author, book, 1, true)
  const head = source.head(book)
  const target = { request: head.request, work: 'main', unit: 'window', row: 1 }
  const preview = previewSample(source, book, target)
  keepSample(source, author, book, target, preview.token, '场面试样')
  const changed = applyBatch(project, [{ op: 'work.write', unit: 'window', uses: [] }], 'drop')
  const second = source.propose(book, 1, '撤销标注', changed.project)
  source.decide(second.request, true, '保留旧引文')
  const { request } = dispatch(source, {
    session: author,
    action: {
      op: 'importMedia',
      book,
      source: second.request,
      ref: 'character:lan',
      name: '立绘',
      target: '角色',
      credit: '自制',
      mime: 'image/png',
      data: pixel
    }
  })
  const last = source.decide(request, true)
  const [branch] = source.publishLines(author, book, [
    { name: '雪夜', project: last.project, origin: { kind: 'fork', parents: [last.request] } }
  ])
  const reminders = source.retainedQuotes(source.head(branch).request)
  assert.ok(reminders.some((q) => q.quote === '蓝线'))
  source.record(book, author, 'world_submit', 'private-call-id', request, 2)
  source.switchLine(author, book, branch)
  const file = pack(source)
  assert.doesNotMatch(
    brotliDecompressSync(file.subarray(Buffer.byteLength('DSHWORLD/1\n') + 32)).toString(),
    /original-conversation|绝不能|do-not-export|private-call-id/
  )
  const { lines, accepted, media, settings } = inspectArchive(file)
  assert.deepEqual([lines, accepted, media, settings], [2, 4, 1, true])
  const folder = mkdtempSync(join(tmpdir(), 'world-archive-'))
  const path = join(folder, 'restored.db')
  let db = new Library(path)
  t.after(() => {
    db.close()
    rmSync(folder, { recursive: true, force: true })
  })
  const child = db.importProject('new', file, '新书架名')
  db.close()
  db = new Library(path)
  const root = db.family(child)
  assert.equal(db.bound('new'), child)
  assert.notEqual(child, branch)
  assert.notEqual(root, book)
  assert.equal(db.summary('new').world, '新书架名')
  assert.equal(db.summary('new').writingMode, 'general')
  assert.deepEqual(db.head(child).project, source.head(branch).project)
  assert.deepEqual(db.head(child).events, source.head(branch).events)
  assert.deepEqual(db.retainedQuotes(db.head(child).request), reminders)
  assert.equal(db.origin(child).parents[0], db.head(root).request)
  assert.notEqual(db.head(root).request, last.request)
  assert.deepEqual(
    db.lines(child).map((l) => l.versions.length),
    [3, 1]
  )
  assert.equal(db.feedback(db.lines(root)[0].versions[1].request), '保留旧引文')
  assert.equal(db.approvedBrief('grant-key'), undefined)
  assert.equal(db.authorSettings('new', root).follow, false)
  assert.equal(db.authorSettings('new', root).views[0].voice, '简洁')
  assert.equal(db.authorSettings('new', root).views[0].paused, true)
  assert.ok(db.trace(root).every((r) => !r.call && r.session !== author))
  const sample = sampleHistory(db, root, 'main', 'window', 0).rows[0]
  assert.equal(sample.simulation, '场面试样')
  assert.equal(sample.provenance.target.request, db.lines(root)[0].versions[0].request)
  const asset = db.head(child).project.assets.at(-1)
  const image = dispatch(db, {
    session: 'new',
    action: {
      op: 'previewMedia',
      book: child,
      request: db.head(child).request,
      asset: asset.mediaId + '@1'
    }
  })
  assert.equal(image.data, pixel)
  db.switchLine('new', child, root)
  assert.deepEqual(db.head(root).project, last.project)
})

test('unpublished first chapters and pending, rejected and revised steps keep their original state', (t) => {
  const db = library(t)
  const task = '夜雨'
  const change = (text) => ({ op: 'passage.write', id: 'p', chapter: task, text })
  const original = db.startDraft(author, '渡口', (book) => {
    editTask(
      db,
      book,
      {
        task,
        base: 0,
        step: 0,
        objective: '写到灯塔',
        checks: [{ kind: 'passage', id: 'p', contains: '灯塔' }],
        operations: [change('风雨')]
      },
      false,
      author
    )
    return book
  })
  const unapplied = db.importProject('before', pack(db), '渡口')
  assert.equal(db.head(unapplied), null)
  assert.equal(review(db, unapplied, task).status, 'blocked')
  assert.equal(db.liveDraft(unapplied, 'before', 0).step, 1)
  editTask(db, original, { task, base: 0, step: 1, operations: [change('灯塔亮了')] }, false, author)
  const rejected = submit(db, original, task, 2)
  db.decide(rejected.request, false, '请补上雨声')
  editTask(db, original, { task, base: 0, step: 2, operations: [change('雨中的灯塔')] }, false, author)
  const sent = submit(db, original, task, 3)
  const file = pack(db)
  const result = library(t)
  const book = result.importProject('read', file, '渡口')
  assert.equal(result.currentRevision(book), 0)
  assert.equal(result.head(book), null)
  assert.equal(result.workingHead(book).request, 'start/' + book)
  assert.equal(result.task(book, task, 1).step, 1)
  assert.equal(review(result, book, task, 2).feedback, '请补上雨声')
  assert.equal(result.previousSubmission(book, { task, step: 3 }).passages[0].text, '灯塔亮了')
  const pending = result.liveDraft(book, 'read', 0)
  assert.notEqual(pending.proposal, sent.request)
  assert.equal(pending.status, 'pending')
  assert.deepEqual({ ...result.revisionTarget(book, pending.proposal) }, { task, step: 3 })
  result.decide(pending.proposal, true)
  assert.equal(result.head(book).project.passages[0].text, '雨中的灯塔')
  assert.equal(db.read(sent.request).status, 'pending')
  assert.equal(db.head(original), null)
  const accepted = db.importProject('reimport', pack(result, 'read'), '渡口')
  assert.equal(db.startingPoint(accepted).project.world, '渡口')
  assert.equal(db.currentRevision(accepted), 1)
  assert.equal(db.summary('reimport').world, '渡口（副本 2）')
})

test('parallel proposals at one base restore in creation order; copies never overwrite an original', (t) => {
  const db = library(t)
  db.createBound(author, blank('灯塔'))
  const book = db.bound(author),
    initial = db.head(book)
  const chosen = db.propose(book, 1, '采纳', { ...initial.project, horizon: 3 })
  const stale = db.propose(book, 1, '另案', { ...initial.project, horizon: 5 })
  const declined = db.propose(book, 1, '退回', { ...initial.project, horizon: 4 })
  db.decide(chosen.request, true)
  db.decide(declined.request, false, '不改')
  const latest = db.propose(book, 2, '续篇', { ...initial.project, horizon: 6 })
  const file = pack(db)
  const copy = db.importProject('new', file, '灯塔')
  const list = (book) => db.list().filter((r) => r.book === book)
  const meta = (r) => [r.base, r.label, r.created, r.status]
  assert.deepEqual(list(copy).map(meta), list(book).map(meta))
  assert.equal(db.summary('new').world, '灯塔（副本）')
  const [next, no, old] = list(copy)
  assert.equal(db.feedback(no.request), '不改')
  assert.throws(() => db.decide(old.request, true), /过期/)
  db.decide(next.request, true)
  assert.equal(db.read(latest.request).status, 'pending')
  assert.equal(db.read(stale.request).status, 'pending')
  assert.equal(db.head(book).through, 3)
  assert.equal(db.head(copy).through, 6)
})

test('a saved sketch and its published trial get new handles with a usable replay and recipe', async (t) => {
  const db = library(t)
  db.createBound(author, campus('文化祭'))
  const book = db.bound(author),
    source = db.head(book).request
  const nodes = [5, 7].map((at) => ({ at, key: randomUUID(), title: '目标' + at, strength: 'guided' }))
  const { task, plan } = createSketch(db, author, book, { source, nodes, intent: '留白' })
  const paths = [1, 2].map((n) => ({
    id: '路径' + n,
    changes: nodes.slice(0, n).map((v) => ({
      op: 'event.put',
      item: { id: 'beat-' + v.key, at: v.at }
    }))
  }))
  const scope = { session: author, book, source, task, base: 1, signal: new AbortController().signal }
  await streamSketch(db, scope, candidate(db, book, task, 1), 7, paths, plan.anchors)
  function save(line, session, report, choice, name) {
    const recipe = { ...report.paths[choice].recipe, name, draft: report.draft, source: report.source }
    const result = planLines(db, line, recipe)
    return db.publishLines(session, line, result.lines)
  }
  const original = db.sketch(author, book, source)
  save(book, author, original.report, 0, '先走')
  const copy = db.importProject('new', pack(db), '文化祭')
  const request = db.head(copy).request
  const sketch = db.sketch('new', copy, request)
  assert.notEqual(sketch.task, task)
  assert.equal(sketch.report.book, copy)
  assert.equal(sketch.report.source, request)
  assert.equal(db.lines(copy)[1].origin.draft, sketch.task + '@1')
  assert.ok(sketch.plan.prompt.includes(copy) && !sketch.plan.prompt.includes(book))
  assert.deepEqual(sketch.replay, original.replay)
  save(copy, 'new', sketch.report, 1, '再走')
  assert.equal(db.lines(copy).length, 3)
  assert.equal(db.lines(book).length, 2)
})

test('the author transfer is session-bound, ordered and single use; a preview has no side effects', (t) => {
  const db = library(t)
  db.createBound(author, campus('校园'))
  const book = db.bound(author)
  const start = { kind: 'export', book, request: db.head(book).request }
  assert.throws(() => send(db, 'stranger', start), /切换/)
  assert.throws(() => send(db, author, { ...start, request: 'old' }), /版本/)
  const whole = send(db, author, start)
  const file = Buffer.from(whole.data, 'base64')
  assert.equal(whole.size, file.length)
  assert.equal(whole.offset, file.length)
  assert.throws(() => upload(db, author, file), /新建会话/)
  assert.throws(() => upload(db, 'new', file, 1), /分块/)
  const { token } = upload(db, 'new', file, 0, 116)
  const read = { kind: 'read', token, offset: 0 }
  assert.throws(() => send(db, 'new', read), /不可下载/)
  assert.throws(() => send(db, 'other', read), /会话不符/)
  assert.throws(() => submitImport(db, 'new', token, '校园'), /完整/)
  assert.throws(() => upload(db, 'new', file, 119, file.length, token), /顺序/)
  const check = upload(db, 'new', file, 116, file.length, token)
  assert.equal(check.preview.world, '校园')
  assert.equal(check.title, '校园（副本）')
  assert.equal(db.bound('new'), undefined)
  assert.throws(() => submitImport(db, 'other', token, '复制'), /会话不符/)
  send(db, 'new', { kind: 'cancel', token })
  assert.throws(() => submitImport(db, 'new', token, '复制'), /过期/)
  assert.equal(db.list().length, 1)
  const ready = upload(db, 'new', file)
  const imported = submitImport(db, 'new', ready.token, '副本')
  assert.equal(imported.shelfName, '副本')
  assert.notEqual(imported.book, book)
  assert.deepEqual(imported.head.project, db.head(book).project)
  assert.throws(() => submitImport(db, 'new', ready.token, '副本'), /过期/)
  const stale = upload(db, 'later', file)
  db.bind('later', book)
  assert.throws(() => submitImport(db, 'later', stale.token, '副本'), /绑定/)
  assert.throws(() => db.importProject('later', file, '不能替换'), /已有世界/)
  assert.equal(db.bound('later'), book)
  assert.equal(db.list().length, 2)
})

test('corruption and unsupported versions fail before preview or binding', (t) => {
  const db = library(t)
  db.createBound(author, blank('空白'))
  const file = pack(db)
  const changed = Buffer.from(file)
  changed[changed.length - 1] ^= 1
  const token = db.changeToken()
  const preview = (bytes) => upload(db, 'new', bytes)
  assert.throws(() => preview(Buffer.from('{"version":0}')), /dshworld/)
  assert.throws(() => preview(file.subarray(0, file.length - 9)), /损坏/)
  assert.throws(() => preview(changed), /损坏/)
  assert.throws(() => preview(Buffer.from('DSHWORLD/2\n')), /损坏/)
  assert.throws(() => preview(Buffer.from('DSHWORLD/3\n')), /版本/)
  assert.equal(db.changeToken(), token)
  assert.equal(db.bound('new'), undefined)
  assert.equal(db.list().length, 1)
})

test('restoring replays and validates the full family and rolls back on the last bad record', (t) => {
  const db = library(t)
  const p = { ...blank('送信人'), entities: [{ kind: 'character', id: 'person', name: '程安' }] }
  db.createBound(author, p)
  const book = db.bound(author)
  const { request } = dispatch(db, {
    session: author,
    action: {
      op: 'importMedia',
      book,
      source: db.head(book).request,
      ref: 'character:person',
      name: '照片',
      target: '人像',
      credit: '自制',
      mime: 'image/png',
      data: pixel
    }
  })
  // Even rejected revisions need their own media available to the reviewer.
  db.decide(request, false, '待补')
  editTask(
    db,
    book,
    {
      task: '退路',
      step: 0,
      base: 1,
      objective: '建立侧门',
      operations: [{ op: 'domain.set', key: '侧门', values: ['关闭'] }]
    },
    true,
    author
  )
  const [child] = db.publishLines(author, book, [
    { name: '归途', project: p, origin: { kind: 'fork', parents: [db.head(book).request] } }
  ])
  db.createBound('separate', blank('其他工程'))
  const other = db.head(db.bound('separate')).request
  const file = pack(db)
  const counts = () =>
    Object.fromEntries(
      db.db
        .prepare("SELECT name FROM sqlite_master WHERE type='table'")
        .all()
        .map(({ name }) => [name, db.db.prepare('SELECT COUNT(*) n FROM ' + name).get().n])
    )
  const before = counts()
  const one = (rows, type) => rows.find((r) => r.type === type)
  const cases = [
    [
      (rows) => {
        one(rows, 'entry').replay = '0'.repeat(64)
      },
      /重放/
    ],
    [
      (rows) => {
        one(rows, 'entry').base = 3
      },
      /不连续/
    ],
    [
      (rows) => {
        one(rows, 'trace').request = other
      },
      /引用/
    ],
    [
      (rows, info) => {
        info.branches[0].origin.parents = [other]
      },
      /引用/
    ],
    [
      (rows) => {
        one(rows, 'step').proposal = db.head(child).request
      },
      /引用/
    ],
    [
      (rows) => {
        one(rows, 'step').step = 7
      },
      /步骤不连续/
    ],
    [
      (rows) => {
        one(rows, 'media').data = 'AAAA'
      },
      /素材格式/
    ],
    [
      (rows) => {
        rows.splice(rows.indexOf(one(rows, 'media')), 1)
      },
      /素材缺失/
    ],
    [
      (rows) => {
        one(rows, 'step').data.session = 'untrusted'
      },
      /数据格式/
    ]
  ]
  for (const [modify, issue] of cases) {
    const invalid = rewrite(file, modify)
    const { token } = upload(db, 'new', invalid)
    assert.throws(() => submitImport(db, 'new', token, '无效副本'), issue)
    assert.deepEqual(counts(), before)
    assert.equal(db.bound('new'), undefined)
    assert.equal(db.read(other).project.world, '其他工程')
    assert.equal(db.head(book).project.world, p.world)
  }
  const copy = db.importProject('new', file, '无误')
  const rejected = db.list().find((r) => r.book === copy && r.status === 'rejected')
  const hash = db.read(rejected.request).project.assets[0].uri.split(':')[1]
  assert.equal(Buffer.from(db.media(copy, hash).content).toString('base64'), pixel)
  assert.equal(db.feedback(rejected.request), '待补')
})

test('a directory can transfer a long book; a restored independent view requires a new author decision', (t) => {
  const db = library(t)
  const title = '潮'.repeat(198) + '🌊'
  const text = '冬天的渡口坐落在雪山脚下。'.repeat(9000)
  db.createBound(author, {
    ...blank(title),
    entities: [
      { kind: 'character', id: 'lin', name: '林岚' },
      { kind: 'location', id: 'port', name: '渡口', summary: text }
    ]
  })
  const book = db.bound(author)
  const settings = {
    follow: true,
    perspective: 'character',
    actor: 'lin',
    primary: 'main',
    views: [
      {
        work: 'main',
        perspective: 'character',
        actor: 'lin',
        title: '归途',
        isolated: true,
        voice: '用短句',
        references: [{ ref: 'location:port', from: 0 }]
      }
    ]
  }
  db.setAuthorSettings(author, book, 1, settings)
  const task = '独立手稿'
  editTask(
    db,
    book,
    {
      task,
      step: 0,
      base: 1,
      objective: '确认潮位',
      operations: [{ op: 'domain.set', key: '潮位', values: ['低', '高'] }]
    },
    true,
    author
  )
  const original = authorized(db, author, book, task, 1, 'main')
  const start = dispatch(db, { session: author, workspace: 'directory', action: { op: 'state' } })
  assert.equal(start.head, undefined)
  const { data } = send(db, author, { kind: 'export', book, request: start.directory.request })
  const { token, title: name } = upload(db, 'new', Buffer.from(data, 'base64'))
  assert.ok(name.length <= 200 && name.endsWith('（副本）'))
  const result = dispatch(db, {
    session: 'new',
    workspace: 'directory',
    action: { op: 'projectImport', title: name, token }
  })
  assert.equal(result.head, undefined)
  assert.notEqual(result.directory.request, start.directory.request)
  assert.equal(result.directory.world, title)
  assert.equal(result.shelfName, name)
  assert.equal(db.head(result.book).project.entities[1].summary, text)
  assert.equal(result.liveDraft.task, task)
  assert.throws(() => authorized(db, 'new', result.book, task, 1, 'main'), /授权/)
  const local = result.authorSettings
  assert.equal(local.views[0].paused, true)
  assert.equal(local.views[0].references[0].stamp, original.settings.references[0].stamp)
  db.setAuthorSettings('new', result.book, 1, {
    ...local,
    follow: true,
    views: local.views.map((v) => ({ ...v, paused: false }))
  })
  assert.deepEqual(authorized(db, 'new', result.book, task, 1, 'main'), original)
})

test('external files are references only and a missing local blob fails export explicitly', (t) => {
  const db = library(t)
  const reference = {
    kind: 'image',
    name: '岸线',
    credit: '示例',
    target: '草图',
    uri: 'https://example.invalid/never-download.png'
  }
  db.createBound(author, { ...blank('测绘'), assets: [reference] })
  const book = db.bound(author)
  const file = pack(db)
  assert.equal(inspectArchive(file).media, 0)
  const copy = db.importProject('new', file, '手绘')
  assert.equal(db.head(copy).project.assets[0].uri, reference.uri)
  db.propose(book, 1, '引用不完整', {
    ...db.head(book).project,
    assets: [{ ...reference, uri: 'world-media:' + '0'.repeat(64) }]
  })
  assert.throws(() => pack(db), /本地素材缺失/)
  assert.ok(pack(db, 'new').length)
})
