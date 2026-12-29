import { preserveTop, verticalList } from '../go-atlas/vertical.js'
import { embeddedAtlas, quietAtlas } from '../go-atlas/atlas.js'

const $ = (id) => document.getElementById(id)
const host = window.dshCanvas
const root = document.documentElement
const system = matchMedia('(prefers-color-scheme: dark)')
const body = $('body')
let data, running, noticeTimer
preserveTop()

// The Go WebView resizes after the keyboard opens. Keep the focused field
// and the gesture-authorized submit button above the scroll controls.
function revealSearch() {
  const input = document.activeElement
  const form = input?.closest('#body .search')
  if (!form || !body.clientHeight) return
  const target = form.offsetHeight + 16 <= body.clientHeight ? form : input
  const port = body.getBoundingClientRect()
  const rect = target.getBoundingClientRect()
  if (rect.bottom > port.bottom - 8) body.scrollTop += rect.bottom - port.bottom + 8
  else if (rect.top < port.top + 8) body.scrollTop -= port.top + 8 - rect.top
}
body.addEventListener('focusin', revealSearch)
new ResizeObserver(revealSearch).observe(body)

function el(tag, name, text) {
  const node = document.createElement(tag)
  if (name) node.className = name
  if (text !== undefined) node.textContent = text
  return node
}
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const use = document.createElementNS(svg.namespaceURI, 'use')
  use.setAttribute('href', '#d-' + name)
  svg.append(use)
  svg.setAttribute('aria-hidden', 'true')
  return svg
}
function message(text) {
  clearTimeout(noticeTimer)
  $('deskError').textContent = text
  $('deskError').hidden = false
  noticeTimer = setTimeout(() => {
    $('deskError').hidden = true
  }, 3400)
}
async function invoke(payload) {
  if (!host || running || !data?.ticket) return
  const frame = data.ticket
  running = frame
  body.setAttribute('aria-busy', 'true')
  try {
    await host.invoke('activate', { frame, ...payload })
  } catch (error) {
    message(
      error?.message === 'gesture-required' && payload.values
        ? '请点搜索按钮查看结果'
        : '操作未完成，请重试或返回原生面板。'
    )
  } finally {
    if (frame === running) {
      running = undefined
      body.removeAttribute('aria-busy')
    }
  }
}
function button(label, action, glyph, name) {
  const node = el('button', name)
  node.type = 'button'
  if (glyph) node.append(icon(glyph))
  if (label) node.append(el('span', '', label))
  if (action) node.onclick = typeof action === 'function' ? action : () => invoke(action)
  return node
}
function active(node, yes) {
  if (yes) node.setAttribute('aria-current', 'page')
  return node
}
const mode = button('', () => theme(root.dataset.mode !== 'night'), 'mode')
function theme(dark) {
  root.dataset.mode = dark ? 'night' : 'paper'
  mode.setAttribute('aria-label', dark ? '切换浅色' : '切换深色')
}
function syncTheme() {
  theme(root.dataset.dshTheme ? root.dataset.dshTheme === 'dark' : system.matches)
}
syncTheme()
system.addEventListener('change', syncTheme)
new MutationObserver(syncTheme).observe(root, { attributes: true, attributeFilter: ['data-dsh-theme'] })

