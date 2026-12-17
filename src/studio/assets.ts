import type { Project, evaluate } from '../project/schema.js'
import { btn, bar, el, hint, pill, row, stack, title, panel, form } from './ui.js'
type Asset = Project['assets'][number]
type Link = NonNullable<Asset['links']>[number]
export function references(a: Asset): Link[] {
  return a.links?.length ? a.links : [{ kind: 'other', id: a.target }]
}
const kinds = { image: '图片', audio: '音频', video: '视频', model3d: '3D 模型', other: '其他' }
export function library(
  p: Project,
  sim: ReturnType<typeof evaluate>,
  change: (fn: (p: Project) => void) => void,
  remove: (key: 'assets', i: number) => HTMLElement
) {
  const targets: { label: string; ref: Link }[] = []
  const add = (kind: Link['kind'], id: string, label: string, version?: string) =>
    targets.push({ label, ref: { kind, id, version } })
  p.passages.forEach((v, i) =>
    add('passage', v.id, '第 ' + (i + 1) + ' 段 · ' + v.text.slice(0, 18), v.version)
  )
  for (const c of new Set(p.passages.map((v) => v.chapter))) if (c) add('chapter', c, '章节 · ' + c)
  for (const e of sim.events) add('event', e.id, 'T' + e.at + ' · ' + (e.fragment?.title ?? e.id))
  for (const n of new Set(
    sim.events.flatMap((e) => [
      e.actor,
      ...e.messages.map((m) => m.to),
      ...(e.fragment?.relation?.slice(0, 2) ?? [])
    ])
  ))
    if (n) add('person', n, '人物 · ' + n)
  for (const n of new Set(sim.events.map((e) => e.fragment?.track))) if (n) add('thread', n, '故事线 · ' + n)
  const choices = [['', '其他对象'], ...targets.map((t, i) => [String(i), t.label])]
  function parse(d: Record<string, string>): Link {
    return d.ref ? targets[Number(d.ref)].ref : { kind: 'other', id: d.target }
  }
  function edit(i?: number) {
    const old = i === undefined ? undefined : p.assets[i]
    form(
      old ? '登记新版本' : '关联素材',
      {
        name: ['名称', old?.name],
        kind: ['类型', old?.kind ?? 'image', Object.entries(kinds)],
        ...(old
          ? {}
          : {
              ref: ['关联对象', '', choices] as [string, string, string[][]],
              target: ['其他对象名称'] as [string]
            }),
        uri: ['路径或 URL', old?.uri],
        credit: ['来源与授权', old?.credit]
      },
      (d) =>
        change((c) => {
          const links = old ? references(old) : [parse(d)]
          const mediaId = old?.mediaId ?? crypto.randomUUID()
          if (old && i !== undefined) Object.assign(c.assets[i], { mediaId, revision: old.revision ?? 1 })
          const revision =
            1 + Math.max(0, ...c.assets.filter((a) => a.mediaId === mediaId).map((a) => a.revision ?? 1))
          c.assets.push({
            name: d.name,
            kind: d.kind as Asset['kind'],
            target: links[0].id,
            uri: d.uri,
            credit: d.credit,
            links,
            revision,
            mediaId
          })
        })
    )
  }
  const list = stack(),
    filter = document.createElement('input')
  filter.placeholder = '搜索素材、对象或授权'
  function render() {
    list.replaceChildren()
    p.assets.forEach((a, i) => {
      const links = references(a)
      const info = links.map((ref) => {
        const t = targets.find((t) => t.ref.kind === ref.kind && t.ref.id === ref.id)
        const stale = ref.kind !== 'other' && (!t || (ref.version && ref.version !== t.ref.version))
        return { label: t?.label ?? ref.id, stale }
      })
      if (![a.name, a.uri, a.credit, ...info.map((l) => l.label)].join(' ').includes(filter.value)) return
      const item = stack(
        bar(
          title(a.name),
          row(
            pill(kinds[a.kind] + ' · v' + (a.revision ?? 1)),
            btn('登记新版本', () => edit(i)),
            remove('assets', i)
          )
        ),
        hint(a.uri),
        hint(a.credit || '来源与授权待确认')
      )
      info.forEach(({ label, stale }, j) =>
        item.append(
          bar(
            label,
            row(
              ...(stale ? [pill('需复核', true)] : []),
              ...(links.length > 1
                ? [
                    btn('解除关联', () =>
                      change((c) => {
                        const keep = links.filter((_, k) => k !== j)
                        Object.assign(c.assets[i], { target: keep[0].id, links: keep })
                      })
                    )
                  ]
                : [])
            )
          )
        )
      )
      item.append(
        btn('关联其他对象', () =>
          form('关联其他对象', { ref: ['关联对象', '', choices], target: ['其他对象名称'] }, (d) =>
            change((c) => {
              const ref = parse(d)
              c.assets[i].links = [...links.filter((v) => v.kind !== ref.kind || v.id !== ref.id), ref]
            })
          )
        )
      )
      list.append(el('div', 'item', item))
    })
    if (!list.childElementCount) list.append(hint('暂无匹配素材'))
  }
  filter.oninput = render
  render()
  return panel(
    bar(
      title('素材索引'),
      filter,
      btn('关联素材', () => edit(), 'primary')
    ),
    hint('记录文件位置和授权，原始文件请另行保存。新版本保留旧版登记。'),
    list
  )
}
