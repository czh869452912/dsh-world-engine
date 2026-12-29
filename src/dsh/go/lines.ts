import { randomUUID } from 'node:crypto'
import type { z } from 'zod'
import { contrast, lineDetails, planLines, recipe } from '../../application/lineage.js'
import { explorePaths } from '../../application/worldlines.js'
import { evidenceResolver } from '../../application/evidenceReview.js'
import { scopedRead } from '../../knowledge/scope.js'
import { publishedPages, publishedUnits } from '../../project/publication.js'
import { assessAnchors, conditionLabel } from '../../project/anchors.js'
import { differences } from './review.js'
import {
  atlasButton,
  button,
  buttons,
  shortcuts,
  routes,
  caption,
  field,
  form,
  frame,
  heading,
  integer,
  list,
  note,
  pages,
  pairs,
  prose,
  row,
  toggleItem,
  type Page,
  type Screen,
  type Flow,
  type Desk
} from './ui.js'

type Recipe = z.infer<typeof recipe>
type View = ReturnType<Desk['db']['ancestor']>
type Lens = {
  kind: 'observe'
  source: string
  mode?: 'reader' | 'author' | 'character'
  actor?: string
  at?: number
  cut?: number
  work?: string
  query?: string
  detail?: number
}
type Design = {
  kind: 'plan'
  source: string
  operation: 'fork' | 'meeting' | 'parallel' | 'trial'
  other?: string
  actor?: string
  recipient?: string
  selected?: string[]
  memories?: number[]
  choosing?: 'memories' | 'facts' | 'anchors'
}
type Trial = { kind: 'trial'; source: string; until: number; a: string; b: string; id: string }
export type LinePage =
  | { kind: 'version'; source: string; anchors?: boolean }
  | Lens
  | { kind: 'compare'; source: string; other?: string; detail?: number }
  | Design
  | Trial
  | { kind: 'previewLine'; input: Recipe; token: string; attempt?: string }
export type LineCommand = { op: 'line' } & (
  | { step: 'observe'; lens: Lens; maxTime: number; maxCut: number }
  | { step: 'prepare'; plan: Design }
  | { step: 'trial'; plan: Trial; index: number }
  | { step: 'publish'; input: Recipe; token: string; attempt?: string }
)
const version = (v: View) => v.project.branch + ' v' + (v.base + 1)
const nameOf = (v: View, id: string) =>
  v.project.entities?.find((e) => e.kind === 'character' && e.id === id)?.name || id
const states = { met: '已满足', violated: '未满足', unknown: '未知', dormant: '未触发', pending: '待验证' }
const modeNames = { reader: '读者回看', character: '人物所知', author: '作者全景' }
const planNames = { fork: '从此分岔', meeting: '跨线相遇', parallel: '共同章节', trial: '试演两种走向' }
const describeMind = (m: ReturnType<typeof contrast>['minds'][number]['before']) =>
  [
    pairs(m.beliefs),
    ...m.memories.map((x) => 'T' + x.at + ' · ' + x.via + '　' + x.note),
    ...m.trust.map((t) => '信任 ' + t.person + '　' + t.score),
    ...(m.relations ?? []).map((r) => r.person + ' · ' + r.aspect + '　' + r.value)
  ]
    .filter(Boolean)
    .join('\n') || '暂无认知'