const glyphs = {
  document: 'document',
  team: 'user',
  history: 'history',
  write: 'write',
  book: 'book',
  edit: 'write',
  pending: 'diff',
  diff: 'diff',
  diagram: 'diagram',
  fork: 'diagram',
  read: 'book',
  check: 'diff',
  search: 'search',
  reply: 'reply',
  quote: 'quote',
  person: 'user'
}
const toolIcons = {
  继续创作: 'write',
  阅读作品: 'book',
  功能索引: 'search',
  剧本作品: 'document',
  审阅稿件: 'diff',
  创作记录: 'history',
  逐项对照: 'diff',
  通读本稿: 'book',
  查找正文: 'search',
  追加正文: 'write',
  回到目录: 'book',
  修改段落: 'write'
}
const key = (node) => node.bind?.split('_nav_')[1]
const ticket = (item) => ({ ticket: item.value ?? item.action.args.ticket })
function tools(items, primary) {
  const bar = el('div', 'bar')
  for (const item of items) {
    const glyph = glyphs[item.icon] ?? toolIcons[item.label]
    bar.append(
      button(
        item.label,
        ticket(item),
        glyph,
        item.label === primary || item.style === 'primary' ? 'primary' : ''
      )
    )
  }
  return bar
}
function title(label, number) {
  const heading = el('h2')
  if (number) heading.append(el('small', '', number))
  heading.append(label)
  return heading
}
function rows(items) {
  const list = el('div', 'rows')
  for (const item of items) {
    const row = item.action ? button('', ticket(item), null, 'row') : el('div', 'row')
    const text = el('span', 'copy')
    text.append(el('strong', '', item.title))
    if (item.subtitle) text.append(el('small', '', item.subtitle))
    if (glyphs[item.icon]) row.append(icon(glyphs[item.icon]))
    row.append(text)
    if (item.trailing) row.append(el('em', '', item.trailing))
    if (item.action) row.append(icon('arrow'))
    if (item.icon === 'pending') {
      row.classList.add('pending')
      row.lastChild.before(el('em', '', '去审阅'))
    }
    list.append(row)
  }
  return list
}
function search(node) {
  // Go permits script and a direct host gesture, but no HTML form submissions.
  const form = el('div', 'search')
  form.setAttribute('role', 'search')
  const fields = []
  const submit = () => {
    const values = Object.fromEntries(fields.map((input) => [input.name, input.value]))
    document.activeElement?.blur()
    invoke({ ticket: node.submit.args.ticket, values })
  }
  for (const field of node.children) {
    const label = el('label', '', field.label)
    const input = el('input')
    input.name = field.bind
    input.type = 'search'
    input.required = field.required
    input.maxLength = field.maxLength
    input.placeholder = field.placeholder || ''
    input.value = data.inputs?.[field.bind.slice('data.form.'.length)] ?? ''
    input.enterKeyHint = 'search'
    input.onkeydown = (event) => {
      if (event.key === 'Enter' && !event.isComposing) {
        event.preventDefault()
        submit()
      }
    }
    fields.push(input)
    label.append(input)
    form.append(label)
  }
  form.append(button(node.submitLabel, submit, 'search'))
  return form
}
function render(node, parent) {
  switch (node.type) {
    case 'stack':
      for (const child of node.children) render(child, parent)
      return
    case 'segmented':
      if (key(node) === 'top') {
        const head = el('div', 'crumb')
        head.append(
          button('返回', ticket(node.options[0]), 'reply'),
          title(data.view.title),
          button('原生面板', { tab: 'panel' }, 'open')
        )
        parent.append(head)
        if (data.tab === 'explore') {
          const sub = el('nav', 'sub')
          for (const [label, tab, kind] of [
            ['档案', 'explore', 'people'],
            ['图谱', 'atlas'],
            ['事件', 'events'],
            ['世界线', 'lines']
          ]) {
            sub.append(
              active(
                button(label, { tab }),
                (kind || tab) === data.kind || (tab === 'lines' && data.kind === 'versions')
              )
            )
          }
          parent.append(sub)
        }
      } else {
        if (!['turn', 'prose', 'pages'].includes(key(node))) parent.append(title(node.label))
        parent.append(tools(node.options))
      }
      return
    case 'text':
      if (node.style?.weight) parent.append(title(node.text))
      else parent.append(el('p', node.style?.size === 'caption' ? 'caption' : 'prose', node.text))
      return
    case 'callout':
      parent.append(el('p', 'note ' + node.tone, node.text))
      return
    case 'list':
      parent.append(rows(node.items))
      return
    case 'actions': {
      const decision = node.items.some((item) => item.label === '采纳本稿' || item.label === '退回')
      if (decision) parent.append(title('审阅决定 · 下一步确认'))
      parent.append(tools(node.items, decision ? '采纳本稿' : '引用到对话'))
      return
    }
    case 'form':
      parent.append(search(node))
      return
    case 'collapsible': {
      const details = el('details')
      const summary = el('summary', '', node.label)
      summary.append(icon('arrow'))
      details.append(summary)
      for (const child of node.children) render(child, details)
      parent.append(details)
      return
    }
  }
}

