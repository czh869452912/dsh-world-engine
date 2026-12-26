import { journalView } from './journal.js'
import { modeIds, writingModes } from '../../project/preferences.js'
import { overviewView } from './overview.js'
import { writeView } from './write.js'
import { quotesView } from './quotes.js'
import { arrangeView } from './arrange.js'
import { stageView } from './stage.js'
import { scriptView } from './script.js'
import { orderView } from './order.js'
import { profileView } from './profile.js'
import { samplesView } from './samples.js'
import { studioView } from './studio.js'
import { lensView } from './lens.js'
import { anchorsView } from './anchors.js'
import { cluesView } from './clues.js'
import { storyView } from './story.js'
import { proofView } from './proof.js'
import { impactView } from './proposals.js'
import { relationsView } from './relations.js'
import { dossierView } from './dossier.js'
import { events, people } from './knowledge.js'
import { reader, reference } from './reader.js'
import { review } from './review.js'
import { lineView } from './lines.js'
import { sketchView } from './sketch.js'
import { atlasView } from './atlas.js'
import { fileView } from './files.js'
import { mediaView } from './media.js'
import { manuscriptView } from './manuscript.js'
import { continueView } from './continue.js'
import {
  button,
  buttons,
  caption,
  clip,
  field,
  form,
  frame,
  heading,
  list,
  note,
  pages,
  row,
  stack,
  type Desk,
  type Page,
  type Sample,
  type Screen
} from './ui.js'

export const revisionText = (s: Desk, revision: { task: string; step: number }) =>
  '修订草稿\n' +
  JSON.stringify({ line: s.book, base: s.base, draft: revision.task + '@' + revision.step }) +
  '\n请先用 world_read 核对原稿和作者意见，沿用这份草稿修订。保留无关内容，按最新回执复核后重新送审。版本已变请先告知我。\n'

const samples: [Sample, string, string][] = [
  [false, '新建空白世界', '从书名开始，在对话中完成设定'],
  [true, '潮汐来信', '从一封来信读懂线索与伏笔'],
  ['campus', '文化祭', '从纸条引发的误会开始'],
  ['tide', '渡船会', '跟随渡船会的航程与消息'],
  ['pact', '雾港同盟', '观察势力之间的谈判与选择']
]

function welcome(s: Screen) {
  return stack(
    '世界创作',
    heading('从哪里开始？'),
    caption('也可以直接在对话里说出故事构想，首稿会先交给你审阅。'),
    buttons(
      button('选择已有作品', s.goto({ kind: 'shelf' })),
      button('新建世界', s.goto({ kind: 'create', sample: false }))
    ),
    (s.features.includes('files') || !!s.folder) &&
      buttons(button('导入工程', s.goto({ kind: 'files', step: 'import' }))),
    heading('从示例试写'),
    list(
      samples
        .slice(1)
        .map(([sample, title, detail]) => row(title, detail, s.goto({ kind: 'create', sample }), 'book'))
    )
  )
}

function library(s: Screen, page: Page) {
  if (page.kind === 'create') {
    const title = samples.find((x) => x[0] === page.sample)![1]
    return frame(
      s,
      title,
      note('会创建独立作品并将首版绑定到本会话。要换作品，请新建世界创作会话。'),
      form(
        s.action({ op: 'create', sample: page.sample }),
        '创建并打开',
        field(s.path('title'), '书名', 80, true, page.sample ? title : '为世界取个名字')
      )
    )
  }
  if (page.kind !== 'shelf' && page.kind !== 'bind') return welcome(s)
  const seen = new Set<string>()
  const rows = s.db.list().filter((e) => {
    if (e.status !== 'accepted' || seen.has(String(e.book))) return false
    seen.add(String(e.book))
    return true
  })
  if (page.kind === 'bind') {
    const entry = rows.find((e) => e.book === page.target)
    if (!entry || Number(entry.base) + 1 !== page.revision)
      return frame(s, '选择作品', note('版本已更新，请返回书架重选。', 'warn'))
    return frame(
      s,
      String(entry.world),
      caption(String(entry.branch) + ' · v' + page.revision),
      note('这个会话将绑定到所选作品。可在作品内切换世界线，换书需另开会话。'),
      buttons(button('确认绑定', s.action({ op: 'bind', target: page.target, revision: page.revision })))
    )
  }
  return frame(
    s,
    '选择已有作品',
    ...pages(
      s,
      page,
      rows,
      (e) =>
        row(
          String(e.world),
          String(e.branch) + ' · ' + e.label,
          s.goto({ kind: 'bind', target: String(e.book), revision: Number(e.base) + 1 }),
          'book',
          'v' + (Number(e.base) + 1)
        ),
      '这里会列出已采纳首版的作品。还没有作品时，可以直接在对话里开书。'
    )
  )
}

