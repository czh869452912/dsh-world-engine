import { short } from '../src/client/networkMarks.js'
import { networkViews } from '../src/client/navigation.js'
import { kinds, toneOf } from '../src/client/wireLegend.js'
import { networkModel, color, glyph, wireName } from './diagram.js'
import { makeStage } from './stage.js'
import { versionName, renderRuler } from './lineage.js'
import { preserveTop, verticalList } from './vertical.js'

const $ = (id) => document.getElementById(id)
const host = window.dshCanvas
const embedded = document.getElementById('deskMap')
const sources = {
  canon: '正史',
  draft: '在写草稿',
  pending: '最新待审稿',
  picked: '所选稿件',
  follow: '跟随创作'
}
const layouts = Object.fromEntries(networkViews)
function subsetTitle(id) {
  if (id.startsWith('kind:')) return kinds[id.slice(5)][0]
  return {
    all: '全部关系',
    linked: '仅正式连线',
    people: '人物间',
    groups: '势力间',
    members: '人物与势力',
    settings: '物品、地点、故事线与世界观',
    hints: '待核实提及'
  }[id]
}
const table = () => !depth && (display === 'overview' || display === 'matrix')
const onDial = () => model.events && !depth && display !== 'graph'
if (!embedded) preserveTop()
verticalList($('menu'), $('menuScroll'), '菜单')
verticalList($('detail'), $('detailScroll'), '详情')
const stage = makeStage($, visit)
let data = { nodes: [], edges: [] },
  model = networkModel(data)
let selected = -1,
  picked,
  accent = '',
  display = 'auto',
  depth = false
let errorTimer,
  playing = false,
  pending = false,
  lastOp
const system = matchMedia('(prefers-color-scheme: dark)')
const root = document.documentElement
function appearance(dark) {
  root.dataset.mode = dark ? 'night' : 'paper'
  $('theme').setAttribute('aria-label', dark ? '切换至浅色档案' : '切换至深色观测')
  stage.refresh()
}
function useHostTheme() {
  appearance(root.dataset.dshTheme ? root.dataset.dshTheme === 'dark' : system.matches)
}
useHostTheme()
new MutationObserver(useHostTheme).observe(root, { attributes: true, attributeFilter: ['data-dsh-theme'] })
system.addEventListener('change', useHostTheme)
$('theme').onclick = () => appearance(root.dataset.mode !== 'night')

