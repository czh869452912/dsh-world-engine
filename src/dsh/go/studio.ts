import { previewWriting } from '../../application/authorization.js'
import { candidate } from '../../application/tasks.js'
import { unitTitle } from '../../project/chronology.js'
import { assessDelivery } from '../../project/delivery.js'
import { usageEvidence } from '../../project/historyReview.js'
import { scriptIndex, scriptTimeline } from '../../project/script.js'
import { productionIssues } from '../../project/productionReview.js'
import type { Work } from '../../project/model.js'
import { describe } from './fields.js'
import { sessionStep, type Target } from './journal.js'
import { reference } from './reader.js'
import {
  button,
  buttons,
  caption,
  frame,
  heading,
  lastPart,
  note,
  pages,
  prose,
  row,
  routes,
  disclosure,
  type Desk,
  type Effect,
  type Flow,
  type Page,
  type Screen
} from './ui.js'

type Writing = Parameters<typeof previewWriting>[2]
export type Scene = { work: string; unit: string }
export type StudioPage = { kind: 'studio'; draft?: Target } & (
  | { step: 'library' }
  | { step: 'work'; work: string; remaining?: boolean }
  | ({ step: 'scene' | 'uses' | 'plan' | 'sources' | 'brief' | 'raw' } & Scene)
)
export type StudioCommand = { op: 'studio'; target: Writing; token: string; allow: boolean }

export const mediaNames: Record<string, string> = {
  novel: '小说',
  screenplay: '影视剧本',
  storyboard: '文字分镜',
  comic: '漫画'
}
export const medium = (w: Work) => (Object.hasOwn(mediaNames, w.module) ? mediaNames[w.module] : w.module)
export const materialLabels = {
  scene: '取材范围',
  instructions: '写法要求',
  format: '交稿格式',
  at: '时刻',
  tellingAt: '叙述时刻',
  pov: '视角',
  entry: '入场',
  visible: '允许使用',
  view: '叙述范围',
  perceptions: '片段要求',
  prompts: '作者提示序号（不能用作引文依据）',
  index: '材料序号（从 0 起）',
  verbatim: '逐字引用',
  spokenBy: '发话者（pov 本人，other 别人）',
  reports: '收到的消息',
  via: '途径',
  believes: '相信的内容',
  note: '记忆',
  detail: '细节',
  goal: '表达目标',
  stop: '停笔',
  direction: '本场要求',
  spec: '表演与镜头要求',
  style: '文风',
  guide: '指引',
  examples: '样段',
  avoid: '慎用词',
  voice: '口吻',
  seconds: '秒数',
  fps: '帧率',
  speech: '对白',
  keyPoses: '关键姿势',
  covers: '覆盖要求',
  requires: '前置披露',
  unit: '场次',
  beats: '节点',
  beat: '节点',
  step: '步骤',
  facet: '片段',
  picks: '选取片段',
  show: '作者提示',
  id: '编号',
  source: '来源',
  version: '版本'
}

function live(s: Desk, t: Target) {
  const r = sessionStep(s, t)
  return r && r.latest === t.step && r.base === s.base && !r.proposal
}