function versionPage(s: Screen, page: Extract<Page, { kind: 'version' }>, v: View) {
  const source = v.request
  const local = v.book === s.book
  const anchors = assessAnchors(v)
  const origin = s.db.lines(s.book).find((l) => l.book === v.book)?.origin
  if (page.anchors)
    return frame(
      s,
      '故事锚点',
      caption(version(v)),
      ...pages(
        s,
        page,
        anchors,
        (a, i) =>
          row(
            a.title,
            conditionLabel(v.project.storyAnchors![i]),
            undefined,
            a.blocked ? 'lock' : 'bookmark',
            states[a.state]
          ),
        '本版尚未设置锚点。'
      )
    )
  const labels = { fork: '分岔', parallel: '共同章节', meeting: '跨线相遇', trial: '试演' }
  const sourceLine = origin && labels[origin.kind as keyof typeof labels]
  return frame(
    s,
    version(v),
    caption(
      v.label +
        '　T' +
        v.through +
        '　' +
        v.events.length +
        ' 条事件 · ' +
        v.project.passages.length +
        ' 段手稿'
    ),
    routes(
      s,
      'history',
      '回看与对照',
      button('回看时刻', s.goto({ kind: 'observe', source })),
      button('对照版本', s.goto({ kind: 'compare', source })),
      button('本版图谱', s.goto({ kind: 'atlas', origin: { version: source } }))
    ),
    s.features.includes('canvas') &&
      shortcuts(s, atlasButton(s, '关系快照', { origin: { version: source } })),
    list([
      ...(v.base > 0 || s.db.startingPoint(v.book)
        ? [
            row(
              '剧情演进',
              '场内外与原文变化',
              s.goto({ kind: 'movement', origin: { version: source } }),
              'history'
            )
          ]
        : []),
      row('故事锚点', undefined, s.goto({ ...page, anchors: true }), 'bookmark', anchors.length + ' 项')
    ]),
    !!origin && heading('来源 · ' + sourceLine),
    !!origin &&
      list(
        origin.parents.map((request) => {
          const parent = s.db.ancestor(s.book, request)
          return row(version(parent), parent.label, s.goto({ kind: 'version', source: request }), 'history')
        })
      ),
    local && heading('保留另一种走向'),
    local
      ? list(
          (['fork', 'trial', 'meeting', 'parallel'] as const).map((operation) =>
            row(planNames[operation], undefined, s.goto({ kind: 'plan', operation, source }), 'fork')
          )
        )
      : note('当前为只读回看。从这版分岔前，请先在世界线列表切换创作线。')
  )
}

function candidates(s: Screen, page: Extract<Page, { kind: 'plan' | 'compare' }>, v: View) {
  const cross = page.kind === 'plan'
  const choices = s.db.lines(s.book).flatMap((line) =>
    cross && line.book === v.book
      ? []
      : line.versions
          .slice()
          .reverse()
          .filter((a) => a.request !== v.request)
          .map((a) => ({ ...a, line: line.name }))
  )
  return frame(
    s,
    cross ? '选择另一条线' : '选择对照版本',
    caption('起点　' + version(v)),
    ...pages(
      s,
      page,
      choices,
      (a) =>
        row(
          a.line + ' v' + a.revision,
          a.label,
          s.goto({ ...page, other: a.request, offset: 0 }),
          'history',
          'T' + a.time
        ),
      cross ? '先从当前版分岔，之后可在两条世界线间建立联系。' : '有第二个版本后即可对照。'
    )
  )
}

function comparison(s: Screen, page: Extract<Page, { kind: 'compare' }>, v: View) {
  if (!page.other) return candidates(s, page, v)
  const right = s.db.ancestor(s.book, page.other)
  const { rows, fields } = differences(v, right)
  const diff = contrast(s.db, s.book, page.source, page.other)
  for (const f of diff.facts)
    rows.push({
      kind: '事实',
      title: f.key,
      text: String(f.before ?? '未设定') + ' → ' + String(f.after ?? '未设定')
    })
  for (const m of diff.minds)
    rows.push({
      kind: '人物认知',
      title: nameOf(right, m.actor),
      text: describeMind(m.before) + '\n\n↓\n\n' + describeMind(m.after)
    })
  if (diff.passageOrder.length)
    rows.push({
      kind: '手稿',
      title: '段落调序',
      text: diff.passageOrder.map((m) => m.id + '　' + m.from + ' → ' + m.to).join('\n')
    })
  const info = version(v) + ' → ' + version(right)
  const detail = page.detail === undefined ? null : rows[page.detail]
  if (detail)
    return frame(s, detail.title, caption(info + '　' + detail.kind), ...prose(s, page, detail.text))
  return frame(
    s,
    '版本对照',
    caption(info),
    caption(fields.length ? '涉及' + fields.join('、') : '项目字段没有变化'),
    ...pages(
      s,
      page,
      rows,
      (x, detail) => row(x.title, x.kind, s.goto({ ...page, detail }), 'diff'),
      '两版没有可列出的差异。'
    )
  )
}

