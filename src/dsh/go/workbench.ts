import { journalView } from './journal.js'
import { modeIds, writingModes } from '../../project/preferences.js'
import { movementView } from './movement.js'
import { connectionsView } from './connections.js'
import { directoryView, homeSections } from './directory.js'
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
import { syncView } from './sync.js'
import { mediaView } from './media.js'
import { manuscriptView } from './manuscript.js'
import { continueView } from './continue.js'
import {
  atlasButton,
  button,
  buttons,
  caption,
  field,
  form,
  frame,
  heading,
  list,
  note,
  panelTitle,
  pages,
  row,
  routes,
  shortcuts,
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
    !s.bindRoutes && panelTitle('从哪里开始？'),
    routes(
      s,
      'start',
      '打开作品',
      button(s.bindRoutes ? '已有作品' : '选择已有作品', s.goto({ kind: 'shelf' }), 'book'),
      button(
        s.navigation === 'chips' ? '新建' : '新建世界',
        s.goto({ kind: 'create', sample: false }),
        'add'
      ),
      (s.features.includes('files') || !!s.folder) &&
        button('导入工程', s.goto({ kind: 'files', step: 'import' }))
    ),
    buttons(button('订阅工程', s.goto({ kind: 'sync', step: 'subscribe' }), 'book')),
    caption('也可在对话里说出构想，首稿由你审阅。'),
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
      buttons(
        button('确认绑定', s.action({ op: 'bind', target: page.target, revision: page.revision }), 'check')
      )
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
          e.branch === e.label ? String(e.branch) : String(e.branch) + ' · ' + e.label,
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
    s.base > 0 &&
      shortcuts(
        s,
        button('规划推演', s.goto({ kind: 'sketch', nodes: [] }), 'plan'),
        atlasButton(s, '版本谱系', { lineage: true })
      ),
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
    ['续写剧情', '推进冲突与后果', '沿着当前冲突继续写世界剧本，让人物的行动带来新的后果。'],
    ['完善设定', '核对档案，不推进时间', '先核对已有档案，再按我的补充完善设定，不推进故事时间。'],
    ['写成手稿', '沿用剧本与人物视角', '从已发生的剧本场次续写手稿，保留原文和事件，先核对视角与人物所知。'],
    ['梳理暗线', '只讨论线索与伏笔', '只讨论。列出正在推进的故事线、各方已知的消息与尚未兑现的伏笔。']
  ]
  const draft = s.draft
  return frame(
    s,
    '继续创作',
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
    routes(
      s,
      'compose',
      '写作选项',
      !!s.base && button('续写范围', s.goto({ kind: 'continue' })),
      button('创作设置', s.goto({ kind: 'settings', step: 'overview' }))
    ),
    !!draft &&
      (!draft.proposal || draft.status === 'rejected') &&
      buttons(button('继续修订草稿', s.action({ op: 'resume', task: draft.task, step: draft.step }))),
    caption('点选后填入对话，可修改后再发送。'),
    list(
      prompts.map(([title, hint, text]) =>
        row(title, hint, reference(s, {}, text + ' 请先用 world_read 核对当前作品和版本。'), 'write')
      )
    )
  )
}

export function workbench(s: Screen, page: Page) {
  if (page.kind === 'sync') return syncView(s, page)
  if (page.kind === 'files') return fileView(s, page)
  if (!s.book) return library(s, page)
  switch (page.kind) {
    case 'movement':
      return movementView(s, page)
    case 'connections':
      return connectionsView(s, page)
    case 'directory':
      return directoryView(s, page)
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
  const version = s.branch + ' · ' + (s.base ? '正史 v' + s.base : '首稿尚未采纳')
  const atlas = s.base > 0 && atlasButton(s, '关系图谱', { layer: 'relations' })
  return stack(
    s.title,
    s.expand
      ? {
          type: 'stack',
          style: { card: 'tinted', padding: 'S' },
          children: [list([row(s.title, '全屏创作台', s.expand, 'panel', '打开')])]
        }
      : panelTitle(s.title),
    !s.bindRoutes && caption(version),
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
          s.navigation === 'chips'
            ? '去审阅 · 本会话 ' + s.pending.length + ' 份'
            : s.pending.length + ' 份待审 · 本会话',
          s.goto(s.pending.length === 1 ? { kind: 'review', request: first.request } : { kind: 'queue' }),
          s.navigation === 'chips' ? 'diff' : 'pending'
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
    routes(
      s,
      'quick',
      version,
      button('继续创作', s.goto({ kind: 'compose' }), 'write'),
      button('阅读作品', s.goto({ kind: 'reader' }), 'book'),
      button(s.navigation === 'chips' ? '索引' : '功能索引', s.goto({ kind: 'directory' }), 'search')
    ),
    atlas && list([row(atlas.label, undefined, atlas.action, atlas.icon, '画布')]),
    ...homeSections(s)
  )
}
