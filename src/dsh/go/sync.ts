import { destination } from '../../project/gitTransport.js'
import type { Subscription } from '../../project/subscriptions.js'
import type { Resolutions } from '../../project/merge.js'
import type { WorldVersions } from '../../project/versions.js'
import {
  button,
  buttons,
  caption,
  field,
  form,
  frame,
  heading,
  list,
  note,
  paragraph,
  row,
  type Desk,
  type Effect,
  type Flow,
  type Screen
} from './ui.js'

type Target = { request: string; url: string }
type Branch = Target & { cursor: string; branch: string }
type Selection = { repository: string; branch: string; commit: string; token: string }
type Comparison = { request: string; branch: string; commit: string; choices: Resolutions }
type Report = ReturnType<WorldVersions['preview']>
type Detail = ReturnType<WorldVersions['conflict']>
type Review = Comparison & { stamp: string; key: string }

export type SyncPage = { kind: 'sync' } & (
  | { step: 'subscribe' | 'busy' }
  | { step: 'error'; message: string }
  | { step: 'project' | 'branch'; notice?: string }
  | { step: 'publish'; target: Target; tip?: string }
  | { step: 'push'; target: Branch }
  | { step: 'open'; source: Selection; preview: ReturnType<WorldVersions['inspect']> }
  | { step: 'comparison'; source: Comparison; report: Report }
  | { step: 'detail'; source: Review; detail: Detail }
)
export type SyncCommand = { op: 'git' } & (
  | { step: 'copy'; url: string }
  | { step: 'address'; request: string }
  | { step: 'connect'; request: string; cursor: string; branch: string }
  | { step: 'disconnect'; tip: string }
  | { step: 'detach'; request: string; url: string }
  | { step: 'save'; request: string }
  | { step: 'open'; source: Selection; title: string }
  | { step: 'propose'; source: Comparison; proof: string }
)
export type Transfer = { op: 'transfer' } & (
  | { step: 'subscribe'; url?: string }
  | { step: 'check'; tip: string }
  | { step: 'publish'; target: Target; tip?: string }
  | { step: 'branch'; target: Branch; push: boolean }
  | { step: 'compare'; source: Comparison; stamp?: string }
  | { step: 'detail'; source: Review; page: number }
)

const address = (s: Screen, label = '私有 Git 仓库 HTTPS 地址') =>
  field(s.path('url'), label, 2000, true, 'https://git.example.org/author/world.git')
const login = '请先在 DSH 宿主机配置 Git 登录。链接中不要填写密码或令牌。'
const short = (id: string) => id.slice(0, 10)
const copy = (s: Screen, url: string) => button('复制订阅链接', s.action({ op: 'git', step: 'copy', url }))
const transfer = (s: Screen, cmd: { target: Branch; push: boolean }) =>
  s.action({ op: 'transfer', step: 'branch', ...cmd })

function branchView(s: Screen, request: string, notice?: string) {
  const state = s.db.versions.status(s.session, s.book, request)
  const save = (label: string) => buttons(button(label, s.action({ op: 'git', step: 'save', request })))
  if (!state.linked || !state.cursor || state.unfinished)
    return frame(
      s,
      '工作分支',
      heading(s.title + ' · v' + s.base),
      note('先把这条世界线已采纳的版本与引用的素材保存到宿主 Git。其他世界线和未选草稿会留在书库。'),
      save(state.linked ? '继续保存' : '建立本地版本库')
    )
  const { branch, cursor, remote } = state
  const target = { request, branch, cursor, url: remote ?? '' }
  const tracked = state.branches.find((b) => b.name === 'origin/' + branch)
  const source = state.advanced ? branch : tracked?.name
  const commit = state.advanced ? state.tip : tracked?.commit
  return frame(
    s,
    '工作分支',
    heading(branch + ' · ' + short(cursor)),
    caption(s.title + ' · v' + s.base),
    !!notice && note(notice),
    state.advanced && note('本地分支已变化，请先比较本地分支。', 'warn'),
    state.dirty && !state.advanced && save('保存正式版'),
    !!source &&
      !!commit &&
      commit !== cursor &&
      buttons(
        button(
          '比较差异',
          s.action({
            op: 'transfer',
            step: 'compare',
            source: { request, branch: source, commit, choices: {} }
          })
        )
      ),
    !state.advanced && !remote && note(login),
    !state.advanced &&
      !remote &&
      form(s.action({ op: 'git', step: 'connect', request, branch, cursor }), '核对分支仓库', address(s)),
    !!remote && paragraph(remote),
    !!remote &&
      !state.advanced &&
      buttons(
        button('获取远端更新', transfer(s, { target, push: false })),
        !state.dirty && button('推送当前分支', s.goto({ kind: 'sync', step: 'push', target }))
      ),
    !!remote &&
      buttons(
        !!state.subscription && copy(s, state.subscription),
        button('断开分支关联', s.action({ op: 'git', step: 'detach', request, url: remote }))
      ),
    caption('获取更新只改动跟踪版本。合并要经审阅和采纳，之后再推送。')
  )
}