function lines(s: Screen, page: Page) {
  const all = s.db.lines(s.book)
  if (page.kind === 'versions' || page.kind === 'switch') {
    const line = all.find((item) => item.book === page.target)
    const last = line?.versions.at(-1)
    if (!line || !last) return frame(s, '世界线', note('目标世界线不可用。', 'warn'))
    if (page.kind === 'switch')
      return frame(
        s,
        '切换到 ' + line.name,
        caption('当前 ' + s.branch + ' v' + s.base + '　→　' + line.name + ' v' + last.revision),
        note('将清除本会话的选段与节点定位。原线的草稿和待审记录保留在原线。', 'warn'),
        page.revision !== last.revision
          ? note('版本已更新，请返回重选。', 'warn')
          : buttons(
              button('确认切换', s.action({ op: 'switch', target: line.book, revision: last.revision }))
            )
      )
    return frame(
      s,
      line.name,
      line.book !== s.book &&
        buttons(
          button('切换到这条线', s.goto({ kind: 'switch', target: line.book, revision: last.revision }))
        ),
      ...pages(
        s,
        page,
        line.versions.slice().reverse(),
        (v) =>
          row(
            'v' + v.revision + '　' + v.label,
            v.events + ' 条事件 · ' + v.cut + ' 段手稿 · ' + v.entities + ' 份档案',
            s.goto({ kind: 'version', source: v.request }),
            'history',
            'T' + v.time
          ),
        '暂无正史。'
      )
    )
  }
  return frame(
    s,
    '世界线与版本',
    s.base > 0 && buttons(button('规划推演', s.goto({ kind: 'sketch', nodes: [] }))),
    ...pages(
      s,
      page,
      all,
      (l) =>
        row(
          l.name,
          l.versions.at(-1)?.label,
          s.goto({ kind: 'versions', target: l.book }),
          'fork',
          (l.book === s.book ? '当前 ' : '') + 'v' + l.versions.at(-1)!.revision
        ),
      '采纳首稿后可以查看版本。'
    ),
    caption('选择世界线和版本，即可回看、对照或从当前线的任一版分岔。浏览不会切换创作线。')
  )
}

function compose(s: Screen) {
  const node = s.db.nodeFocus(s.book, s.session)
  const prompts = [
    ['续写剧情', '沿着当前冲突继续写世界剧本，让人物的行动带来新的后果。'],
    ['完善设定', '先核对已有档案，再按我的补充完善设定，不推进故事时间。'],
    ['写成手稿', '从已发生的剧本场次续写手稿，保留原文和事件，先核对视角与人物所知。'],
    ['梳理暗线', '只讨论。列出正在推进的故事线、各方已知的消息与尚未兑现的伏笔。']
  ]
  const draft = s.draft
  return frame(
    s,
    '继续创作',
    caption('点选后会填入对话输入框，可补充要求再发送。'),
    !!node &&
      node.base === s.base &&
      list([
        row(
          node.title,
          '本会话已指定 · T' + node.time,
          s.goto({ kind: 'lens', step: 'selection', focus: node }),
          'bookmark',
          '查看'
        )
      ]),
    buttons(
      !!s.base && button('续写范围', s.goto({ kind: 'continue' })),
      button('创作设置', s.goto({ kind: 'settings', step: 'overview' }))
    ),
    !!draft &&
      (!draft.proposal || draft.status === 'rejected') &&
      buttons(button('继续修订草稿', s.action({ op: 'resume', task: draft.task, step: draft.step }))),
    list(
      prompts.map(([title, text]) =>
        row(title, text, reference(s, {}, text + ' 请先用 world_read 核对当前作品和版本。'), 'write')
      )
    )
  )
}

