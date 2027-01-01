import { references } from './assets.js'
import type { Project, evaluate } from '../project/schema.js'
import { btn, bar, el, hint, pill, row, select, form, notify, stack, title } from './ui.js'
import { readWork, observe, explain } from '../engine/index.js'
import { authorEvent } from '../project/receipts.js'

export const cursor = () => ({ id: '', start: 0, end: 0, focus: false, lens: '读到这里', actor: '' })
export type Cursor = ReturnType<typeof cursor>
export function writing(
  p: Project,
  s: ReturnType<typeof evaluate>,
  c: Cursor,
  save: () => void,
  redraw: () => void,
  tools: (i: number) => HTMLElement,
  trace: (key: string, time: number) => void,
  canon: () => number | undefined,
  pin: (passage: string, start: number, end: number, actor?: string) => Promise<void>
) {
  const pages = p.passages
  const byId = new Map(s.events.map((e) => [e.id, e]))
  const nav = el('aside', 'outline'),
    paper = el('section', 'paper'),
    side = el('aside', 'inspector stack')
  const desk = el('div', 'desk', nav, paper, side)
  const inputs: HTMLTextAreaElement[] = [],
    links: HTMLButtonElement[] = []
  const label = el('small'),
    heading = el('h1'),
    count = hint('')
  const focus = btn(c.focus ? '退出专注' : '专注', () => {
    c.focus = !c.focus
    redraw()
  })
  desk.classList.toggle('quiet', c.focus)
  const lookup = document.createElement('input')
  lookup.placeholder = '查找章节或原句'
  lookup.setAttribute('aria-label', '查找章节或原句')
  const matches = stack()
  lookup.oninput = () => {
    matches.replaceChildren()
    const text = lookup.value.trim()
    if (!text) return
    const found = pages
      .map((p, j) => ({ p, j, at: p.text.indexOf(text) }))
      .filter((r) => r.at >= 0 || r.p.chapter?.includes(text))
    matches.append(hint(found.length + ' 处匹配'))
    for (const { p, j, at } of found.slice(0, 30))
      matches.append(
        btn(j + 1 + ' · ' + p.text.slice(Math.max(0, at - 4), Math.max(0, at) + 18), () =>
          jump(j, Math.max(0, at), at < 0 ? 0 : at + text.length)
        )
      )
  }
  const find = el('details', 'find', el('summary', '', '查找'), lookup, matches)
  paper.append(bar(label, find, focus), heading)
  desk.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && c.focus && !e.isComposing) {
      c.focus = false
      redraw()
    }
  })
  nav.append(title('章与场景'))
  let index = Math.max(
    0,
    pages.findIndex((x) => x.id === c.id)
  )
  const jump = (i: number, start = 0, end = start) => {
    const t = inputs[i]
    t.focus({ preventScroll: true })
    t.setSelectionRange(start, end)
    find.removeAttribute('open')
    t.scrollIntoView({ block: 'center' })
  }
  function describe(i: number) {
    const v = pages[i]
    if (!v) return
    index = i
    c.id = v.id
    const event = byId.get(v.event)
    label.textContent =
      '第 ' + (i + 1) + ' 段　/　' + pages.length + '　·　' + (event ? 'T' + event.at : '未关联')
    heading.textContent = pages[0]?.chapter || '正文'
    links.forEach((b, j) => {
      b.classList.toggle('active', j === i)
      inputs[j].classList.toggle('selected', j === i)
    })
    const link = links[i]
    if (link && link.offsetParent) {
      const rect = link.getBoundingClientRect(),
        bounds = nav.getBoundingClientRect()
      if (rect.top < bounds.top || rect.bottom > bounds.bottom)
        nav.scrollTop += rect.top - bounds.top - nav.clientHeight / 2
    }
    const review = readWork({ ...p, id: p.world }, { ...s, world: p.world, branch: p.branch }, i + 1)
    const log = { ...s, world: p.world, branch: p.branch }

    const name = (id: string) => byId.get(id)?.fragment?.title ?? id
    const body = stack()
    const lenses = ['读到这里', '人物所知', '作者幕后']
    side.replaceChildren(
      row(
        ...lenses.map((l) =>
          btn(
            l,
            () => {
              c.lens = l
              describe(i)
            },
            c.lens === l ? 'active' : ''
          )
        )
      ),
      body
    )
    if (c.lens === lenses[0]) {
      body.append(
        hint('披露截至第 ' + (i + 1) + ' 段'),
        el('p', '', review.disclosed.map(name).join('、') || '暂无披露')
      )
    } else if (!event || event.status !== 'success') body.append(hint('本段缺少有效场景，请重新关联事件'))
    else if (c.lens === lenses[1]) {
      const actors = [...new Set(s.events.flatMap((e) => e.messages.map((m) => m.to)))]
      const who = c.actor || event.actor || actors[0]
      if (who) {
        body.append(
          select(
            [...new Set([...actors, who])].map((a) => [a, a + ' · 截至 T' + event.at]),
            who,
            (v) => {
              c.actor = v
              describe(i)
            }
          )
        )
        const messages = observe(log, who, event.at)
        if (!messages.length) body.append(hint('尚未收到消息'))
        for (const m of messages.slice(-6).reverse())
          body.append(
            stack(
              hint('T' + m.at + ' · ' + m.via),
              el(
                'p',
                '',
                m.fragment?.detail ||
                  Object.entries(m.beliefs)
                    .map(([k, v]) => k + ' · ' + v)
                    .join('、') ||
                  '无内容'
              )
            )
          )
      } else body.append(hint('没有人物观察记录'))
    } else {
      const projected = s.events.map(authorEvent(s.events, p))
      for (const e of explain({ ...log, events: projected }, event.id).reverse()) {
        body.append(btn('T' + e.at + ' · ' + name(e.id), () => trace(e.id, e.at)))
        if (e.causes.length) body.append(hint('前因　' + e.causes.map(name).join('、')))
        if (e.informedBy.length) body.append(hint('消息　' + e.informedBy.map(name).join('、')))
      }
    }
    const clues = stack()
    let visible = 0
    for (const r of p.promises) {
      const seed = pages.findIndex((x) => x.id === r.seed.passage)
      if (seed > i) continue
      const state = review.promises[visible++]
      if (!state) continue
      const group = stack(bar(r.question, pill(state.state, state.state === '待复核')))
      for (const [label, a] of [
        ['铺垫', r.seed],
        ...r.evidence.map((a, k) => ['证据 ' + (k + 1), a] as const),
        ['兑现', r.payoff]
      ] as const) {
        if (!a) continue
        const idx = pages.findIndex((x) => x.id === a.passage)
        if (idx < 0 || idx > i) continue
        const t = pages[idx]
        const at = t.text.indexOf(a.quote)
        const valid = t.version === a.version && at >= 0 && byId.get(t.event)?.status === 'success'
        group.append(
          btn(label + ' · ' + (valid ? '' : '需复核 · ') + a.quote, () =>
            jump(idx, valid ? at : 0, valid ? at + a.quote.length : 0)
          )
        )
      }
      if (state.overdue) group.append(hint('已到预计回收段序 ' + r.due))
      clues.append(group)
    }
    const assets = p.assets.filter((a) =>
      references(a).some(
        (r) =>
          (r.kind === 'passage' && r.id === v.id) ||
          (r.kind === 'event' && r.id === v.event) ||
          (r.kind === 'chapter' && r.id === v.chapter) ||
          (r.kind === 'thread' && r.id === event?.fragment?.track) ||
          (r.kind === 'person' && r.id === event?.actor)
      )
    )
    if (assets.length) {
      const group = el('details', '', el('summary', '', '关联素材 · ' + assets.length))
      for (const asset of assets)
        group.append(hint(asset.name + ' · v' + (asset.revision ?? 1) + ' · ' + asset.uri))
      side.append(group)
    }
    if (clues.childElementCount) side.append(hint('作者伏笔'), clues)
    side.append(
      row(
        btn('选句作证', () => {
          const quote = v.text.slice(c.start, c.end)
          if (!quote.trim()) throw Error('请先在正文选中一句话')
          form(
            '将选句作为证据',
            {
              question: ['关联伏笔', '', p.promises.map((r, j) => [String(j), r.question])],
              quote: ['原文摘录', quote]
            },
            (d) => {
              const target = p.promises[Number(d.question)]
              if (!target || !d.question) throw Error('请先在世界中添加伏笔')
              if (!d.quote.trim() || !v.text.includes(d.quote)) throw Error('请使用当前段落原句')
              const a = { passage: v.id, quote: d.quote, version: v.version }
              const k = target.evidence.indexOf(null)
              target.evidence[k < 0 ? target.evidence.length : k] = a
              save()
              describe(i)
            }
          )
        }),
        btn('指定 DSH 选段', async () => {
          if (!canon()) throw Error('请先采纳本机稿，DSH 只能读取正史')
          const actor = c.actor || event?.actor || s.events.flatMap((e) => e.messages)[0]?.to
          if (c.lens === '人物所知' && !actor) throw Error('请先选择人物')
          await pin(v.id, c.start, c.end, c.lens === '人物所知' ? actor : undefined)
        }),
        btn('复制 DSH 引用', async () => {
          const base = canon()
          if (!base) throw Error('请先采纳本机稿，DSH 只能读取正史')
          await navigator.clipboard.writeText(
            '请调用 world_scene 读取以下参数对应的正史段落 ' +
              JSON.stringify({
                passage: v.id,
                base,
                ...(c.lens === '人物所知'
                  ? { actor: c.actor || event?.actor || s.events.flatMap((e) => e.messages)[0]?.to }
                  : {})
              })
          )
          notify('已复制，请粘贴到绑定本书的 DSH 对话')
        })
      ),
      tools(i)
    )
    count.textContent = pages.reduce((n, v) => n + v.text.length, 0) + ' 字　·　回车分段，Shift + 回车换行'
  }
  function insert(i: number, text: string, chapter: string) {
    const id = crypto.randomUUID(),
      event = '场景-' + id
    p.actions.push({
      id: event,
      at: p.horizon,
      fragment: { track: '正文', title: chapter, detail: '正文场景' }
    })
    pages.splice(i, 0, { id, event, version: crypto.randomUUID(), chapter, text, reveals: [] })
    Object.assign(c, { id, start: 0, end: 0 })
  }
  let timer = 0
  function bind(i: number, t: HTMLTextAreaElement) {
    const v = pages[i]
    const remember = () => {
      if (c.id === v.id) {
        c.start = t.selectionStart
        c.end = t.selectionEnd
      }
    }
    t.onfocus = () => {
      if (index !== i) describe(i)
      remember()
    }
    t.onselect = remember
    t.onkeyup = remember
    t.onpointerup = remember
    t.onblur = remember
    t.oninput = (event) => {
      if (t.value === v.text) return
      v.text = t.value
      v.version = crypto.randomUUID()
      remember()
      save()
      if (byId.get(v.event)?.fragment?.track === '正文' || !byId.has(v.event))
        links[i].textContent = i + 1 + '　' + (v.text.slice(0, 14) || '新段落')
      window.clearTimeout(timer)
      if ((event as InputEvent)?.isComposing) return
      timer = window.setTimeout(() => {
        if (desk.isConnected) describe(index)
      }, 300)
    }
    t.addEventListener('compositionend',()=>{
      if (desk.isConnected) describe(index)
    })
    t.onkeydown = (e) => {
      if (e.isComposing || e.keyCode === 229) return
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        const tail = t.value.slice(t.selectionEnd)
        const head = t.value.slice(0, t.selectionStart)
        if (head !== v.text) {
          v.text = head
          v.version = crypto.randomUUID()
        }
        insert(i + 1, tail, v.chapter || '正文')
        save()
        redraw()
      } else if (e.key === 'Backspace' && i > 0 && !t.value) {
        e.preventDefault()
        pages.splice(i, 1)
        const prev = pages[i - 1]
        Object.assign(c, { id: prev.id, start: prev.text.length, end: prev.text.length })
        save()
        redraw()
      } else if (e.key === 'ArrowUp' && i && t.selectionEnd === 0) {
        e.preventDefault()
        jump(i - 1, pages[i - 1].text.length)
      } else if (e.key === 'ArrowDown' && i + 1 < pages.length && t.selectionStart === t.value.length) {
        e.preventDefault()
        jump(i + 1)
      }
    }
  }
  pages.forEach((v, i) => {
    const t = document.createElement('textarea')
    t.value = v.text
    t.rows = 1
    t.className = 'prose'
    t.placeholder = '接着写…'
    t.setAttribute('aria-label', '第 ' + (i + 1) + ' 段正文')
    inputs.push(t)
    bind(i, t)
    const chapter = v.chapter || '正文'
    if (!i || chapter !== (pages[i - 1].chapter || '正文')) {
      nav.append(hint(chapter))
      if (i) paper.append(title(chapter))
    }
    const f = byId.get(v.event)?.fragment
    const b = btn(i + 1 + '　' + ((f?.track !== '正文' && f?.title) || v.text.slice(0, 14) || '新段落'), () =>
      jump(i)
    )
    links.push(b)
    nav.append(b)
    paper.append(el('article', '', t))
  })
  if (!pages.length) {
    heading.textContent = '第一章'
    const t = document.createElement('textarea')
    t.placeholder = '从一句话开始你的故事…'
    t.className = 'prose'
    t.rows = 3
    t.setAttribute('aria-label', '第 1 段正文')
    paper.append(el('article', '', t))
    side.append(title('开始创作'), hint('可直接写入正文，或先在世界中建立人物与事件。'), tools(0))
    t.oninput = () => {
      if (!t.value) return
      insert(0, t.value, '第一章')
      c.start = c.end = t.selectionEnd
      inputs.push(t)
      const b = btn('1　第一章', () => jump(0))
      links.push(b)
      nav.append(b)
      bind(0, t)
      save()
      describe(0)
    }
  } else {
    const resume = c.id === pages[index].id
    describe(index)
    if (resume) {
      const { start, end } = c
      queueMicrotask(() => {
        if (desk.isConnected) jump(index, start, end)
      })
    }
  }
  paper.append(count)
  return desk
}