function inform(message) {
  $('error').textContent = message
  $('error').hidden = false
  clearTimeout(errorTimer)
  errorTimer = setTimeout(() => ($('error').hidden = true), 2500)
}
function play(yes) {
  playing = yes
  $('play').textContent = yes ? '暂停' : '回放'
  $('play').setAttribute('aria-pressed', String(yes))
}
function pause() {
  if (playing) send('pause')
}
async function send(op, extra = {}) {
  if (!host || !data.ticket || pending) return
  play(false)
  pending = true
  lastOp = op
  try {
    await host.invoke('explore', { op, ticket: data.ticket, ...extra })
  } catch (error) {
    play(false)
    if (error?.message === 'gesture-required') {
      if (op === 'time') return stageTime(extra.at)
      if (op === 'search') {
        $('searchbar').hidden = false
        $('searchToggle').setAttribute('aria-expanded', 'true')
      }
      inform(op === 'search' ? '请点「查找」查看结果' : '请再点一次以确认操作')
    } else inform('连接未就绪，请稍后重试')
  } finally {
    pending = false
  }
}
const label = (edge, node) => {
  if (edge.hint) return '提及 · 待核实'
  const record = edge.current[0]
  return (
    (edge.current.some((e) => e.from === node.ref) && edge.current.some((e) => e.to === node.ref)
      ? '↔ '
      : record.from === node.ref
        ? '→ '
        : '← ') +
    short(record.label, 9) +
    (edge.current.length > 1 ? ' 等' + edge.current.length + '项' : '')
  )
}
function button(text, click) {
  const el = document.createElement('button')
  el.textContent = text
  el.onclick = click
  return el
}
function inspect() {
  const n = model.nodes[selected]
  const shown = !!(n || picked)
  renderRuler($('ruler'), data.ruler, n ?? model.nodes[model.hub], send)
  $('detail').hidden = !shown
  $('guide').hidden = shown
  $('guide').textContent = table()
    ? display === 'matrix'
      ? '点格子看依据，横滑查看更多势力'
      : '点名称看联系，点关系查沿革'
    : model.lines
      ? data.ruler?.total
        ? '● 事件　▣ 收信　◆ 锚点　·　点时刻看关系'
        : '点版本追溯来源，拖动查看分支'
      : depth
        ? '拖动旋转 · 双指缩放 · 点星标查看详情'
        : onDial()
          ? '点周围卡片追溯，点中心查看详情'
          : model.entities
            ? '点卡片看联系，点连线查沿革'
            : '点卡片查看详情，双指缩放'
  stage.select(selected, picked, accent)
  if (!shown) return
  const contacts = $('contacts')
  contacts.replaceChildren()
  if (model.lines) {
    $('type').textContent = n.type
    $('type').style.setProperty('--swatch', 'var(--accent)')
    $('name').textContent = versionName(n)
    $('summary').textContent = [
      n.detail !== n.name ? n.detail : '',
      n.events + ' 件事',
      n.cut + ' 段正文',
      n.omitted ? '部分来源在页外' : ''
    ]
      .filter(Boolean)
      .join(' · ')
    const visitVersion = (label, v) =>
      contacts.append(button(label + ' · ' + short(v.name, 8) + ' v' + v.revision, () => choose(v.i)))
    for (const index of n.parents) visitVersion('来源', model.nodes[index])
    for (const entry of model.nodes) if (entry.parents.includes(n.i)) visitVersion('后续', entry)
    $('focus').textContent = '关系快照'
    $('focus').hidden = false
    $('open').textContent = '版本详情'
  } else if (n) {
    $('type').textContent = [glyph(n) + ' ' + n.type, n.mark].filter(Boolean).join(' · ')
    $('type').style.setProperty('--swatch', color(n))
    $('name').textContent = n.name
    $('summary').textContent = [n.at != null ? 'T' + n.at : '', n.degree + ' 条联系', n.detail]
      .filter(Boolean)
      .join(' · ')
    for (const edge of model.edges) {
      if (edge.a !== n && edge.b !== n) continue
      const other = edge.a === n ? edge.b : edge.a
      const contact = button(short(other.name, 8) + '　' + label(edge, n), () => choose(other.i))
      contact.title = wireName(edge)
      contacts.append(contact)
    }
    $('focus').textContent = data.focus && selected === 0 ? '返回全局' : '聚焦邻居'
    $('focus').hidden = !n.degree && !data.focus
    $('open').textContent = data.readOnly ? '只读详情' : '查看详情'
  } else {
    const edge = picked
    $('type').textContent = edge.hint
      ? '待核实'
      : edge.mark || (model.entities ? kinds[edge.kind][0] : '联系')
    $('type').style.setProperty('--swatch', toneOf(edge.kind))
    $('name').textContent = edge.a.name + ' · ' + edge.b.name
    $('summary').textContent = wireName(edge)
    for (const end of [edge.a, edge.b])
      contacts.append(button('定位 · ' + short(end.name, 9), () => choose(end.i)))
    $('focus').hidden = !model.entities
    $('focus').textContent = '聚焦起点'
    $('open').textContent = model.entities ? '查看沿革' : '查看终点'
  }
  contacts.hidden = !contacts.childElementCount
  contacts.scrollLeft = 0
}
function choose(i = -1, edge) {
  pause()
  if (onDial() && i >= 0 && model.hub !== i) return observe(i)
  selected = i
  picked = edge
  accent = ''
  inspect()
  if (model.lines && i >= 0 && i !== data.ruler?.index) send('trace', { index: i })
}
function observe(i) {
  pause()
  model.hub = i
  selected = -1
  picked = undefined
  draw()
}
function visit(hit) {
  if (hit?.node != null) {
    if (hit.node === selected) return send('open', { index: selected })
    return choose(hit.node)
  }
  if (hit?.wire != null) {
    const edge = model.edges.find((e) => e.i === hit.wire)
    if (edge && picked === edge && model.entities) return send('wire', { index: edge.i })
    return choose(-1, edge)
  }
  choose()
}
function legend() {
  const key = $('key')
  key.replaceChildren()
  const add = (label, tone) => {
    const el = document.createElement('span')
    el.style.setProperty('--swatch', tone)
    el.textContent = label
    key.append(el)
  }
  const groups = new Map()
  if (model.lines) {
    add('◉ 所选路径', 'var(--accent)')
    add('─ 其他分支', 'var(--mark)')
    if (model.nodes.some((n) => n.joint != null)) add('┄ 共同章节', 'var(--org)')
    $('count').textContent = data.lineCount + ' 条线 · ' + data.total + ' 版'
    $('objects').disabled = !model.nodes.length
    return
  }
  for (const n of model.nodes) if (!groups.has(n.type)) groups.set(n.type, n)
  if (depth) {
    for (const [kind, title, tone] of [
      ['event', '◆ 事件', 'mute'],
      ['character', '● 人物', 'mark'],
      ['location', '■ 地点', 'gold'],
      ['entity', '▲ 档案', 'org']
    ]) {
      if (
        model.nodes.some((n) =>
          kind === 'entity' ? !['character', 'event', 'location'].includes(n.kind) : n.kind === kind
        )
      )
        add(title, 'var(--' + tone + ')')
    }
  } else for (const n of groups.values()) add(glyph(n) + ' ' + short(n.type, 6), color(n))
  const count = model.edges.length,
    hints = model.edges.filter((e) => e.hint).length
  $('count').textContent =
    model.nodes.length +
    ' 个对象 · ' +
    (count - hints) +
    (data.hasMore ? '+' : '') +
    ' 对' +
    (hints ? ' · 虚线 ' + hints : '')
  $('objects').disabled = !model.nodes.length
  if (table() && display === 'matrix') {
    key.replaceChildren()
    add('◆ 任职或隶属', 'var(--mark)')
    add('● 其他联系', 'var(--mute)')
    const ties = model.edges.filter(
      (e) => !e.hint && [e.a.kind, e.b.kind].sort().join('/') === 'character/faction'
    )
    $('count').textContent = '本页 ' + ties.length + (data.hasMore ? '+' : '') + ' 对'
  }
  if (onDial() && model.nodes.length) {
    key.replaceChildren()
    const events = model.nodes.filter((n) => n.kind === 'event')
    const position = events.findIndex((n) => n.i === model.hub)
    const earlier = button('‹', () => observe(events[position + 1].i))
    earlier.setAttribute('aria-label', '上个事件')
    earlier.disabled = position + 1 >= events.length
    const later = button('›', () => observe(events[position - 1].i))
    later.setAttribute('aria-label', '下个事件')
    later.disabled = position <= 0
    const n = model.nodes[model.hub]
    const label = button(position < 0 ? n.name : 'T' + n.at + ' · ' + n.name, () => choose(n.i))
    label.className = 'subject'
    key.append(earlier, label, later)
    $('count').textContent = '本页 ' + model.nodes.length + ' 项'
  }
}
function draw(same = false) {
  const canMatrix = model.factions && model.nodes.some((n) => n.kind === 'character')
  if (display === 'matrix' && !canMatrix) display = 'auto'
  const view = display === 'auto' ? model.auto : display
  const layoutsShown = model.entities && !model.center
  $('display').replaceChildren(
    ...(model.lines
      ? [new Option('版本谱系', 'lines')]
      : model.events
        ? [new Option('局部关联', 'dial'), new Option('连线图', 'graph')]
        : layoutsShown
          ? [
              new Option('自动布局', 'auto'),
              ...networkViews
                .filter(([id]) => id !== 'matrix' || canMatrix)
                .map(([id, title]) => new Option(title, id))
            ]
          : [new Option(model.center ? '局部联系' : '连线图', 'graph')])
  )
  if (depth) $('display').prepend(new Option('三维星图', 'sky'))
  $('display').value = depth ? 'sky' : layoutsShown || model.events || model.lines ? view : 'graph'
  $('display').disabled = !layoutsShown && !model.events && !depth
  $('display').title = layoutsShown && !depth ? layouts[view] : ''
  $('clock').hidden = !!model.lines || !data.through
  $('more').hidden = !!model.lines
  $('mode').hidden = !!model.lines || table()
  $('reset').hidden = !root.hasAttribute('data-expanded') || table()
  $('locate').hidden = !model.lines
  $('locate').disabled = !model.nodes.length
  $('mode').textContent = depth ? '2D' : '3D 星图'
  $('mode').setAttribute('aria-pressed', String(depth))
  for (const id of ['mode', 'fit', 'minus', 'plus', 'more']) $(id).disabled = !model.nodes.length
  if (data.comparison?.pin || data.subset) $('more').disabled = false
  legend()
  stage.show(model, view, depth, same)
  inspect()
}
function show(frame) {
  $('error').hidden = true
  const prior = data
  const old = model.nodes[selected]
  const subject = model.nodes[model.hub]
  const next = { nodes: [], edges: [], ...frame?.data }
  const same =
    prior.layer === next.layer &&
    prior.source === next.source &&
    prior.query === next.query &&
    prior.subset === next.subset &&
    prior.focus === next.focus &&
    prior.offset === next.offset &&
    prior.comparison?.only === next.comparison?.only &&
    next.keys?.some((key) => prior.keys?.includes(key)) &&
    !['focus', 'overview', 'source', 'layer'].includes(lastOp)
  data = next
  model = networkModel(data)
  if (same && model.events && subject) {
    const i = model.nodes.findIndex((n) => n.ref === subject.ref)
    if (i >= 0) model.hub = i
  }
  const ok = model.nodes.length > 0
  if ($('menu').open) $('menu').close()
  if (!same) {
    display = 'auto'
    if (!ok || model.lines) depth = false
  }
  picked = undefined
  accent = ''
  selected = data.focus && ok ? 0 : same && old ? model.nodes.findIndex((n) => n.ref === old.ref) : -1
  if (onDial() && selected >= 0) model.hub = selected
  $('reset').disabled = !ok
  if (!ok && root.hasAttribute('data-expanded')) enlarge(false)
  $('empty').hidden = ok
  $('empty').textContent =
    data.empty ||
    (!data.ticket
      ? '等待世界创作会话…'
      : data.comparison?.only
        ? '当前范围没有可标出的变化。已移除的记录可在下方核对。'
        : data.subset
          ? '当前范围没有这类联系。可在显示设置里重新筛选，或返回全图。'
          : data.layer === 'groups'
            ? '还没有势力或任职记录。'
            : '当前范围没有对象。请切换图层、时刻或关键词。')
  $('book').textContent = data.title || '世界图谱'
  const edition =
    data.comparison && data.readOnly && data.sourceTitle?.includes('基于')
      ? '基于 v' + data.comparison.base
      : data.branch && data.sourceTitle?.startsWith(data.branch + ' v')
        ? data.sourceTitle.slice(data.branch.length + 1)
        : data.sourceTitle || sources[data.source]
  $('version').textContent = data.branch
    ? [data.branch, edition, data.readOnly ? '只读' : '作者视角'].join(' · ')
    : '只读'
  $('version').title = data.sourceTitle || ''
  $('source').textContent = sources[data.source] || '选择稿件'
  $('source').value = data.source || ''
  $('source').hidden = !!model.lines || ((data.sources?.length ?? 0) < 2 && !data.empty)
  for (const b of document.querySelectorAll('[data-layer]'))
    b.setAttribute('aria-pressed', String(b.dataset.layer === data.layer))
  const at = data.at ?? 0
  $('time').max = data.through ?? 0
  $('time').value = at
  $('play').disabled = $('time').disabled = !data.through
  $('now').textContent = 'T' + at
  $('earlier').disabled = !at
  $('later').disabled = at >= (data.through ?? 0)
  $('latest').disabled = !data.pinned
  $('latest').removeAttribute('data-staged')
  $('latest').setAttribute('aria-label', '回到最新时刻')
  $('latest').title = data.pinned ? '回到最新 T' + data.through : '当前时刻'
  $('term').value = data.query || ''
  $('term').placeholder = model.lines ? '查找世界线、版本号或标题' : '查找名字、类别或关键词'
  const review = data.comparison
  if (data.expiredPin) inform('对照稿件已更新，已解除固定')
  $('review').hidden = !review
  if (review) {
    $('against').textContent =
      (review.pin
        ? '固定 ' + short(review.pin.title.split(' · ')[0], 7) + ' T' + review.pin.at
        : '对照' + (review.base ? ' v' + review.base : '起点')) +
      ' · ' +
      review.count +
      ' 项' +
      (review.removed ? ' · 移除 ' + review.removed : '')
    $('against').title = review.pin ? review.pin.title + ' · T' + review.pin.at : $('against').textContent
    $('changes').setAttribute('aria-pressed', String(!!review.only))
    $('compare').textContent = data.layer === 'events' ? '剧情演进' : '关系变化'
  }
  $('overview').hidden = !(data.focus || data.query || data.subset)
  $('prev').hidden = $('next').hidden = !(data.total > data.limit)
  $('browse').hidden = $('prev').hidden && $('overview').hidden
  $('turns').hidden = !data.turns?.length
  $('range').disabled = data.total <= data.limit
  $('prev').disabled = !data.offset
  $('next').disabled = data.offset + data.limit >= data.total
  $('range').textContent =
    (data.subset ? short(subsetTitle(data.subset), 7) + ' · ' : '') +
    (data.focus ? '邻居 · ' : data.query ? short(data.query, 7) + ' · ' : '') +
    (data.total > data.limit
      ? data.offset + 1 + '–' + Math.min(data.offset + data.limit, data.total) + ' / ' + data.total
      : (data.total || 0) + (data.focus ? ' 个对象' : ' 项匹配'))
  lastOp = null
  play(!!data.playing)
  draw(same)
}

