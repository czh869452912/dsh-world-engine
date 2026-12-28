import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { sourceDomain } from '../dist/dsh/sources.js'
import { blank } from '../dist/project/schema.js'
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
