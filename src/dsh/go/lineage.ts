import { clip, type Desk } from './ui.js'

const kind = { fork: '分岔', trial: '试演', parallel: '共同章节', meeting: '交汇' }

// The canvas receives only visible, accepted versions of this family. Branch
// keys, request ids, transfer notes and private draft references stay in DSH.
export function lineageData(
  s: Desk,
  ticket: string,
  limit: number,
  filter: { query?: string; offset?: number },
  picked?: string
) {
  const lines = s.book ? s.db.lines(s.book) : []
  const all = lines.flatMap((line) =>
    line.versions.map((v, i) => ({
      line,
      v,
      parents: i ? [line.versions[i - 1].request] : (line.origin?.parents ?? [])
    }))
  )
  const active = picked ?? lines.find((line) => line.book === s.book)?.versions.at(-1)?.request
  const query = clip(filter.query?.trim() || '', 60)
  const matches = !query
    ? all
    : all.filter(({ line, v }) =>
        (line.name + ' v' + v.revision + ' ' + v.label).toLowerCase().includes(query.toLowerCase())
      )
  const page = (index: number) => Math.floor(Math.max(0, index) / limit) * limit
  const offset = Math.min(
    page(matches.length - 1),
    filter.offset ?? page(matches.findIndex(({ v }) => v.request === active))
  )
  const slice = matches.slice(offset, offset + limit)
  const pickedIds = new Set(slice.map(({ v }) => v.request))
  // Preserve the entry paths at a page boundary. Never draw an edge to
  // another revision in place of an omitted parent.
  const visible = new Set(pickedIds)
  for (const { parents } of slice) {
    for (const parent of parents) {
      if (visible.size >= limit + 6) break
      visible.add(parent)
    }
  }
  const shown = all.filter(({ v }) => visible.has(v.request))
  const refs = shown.map(({ v }) => v.request)
  const index = new Map(refs.map((ref, i) => [ref, i]))
  const joints = new Map<string, number>()
  const nodes = shown.map(({ line, v, parents }) => {
    const origin = line.origin
    const joint = origin?.kind === 'parallel' ? origin.event : undefined
    if (joint && !joints.has(joint)) joints.set(joint, joints.size)
    const from = [...new Set(parents)].flatMap((ref) => (index.has(ref) ? [index.get(ref)!] : []))
    return {
      kind: 'version',
      name: clip(line.name, 32),
      type: origin ? kind[origin.kind] : '起始线',
      detail: clip(v.label, 44),
      revision: v.revision,
      at: v.time,
      events: v.events,
      cut: v.cut,
      entities: v.entities,
      active: active === v.request,
      context: !pickedIds.has(v.request),
      line: lines.indexOf(line),
      origin: origin?.kind,
      joint: joint ? joints.get(joint) : undefined,
      parents: from,
      omitted: parents.length - from.length
    }
  })
  const data = {
    ticket,
    title: clip(s.title, 32),
    branch: clip(s.branch, 18),
    sourceTitle: '版本谱系',
    layer: 'lines' as const,
    readOnly: true,
    query,
    offset,
    total: matches.length,
    limit,
    lineCount: lines.length,
    nodes,
    edges: [],
    empty: nodes.length ? undefined : query ? '没有匹配的世界线或版本。' : '采纳首稿后可查看版本谱系。'
  }
  if (Buffer.byteLength(JSON.stringify(data)) > 29500) for (const n of nodes) n.detail = ''
  return { data, refs }
}