// Only material returned by scopedRead is rendered in the resulting lens.
// In particular, the actor view never receives author events or future text.
function observePage(s: Screen, page: Extract<Page, { kind: 'observe' }>, v: View) {
  const { source, work, mode, actor } = page
  const extra = (v.project.works ?? []).filter((w) => w.id !== 'main')
  if (!mode)
    return frame(
      s,
      '回看时刻',
      caption(version(v) + '　选择视角后可限定时刻和已读进度。'),
      routes(
        s,
        'perspective',
        '回看视角',
        button('读者回看', s.goto({ ...page, mode: 'reader' })),
        button('人物所知', s.goto({ ...page, mode: 'character' })),
        !work && button('作者全景', s.goto({ ...page, mode: 'author' }))
      ),
      !!extra.length && heading('选择回看的作品'),
      !!extra.length &&
        list([
          row('主手稿', undefined, s.goto({ kind: 'observe', source }), 'book', !work ? '当前' : undefined)
        ]),
      ...(extra.length
        ? pages(
            s,
            page,
            extra,
            (w) =>
              row(
                w.title,
                undefined,
                s.goto({ kind: 'observe', source, work: w.id }),
                'book',
                work === w.id ? '当前' : undefined
              ),
            ''
          )
        : [])
    )
  if (mode === 'character' && !actor) {
    const actors = lineDetails(s.db, s.book, source).people
    return frame(
      s,
      '选择人物',
      ...pages(
        s,
        page,
        actors,
        (a) => row(nameOf(v, a), a, s.goto({ ...page, actor: a, offset: 0 }), 'user'),
        '本版没有可观察的人物。'
      )
    )
  }
  const selected = extra.find((w) => w.id === work)
  const maxCut = selected
    ? publishedUnits(selected).length
    : mode === 'author'
      ? v.project.passages.length
      : publishedPages(v.project).length
  const maxTime = v.through
  if (page.at === undefined || page.cut === undefined)
    return frame(
      s,
      modeNames[mode],
      caption(version(v) + ' · ' + (selected?.title || '主手稿')),
      note('留空默认看到本版末尾。时刻与阅读进度分别限制内容。'),
      form(
        s.action({ op: 'line', step: 'observe', lens: page, maxCut, maxTime }),
        '开始回看',
        field(s.path('at'), '时刻（0 – ' + maxTime + '）', 7, false, String(maxTime)),
        field(
          s.path('cut'),
          (work ? '已读场数' : '已读段数') + '（0 – ' + maxCut + '）',
          8,
          false,
          String(maxCut)
        ),
        field(s.path('query'), '筛选关键词', 80)
      )
    )
  const { at, cut, query } = page
  const scope = scopedRead(s.db, s.book, { request: source, mode, actor, work, at, cut, query })
  const entries: { title: string; text: string }[] = []
  if ('passages' in scope && scope.passages)
    for (const p of scope.passages)
      entries.push({ title: p.number + '　' + (p.chapter || '未分章') + ' · T' + p.at, text: p.text })
  if ('units' in scope && scope.units)
    for (const u of scope.units)
      entries.push({
        title: '第 ' + u.number + ' 场 · T' + u.at,
        text: u.blocks.map((b) => [b.text, b.caption].filter(Boolean).join('\n')).join('\n\n')
      })
  if ('mind' in scope && scope.mind) entries.push({ title: '人物认知', text: describeMind(scope.mind) })
  if ('observations' in scope && scope.observations)
    for (const o of scope.observations)
      entries.push({
        title: 'T' + o.at + '　' + o.via,
        text: [o.memory?.note, o.fragment?.title, o.fragment?.detail, pairs(o.beliefs)]
          .filter(Boolean)
          .join('\n')
      })
  if ('facets' in scope && scope.facets)
    for (const f of scope.facets) entries.push({ title: '感知 · ' + f.via, text: f.text })
  if ('facts' in scope && scope.facts && Object.keys(scope.facts).length)
    entries.unshift({ title: '已发生的事实', text: pairs(scope.facts) })
  if ('events' in scope && scope.events)
    for (const e of scope.events)
      entries.push({
        title: 'T' + e.at + '　' + e.title,
        text: [e.actor, e.track, e.text].filter(Boolean).join('\n')
      })
  if ('promises' in scope && scope.promises)
    for (const p of scope.promises) entries.push({ title: '伏笔', text: p.title })
  const info = modeNames[mode] + (actor ? ' · ' + actor : '') + '　T' + at + '　读到 ' + cut
  const item = page.detail === undefined ? null : entries[page.detail]
  if (item) return frame(s, item.title, caption(info), ...prose(s, page, item.text))
  const time = (at: number) => s.goto({ ...page, at, offset: 0 })
  return frame(
    s,
    modeNames[mode],
    caption(info),
    maxTime > 0 &&
      routes(
        s,
        'clock',
        '切换时刻',
        at > 0 && button('上一刻', time(at - 1)),
        at < maxTime && button('下一刻', time(at + 1))
      ),
    ...pages(
      s,
      page,
      entries,
      (x, detail) => row(x.title, x.text, s.goto({ ...page, detail })),
      '这个时刻和阅读进度下暂无匹配的内容。'
    )
  )
}
function design(s: Screen, page: Extract<Page, { kind: 'plan' }>, v: View) {
  const { operation, selected = [], memories = [], choosing, other, actor, recipient } = page
  const title = planNames[operation]
  const prepare = s.action({ op: 'line', step: 'prepare', plan: page })
  if (operation === 'trial')
    return frame(
      s,
      title,
      caption(version(v) + '　T' + v.through),
      note('把两个不同的事件放在同一个未来时刻试演。既有规则和行动照常生效，可以选一条结果另存为分支。'),
      form(
        prepare,
        '对照试演结果',
        field(s.path('until'), '发生时刻', 7, false, String(v.through + 1)),
        field(s.path('a'), '走向甲', 180, true, '例如　领航员带队返航'),
        field(s.path('b'), '走向乙', 180, true, '例如　领航员独自进港')
      )
    )
  if (operation !== 'fork' && !other) return candidates(s, page, v)
  const second = other ? s.db.ancestor(s.book, other) : undefined
  const description = version(v) + (second ? ' × ' + version(second) : '')
  const anchors = v.project.storyAnchors ?? []
  const name = field(s.path('name'), '新世界线名称', 80, true)
  const text = field(
    s.path('note'),
    operation === 'meeting' ? '相遇经过（接待者会记住这段话）' : '共同章节正文',
    560,
    true
  )
  if (operation === 'meeting' && second) {
    if (!actor || !recipient) {
      const from = actor ? v : second
      return frame(
        s,
        actor ? '选择本线接待者' : '选择来访者',
        caption(version(from)),
        ...pages(
          s,
          page,
          lineDetails(s.db, s.book, from.request).people,
          (id) =>
            row(
              nameOf(from, id),
              id,
              s.goto({ ...page, ...(actor ? { recipient: id } : { actor: id }), offset: 0 }),
              'user'
            ),
          '该线尚无可选人物。'
        )
      )
    }
    const incoming = lineDetails(s.db, s.book, second.request, actor)
    const own = lineDetails(s.db, s.book, v.request)
    if (choosing === 'memories')
      return frame(
        s,
        '选择带来的记忆',
        caption('只带入勾选的记忆，最多 32 条。'),
        buttons(button('完成选择', s.goto({ ...page, choosing: undefined, offset: 0 }))),
        ...pages(
          s,
          page,
          incoming.memories,
          (m, i) =>
            row(
              'T' + m.at + '　' + m.via,
              m.note,
              memories.length < 32 || memories.includes(i)
                ? s.goto({ ...page, memories: toggleItem(memories, i) })
                : undefined,
              memories.includes(i) ? 'check' : undefined
            ),
          '该人物没有已记录的记忆。'
        )
      )
    if (choosing === 'facts') {
      const facts = Object.entries(incoming.facts).filter(
        ([key, value]) =>
          !key.startsWith('位置/') &&
          Object.hasOwn(v.project.domains, key) &&
          v.project.domains[key].includes(value)
      )
      return frame(
        s,
        '裁决事实',
        caption('只带入勾选的事实，其他事实沿用本线。身份、位置和不兼容的值不能迁移。'),
        buttons(button('完成选择', s.goto({ ...page, choosing: undefined, offset: 0 }))),
        ...pages(
          s,
          page,
          facts,
          ([key, value]) =>
            row(
              key,
              String(own.facts[key] ?? '未设定') + ' → ' + value,
              selected.length < 64 || selected.includes(key)
                ? s.goto({ ...page, selected: toggleItem(selected, key) })
                : undefined,
              selected.includes(key) ? 'check' : undefined
            ),
          '没有可带入的事实。'
        )
      )
    }
    return frame(
      s,
      title,
      caption(description),
      heading(nameOf(second, actor) + ' → ' + nameOf(v, recipient)),
      list([
        row(
          '选择带来的记忆',
          undefined,
          s.goto({ ...page, choosing: 'memories' }),
          'book',
          memories.length + ' 条'
        ),
        row('裁决事实', undefined, s.goto({ ...page, choosing: 'facts' }), 'diff', selected.length + ' 条')
      ]),
      form(prepare, '预览相遇', name, field(s.path('alias'), '来访者的新身份', 80, true), text)
    )
  }
  if (choosing === 'anchors')
    return frame(
      s,
      '选择故事锚点',
      caption(
        operation === 'fork'
          ? '保留全部原设定，勾选希望特别跟踪的目标。'
          : '仅可要求两版定义相同且已满足的锚点。'
      ),
      buttons(button('完成选择', s.goto({ ...page, choosing: undefined, offset: 0 }))),
      ...pages(
        s,
        page,
        anchors,
        (a) =>
          row(
            a.title,
            conditionLabel(a),
            selected.length < (operation === 'fork' ? 128 : 64) || selected.includes(a.id)
              ? s.goto({ ...page, selected: toggleItem(selected, a.id) })
              : undefined,
            selected.includes(a.id) ? 'check' : undefined
          ),
        '本版没有锚点。'
      )
    )
  return frame(
    s,
    title,
    caption(description),
    operation === 'parallel' && note('为两条来源线各创建一个新分支，追加相同章节。原线都保留。'),
    !!anchors.length &&
      list([
        row(
          '选择故事锚点',
          undefined,
          s.goto({ ...page, choosing: 'anchors' }),
          'bookmark',
          selected.length + ' 项'
        )
      ]),
    form(
      prepare,
      '预览分岔',
      name,
      ...(operation === 'parallel'
        ? [
            field(s.path('otherName'), '另一条新线名称', 80, true),
            field(s.path('chapter'), '共同章名', 80, true),
            text
          ]
        : [])
    )
  )
}

