import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import { syncBuiltinESMExports } from 'node:module'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { sourceDomain } from '../dist/dsh/sources.js'
import { blank } from '../dist/project/schema.js'
import { Library } from '../dist/project/store.js'
import { inspectArchive } from '../dist/project/archive.js'
import { authorTools } from './world-tools-fixture.mjs'
import { dispatch } from '../dist/dsh/remote.js'

test('a manifest cannot select files and an edited or missing source invalidates even a pending approval', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'world-source-'))
  t.after(() => rmSync(root, { recursive: true, force: true, maxRetries: 4 }))
  const path = join(root, '作者私藏.txt')
  const text = '第一章\r\n青鸟归巢\r\n'
  writeFileSync(path, text)
  const { db, book, read, edit, submit } = authorTools(t, blank('风井'))
  await assert.rejects(read({ capabilities: ['source.quotes'] }), /未知领域/)
  const provider = sourceDomain(JSON.stringify({ 手稿: path, 旧稿: join(root, 'missing') }))
  db.registry.register(provider)
  const [caps] = await read({ capabilities: ['source.quotes'] })
  assert.doesNotMatch(JSON.stringify(caps), /私藏|青鸟|world-source-/)
  assert.equal(caps.resources[1].state, 'unavailable')
  const { source, version, lines } = caps.resources[0]
  assert.equal(lines, 2)
  assert.equal(JSON.parse(run(['--version', path]).stdout).version, version)
  const check = { kind: 'source.quotes', source, version, ids: ['bird'] }
  const quote = { source, version, quote: '青鸟', locator: 'L2' }
  const first = await edit(
    [
      {
        op: 'claim.put',
        id: 'bird',
        text: '归巢',
        supports: [quote],
        counters: [{ ...quote, locator: 'L1' }]
      }
    ],
    { checks: [check] }
  )
  assert.equal(first.status, 'blocked')
  assert.deepEqual(first.validation.results[0].issues, [
    { id: 'bird', field: 'counters', index: 0, state: 'quote-mismatch' }
  ])
  const fix = (draft, changes) => edit([{ op: 'claim.patch', id: 'bird', changes }], { draft })
  const empty = await fix(first.draft, { supports: [], counters: [] })
  assert.equal(empty.validation.results[0].issues[0].state, 'missing-citation')
  const fixed = await fix(empty.draft, { supports: [quote] })
  assert.equal(fixed.status, 'validated')
  const arbitrary = provider.checks['source.quotes'].run(db.head(book), { ...check, source: path })
  assert.equal(arbitrary.state, 'unverified')
  assert.doesNotMatch(JSON.stringify(arbitrary), /私藏/)
  const pending = await submit(fixed.draft)
  assert.equal(pending.status, 'pending')
  const inspect = () =>
    dispatch(db, { session: 'author', action: { op: 'read', book, request: pending.request } })
      .deliveryChecks[0]
  assert.equal(inspect().verified, 1)
  writeFileSync(path, text + '增订\n')
  assert.equal(inspect().state, 'version-mismatch')
  assert.throws(() => db.decide(pending.request, true), /版本已改变/)
  assert.equal(db.head(book).project.claims, undefined)
  rmSync(path)
  assert.throws(() => db.decide(pending.request, true), /本机来源配置/)
  writeFileSync(path, text)
  assert.equal(db.decide(pending.request, true).project.claims[0].id, 'bird')
  assert.throws(() => sourceDomain('{"原文":"../别处"}'), /DSH_WORLD_SOURCES/)
})

test('every failing ID is visible on its page even when the first claim has many bad quotations', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'world-check-page-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, 'book.txt')
  writeFileSync(file, '新版本')
  const a = authorTools(t, blank('长清单'))
  a.db.registry.register(sourceDomain(JSON.stringify({ book: file })))
  const [
    {
      resources: [{ source, version }]
    }
  ] = await a.read({ capabilities: ['source.quotes'] })
  const ids = Array.from({ length: 23 }, (_, i) => 'note-' + i)
  const wrong = { source, version, locator: 'L1', quote: '旧版本' }
  const first = {
    op: 'claim.put',
    id: ids[0],
    text: '待核实',
    supports: Array(18).fill(wrong),
    counters: Array(6).fill(wrong)
  }
  const checks = [
    { kind: 'source.quotes', ids, source, version },
    { kind: 'claim.evidence', ids, require: 'quote' }
  ]
  const r = await a.edit([first], { checks })
  assert.equal(r.status, 'blocked')
  const [task, step] = r.draft.split('@')
  const [sourceResult, evidenceResult] = r.validation.results
  assert.equal(sourceResult.missing, 46)
  assert.equal(evidenceResult.actual, 0)
  for (const [check, preview] of r.validation.results.entries()) {
    assert.equal(preview.issues.length, 12)
    const page = await a.read(preview.read)
    const web = dispatch(a.db, {
      session: 'author',
      action: { op: 'checkPage', book: a.book, check, task, step: Number(step), offset: 0 }
    })
    assert.deepEqual(JSON.parse(JSON.stringify(web.result)), page.result)
    assert.deepEqual(
      page.result.issues.map((v) => v.id),
      ids.slice(0, 20)
    )
    assert.equal(page.nextOffset, 20)
    const last = await a.read(page.nextRead)
    assert.deepEqual(
      last.result.issues.map((v) => v.id),
      ids.slice(20)
    )
    assert.equal(last.nextOffset, null)
  }
  const single = await a.read({ ...sourceResult.read, limit: 1 })
  assert.equal(single.result.missing, 24)
  assert.equal(single.result.issues[0].field, 'supports')
  assert.equal(single.result.issues.at(-1).field, 'counters')
  assert.equal((await a.submit(r.draft)).status, 'blocked')
})

