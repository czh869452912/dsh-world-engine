import type { AuthorInput, Fragment, assemble } from './context.js'
import { z } from 'zod'
import type { Beat, Project, compiledActions } from '../project/model.js'
import type { View } from '../knowledge/graph.js'
import type { WorkModule } from './outputs.js'
import type { ScriptIndex } from '../project/script.js'

export interface GraphWriter {
  add(
    type: string,
    id: string,
    title?: string,
    data?: unknown,
    summary?: string,
    time?: number,
    state?: string
  ): string
  edge(from: string, to: string, kind: string, source?: string): void
}
export type Verdict = { ok: boolean; reason?: string; [key: string]: unknown }
export type Command = { op: string; [key: string]: unknown }
export type Check = { kind: string; [key: string]: unknown }
export type EditContext = {
  registry: Registry
  script(): ScriptIndex
  digest(input: unknown): string
  stepVersions: WeakMap<Beat, string>
}
export function operation<T extends Command>(
  schema: z.ZodType<T, z.ZodTypeDef, unknown>,
  help: string,
  apply: (p: Project, input: T, version: string, context?: EditContext) => void,
  options: { preserveHistory?: boolean } = {}
) {
  return {
    schema,
    help,
    preserveHistory: !!options.preserveHistory,
    run: (p: Project, input: unknown, version: string, context?: EditContext) =>
      apply(p, schema.parse(input), version, context)
  }
}
export function condition<T extends Check>(
  schema: z.ZodType<T, z.ZodTypeDef, unknown>,
  help: string,
  test: (v: View, input: T, registry?: Registry) => Verdict
) {
  return {
    schema,
    help,
    run: (v: View, input: unknown, registry?: Registry) => test(v, schema.parse(input), registry)
  }
}
const panelRows = z.array(
  z.object({
    title: z.string(),
    detail: z.string(),
    ref: z.string().optional(),
    event: z.string().optional()
  })
)
export type PanelRow = { title: string; detail: string; ref?: string; event?: string }
export type Panel = {
  placement?: 'attention' | 'timeline' | 'catalog' | 'diagnostics'
  id: string
  title: string
  order: number
  rows?: (view: View, context: ReturnType<typeof assemble>) => PanelRow[]
}
// A domain can generate graph nodes without an entity declaration. Report the
// editable source (including future definitions), not only the current edges.
export type EntityLink = (kind: string, id: string | undefined, source: string, field: string) => void
// Simulation plugins compile world inputs only. New fields in Project do not
// implicitly become simulation inputs. Each provider receives its own copy.
export type SimulationInput = Readonly<
  Pick<
    Project,
    | 'world'
    | 'branch'
    | 'horizon'
    | 'domains'
    | 'actions'
    | 'goals'
    | 'rules'
    | 'extensions'
    | 'entities'
    | 'relations'
  >