export function workbench(s: Screen, page: Page) {
  if (page.kind === 'files') return fileView(s, page)
  if (!s.book) return library(s, page)
  switch (page.kind) {
    case 'overview':
      return overviewView(s, page)
    case 'write':
      return writeView(s, page)
    case 'quotes':
      return quotesView(s, page)
    case 'arrange':
      return arrangeView(s, page)
    case 'stage':
      return stageView(s, page)
    case 'script':
      return scriptView(s, page)
    case 'order':
      return orderView(s, page)
    case 'profile':
      return profileView(s, page)
    case 'samples':
      return samplesView(s, page)
    case 'studio':
      return studioView(s, page)
    case 'lens':
      return lensView(s, page)
    case 'anchors':
      return anchorsView(s, page)
    case 'clues':
      return cluesView(s, page)
    case 'story':
      return storyView(s, page)
    case 'proof':
      return proofView(s, page)
    case 'journal':
      return journalView(s, page)
    case 'impact':
      return impactView(s, page)
    case 'relations':
      return relationsView(s, page)
    case 'dossier':
      return dossierView(s, page)
    case 'media':
      return mediaView(s, page)
    case 'manuscript':
      return manuscriptView(s, page)
    case 'continue':
      return continueView(s, page)
    case 'atlas':
      return atlasView(s, page)
    case 'sketch':
    case 'report':
      return sketchView(s, page)
    case 'version':
    case 'observe':
    case 'compare':
    case 'plan':
    case 'previewLine':
    case 'trial':
      return lineView(s, page)
    case 'modes':
      return frame(
        s,
        '创作倾向',
        caption('只影响当前会话，可随时更换。'),
        list(
          modeIds.map((mode) =>
            row(
              writingModes[mode].title,
              writingModes[mode].hint,
              s.action({ op: 'mode', mode }),
              mode === s.mode ? 'check' : 'edit',
              mode === s.mode ? '当前' : undefined
            )
          )
        )
      )
    case 'compose':
      return compose(s)
    case 'queue':
      return frame(
        s,
        '本会话待审',
        ...pages(
          s,
          page,
          s.pending,
          (p) =>
            row(
              p.label,
              '基于 v' + p.base + (p.base !== s.base ? ' · 已过期' : ''),
              s.goto({ kind: 'review', request: p.request }),
              'diff'
            ),
          '暂时没有待审稿件。'
        )
      )
    case 'review':
    case 'confirm':
      return review(s, page)
    case 'reader':
      return reader(s, page)
    case 'people':
      return people(s, page)
    case 'events':
      return events(s, page)
    case 'switch':
    case 'versions':
    case 'lines':
      return lines(s, page)
  }
  const first = s.pending[0]
  const draft = s.draft
  return stack(
    s.title,
    heading(s.title),
    caption(s.branch + '　' + (s.base ? '正史 v' + s.base : '首稿尚未采纳')),
    draft?.status === 'rejected' &&
      list([
        row(
          '退回的草稿 · 第 ' + draft.step + ' 步',
          '将修订引用填入输入框',
          s.action({ op: 'resume', task: draft.task, step: draft.step }),
          'edit',
          '继续修订'
        )
      ]),
    !!first &&
      list([
        row(
          first.label,
          s.pending.length + ' 份待审 · 本会话',
          s.goto(s.pending.length === 1 ? { kind: 'review', request: first.request } : { kind: 'queue' }),
          'pending',
          '去审阅'
        )
      ]),
    !!draft &&
      !draft.proposal &&
      list([
        row(
          '在写草稿 · 第 ' + draft.step + ' 步',
          draft.passed ? '本步校验通过' : '等待修订',
          s.goto({ kind: 'reader', source: { task: draft.task, step: draft.step } }),
          'edit',
          '预览'
        )
      ]),
    buttons(button('继续创作', s.goto({ kind: 'compose' })), button('阅读作品', s.goto({ kind: 'reader' }))),
    list([
      row('创作倾向', undefined, s.goto({ kind: 'modes' }), 'settings', writingModes[s.mode].title),
      row(
        '创作设置',
        '调整主稿、各卷视角与跟随范围',
        s.goto({ kind: 'settings', step: 'overview' }),
        'settings'
      ),
      row('审阅稿件', undefined, s.goto({ kind: 'queue' }), 'diff', s.pending.length + ' 份'),
      row('创作记录', '本会话的草稿步骤、送审与反馈', s.goto({ kind: 'journal', step: 'tasks' }), 'history'),
      ...(s.base
        ? [row('世界概览', '当前进展、将来安排和专题', s.goto({ kind: 'overview', step: 'main' }), 'history')]
        : []),
      ...(s.base
        ? [
            row(
              '剧本与作品',
              '编排、交付检查与本场授权',
              s.goto({ kind: 'studio', step: 'library' }),
              'document'
            )
          ]
        : []),
      row('档案与关系', '查找人物、地点和势力，沿关系浏览', s.goto({ kind: 'people' }), 'team'),
      row('世界图谱', '查看关系、势力、事件与全部资料', s.goto({ kind: 'atlas' }), 'fork'),
      row('故事线与事件', '追踪明暗线与场外进展', s.goto({ kind: 'events' }), 'history'),
      ...(s.base
        ? [row('伏笔与引文', '核对铺垫、证据和回收窗口', s.goto({ kind: 'clues', step: 'list' }), 'bookmark')]
        : []),
      row('世界线与版本', undefined, s.goto({ kind: 'lines' }), 'fork', clip(s.branch, 12)),
      row('导出与迁移', '手稿、作品与整个世界工程', s.goto({ kind: 'files', step: 'exports' }), 'book')
    ])
  )
}