for (const mode of ['task', 'gate']) {
  test('restore two editions of one source without authorizing stale ' + mode + ' checks', async (t) => {
    const root = mkdtempSync(join(tmpdir(), 'world-editions-'))
    t.after(() => rmSync(root, { recursive: true, force: true }))
    const current = join(root, 'current.txt')
    const previous = join(root, 'previous.txt')
    const second = join(root, 'second.txt')
    const a = authorTools(t, blank('一河两稿'))
    const domain = (river) => sourceDomain(JSON.stringify({ river }))
    a.db.registry.register(domain(current))
    const editions = []
    for (const [index, quote] of ['蓝色小船过河。', '白船驶过渡口。'].entries()) {
      writeFileSync(current, quote)
      writeFileSync(index === 0 ? previous : second, quote)
      const [
        {
          resources: [{ source, version }]
        }
      ] = await a.read({ capabilities: ['source.quotes'] })
      editions.push({ source, version })
      const id = 'boat' + index
      const check = { kind: 'source.quotes', source, version, ids: [id] }
      const changes = [
        { op: 'claim.put', id, text: '过河', supports: [{ source, version, locator: 'L1', quote }] }
      ]
      if (mode === 'gate') changes.push({ op: 'gate.put', id: 'evidence', title: '原著', check })
      const d = await a.edit(changes, mode === 'task' ? { checks: [check] } : {})
      assert.equal(d.status, 'validated')
      const sent = await a.submit(d.draft)
      a.db.decide(sent.request, true, undefined, true)
    }
    const draft = await a.edit([{ op: 'claim.put', id: 'new', text: '待查' }], {
      ...(mode === 'task' && { checks: [{ kind: 'source.quotes', ...editions[1], ids: ['boat1'] }] })
    })
    await a.submit(draft.draft)
    const { file } = a.db.exportProject('author', a.book, a.db.head(a.book).request)
    const info = inspectArchive(file)
    assert.deepEqual(info.sources, editions)
    assert.doesNotMatch(JSON.stringify(info), /world-editions|current\.txt|蓝色小船/)
    const history = { [editions[0].version]: previous, [editions[1].version]: second }
    assert.throws(() => domain({ current, history: { foo: previous } }), /DSH_WORLD_SOURCES/)
    assert.throws(
      () => domain({ current, history: { [editions[0].version]: '../book' } }),
      /DSH_WORLD_SOURCES/
    )
    for (const river of [null, current, { current, history: { [editions[0].version]: second } }]) {
      const invalid = new Library(':memory:')
      t.after(() => invalid.close())
      if (river) invalid.registry.register(domain(river))
      assert.throws(
        () => invalid.importProject('copy', file, '换机'),
        river ? /river.*sha256/ : /原著引文检查器/
      )
      assert.equal(invalid.registry.resourceScope, undefined)
      assert.equal(invalid.list().length, 0)
      assert.ok(!invalid.bound('copy'))
    }
    const db = new Library(':memory:')
    t.after(() => db.close())
    db.registry.register(domain({ current, history }))
    const book = db.importProject('copy', file, '换机')
    assert.equal(db.currentRevision(book), 3)
    assert.equal(db.head(book).project.claims.length, 2)
    assert.equal(db.registry.resourceScope, undefined)
    const pending = db.list().find((r) => r.status === 'pending')
    writeFileSync(current, '第三版')
    assert.throws(() => db.decide(pending.request, true), /版本已改变/)
    assert.equal(db.read(pending.request).status, 'pending')
    writeFileSync(current, '白船驶过渡口。')
    assert.equal(db.decide(pending.request, true).status, 'accepted')
  })
}