function trials(s: Desk, plan: Trial) {
  const source = s.db.ancestor(s.book, plan.source)
  return explorePaths(
    source,
    s.db.registry,
    plan.until,
    [plan.a, plan.b].map((title, i) => ({
      id: i ? '乙' : '甲',
      changes: [
        {
          op: 'event.put',
          item: { id: plan.id, at: plan.until, fragment: { title, track: '正文', detail: title } }
        }
      ]
    })),
    [],
    undefined,
    (view) => evidenceResolver(s.db, s.book, view)
  )
}

export function previewLine(f: Flow, input: Recipe, attempt?: string) {
  const { token } = planLines(f.db, f.book, input)
  return f.go({ kind: 'previewLine', input, token, attempt })
}

export function lineView(s: Screen, page: Extract<Page, LinePage>) {
  if (page.kind === 'previewLine') {
    const { token, summaries } = planLines(s.db, s.book, page.input)
    if (token !== page.token) return frame(s, '分岔预览', note('预览已过期，请返回重新核对。', 'warn'))
    const r = page.input
    const origin = s.db.ancestor(s.book, r.source)
    const incoming = 'other' in r ? s.db.ancestor(s.book, r.other) : undefined
    const memory = r.kind === 'meeting' ? lineDetails(s.db, s.book, r.other, r.actor) : undefined
    const detail = [
      'note' in r && r.note,
      r.kind === 'parallel' && '共同章名　' + r.chapter,
      r.kind === 'meeting' &&
        nameOf(incoming!, r.actor) +
          ' 以「' +
          r.alias +
          '」的身份来访，接待者是 ' +
          nameOf(origin, r.recipient),
      ...(r.kind === 'meeting' ? r.memories.map((i) => '记忆　' + memory!.memories[i].note) : []),
      ...(r.kind === 'meeting' ? r.facts.map((x) => x.key + '　' + memory!.facts[x.key]) : []),
      ...summaries.flatMap((x) => [
        x.name +
          '　T' +
          x.through +
          '　事件变化 ' +
          x.events.length +
          ' 条，正文变化 ' +
          x.passages.length +
          ' 段',
        ...x.events.map(
          (e) =>
            '　' +
            (e.after?.fragment?.title || e.id) +
            ' · ' +
            (e.after?.status === 'success' ? '成功' : e.after ? '未成功' : '移除')
        ),
        ...x.anchors.map((a) => '　' + a.title + '　' + states[a.state])
      ])
    ]
      .filter(Boolean)
      .join('\n')
    return frame(
      s,
      '分岔预览',
      caption(version(origin) + (incoming ? ' × ' + version(incoming) : '')),
      ...prose(s, page, detail),
      note('确认后新增 ' + summaries.length + ' 条世界线。原版本和当前创作线保持不变。', 'warn'),
      buttons(
        button(
          '确认创建世界线',
          s.action({ op: 'line', step: 'publish', input: r, token, attempt: page.attempt })
        )
      )
    )
  }
  const v = s.db.ancestor(s.book, page.source)
  switch (page.kind) {
    case 'version':
      return versionPage(s, page, v)
    case 'observe':
      return observePage(s, page, v)
    case 'compare':
      return comparison(s, page, v)
    case 'plan':
      return design(s, page, v)
    case 'trial': {
      const result = trials(s, page)
      return frame(
        s,
        '试演结果',
        caption(
          version(v) +
            '　截至 T' +
            page.until +
            '　' +
            (result.firstDifference === null ? '事件无差异' : '首次分歧 T' + result.firstDifference)
        ),
        ...result.paths.flatMap((p, index) => [
          heading('走向' + p.id),
          note(
            (index ? page.b : page.a) +
              '\n' +
              p.totalEvents +
              ' 条事件 · ' +
              (p.valid ? '通过校验' : '存在阻碍') +
              '\n' +
              p.events
                .map((e) => 'T' + e.at + ' ' + e.title + ' ' + (e.status === 'success' ? '成功' : '未成功'))
                .join('\n'),
            p.valid ? 'info' : 'warn'
          ),
          p.valid &&
            form(
              s.action({ op: 'line', step: 'trial', plan: page, index }),
              '预览走向' + p.id,
              field(s.path(index ? 'second' : 'first'), '分支名称', 80, true)
            )
        ])
      )
    }
  }
}