export function studioView(s: Screen, p: Extract<Page, { kind: 'studio' }>) {
  const { draft } = p
  const head = s.db.workingHead(s.book)
  if (!head || (draft ? !live(s, draft) : !s.base))
    return frame(s, '剧本与作品', note('版本已变，请从创作台或最新草稿重新打开。', 'warn'))
  const view = draft ? candidate(s.db, s.book, draft.task, draft.step) : head
  const project = view.project,
    works = project.works ?? []
  const version = draft ? '草稿第 ' + draft.step + ' 步' : '正史 v' + s.base
  if (p.step === 'library') {
    return frame(
      s,
      version + ' · 作品制作',
      caption((project.beats?.length ?? 0) + ' 个剧本节点 · ' + works.length + ' 部作品'),
      routes(
        s,
        'studio',
        '剧本与改编',
        button(
          s.bindRoutes && !draft ? '阅读剧本' : '读世界剧本',
          s.goto({ kind: 'reader', source: draft, section: 'script' })
        ),
        !draft && button('剧本管理', s.goto({ kind: 'script', step: 'overview' })),
        !draft && !!project.passages.length && button('旧稿关联', s.goto({ kind: 'order', step: 'legacy' }))
      ),
      !draft &&
        routes(
          s,
          'production',
          '作品',
          button('新建作品', s.goto({ kind: 'profile', step: 'medium' })),
          button('本地试样', s.goto({ kind: 'samples', step: 'library' }))
        ),
      ...pages(
        s,
        p,
        works,
        (w) =>
          row(
            w.title,
            medium(w) + ' · ' + w.units.length + ' 场',
            s.goto({ kind: 'studio', draft, step: 'work', work: w.id }),
            'book',
            w.id === 'main' ? '主稿' : undefined
          ),
        '尚未编排作品。'
      )
    )
  }
  const w = works.find((item) => item.id === p.work)
  if (!w) return frame(s, '作品', note('请重新选择作品。'))
  const index = scriptIndex(view)
  if (p.step === 'work') {
    const report = assessDelivery(
      w,
      {},
      productionIssues(view).filter((i) => i.work === w.id)
    )
    const numbers = new Map(w.units.map((u, i) => [u.id, i + 1]))
    const { remaining, byUnit } = report
    return frame(
      s,
      w.title,
      caption(
        version +
          ' · ' +
          medium(w) +
          ' · ' +
          report.written +
          '/' +
          report.total +
          ' 场已写 · ' +
          report.ready +
          ' 场结构齐备' +
          (w.module === 'storyboard' ? ' · ' + report.seconds + ' 秒' : '')
      ),
      report.complete
        ? note('结构齐备，请继续核对剧情与表达。')
        : note('阶段稿 · ' + report.issues[0].reason, 'warn'),
      buttons(
        button('新编场次', s.action({ op: 'arrange', step: 'open', work: w.id, draft })),
        !draft && button('作品与文风', s.goto({ kind: 'profile', step: 'overview', work: w.id }))
      ),
      !!remaining.length &&
        buttons(
          button(
            p.remaining ? '全部场次' : '只看待处理 ' + remaining.length + ' 场',
            s.goto({ ...p, remaining: !p.remaining, offset: 0 })
          )
        ),
      ...pages(
        s,
        p,
        p.remaining ? remaining : w.units,
        (u) =>
          row(
            '第 ' + numbers.get(u.id) + ' 场　' + unitTitle(u, index.beats),
            byUnit.get(u.id)?.[0] ?? u.goal,
            s.goto({ kind: 'studio', step: 'scene', draft, work: w.id, unit: u.id }),
            'document',
            !u.result ? '待写' : u.result.draft ? '阶段稿' : byUnit.has(u.id) ? '待核对' : '已写'
          ),
        '尚未编排场次。'
      )
    )
  }
  const u = w.units.find((item) => item.id === p.unit)
  if (!u) return frame(s, '场次', note('请重新选择场次。'))
  const name = unitTitle(u, index.beats)
  const scene = { work: w.id, unit: u.id }
  const info = caption([version, w.title, '第 ' + (w.units.indexOf(u) + 1) + ' 场', name].join(' · '))
  if (p.step === 'brief' || p.step === 'raw') {
    const target = { ...scene, request: head.request, draft }
    let preview
    try {
      preview = previewWriting(s.db, s.book, target)
    } catch (e) {
      return frame(s, '写稿材料', info, note(e instanceof Error ? e.message : '请核对场次依据。', 'warn'))
    }
    const { brief, token, allowed } = preview
    const raw = p.step === 'raw'
    const body = raw ? JSON.stringify(brief, null, 2) : describe(brief, materialLabels)
    return frame(
      s,
      '写稿材料',
      info,
      note(
        (allowed ? '已授权。' : '尚未授权。') +
          '仅对本版本、本场和这份材料有效。撤销后不能再取材，已读内容仍保留在原会话。'
      ),
      ...prose(s, p, body),
      buttons(
        button(raw ? '按字段查看' : '查看原始输入', s.goto({ ...p, step: raw ? 'brief' : 'raw', part: 0 }))
      ),
      (allowed || lastPart(p, body)) &&
        buttons(
          button(
            allowed ? '撤销本场授权' : '允许独立写稿者取材',
            s.action({ op: 'studio', target, token, allow: !allowed })
          )
        )
    )
  }
  if (p.step === 'plan') {
    const { result, selection, ...plan } = u
    return frame(s, '编排详情', info, ...prose(s, p, describe(plan, materialLabels)))
  }
  if (p.step === 'sources') {
    const rows = scriptTimeline(index)
      .map(({ beat, at }, item) => ({ beat, at, item }))
      .filter(({ beat }) => u.beats.includes(beat.id))
    return frame(
      s,
      '来源节点',
      info,
      ...pages(
        s,
        p,
        rows,
        ({ beat, at, item }) =>
          row(
            beat.title ?? beat.id,
            'T' + at + ' · ' + beat.choice,
            s.goto({ kind: 'reader', section: 'script', source: draft, item })
          ),
        '没有可读节点。'
      )
    )
  }
  const evidence = usageEvidence(project, w, u, index.pages)
  if (p.step === 'uses') {
    const details = evidence
      .map((e) =>
        [
          (e.active ? '已核对' : e.expired ? '已过期' : !e.located ? '未定位' : '阶段稿') +
            ' · 第 ' +
            e.link.row +
            ' 处' +
            (e.shot ? ' · 镜号 ' + e.shot : ''),
          e.link.quote,
          e.reference && [e.reference.beat, e.reference.step, e.reference.facet].join(' → ')
        ]
          .filter(Boolean)
          .join('\n')
      )
      .join('\n\n')
    return frame(
      s,
      '取材引文',
      info,
      ...prose(s, p, details || '还没有登记引文。'),
      !!u.result &&
        !!(u.picks?.length || u.reports?.length || evidence.length) &&
        buttons(button('核对引文与披露', s.action({ op: 'quotes', step: 'open', ...scene, draft })))
    )
  }
  const issues = assessDelivery(
    w,
    { units: [u.id] },
    productionIssues(view).filter((i) => i.work === w.id)
  ).issues.map((i) => i.reason)
  const item =
    w.id === 'main' ? project.passages.findIndex((x) => x.id === u.result?.pages?.[0]) : w.units.indexOf(u)
  return frame(
    s,
    name,
    info,
    !!issues.length && note(issues.join(' · '), 'warn'),
    heading('表达目标'),
    note(u.goal),
    caption('停笔　' + u.stop),
    ['novel', 'comic', 'screenplay', 'storyboard'].includes(w.module) &&
      buttons(
        button(u.result ? '修订本场' : '开始写稿', s.action({ op: 'write', step: 'open', ...scene, draft }))
      ),
    routes(
      s,
      'scene',
      '场次资料',
      button('编排详情', s.goto({ ...p, step: 'plan' })),
      button('来源节点', s.goto({ ...p, step: 'sources' })),
      !draft && button('场次管理', s.goto({ kind: 'order', step: 'manage', ...scene }))
    ),
    routes(
      s,
      'sources',
      '取材',
      button('写稿材料与授权', s.goto({ ...p, step: 'brief' })),
      button('取材引文 ' + evidence.length, s.goto({ ...p, step: 'uses' }))
    ),
    !!u.result &&
      item >= 0 &&
      buttons(
        button(
          '阅读本场',
          s.goto({ kind: 'reader', section: w.id === 'main' ? 'main' : 'work/' + w.id, source: draft, item })
        )
      ),
    disclosure(
      s,
      !draft && u.result ? '调整编排、试样与引用' : '调整编排与引用',
      !draft &&
        !!u.result &&
        routes(
          s,
          'samples',
          '本地试样',
          !u.result.draft && button('制作试样', s.goto({ kind: 'samples', step: 'select', ...scene })),
          button('试样记录', s.goto({ kind: 'samples', step: 'history', scene }))
        ),
      buttons(
        button('调整编排', s.action({ op: 'arrange', step: 'open', ...scene, draft })),
        button(
          '引用场次到对话',
          reference(s, { scene, draft }, '请先用 world_read 核对本场取材范围，按编排继续写稿。')
        )
      )
    )
  )
}
export function studioAction(f: Flow, c: StudioCommand): Effect {
  const { target, token, allow } = c
  if (target.draft && !live(f, target.draft)) throw Error('草稿步骤已变，请重新核对。')
  f.run({ op: 'approveWriting', book: f.book, target, token, allow })
  return {
    ...f.go({ kind: 'studio', step: 'brief', work: target.work, unit: target.unit, draft: target.draft }),
    toast: allow ? '已授权本场材料' : '已撤销本场授权'
  }
}