test('one file read per directory, independent verdicts, fresh bytes across requests and approval', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'world-index-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const file = join(root, 'text.txt')
  const text = '石桥下有一艘小舟。\n'.repeat(100000)
  writeFileSync(file, text)
  const a = authorTools(t, blank('桥'))
  a.db.registry.register(sourceDomain(JSON.stringify({ bridge: file })))
  const [{ resources: [{ version, source }] }] = await a.read({ capabilities: ['source.quotes'] })
  let latest
  for (let i = 0; i < 20; i++) {
    const id = 'bridge' + i
    const supports = [{ source, version, locator: 'L' + (i + 1), quote: i ? '小舟' : '帆船' }]
    latest = await a.edit([{ op: 'claim.put', id, text: '桥', supports }], {
      checks: [{ kind: 'source.quotes', source, version, ids: [id] }]
    })
  }
  const original = fs.readFileSync
  let reads = 0
  const spy = t.mock.method(fs, 'readFileSync', (...args) => {
    if (args[0] === file) reads++
    return original(...args)
  })
  syncBuiltinESMExports()
  try {
    const once = async (read) => {
      reads = 0
      const result = await read()
      assert.equal(reads, 1)
      assert.equal(a.db.registry.resourceScope, undefined)
      return result
    }
    const state = () => dispatch(a.db, { session: 'author', action: { op: 'state' } })
    const list = () => a.read({ tasks: true, limit: 20 })
    const counts = (r) => r.results.filter((row) => row.verified).length
    assert.equal(counts(await once(list)), 19)
    await once(() => a.read())
    assert.equal((await once(state)).tasks.filter((row) => row.passed).length, 19)
    assert.equal((await once(() => a.read({ tasks: true, query: 'blocked' }))).total, 1)
    writeFileSync(file, text.replace('小舟', '小船'))
    assert.equal(counts(await once(list)), 0)
    writeFileSync(file, text)
    const pending = await a.submit(latest.draft)
    await once(state)
    writeFileSync(file, text.replace('小舟', '小船'))
    assert.throws(() => a.db.decide(pending.request, true), /原著文件版本已改变/)
  } finally {
    spy.mock.restore()
    syncBuiltinESMExports()
  }
})

const run = (args, input) =>
  spawnSync(process.execPath, ['scripts/check-source.mjs', ...args], {
    input: input && JSON.stringify(input),
    windowsHide: true,
    encoding: 'utf8'
  })

test('an explicit source map checks exact lines, both citation sides and original bytes without exposing text', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'world-quotes-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const file = join(root, '原文 初版.txt')
  const original = '\uFEFF驿站\r\n她说，车已开走。\r\n远处还有笛声。\r\n'
  writeFileSync(file, original)
  const { lines, version } = JSON.parse(run(['--version', file]).stdout)
  assert.equal(lines, 3)
  assert.match(version, /^sha256:[a-f0-9]{64}$/)
  const valid = { source: '驿站', version, locator: 'L2-L3', quote: '车已开走。\n远处' }
  const claim = {
    id: 'station',
    text: '车走了吗',
    supports: [valid],
    counters: [{ ...valid, quote: '笛声' }]
  }
  const args = ['-', '驿站', file]
  const input = { claims: [claim] }
  for (const snapshot of [
    input,
    { format: 'world-git/1', project: input },
    { format: 'world-draft/1', data: { project: input } }
  ]) {
    const result = run(args, snapshot)
    assert.equal(result.status, 0, result.stderr)
    const report = JSON.parse(result.stdout)
    assert.ok(report.ok)
    assert.equal(report.verified, 2)
    assert.doesNotMatch(result.stdout, /驿站|开走|笛声|车走|初版/)
  }
  const bad = run(args, {
    claims: [
      {
        ...claim,
        counters: [
          { ...valid, source: file },
          { ...valid, locator: 'L2' },
          { ...valid, locator: 'L3-L2' },
          { ...valid, locator: 'L4' },
          { ...valid, quote: undefined },
          { ...valid, version: '不同版本' }
        ]
      }
    ]
  })
  assert.equal(bad.status, 1)
  assert.deepEqual(
    JSON.parse(bad.stdout).issues.map((r) => r.state),
    [
      'unknown-source',
      'quote-mismatch',
      'invalid-locator',
      'invalid-locator',
      'missing-quote',
      'version-mismatch'
    ]
  )
  assert.doesNotMatch(bad.stdout, /驿站|开走|笛声|车走|初版/)
  writeFileSync(file, original.replaceAll('\r\n', '\n'))
  assert.equal(JSON.parse(run(args, input).stdout).issues[0].state, 'version-mismatch')
  assert.equal(run(args, { claims: [] }).status, 1)
  assert.equal(run(args, { claims: [claim, claim] }).status, 2)
  const missing = run(['-', '驿站', file + '.missing'], input)
  assert.equal(missing.status, 2)
  assert.doesNotMatch(missing.stderr, /初版|笛声|车走/)
})