export function lineAction(f: Flow, cmd: LineCommand) {
  const { read } = f
  switch (cmd.step) {
    case 'observe':
      return f.go({
        ...cmd.lens,
        at: integer(read('at', 7), 0, cmd.maxTime, cmd.maxTime),
        cut: integer(read('cut', 8), 0, cmd.maxCut, cmd.maxCut),
        query: read('query', 80),
        offset: 0
      })
    case 'trial': {
      const { recipe: r, valid } = trials(f, cmd.plan).paths[cmd.index]
      if (!valid) throw Error('试演未通过校验')
      return previewLine(
        f,
        recipe.parse({ ...r, name: read(cmd.index ? 'second' : 'first', 80, true), source: cmd.plan.source })
      )
    }
    case 'prepare': {
      const { source, operation, other, actor, recipient, selected = [], memories = [] } = cmd.plan
      if (operation === 'trial') {
        const start = f.db.ancestor(f.book, source).through + 1
        const a = read('a', 180, true),
          b = read('b', 180, true)
        if (a === b) throw Error('请填写两种不同的走向')
        const plan: Trial = {
          kind: 'trial',
          source,
          a,
          b,
          until: integer(read('until', 7), start, 1000000, start),
          id: 'go-' + randomUUID()
        }
        trials(f, plan)
        return f.go(plan)
      }
      const common = { source, name: read('name', 80, true) }
      if (operation === 'fork') return previewLine(f, { ...common, kind: 'fork', anchors: selected })
      const pair = { ...common, other: other!, note: read('note', 560, true) }
      if (operation === 'meeting')
        return previewLine(f, {
          ...pair,
          kind: 'meeting',
          actor: actor!,
          recipient: recipient!,
          alias: read('alias', 80, true),
          memories,
          facts: selected.map((key) => ({ key, choice: 'incoming' }))
        })
      return previewLine(f, {
        ...pair,
        kind: 'parallel',
        otherName: read('otherName', 80, true),
        chapter: read('chapter', 80, true),
        requires: selected
      })
    }
    case 'publish':
      if (cmd.input.kind === 'trial' && cmd.input.draft) {
        const current = f.db.sketch(f.session, f.book, cmd.input.source, cmd.input.draft.split('@')[0])
        if (!cmd.attempt || current?.report?.attempt !== cmd.attempt)
          throw Error('试演结果已更新，请重新核对')
      }
      f.run({ op: 'linePlan', book: f.book, recipe: cmd.input, token: cmd.token })
      return f.finish('已创建，仍在原线创作', { kind: 'lines' })
  }
}
