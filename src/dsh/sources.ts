import { readFileSync, statSync } from 'node:fs'
import { isAbsolute } from 'node:path'
import { z } from 'zod'
import { digest } from '../project/digest.js'
import { manifestIssueLimit } from '../project/manifest.js'
import { id } from '../project/model.js'
import { quoteIndex } from '../services/quoteIndex.js'
import { condition, type Domain, type Registry } from '../services/registry.js'

const edition = z.string().regex(/^sha256:[a-f0-9]{64}$/)
const path = z.string().refine((s) => isAbsolute(s) && !s.includes('\0'))
const binding = z.object({ current: path, history: z.record(edition, path) }).strict()

// Opt-in host adapter. Only a local operator can bind a logical source to a
// file. Never resolve a citation, tool argument or Git field as a pathname.
function bindings(raw: string) {
  const entries = new Map<string, z.infer<typeof binding>>()
  try {
    const value = JSON.parse(raw)
    if (!value || Array.isArray(value) || typeof value !== 'object') throw Error()
    for (const [key, file] of Object.entries(value)) {
      const name = id.parse(key)
      if (entries.has(name) || /[\\/:?]/.test(name)) throw Error()
      entries.set(name, binding.parse(typeof file === 'string' ? { current: file, history: {} } : file))
    }
    if (!entries.size || entries.size > 16) throw Error()
    return entries
  } catch {
    throw Error('DSH_WORLD_SOURCES 需要 1–16 个原著标识，值为本机绝对路径或 {current,history} 版本映射')
  }
}

function load(file: string) {
  const stat = statSync(file)
  if (!stat.isFile() || stat.size > 32 * 1024 * 1024) throw Error('unavailable')
  return quoteIndex(readFileSync(file))
}

const check = z
  .object({
    kind: z.literal('source.quotes'),
    source: id,
    version: edition,
    ids: z
      .array(id)
      .min(1)
      .max(5000)
      .refine((ids) => new Set(ids).size === ids.length, '陈述清单重复')
  })
  .strict()

export function sourceDomain(raw: string): Domain {
  const files = bindings(raw)
  // A directory may recheck many distinct drafts against the very same bytes.
  // Keep only a small working set for this synchronous read. Never reuse a
  // verdict, a prior request's index, or metadata in place of file contents.
  const indexes = new WeakMap<object, Map<string, ReturnType<typeof load> | null>>()
  function reviewIndex(file: string, registry?: Registry) {
    const scope = registry?.resourceScope
    if (scope?.purpose !== 'review') return load(file)
    let cache = indexes.get(scope)
    if (!cache) indexes.set(scope, (cache = new Map()))
    const known = cache.get(file)
    if (known === null) throw Error('unavailable')
    if (known) return known
    if (cache.size >= 4) cache.delete(cache.keys().next().value!)
    try {
      const index = load(file)
      cache.set(file, index)
      return index
    } catch (error) {
      cache.set(file, null)
      throw error
    }
  }
  return {
    id: 'sources',
    // The ordinary UI subscription checks metadata only. Hashes used for
    // approval still come from the exact bytes read by the verifier.
    resourceRevision: () =>
      digest(
        Array.from(files, ([source, { current: file }]) => {
          try {
            const stat = statSync(file, { bigint: true })
            return [source, String(stat.ino), String(stat.size), String(stat.ctimeNs), String(stat.mtimeNs)]
          } catch {
            return [source, 'unavailable']
          }
        })
      ),
    // No local filesystem path is returned to the author or agent.
    resources: () =>
      Array.from(files, ([source, { current: file }]) => {
        try {
          const { version, lines } = load(file)
          return { source, version, lines }
        } catch {
          return { source, state: 'unavailable' }
        }
      }),
    checks: {
      'source.quotes': condition(
        check,
        'source.quotes(source,version,ids) 固定原著标识、版本和陈述 ID 列表。每条至少一项该来源的支持或反证，逐项核对版本、行号 L2 或 L2-L5 及引文。resources 仅列作者登记版本。',
        (view, c, registry) => {
          const resource = files.get(c.source)
          // History is for restoring a private archive only. A pending decision
          // always rechecks the live edition, even if its old bytes are retained.
          const restoring = registry?.resourceScope?.purpose === 'restore'
          const file = (restoring ? resource?.history[c.version] : undefined) ?? resource?.current
          const hint = restoring ? ' · ' + c.source + ' · ' + c.version + '，请登记该版原著' : ''
          const unavailable = {
            ok: false,
            state: 'unverified',
            reason: '原著未登记、不可读或超出限制，请作者核对本机来源配置' + hint
          }
          if (!file) return unavailable
          let index: ReturnType<typeof quoteIndex>
          try {
            index = reviewIndex(file, registry)
          } catch {
            return unavailable
          }
          if (index.version !== c.version)
            return {
              ok: false,
              state: 'version-mismatch',
              reason: '原著文件版本已改变，请核对本机原文和任务要求' + hint
            }
          const claims = new Map(view.project.claims?.map((row) => [row.id, row]))
          type Issue = { id: string; field?: string; index?: number; state: string }
          const limit = manifestIssueLimit(c.ids.length)
          const issues: Issue[] = []
          const extra: Issue[] = []
          let verified = 0
          let missing = 0
          for (const id of c.ids) {
            const claim = claims.get(id)
            let found = false
            for (const field of ['supports', 'counters'] as const)
              for (const [i, item] of (claim?.[field] ?? []).entries()) {
                if (!('source' in item) || item.source !== c.source) continue
                found = true
                const state = index.check(item)
                if (state === 'verified') verified++
                else {
                  missing++
                  // Reserve one slot for each affected claim before showing
                  // further bad quotations from any single claim.
                  const list = issues.at(-1)?.id === id ? extra : issues
                  if (list.length < limit) list.push({ id, field, index: i, state })
                }
              }
            if (!found) {
              missing++
              if (issues.length < limit) issues.push({ id, state: claim ? 'missing-citation' : 'missing-claim' })
            }
          }
          return {
            ok: !missing,
            verified,
            missing,
            issues: issues.concat(extra.slice(0, limit - issues.length)),
            ...(missing && { reason: '原著引文缺失或不符 · ' + issues[0].id + ' · ' + issues[0].state })
          }
        }
      )
    }
  }
}

export function authorDomains(domains: Domain[], viewer?: string) {
  const raw = process.env.DSH_WORLD_SOURCES
  return raw && !viewer && !process.env.DSH_WORLD_VIEWER && process.env.DSH_WORLD_FILES !== '0'
    ? [...domains, sourceDomain(raw)]
    : domains
}