function compareView(s: Screen, p: Extract<SyncPage, { step: 'comparison' }>) {
  const { source, report: r } = p
  const conflict = r.conflicts.find((c) => !c.choice)
  const choose = (choice: 'local' | 'incoming') =>
    s.action({
      op: 'transfer',
      step: 'compare',
      stamp: r.stamp,
      source: { ...source, choices: { ...source.choices, [conflict!.key]: choice } }
    })
  return frame(
    s,
    '合并审阅',
    heading(source.branch + ' · ' + short(source.commit)),
    caption('本机 ' + short(r.cursor) + ' · 共同版本 ' + short(r.ancestor)),
    ...(conflict
      ? [
          note('尚有 ' + r.unresolved + ' 处分歧。选择作用于整条冲突记录，以下仅显示差异附近的内容。'),
          heading([...conflict.path, ...conflict.field].join(' / ')),
          paragraph('共同版本　' + (conflict.base ?? '无')),
          paragraph('本机　' + (conflict.local ?? '无')),
          paragraph('来源　' + (conflict.incoming ?? '无')),
          buttons(
            button(
              '查看完整内容',
              s.action({
                op: 'transfer',
                step: 'detail',
                source: { ...source, stamp: r.stamp, key: conflict.key },
                page: 0
              })
            )
          ),
          buttons(button('保留本机', choose('local')), button('采用来源', choose('incoming')))
        ]
      : [
          caption('已处理 ' + r.conflicts.length + ' 处分歧 · ' + r.total + ' 处变化'),
          !!r.changes.length &&
            list(
              r.changes.slice(0, 8).map((path) =>
                row(path.at(-1) === '(order)' ? path.slice(0, -1).join(' / ') + ' · 调序' : path.join(' / '))
              )
            ),
          r.total > 8 && caption('这里只列前 8 处。送审后可在审阅页核对实际候选稿。'),
          r.canPropose
            ? note('重放与结构检查通过。送审后仍需作者确认采纳。')
            : note(('error' in r && r.error) || '尚有检查未通过。请在 Web 版本与分支中核对详情。', 'warn'),
          r.canPropose &&
            buttons(button('提交合并审阅', s.action({ op: 'git', step: 'propose', source, proof: r.proof })))
        ]),
    !!Object.keys(source.choices).length &&
      buttons(
        button(
          '重新选择',
          s.action({
            op: 'transfer',
            step: 'compare',
            stamp: r.stamp,
            source: { ...source, choices: {} }
          })
        )
      )
  )
}