function menu(title) {
  pause()
  const choices = $('choices')
  choices.replaceChildren()
  $('menuTitle').textContent = title
  const section = (text) => {
    const el = document.createElement('small')
    el.textContent = text
    choices.append(el)
  }
  const option = (text, click, pressed, tone) => {
    const el = button(text, () => {
      $('menu').close()
      click()
    })
    if (pressed != null) el.setAttribute('aria-pressed', String(pressed))
    if (tone) el.style.color = tone
    choices.append(el)
  }
  return {
    option,
    section,
    open: () => {
      $('menu').showModal()
      $('menu').scrollTop = 0
    }
  }
}
$('range').onclick = () => {
  if (!data?.total) return
  const { option, section, open } = menu('全景目录 · ' + data.total + (model.lines ? ' 版' : ' 项'))
  const pages = Math.ceil(data.total / data.limit)
  const current = Math.floor(data.offset / data.limit)
  const start = Math.max(0, Math.min(current - 10, pages - 21))
  const list = new Set([0, ...Array.from({ length: Math.min(pages, 21) }, (_, i) => i + start), pages - 1])
  section('选择范围跳转 · 第 ' + (current + 1) + ' / ' + pages + ' 页')
  if (pages > 21) {
    const page = document.createElement('input')
    page.type = 'number'
    page.min = '1'
    page.max = String(pages)
    page.value = String(current + 1)
    page.setAttribute('aria-label', '目标页码')
    $('choices').append(page)
    option('跳转到指定页', () => {
      const index = Number(page.value) - 1
      if (Number.isInteger(index) && index >= 0 && index < pages) send('page', { index })
    })
  }
  for (const index of list) {
    const stamp = data.ranges?.find((r) => r.page === index)
    const from = index * data.limit
    const label = from + 1 + ' – ' + Math.min(data.total, from + data.limit)
    option(
      '第' + (index + 1) + '页　' + label + (stamp ? '　T' + stamp.from + ' – T' + stamp.to : ''),
      () => send('page', { index }),
      current === index
    )
  }
  open()
}
$('turns').onclick = () => {
  const { section, option, open } = menu('剧情谱系 · 本页路线')
  section('点路线查看当时事件。共同结果和共用正文分别保留各条历史。')
  data.turns.forEach(({ kind, stops }, index) => {
    section(kind + '　T' + stops[0][1])
    stops.forEach(([i, at], member) => {
      const n = model.nodes[i]
      if (n) option(n.name + ' · v' + n.revision + ' · T' + at, () => send('turn', { index, member }))
    })
  })
  if (data.turnCount > data.turns.length)
    section('仅列最早 ' + data.turns.length + ' 处，共 ' + data.turnCount + ' 处')
  open()
}
$('objects').onclick = () => {
  const { option, section, open } = menu(model.lines ? '定位版本' : '定位对象')
  if (model.lines) {
    for (const n of model.nodes)
      option(
        versionName(n) + (n.context ? '　来源' : n.active ? '　当前' : ''),
        () => choose(n.i),
        selected === n.i
      )
    return open()
  }
  for (const n of model.nodes)
    option(
      glyph(n) + ' ' + n.name + '　' + n.type + ' · ' + n.degree + ' 条联系',
      () => choose(n.i),
      selected === n.i,
      color(n)
    )
  if (model.edges.length && !depth && !onDial()) {
    section('本页联系')
    for (const e of model.edges) option(wireName(e), () => choose(-1, e), picked === e)
  }
  open()
}
$('more').onclick = () => {
  const { option, section, open } = menu('显示设置')
  if (model.entities) {
    const pin = data.comparison?.pin
    if (data.subsets)
      option('筛选关系 · ' + subsetTitle(data.subset || 'all') + '　›', () => {
        const list = menu('筛选关系')
        list.section('按当前稿件和时刻筛选全部页面')
        for (const subset of data.subsets)
          list.option(
            subsetTitle(subset),
            () => send('subset', { subset }),
            subset === (data.subset || 'all')
          )
        list.open()
      })
    if (pin || model.nodes.length)
      option(
        pin ? '取消固定对照 · ' + pin.title + ' · T' + pin.at : '固定对照 · 当前 T' + data.at,
        () => send('pin'),
        !!pin
      )
    if (!model.nodes.length) return open()
    if (display !== 'matrix') option('虚线提及 · 待核实', () => send('mentions'), !!data.mentions)
    section('查看原生列表')
    for (const [id, label] of [
      ['overview', '分层总览'],
      ['matrix', '势力交叉表'],
      ['independent', '独立档案'],
      ['hints', '核实提及']
    ])
      option(label, () => send('directory', { mode: id }))
    if (!depth && !table() && model.edges.length) {
      section('高亮联系 · 再点一次还原')
      for (const [key, [name]] of Object.entries(kinds)) {
        const count = model.edges.filter((e) => e.kind === key).length
        if (count)
          option(
            name + '　' + count + ' 对',
            () => {
              selected = -1
              picked = undefined
              accent = accent === key ? '' : key
              inspect()
            },
            accent === key,
            toneOf(key)
          )
      }
    }
  }
  section($('version').textContent + ' · T' + data.at + ' / ' + data.through)
  if (!table())
    option(depth ? '拖动旋转 · 双指缩放 · 复位星图' : '拖动平移 · 双指缩放 · 复位图谱', () =>
      $('fit').click()
    )
  if (data.pinned) option('回到最新时刻 T' + data.through, () => send('latest'))
  open()
}
$('dismiss').onclick = () => $('menu').close()
function enlarge(expanded) {
  pause()
  search(false)
  root.toggleAttribute('data-expanded', expanded)
  $('expand').setAttribute('aria-pressed', String(expanded))
  $('expand').setAttribute('aria-label', expanded ? '退出大图' : '展开大图')
  $('reset').hidden = !expanded || table()
  $('reset').disabled = !model.nodes.length
}
$('expand').onclick = () => enlarge(!root.hasAttribute('data-expanded'))
$('reset').onclick = () => stage.fit()
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('menu').open && root.hasAttribute('data-expanded')) enlarge(false)
})
$('menu').onclick = (e) => {
  if (e.target === $('menu') && e.clientY < $('menu').getBoundingClientRect().top) $('menu').close()
}
$('mode').onclick = () => {
  depth = !depth
  if (model.events && selected >= 0) model.hub = selected
  if (picked) selected = picked.a.i
  picked = undefined
  accent = ''
  draw()
}
$('display').onchange = (e) => {
  if (e.target.value === 'sky') return
  display = e.target.value
  accent = ''
  depth = false
  if (onDial()) {
    if (selected >= 0) model.hub = selected
    picked = undefined
  }
  draw()
}
$('close').onclick = () => choose()
$('locate').onclick = () => stage.locate()
$('focus').onclick = () =>
  model.lines
    ? send('snapshot', { index: selected })
    : data.focus && selected === 0
      ? send('overview')
      : send('focus', { index: picked?.a.i ?? selected })
