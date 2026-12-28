import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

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