export function syncView(s: Screen, p: SyncPage) {
  if (p.step === 'busy')
    return frame(s, '正在同步', note('宿主正在处理，请稍候。离开本页不会撤销已经发出的推送。'))
  if (p.step === 'error') return frame(s, '同步未完成', note(p.message, 'warn'))
  if (p.step === 'subscribe') {
    const recent = s.db.subscriptions.recent()
    return frame(
      s,
      '订阅工程',
      note('粘贴完整工程或工作分支的订阅链接，预览后再创建独立副本。' + login),
      form(s.action({ op: 'transfer', step: 'subscribe' }), '预览订阅', address(s, '订阅链接')),
      !!recent.length && heading('最近订阅的完整工程'),
      !!recent.length &&
        list(
          recent.map((url) =>
            row(url, '预览远端工程', s.action({ op: 'transfer', step: 'subscribe', url }), 'book')
          )
        )
    )
  }
  if (p.step === 'open') {
    const { branch, commit } = p.source
    const preview = p.preview
    return frame(
      s,
      '工作分支预览',
      heading(preview.title),
      caption(branch + ' · ' + short(commit)),
      note(
        preview.storyline +
          ' · ' +
          preview.events +
          ' 件事 · ' +
          preview.passages +
          ' 段正文 · ' +
          preview.assets +
          ' 个素材'
      ),
      !!preview.draft && note('含工作稿 · ' + preview.draft, 'warn'),
      caption('预览保留 10 分钟。打开同名分支后才关联远端，改名会建立独立分支。已有同名分支请回原副本获取更新。'),
      form(
        s.action({ op: 'git', step: 'open', source: p.source, title: preview.title }),
        '打开工作副本',
        field(s.path('branch'), '本地分支名', 100, true, undefined, branch.slice(7)),
        field(s.path('title'), '副本书名（可选）', 80, false, preview.title)
      )
    )
  }
  if (p.step === 'comparison') return compareView(s, p)
  if (p.step === 'detail') {
    const { source, detail: d } = p
    const to = (page: number) => s.action({ op: 'transfer', step: 'detail', source, page })
    const section = (label: string, value: typeof d.base) => {
      const chars = Array.from(value?.content || (value ? '本段已结束' : '无'))
      return [
        heading(label),
        paragraph(chars.slice(0, 1200).join('')),
        chars.length > 1200 && paragraph(chars.slice(1200).join(''))
      ]
    }
    return frame(
      s,
      '完整冲突记录',
      caption('第 ' + (d.page + 1) + ' / ' + d.pages + ' 段'),
      ...section('共同版本', d.base),
      ...section('本机', d.local),
      ...section('来源', d.incoming),
      d.pages > 1 &&
        buttons(
          d.page > 0 && button('上一段', to(d.page - 1)),
          d.page + 1 < d.pages && button('下一段', to(d.page + 1))
        )
    )
  }
  if (p.step === 'publish')
    return frame(
      s,
      '确认推送完整工程',
      heading(s.title),
      paragraph(p.target.url),
      note(
        '请核实这是自己的私有仓库。全部世界线、草稿、退稿、历史和本地素材都会写入 Git 历史，所有仓库读者可见。',
        'warn'
      ),
      buttons(
        button(
          '确认推送完整工程',
          s.action({ op: 'transfer', step: 'publish', target: p.target, tip: p.tip })
        )
      )
    )
  if (p.step === 'push')
    return frame(
      s,
      '核对工作分支',
      heading(p.target.branch + ' · ' + short(p.target.cursor)),
      paragraph(p.target.url),
      note('请只使用可信的私有仓库。推送会包含此分支可达的全部历史，可能含以前携带的草稿。', 'warn'),
      buttons(
        button('获取远端更新', transfer(s, { target: p.target, push: false })),
        button('确认推送分支', transfer(s, { target: p.target, push: true }))
      )
    )
  const request = s.db.workingHead(s.book)?.request
  if (!request) throw Error('请先选择工程')
  if (p.step === 'branch') return branchView(s, request, p.notice)
  const link = s.db.subscriptions.status(s.session, s.book)
  return frame(
    s,
    '同步工程',
    heading(s.title + ' · ' + s.branch),
    p.step === 'project' && !!p.notice && note(p.notice),
    ...(link
      ? [
          caption('上次同步 · ' + short(link.tip)),
          paragraph(link.url),
          buttons(
            copy(s, link.url),
            button('检查更新', s.action({ op: 'transfer', step: 'check', tip: link.tip }))
          ),
          buttons(
            button(
              '推送完整工程',
              s.goto({ kind: 'sync', step: 'publish', target: { request, url: link.url }, tip: link.tip })
            ),
            button('断开工程关联', s.action({ op: 'git', step: 'disconnect', tip: link.tip }))
          )
        ]
      : [
          note('请为这个工程准备一个空的私有仓库。' + login),
          form(s.action({ op: 'git', step: 'address', request }), '核对工程仓库', address(s))
        ]),
    caption('另一台设备可在新世界创作会话点「订阅工程」。断开只移除本机的关联，两边内容均保留。')
  )
}