$('open').onclick = () =>
  picked && model.entities
    ? send('wire', { index: picked.i })
    : send('open', { index: picked?.b.i ?? selected })
// A system select popup does not forward touches to the Go WebView.
// For host actions a direct tap in the document must confirm the choice.
$('source').onclick = () => {
  const list = menu('查看稿件')
  for (const source of data.sources || [])
    list.option(sources[source], () => send('source', { source }), source === data.source)
  list.open()
}
for (const id of ['prev', 'next', 'overview', 'changes', 'compare']) $(id).onclick = () => send(id)
let sliderDown
function stageTime(at) {
  $('latest').dataset.staged = at
  $('latest').disabled = false
  $('latest').setAttribute('aria-label', '查看 T' + at)
  $('latest').title = '查看 T' + at
  $('now').textContent = '查看 T' + at
}
$('latest').onclick = () => {
  const pendingAt = $('latest').dataset.staged
  if (pendingAt != null) send('time', { at: Number(pendingAt) })
  else send('latest')
}
$('time').onpointerdown = () => {
  sliderDown = performance.now()
  pause()
}
$('time').oninput = (e) => {
  play(false)
  $('now').textContent = 'T' + e.target.value
}
$('time').onchange = (e) => {
  const at = Number(e.target.value)
  // DSH Go's 1500 ms gesture window starts on pointer down, not release.
  if (pending || sliderDown == null || performance.now() - sliderDown > 1350) stageTime(at)
  else send('time', { at })
  sliderDown = undefined
}
$('earlier').onclick = () => send('time', { at: data.at - 1 })
$('later').onclick = () => send('time', { at: data.at + 1 })
$('play').onclick = () => send(playing ? 'pause' : 'play')
for (const b of document.querySelectorAll('[data-layer]'))
  b.onclick = () => send('layer', { layer: b.dataset.layer })