function overview(nodes) {
  const quick = nodes.find((node) => key(node) === 'quick')
  const map = nodes.find((node) => node.items?.[0].icon === 'diagram')?.items[0]
  const stats = data.stats
  const info = el('div', 'info')
  if (stats)
    info.append(el('span', '', stats.entries + ' 个对象'), el('span', '', stats.passages + ' 段手稿'))
  info.append(
    tools(
      quick.options.filter((item) => item.label !== '功能索引'),
      '继续创作'
    )
  )
  body.append(info)
  for (const node of nodes) {
    if (node.type === 'list' && node.items[0] !== map) body.append(rows(node.items))
    if (!key(node)?.startsWith('section')) continue
    const index = Number(key(node).slice('section'.length))
    body.append(title(node.label, '0' + (index + 1)))
    let options = node.options
    if (index === 1) {
      const grid = el('div', 'grid')
      const stations = [
        ['关系图谱', '人物与势力', 'network', map],
        ['档案关系', '角色与资料', 'profile'],
        ['故事线', '事件与进展', 'timeline'],
        ['世界线', '版本与分岔', 'branches']
      ]
      for (const [name, hint, diagram, link] of stations) {
        const item = link || options.find((item) => item.label === name)
        if (!item) continue
        const station = button('', ticket(item), null, 'station')
        const text = el('span')
        text.append(el('strong', '', name), el('small', '', hint))
        station.append(text, icon(diagram))
        grid.append(station)
        options = options.filter((option) => option !== item)
      }
      if (grid.childElementCount) body.append(grid)
    }
    if (options.length) body.append(tools(options))
  }
}

const map = $('deskMap')
const back = button('‹ 返回', { tab: 'desk' })
back.setAttribute('aria-label', '返回创作台')
map.querySelector('header').prepend(back)
let quiet = false
function show(frame) {
  running = undefined
  body.removeAttribute('aria-busy')
  $('deskError').hidden = true
  data = frame?.data
  const showingMap = !!data?.map
  if (map.hidden === showingMap) {
    if (!showingMap) embeddedAtlas(null)
    $('deskStyle').media = showingMap ? 'not all' : 'all'
    $('atlasStyle').media = showingMap ? 'all' : 'not all'
    $('deskView').hidden = showingMap
    map.hidden = !showingMap
    if (!showingMap) theme(root.dataset.mode === 'night')
  }
  if (showingMap) {
    embeddedAtlas(data.map, quiet)
    return
  }
  body.replaceChildren()
  $('tabs').replaceChildren()
  $('deskTools').replaceChildren(mode)
  $('title').textContent = data?.title || '世界创作'
  $('deskVersion').textContent = data?.branch
    ? [
        data.branch,
        data.revision ? '正史 v' + data.revision : '首稿待采纳',
        data.stats && 'T' + data.stats.at
      ]
        .filter(Boolean)
        .join(' · ')
    : ''
  if (!data?.view) {
    body.append(el('p', 'note', data?.notice || '请从已启用世界创作的会话打开创作台。'))
    if (data?.ticket) body.append(button('打开原生面板', { tab: 'panel' }, 'open'))
    return
  }
  $('deskTools').append(active(button('索引', { tab: 'index' }, 'search'), data.kind === 'directory'))
  for (const [tab, label, glyph] of [
    ['home', '概览', 'home'],
    ['read', '手稿', 'book'],
    ['explore', '探索', 'explore'],
    ['review', '审阅', 'diff']
  ]) {
    const node = active(button(label, { tab }, glyph), data.tab === tab)
    if (tab === 'review' && data.pending) node.append(el('b', '', data.pending > 99 ? '99+' : data.pending))
    $('tabs').append(node)
  }
  body.classList.toggle('reading', data.reading)
  if (data.kind === 'home') overview(data.view.children)
  else render(data.view, body)
  body.scrollTop = 0
}

verticalList(body, $('scroll'), '创作台')
if (host) {
  host.onQuiet(({ hidden }) => {
    quiet = hidden
    if (!map.hidden) quietAtlas(hidden)
  })
  host.onInit(show)
  host.onPatch(show)
  host.ready()
} else show()
