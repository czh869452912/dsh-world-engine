import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { z } from 'zod'
import { claim, id } from '../dist/project/model.js'

// The author supplies every path. A citation is data, never a file to open.
// Retain only line offsets and the original text, not every quoted span.
function read(path) {
  const bytes = readFileSync(path)
  return {
    text: new TextDecoder('utf-8', { fatal: true }).decode(bytes),
    version: 'sha256:' + createHash('sha256').update(bytes).digest('hex')
  }
}
function index(path) {
  const file = read(path)
  const text = file.text.replace(/\r\n?/g, '\n')
  const starts = [0]
  for (let i = text.indexOf('\n'); i >= 0; i = text.indexOf('\n', i + 1)) starts.push(i + 1)
  if (starts.at(-1) === text.length) starts.pop()
  return {
    version: file.version,
    lines: starts.length,
    check(citation) {
      if (citation.version !== file.version) return 'version-mismatch'
      const m = /^L([1-9]\d*)(?:-L?([1-9]\d*))?$/.exec(citation.locator)
      const from = Number(m?.[1])
      const to = Number(m?.[2] ?? m?.[1])
      if (!m || from > to || to > starts.length) return 'invalid-locator'
      if (!citation.quote) return 'missing-quote'
      const end = to < starts.length ? starts[to] - 1 : text.length
      const span = text.slice(starts[from - 1], end)
      return span.includes(citation.quote.replace(/\r\n?/g, '\n')) ? 'verified' : 'quote-mismatch'
    }
  }
}
function run([snapshot, ...args]) {
  if (snapshot === '--version' && args.length === 1) {
    const { version, lines } = index(args[0])
    return { version, lines }
  }
  if (!snapshot || !args.length || args.length % 2 || snapshot.startsWith('--')) throw Error('usage')
  const sources = new Map()
  for (let i = 0; i < args.length; i += 2) {
    const key = id.parse(args[i])
    if (sources.has(key)) throw Error('duplicate')
    sources.set(key, index(args[i + 1]))
  }
  const file = read(snapshot === '-' ? 0 : snapshot)
  const manifest = JSON.parse(file.text)
  const project =
    manifest.format === 'world-git/1'
      ? manifest.project
      : manifest.format === 'world-draft/1'
        ? manifest.data.project
        : z.object({ claims: z.unknown() }).strict().parse(manifest)
  const claims = z
    .array(claim)
    .max(20000)
    .parse(project.claims ?? [])
  if (new Set(claims.map((c) => c.id)).size !== claims.length) throw Error('duplicate')
  let total = 0
  let verified = 0
  const issues = []
  for (const c of claims)
    for (const field of ['supports', 'counters'])
      for (const [index, citation] of (c[field] ?? []).entries()) {
        if (!('source' in citation)) continue
        const state = sources.get(citation.source)?.check(citation) ?? 'unknown-source'
        total++
        if (state === 'verified') verified++
        else if (issues.length < 100) issues.push({ id: c.id, field, index, state })
      }
  return {
    checker: 'source-quotes/1',
    snapshot: file.version,
    versions: [...sources.values()].map(({ version }) => version),
    ok: total > 0 && verified === total,
    total,
    verified,
    issues,
    ...(total === 0 && { reason: 'no-external-citations' })
  }
}
try {
  const report = run(process.argv.slice(2))
  console.log(JSON.stringify(report))
  if (report.ok === false) process.exitCode = 1
} catch {
  // Do not print source paths, malformed document snippets or quotations.
  console.error(
    '请检查 UTF-8 文件、陈述格式和参数。用法为 --version 原文 或 清单.json 出处标识 原文 [出处标识 原文 …]。'
  )
  process.exitCode = 2
}