function search(visible) {
  $('searchbar').hidden = !visible
  $('searchToggle').setAttribute('aria-expanded', String(visible))
  if (visible) $('term').focus()
  else $('term').blur()
}
$('searchToggle').onclick = () => {
  pause()
  search($('searchbar').hidden)
}
$('search').onclick = () => {
  search(false)
  send('search', { query: $('term').value })
}
$('term').onkeydown = (e) => {
  if (e.key === 'Enter' && !e.isComposing) {
    e.preventDefault()
    $('search').click()
  }
}

// The full desk and the standalone atlas use the same controls, projection
// and renderer. Only the page owning the canvas subscribes to host frames.
export function embeddedAtlas(data, quiet = false) {
  stage.quiet(quiet || !data)
  if (!data) {
    play(false)
    $('menu').close()
    enlarge(false)
    show({ data: {} })
    return
  }
  appearance(root.dataset.mode === 'night')
  show({data})
}
export function quietAtlas(hidden) {
  stage.quiet(hidden)
}
if (embedded) stage.quiet(true)
else if (!host) $('empty').textContent = '请在 DSH Go 的世界创作会话中打开图谱。'
else {
  host.onQuiet(({ hidden }) => {
    stage.quiet(hidden)
  })
  host.onInit(show)
  host.onPatch(show)
  host.ready()
}