>
export interface Domain {
  /** Cheap invalidation hint only. Domain checks must still verify content. */
  resourceRevision?: () => string
  /** Opt-in, author-only descriptions of resources for a named capability. */
  resources?: () => readonly Record<string, string | number | boolean | undefined>[]
  workModules?: WorkModule[]
  /** Limit projections to relevant projects. Commands and replay stay available. */
  appliesTo?: (view: View, at: number) => boolean
  nodes?: string[]
  panels?: Panel[]
  id: string
  removals?: Record<string, (project: Project, id: string) => void>
  entityLinks?: (project: Project, link: EntityLink) => void
  commands?: Record<string, ReturnType<typeof operation>>
  checks?: Record<string, ReturnType<typeof condition>>
  simulation?: {
    version: string
    compile: (data: unknown, project: SimulationInput) => z.infer<typeof compiledActions>
  }
  context?: (input: AuthorInput) => Fragment[]
  graph?: (view: View, at: number, writer: GraphWriter) => void
}
export class Registry {
  // Scope only synchronous, trusted operations. No project data or tool
  // arguments can choose how a provider resolves a historical resource.
  private resourcesInUse?: { readonly purpose: 'restore' | 'review' }
  get resourceScope() {
    return this.resourcesInUse
  }
  withResources<T>(purpose: 'restore' | 'review', work: () => T): T {
    const prior = this.resourcesInUse
    this.resourcesInUse = { purpose }
    try {
      return work()
    } finally {
      this.resourcesInUse = prior
    }
  }
  private revision = 0
  get generation() {
    return this.revision
  }
  private entries = new Map<string, Domain>()
  constructor(domains: readonly Domain[] = []) {
    for (const d of domains) this.register(d)
  }
  get domains() {
    return [...this.entries.values()].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  }
  forView(view: View, at = view.through) {
    return this.domains.filter((d) => !d.appliesTo || d.appliesTo(view, at))
  }
  register(domain: Domain) {
    if (!/^[a-z][a-z0-9.-]*$/.test(domain.id) || this.entries.has(domain.id))
      throw Error('Invalid or duplicate plugin ' + domain.id)
    if (domain.commands && Object.hasOwn(domain.commands, 'remove')) throw Error('Reserved command remove')
    const modules = new Set(this.workModules.map((m) => m.id))
    const versions = new Set<string>()
    for (const m of domain.workModules ?? []) {
      const key = m.id + '@' + m.version
      if (!/^[a-z][a-z0-9.-]*$/.test(m.id) || !m.version.trim() || modules.has(m.id) || versions.has(key))
        throw Error('Invalid or duplicate work module ' + m.id)
      // One domain owns an ID. Its first adapter creates new works, other
      // versions only read and edit works already pinned to their version.
      versions.add(key)
    }
    for (const kind of ['commands', 'checks', 'removals'] as const)
      for (const key of Object.keys(domain[kind] ?? {})) {
        if (this.find(kind, key)) throw Error('Duplicate ' + kind + ' ' + key)
      }
    const ids = new Set(this.domains.flatMap((d) => d.panels?.map((p) => p.id) ?? []))
    for (const panel of domain.panels ?? []) {
      if (ids.has(panel.id)) throw Error('Duplicate panel ' + panel.id)
      ids.add(panel.id)
    }
    this.entries.set(domain.id, domain)
    this.revision++
    return () => {
      if (this.entries.get(domain.id) === domain) {
        this.entries.delete(domain.id)
        this.revision++
      }
    }
  }
  get workModules() {
    return this.domains.flatMap((d) => d.workModules ?? [])
  }
  get currentWorkModules() {
    return this.workModules.filter((m) => this.workModule(m.id) === m)
  }
  workModule(id: string, version?: string) {
    const module = this.workModules.find(
      (m) => m.id === id && (version === undefined || m.version === version)
    )
    if (!module)
      throw Error('缺少作品模块或版本不符 ' + id + (version ? '@' + version : '') + '。已保存作品仍可阅读。')
    return module
  }
  private find<K extends 'commands' | 'checks' | 'removals'>(kind: K, key: string) {
    for (const d of this.entries.values()) {
      const table = d[kind]
      if (table && Object.hasOwn(table, key)) return table[key] as NonNullable<Domain[K]>[string]
    }
  }
  private lookup(key: string) {
    if (key !== 'remove') return this.find('commands', key)
    const types = this.domains.flatMap((d) => Object.keys(d.removals ?? {})).sort()
    if (!types.length) return
    return operation(
      z
        .object({
          op: z.literal('remove'),
          type: z.enum(types as [string, ...string[]]),
          id: z.string().trim().min(1).max(224)
        })
        .strict()
        .refine(
          (o) => o.id.length <= (o.type === 'asset' ? 224 : o.type === 'entity' ? 210 : 200),
          '删除对象 ID 过长'
        ),
      'remove(type,id) 支持 ' +
        types.join('、') +
        (types.includes('entity')
          ? '。entity 用完整引用 character:人物ID 等，同删直接关系。relation 用记录 ID。'
          : '') +
        (types.includes('asset') ? '素材用 mediaId@版本。' : ''),
      (p, c) => {
        const remove = this.find('removals', c.type)
        if (!remove) throw Error('Unknown removal ' + c.type)
        remove(p, c.id)
      }
    )
  }
  command(key: string) {
    const item = this.lookup(key)
    if (!item) throw Error('Unknown operation ' + key)
    return item
  }
  check(key: string) {
    const item = this.find('checks', key)
    if (!item) throw Error('Unknown check ' + key)
    return { ...item, run: (view: View, input: unknown) => item.run(view, input, this) }
  }
  parser<K extends 'op' | 'kind'>(type: K) {
    return z
      .object({ [type]: z.string() })
      .passthrough()
      .transform((v, ctx) => {
        const key = v[type] as string
        const item = type === 'op' ? this.lookup(key) : this.find('checks', key)
        if (!item) {
          ctx.addIssue({ code: 'custom', message: 'Unknown ' + type + ' ' + key })
          return z.NEVER
        }
        const result = item.schema.safeParse(v)
        if (!result.success) {
          for (const issue of result.error.issues) ctx.addIssue(issue)
          return z.NEVER
        }
        return result.data as K extends 'op' ? Command : Check
      })
  }
  panels(view: View, context: ReturnType<typeof assemble>) {
    return this.forView(view)
      .flatMap((d) =>
        (d.panels ?? []).map(({ rows, ...meta }) => {
          const panel = { placement: 'catalog', ...meta, source: d.id }
          try {
            return { ...panel, rows: rows ? panelRows.parse(rows(view, context)) : undefined }
          } catch {
            return { ...panel, rows: [{ title: '面板数据加载失败', detail: '请检查插件 ' + d.id }] }
          }
        })
      )
      .sort((a, b) => a.order - b.order)
  }
  describe() {
    return {
      nodeTypes: [...new Set(this.domains.flatMap((d) => d.nodes ?? []))].sort(),
      plugins: this.domains.map((d) => d.id),
      operations: [
        ...this.domains.flatMap((d) => Object.values(d.commands ?? {}).map((v) => v.help)),
        ...(this.domains.some((d) => d.removals) ? [this.command('remove').help] : [])
      ],
      checks: this.domains.flatMap((d) => Object.values(d.checks ?? {}).map((v) => v.help))
    }
  }
}