export function gitAction(f: Flow, cmd: SyncCommand): Effect {
  const { db, book, session } = f
  switch (cmd.step) {
    case 'copy':
      return { copy: cmd.url, toast: '已复制订阅链接' }
    case 'address': {
      const { url } = destination(f.read('url', 2000, true))
      return f.go({ kind: 'sync', step: 'publish', target: { url, request: cmd.request } })
    }
    case 'connect': {
      const { url } = destination(f.read('url', 2000, true))
      return f.go({
        kind: 'sync',
        step: 'push',
        target: { url, request: cmd.request, branch: cmd.branch, cursor: cmd.cursor }
      })
    }
    case 'disconnect':
      db.subscriptions.disconnect(session, book, cmd.tip)
      return f.finish('已断开关联，工程和远端历史均保留', { kind: 'sync', step: 'project' })
    case 'detach': {
      const status = db.versions.status(session, book, cmd.request)
      if (!status.linked || status.remote !== cmd.url) throw Error('关联已变化，请刷新')
      db.versions.disconnect(session, book, cmd.request)
      return f.finish('已断开分支关联', { kind: 'sync', step: 'branch' })
    }
    case 'save':
      db.versions.save(session, book, cmd.request)
      return f.finish('已保存本地版本', { kind: 'sync', step: 'branch' })
    case 'open': {
      const { repository, branch, commit } = cmd.source
      db.versions.open(
        session,
        repository,
        branch,
        commit,
        f.read('title', 80) || cmd.title,
        commit,
        f.read('branch', 100, true),
        cmd.source.token
      )
      return f.finish('已打开工作副本')
    }
    case 'propose': {
      const { request } = db.versions.propose(session, book, { ...cmd.source, proof: cmd.proof })
      if (!db.submissions(book, session).some((r) => r.request === request))
        return f.finish('已有相同提案，请回到原送审会话核对')
      return f.finish('已提交合并审阅', { kind: 'review', request })
    }
  }
}

type Download = { file: Buffer; link: Subscription }
export async function runTransfer(
  s: Desk,
  cmd: Transfer,
  validate: () => void
): Promise<SyncPage | Download> {
  const { db, book, session } = s
  validate()
  switch (cmd.step) {
    case 'subscribe': {
      if (book || !cmd.url) throw Error('请在新会话中输入订阅链接')
      if (!cmd.url.includes('#')) return db.subscriptions.download(session, cmd.url)
      const { repository, branch, commit, token } = await db.versions.subscribe(session, cmd.url, validate)
      try {
        validate()
        const preview = db.versions.inspect(repository, branch, commit, commit, { session, token })
        return { kind: 'sync', step: 'open', source: { repository, branch, commit, token }, preview }
      } catch (error) {
        db.versions.cancelPreview(session, token)
        throw error
      }
    }
    case 'check': {
      if (db.subscriptions.status(session, book)?.tip !== cmd.tip) throw Error('订阅已变化，请刷新')
      const result = await db.subscriptions.check(session, book)
      return {
        kind: 'sync',
        step: 'project',
        notice: result.changed
          ? '远端已有变化。请在新会话点「订阅工程」，从最近订阅打开新副本，原稿保留。'
          : '远端没有新版本。本机新改动需手动推送。'
      }
    }
    case 'publish': {
      const result = await db.subscriptions.publish(
        session,
        book,
        cmd.target.request,
        cmd.target.url,
        cmd.tip,
        validate
      )
      return {
        kind: 'sync',
        step: 'project',
        notice: result.unchanged ? '内容未变化，无需重复推送。' : '已推送完整工程。可复制订阅链接。'
      }
    }
    case 'branch': {
      const { request, url, cursor } = cmd.target
      const result = await db.versions.sync(session, book, request, url, cmd.push, cursor, validate)
      return {
        kind: 'sync',
        step: 'branch',
        notice: result.pushed
          ? '已与远端分支一致。可复制订阅链接。'
          : result.integrated
            ? cursor === result.commit
              ? '远端没有新版本。'
              : '本机分支领先，可推送当前分支。'
            : '已获取远端更新，请比较差异。合并并采纳前不会改动本机正式版。'
      }
    }
    case 'compare': {
      const report = db.versions.preview(session, book, cmd.source)
      if (cmd.stamp && report.stamp !== cmd.stamp) throw Error('版本已变化，请重新比较')
      return { kind: 'sync', step: 'comparison', source: cmd.source, report }
    }
    case 'detail': {
      const detail = db.versions.conflict(session, book, { ...cmd.source, page: cmd.page })
      return { kind: 'sync', step: 'detail', source: cmd.source, detail }
    }
  }
}
