import { blank, evaluate, type Project } from '../project/schema.js'
import { writing, cursor } from './writing.js'
import { trial, consequences } from './trial.js'
import { atlas, type View } from './atlas.js'
import { btn, bar, details, el, form, hint, notify, panel, pill, row, select, stack, title } from './ui.js'
import { livingHarbor, edition } from '../sample/harbor.js'
import { theatre } from '../sample/theatre.js'
import { editors } from './editors.js'

type Entry = {
  book: string
  request: string
  base: number
  world: string
  status: string
  label: string
  created: string
}
let position = cursor(),
  view: View = {},
  inspecting = false,
  stored: string | null = null,
  unsaved = false
function rememberPosition() {
  if (book) sessionStorage.setItem('write-' + book, JSON.stringify(position))
}
window.addEventListener('pagehide', rememberPosition)
window.addEventListener('beforeunload', (e) => {
  if (unsaved) {
    e.preventDefault()
    e.returnValue = true
  }
})
const app = document.querySelector('#app')!
const uuid = () => crypto.randomUUID()
let list: Entry[] = [],
  current: Entry | undefined,
  project: Project,
  original: Project | undefined
let book = '',
  base = 0,
  tab = '手稿',
  dirty = false
async function api<T>(cmd: object): Promise<T> {
  const response = await fetch('/world', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd)
  })
  const data = await response.json()
  if (!response.ok) throw Error(data.error)
  return data
}
const read = async (request: string) => (await api<{ project: Project }>({ op: 'read', request })).project
const refresh = async () => {
  list = await api<Entry[]>({ op: 'list' })
}
const latest = (key: string) => list.find((e) => e.book === key && e.status === 'accepted')
function cache() {
  const key = 'world-draft-' + book
  if (localStorage.getItem(key) !== stored) throw Error('另一窗口修改了草稿，请导出工程后重新载入')
  const next = dirty ? JSON.stringify({ project, base }) : null
  if (next) localStorage.setItem(key, next)
  else localStorage.removeItem(key)
  stored = next
  unsaved = false
}
function draft(p: Project) {
  const old = { project, dirty, current }
  project = evaluate(p).project
  dirty = true
  current = undefined
  try {
    cache()
  } catch (e) {
    ;({ project, dirty, current } = old)
    throw e
  }
  draw()
}
async function open(key: string, revision?: Entry) {
  if (unsaved) throw Error('请先导出工程并解决草稿保存问题')
  const head = latest(key)
  const entry = revision ?? head ?? list.find((e) => e.book === key)
  const data = localStorage.getItem('world-draft-' + key)
  const saved = !revision && data ? JSON.parse(data) : null
  const next = saved?.project ?? (entry && (await read(entry.request)))
  if (!next) return
  const baseline = head ? await read(head.request) : undefined
  if (book !== key) {
    rememberPosition()
    position = { ...cursor(), ...JSON.parse(sessionStorage.getItem('write-' + key) ?? '{}') }
    view = {}
  }
  stored = data
  inspecting = !!revision || (!saved && entry?.status !== 'accepted')
  book = key
  project = next
  base = saved?.base ?? (head ? head.base + 1 : 0)
  original = baseline
  dirty = !!saved
  current = dirty ? undefined : entry
  tab = inspecting ? '版本' : '手稿'
  localStorage.setItem('last-world', book)
  draw()
}
function create(p: Project) {
  if (unsaved) throw Error('请先导出当前工程并解决草稿保存问题')
  rememberPosition()
  const valid = evaluate(p).project
  position = cursor()
  view = {}
  inspecting = false
  stored = null
  unsaved = false
  book = uuid()
  base = 0
  original = undefined
  tab = '手稿'
  localStorage.setItem('last-world', book)
  draft(valid)
}
function start() {
  form(
    '新建世界',
    {
      name: ['世界名称'],
      mode: [
        '起点',
        'blank',
        [
          ['blank', '空白世界'],
          ['harbor', '潮汐来信 · 港口'],
          ['stage', '剧团 · 误传']
        ]
      ]
    },
    ({ name, mode }) => {
      const p = blank(name)
      if (mode === 'harbor') {
        const s = livingHarbor(),
          w = edition(s, true)
        Object.assign(p, s, { world: name, horizon: 8, passages: w.passages, promises: w.promises })
      }
      if (mode === 'stage') Object.assign(p, theatre(), { world: name, horizon: 6 })
      create(p)
    },
    '开始创作'
  )
}
function download(filename: string, text: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
function importBook() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = async () => {
    try {
      if (input.files?.length) create(JSON.parse(await input.files[0].text()))
    } catch (e) {
      notify(e)
    }
  }
  input.click()
}
function submit() {
  if (unsaved || localStorage.getItem('world-draft-' + book) !== stored)
    throw Error('草稿有冲突，请先导出工程保留副本')
  if (base !== (latest(book) ? latest(book)!.base + 1 : 0)) throw Error('版本已过期，请另存分支后继续')
  const request = uuid()
  form(
    '提交待审版本',
    { label: ['变更说明', '第 ' + (base + 1) + ' 版'] },
    async ({ label }) => {
      const result = await api<Entry>({ op: 'propose', project, book, base, label, request })
      dirty = false
      cache()
      await refresh()
      await open(book, result)
    },
    '保存提案'
  )
}
async function decide(approve: boolean) {
  await api({ op: 'decide', request: current!.request, approve })
  await refresh()
  if (!approve && !latest(book) && !stored) {
    inspecting = false
    dirty = true
    current = undefined
    cache()
    draw()
  } else await open(book)
  notify(approve ? '已采纳并保存到本地项目库' : '已拒绝，正史保持原样')
}
function versions() {
  const head = latest(book)
  const version = head ? head.base + 1 : 0
  const stale = current?.status === 'pending' && current.base !== version
  const next = evaluate(project)
  const before = original ? evaluate(original) : undefined
  const review = panel(
    title('版本差异'),
    hint(
      '正史 v' +
        version +
        ' 对比 ' +
        (current?.label ?? '本机草稿') +
        ' · 基于 v' +
        (current?.base ?? base) +
        '。采纳将同时写入手稿与世界。'
    )
  )
  if (stale) review.append(el('p', 'notice', '正史已经更新，旧提案无法采纳。可从项目菜单另存分支。'))
  if (inspecting && !stored && current?.status !== 'accepted' && current?.base === version)
    review.append(
      btn('复制为可编辑草稿', () => {
        inspecting = false
        tab = '手稿'
        draft(project)
      })
    )
  if (current?.status === 'pending')
    review.append(
      bar(
        btn('拒绝提案', () => decide(false)),
        ...(stale || next.review.stale.length ? [] : [btn('采纳此版本', () => decide(true), 'primary')])
      )
    )
  review.append(consequences(before, next))
  const positions = new Map(original?.passages.map((p, i) => [p.id, i]))
  const passages = new Map(original?.passages.map((p) => [p.id, p]))
  for (const [i, p] of project.passages.entries()) {
    const old = passages.get(p.id)
    passages.delete(p.id)
    if (old?.text === p.text) {
      const fields = [
        ...(old.chapter !== p.chapter ? ['章节'] : []),
        ...(old.event !== p.event ? ['事件依据'] : []),
        ...(positions.get(old.id) !== i ? ['顺序'] : []),
        ...(JSON.stringify(old.reveals) !== JSON.stringify(p.reveals) ? ['披露'] : [])
      ]
      if (fields.length) review.append(hint(fields.join('、') + '变化 · ' + p.text.slice(0, 40)))
      continue
    }
    review.append(
      stack(
        pill((p.chapter ?? '正文') + ' · ' + (old ? '改写' : '新增')),
        ...(old ? [el('p', 'removed', old.text)] : []),
        el('p', 'inserted', p.text)
      )
    )
  }
  for (const old of passages.values()) review.append(el('p', 'removed', '移除　' + old.text))
  for (const key of Object.keys(project) as (keyof Project)[]) {
    const now = project[key],
      old = original?.[key]
    if (JSON.stringify(now) !== JSON.stringify(old))
      review.append(details('已变更 · ' + key, { 原版: old, 新版: now }))
  }
  const items = list
    .filter((e) => e.book === book)
    .map((e) =>
      btn(
        (e.status === 'pending' ? '待审' : e.status === 'accepted' ? '已采纳' : '已拒绝') +
          ' · ' +
          e.label +
          ' · ' +
          e.created,
        () => open(book, e),
        e.request === current?.request ? 'active' : ''
      )
    )
  return el(
    'div',
    'cols',
    review,
    panel(
      bar(
        title('历史与待审'),
        btn('刷新', async () => {
          await refresh()
          if (inspecting && current) {
            await open(
              book,
              list.find((e) => e.request === current?.request)
            )
            return
          }
          const head = latest(book)
          original = head ? await read(head.request) : undefined
          draw()
        })
      ),
      ...items
    )
  )
}
function draw() {
  const drafts = Object.keys(localStorage)
    .filter((k) => k.startsWith('world-draft-'))
    .map((k) => [k.slice(12), JSON.parse(localStorage[k]).project.world + ' · 草稿'])
  const books = new Map<string, string>()
  for (const entry of list) if (!books.has(entry.book)) books.set(entry.book, entry.world)
  for (const [k, n] of drafts) books.set(k, n)
  const header = el(
    'header',
    '',
    el('strong', '', '世界手记'),
    select([...books], book, (v) => open(v).catch(notify)),
    btn('新建世界', start),
    btn('导入 JSON', importBook)
  )
  const main = el('main')
  app.replaceChildren(header, main)
  if (!book) {
    main.append(
      el(
        'div',
        'intro',
        el('span', '', 'WORLD ENGINE　 /　AUTHOR STUDIO'),
        el('h1', '', '从一句设定，写出一个世界'),
        el('p', '', '建立人物与事件，试演他们在场外的选择。用时间线追溯后果，回到正文收束伏笔。'),
        row(btn('创建第一本书', start), btn('导入已有工程', importBook))
      )
    )
    return
  }
  const sim = evaluate(project)
  const pending = list.filter((e) => e.book === book && e.status === 'pending').length
  const tabs = ['世界图谱', '世界设定', '行动与目标', '伏笔', '素材']
  const change = (fn: (p: Project) => void) => {
    const copy = structuredClone(project)
    fn(copy)
    draft(copy)
  }
  const note = el(
    'span',
    'save',
    unsaved
      ? '保存失败，请导出工程'
      : dirty
        ? '已存本机'
        : current?.status === 'pending'
          ? '待审'
          : inspecting
            ? '只读'
            : '正史'
  )
  note.setAttribute('role', 'status')
  const menu = el(
    'details',
    'menu',
    el('summary', '', '项目'),
    stack(
      ...Array.from(header.querySelectorAll('button')),
      btn('清除 DSH 选段', async () => {
        await api({ op: 'focus', book, target: null })
        notify('已清除本书的 DSH 选段')
      }),
      btn('另存分支', () =>
        form('从此处另建副本', { name: ['分支名称'] }, (d) =>
          create({ ...project, branch: d.name, world: project.world + ' · ' + d.name })
        )
      ),
      btn('导出工程', () => download(project.world + '.json', JSON.stringify(project, null, 2)))
    )
  )
  const go = async (t: string) => {
    if (t === '版本') {
      await refresh()
      const latestVersion = latest(book)
      original = latestVersion ? await read(latestVersion.request) : undefined
    } else if (inspecting) {
      await open(book)
      if (inspecting) return
    }
    tab = t
    draw()
  }
  const area = (name: string, t: string, active: boolean) => btn(name, () => go(t), active ? 'active' : '')
  header.append(
    row(
      area('写作', '手稿', tab === '手稿'),
      area('世界', '世界图谱', tabs.includes(tab)),
      area('审阅' + (pending ? ' ' + pending : ''), '版本', tab === '版本')
    ),
    menu
  )
  main.append(
    bar(
      row(hint(project.branch + ' · 基线 v' + base), note),
      row(
        ...(inspecting
          ? [btn('返回工作稿', () => open(book))]
          : [btn('试演', () => trial(sim, draft)), btn('提交审核', submit, 'primary')])
      )
    )
  )
  if (tabs.includes(tab))
    main.append(
      el(
        'nav',
        '',
        ...tabs.map((t) => area(t, t, t === tab)),
        btn('推进至 T' + project.horizon, () =>
          form('设定推演时刻', { time: ['目标时刻', String(project.horizon + 1)] }, (d) => {
            view.time = Number(d.time)
            change((c) => (c.horizon = Number(d.time)))
          })
        )
      )
    )
  if (!inspecting && base !== (latest(book) ? latest(book)!.base + 1 : 0))
    main.append(el('p', 'notice', '正史已更新。请在项目菜单另存分支，保留当前草稿后再比较。'))
  if (sim.review.stale.length)
    main.append(el('p', 'notice', sim.review.stale.length + ' 段失去事件依据，请在审阅中查看原句'))
  if (tab === '版本') main.append(versions())
  else if (tab === '世界图谱')
    main.append(
      atlas(
        sim,
        (id) => {
          if (position.id !== id) Object.assign(position, { id, start: 0, end: 0 })
          tab = '手稿'
          draw()
        },
        view
      )
    )
  else if (tab === '手稿')
    main.append(
      writing(
        project,
        sim,
        position,
        () => {
          dirty = true
          current = undefined
          try {
            cache()
            note.textContent = '已存本机'
          } catch (e) {
            unsaved = true
            note.textContent = '保存失败，请导出工程'
            notify(e)
          }
        },
        draw,
        (i) => editors(tab, project, sim, change, download, i),
        (key, time) => {
          view = { time, key }
          tab = '世界图谱'
          draw()
        },
        () => (dirty ? undefined : base),
        async (passage, start, end, actor) => {
          await api({ op: 'focus', book, target: { passage, start, end, base, actor } })
          notify(
            '本书已指定 DSH 选段。请在绑定本书的作者对话中说「使用工作台选段」' +
              (actor ? '，仅读取' + actor + '的观察' : '')
          )
        }
      )
    )
  else main.append(editors(tab, project, sim, change, download))
  menu.querySelector('.stack')!.append(
    ...(inspecting
      ? []
      : [
          btn('编辑工程 JSON', () =>
            form('高级编辑', { json: ['所有字段', JSON.stringify(project, null, 2), 18] }, (d) =>
              draft(JSON.parse(d.json))
            )
          )
        ]),
    btn('复制项目 ID', () => navigator.clipboard.writeText(book)),
    btn('重新载入', async () => {
      await refresh()
      await open(book)
    })
  )
}
async function init() {
  await refresh()
  const key = localStorage.getItem('last-world')
  if (key && (list.some((e) => e.book === key) || localStorage.getItem('world-draft-' + key))) await open(key)
  else if (list.length) await open(list[0].book)
  else draw()
}
init().catch(notify)
