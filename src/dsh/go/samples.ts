import { previewSample, sampleHistory, sampleSource } from '../../application/samples.js'
import { readableBlocks, unitById } from '../../project/script.js'
import type { Project } from '../../project/model.js'
import { current } from './proposals.js'
import { describe } from './fields.js'
import type { Scene } from './studio.js'
import {
  button,
  buttons,
  routes,
  caption,
  field,
  form,
  frame,
  heading,
  lastPart,
  list,
  note,
  pages,
  prose,
  row,
  type Flow,
  type Page,
  type Screen
} from './ui.js'
type Target = Parameters<typeof previewSample>[2]
export type SamplesPage = { kind: 'samples' } & (
  | { step: 'library' }
  | ({ step: 'select' } & Scene)
  | { step: 'history'; scene: Scene; id?: string; details?: boolean }
  | { step: 'reference' | 'preview' | 'details'; target: Target }
)
export type SamplesCommand = { op: 'samples'; target: Target; token: string; input: boolean }

function latest(project: Project) {
  const map = new Map<string, Project['assets'][number]>()
  for (const a of project.assets) {
    if (!a.mediaId) continue
    if ((a.revision ?? 1) > (map.get(a.mediaId)?.revision ?? 0)) map.set(a.mediaId, a)
  }
  return map
}
type Sample = Omit<ReturnType<typeof previewSample>, 'token'>
function prompt(entry: Sample) {
  return [entry.input?.format, ...(entry.input?.lines ?? []), ...entry.gaps].filter(Boolean).join('\n\n')
}
function provenance(entry: Sample) {
  return describe(entry.provenance, {
    target: '选中的位置',
    request: '版本编号',
    work: '作品',
    unit: '场次',
    row: '位置',
    base: '正史版本',
    reference: '参考素材',
    module: '媒介',
    moduleVersion: '媒介版本',
    plan: '编排版本',
    result: '成稿版本',
    basis: '依据摘要',
    style: '风格',
    page: '段落',
    pageVersion: '段落版本',
    shot: '镜号',
    claims: '引文',
    mediaId: '素材编号',
    revision: '修订',
    fingerprint: '指纹',
    quote: '原句',
    step: '步骤',
    beat: '节点',
    facet: '片段',
    version: '版本'
  })
}
export function samplesView(s: Screen, p: Extract<Page, { kind: 'samples' }>) {
  const { project, request } = current(s)
  if (p.step === 'library') {
    const counts = s.db.sampleCounts(s.book)
    return frame(
      s,
      '本地试样',
      caption('按作品与场次保留，原场次移除后仍可回放。'),
      ...pages(
        s,
        p,
        counts,
        ({ work, unit, count }) =>
          row(
            (project.works?.find((w) => w.id === work)?.title ?? work) + ' · ' + unit,
            count + ' 份试样',
            s.goto({ kind: 'samples', step: 'history', scene: { work, unit } })
          ),
        '还没有试样。从已采纳成稿的场次中选择位置即可预览。'
      )
    )
  }
  if (p.step === 'history') {
    const { work, unit } = p.scene
    const offset = p.offset ?? 0
    const { rows, nextOffset } = sampleHistory(s.db, s.book, work, unit, offset)
    if (p.id) {
      const item = rows.find((r) => r.id === p.id)
      if (!item) return frame(s, '回放试样', note('列表已变，请返回重新选择。'))
      const status = item.changes.length
        ? '需要重新核对　' + item.changes.join('、')
        : '当前依据一致 · 仍待作者核对'
      const body = p.details
        ? provenance(item)
        : [prompt(item), item.simulation && '保存的模拟结果\n' + item.simulation].filter(Boolean).join('\n\n')
      return frame(
        s,
        '回放试样',
        note(status, item.changes.length ? 'warn' : 'info'),
        ...prose(s, p, body),
        buttons(
          button(p.details ? '查看原始试样' : '查看取材记录', s.goto({ ...p, details: !p.details, part: 0 }))
        )
      )
    }
    return frame(
      s,
      '试样记录',
      caption(work + ' · ' + unit),
      rows.length
        ? list(
            rows.map((item) =>
              row(
                'v' + item.provenance.base + ' · 第 ' + item.provenance.target.row + ' 处',
                item.simulation || prompt(item),
                s.goto({ ...p, id: item.id }),
                'document',
                item.changes.length ? '依据有变化' : '待核对'
              )
            )
          )
        : note('尚未保存试样。'),
      (!!offset || nextOffset !== undefined) &&
        routes(
          s,
          'samples',
          '翻页',
          offset > 0 && button('上一页', s.goto({ ...p, offset: offset - 10 })),
          nextOffset !== undefined && button('下一页', s.goto({ ...p, offset: nextOffset }))
        )
    )
  }
  if (p.step === 'select') {
    const { work, unit } = unitById(project, p.work, p.unit)
    const rows = readableBlocks(project, work, unit)
    return frame(
      s,
      '选择试样位置',
      caption(work.title + ' · ' + unit.id),
      note('使用本处已核对的取材片段生成文字提示。可选参考素材只记版本，不读取文件，也不传给模型。'),
      ...pages(
        s,
        p,
        rows,
        (b, i) =>
          row(
            b.shot?.id ?? '第 ' + (i + 1) + ' 处',
            b.text,
            s.goto({
              kind: 'samples',
              step: 'preview',
              target: { work: p.work, unit: p.unit, row: i + 1, request }
            })
          ),
        '本场尚无成稿。'
      )
    )
  }
  const { target } = p
  const assets = latest(project)
  if (p.step === 'reference')
    return frame(
      s,
      '选择参考素材',
      caption('仅标记当前版本。'),
      buttons(
        button(
          '不使用参考',
          s.goto({ kind: 'samples', step: 'preview', target: { ...target, reference: undefined } })
        )
      ),
      ...pages(
        s,
        p,
        [...assets.values()],
        (a) =>
          row(
            a.name,
            'v' + (a.revision ?? 1) + ' · ' + a.target,
            s.goto({ kind: 'samples', step: 'preview', target: { ...target, reference: a.mediaId } })
          ),
        '还没有已采纳的版本素材。'
      )
    )
  let sample
  try {
    // Use the same field order for the snapshot as the save endpoint.
    sample = previewSample(s.db, s.book, sampleSource.parse(target))
  } catch (e) {
    return frame(s, '预览试样', note(e instanceof Error ? e.message : '请核对成稿。', 'warn'))
  }
  if (p.step === 'details') return frame(s, '取材记录', ...prose(s, p, provenance(sample)))
  const text = prompt(sample)
  const asset = target.reference && assets.get(target.reference)
  const save = s.action({ op: 'samples', target, token: sample.token, input: !sample.gaps.length })
  return frame(
    s,
    '预览试样',
    caption(
      '第 ' +
        target.row +
        ' 处 · ' +
        (asset ? '参考 ' + asset.name + ' v' + (asset.revision ?? 1) : '未选参考素材')
    ),
    heading('本次输入'),
    ...prose(s, p, text),
    routes(
      s,
      'references',
      '取材工具',
      !!assets.size && button('选择参考素材', s.goto({ ...p, step: 'reference', part: 0, offset: 0 })),
      button('查看取材记录', s.goto({ ...p, step: 'details', part: 0 }))
    ),
    note('只存入本地试样记录，不改变正史或写稿授权。'),
    lastPart(p, text) &&
      (sample.gaps.length
        ? buttons(button('保留缺项记录', save))
        : form(save, '保留本地试样', field(s.path('simulation'), '模拟结果（选填）', 760)))
  )
}
export function samplesAction(f: Flow, c: SamplesCommand) {
  const { target, token } = c
  const simulation = c.input ? f.read('simulation', 760) : ''
  f.run({ op: 'saveSample', book: f.book, target, token, simulation: simulation || undefined })
  return f.finish('已保存到本地试样', {
    kind: 'samples',
    step: 'history',
    scene: { work: target.work, unit: target.unit }
  })
}
