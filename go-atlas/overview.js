import { overviewIndex } from '../src/client/clusters.js'
import { wireName } from './diagram.js'

const el = (tag, cls = '', text) => {
  const node = document.createElement(tag)
  if (cls) node.className = cls
  if (text != null) node.textContent = text
  return node
}
const entry = (item) => {
  const b = el('button', '', item.name)
  b.dataset.node = item.i
  b.title = item.name
  b.setAttribute('aria-label', '查看' + item.name + '的联系')
  return b
}
const ref = (item) => {
  const span = el('span', 'dwNetRef')
  span.dataset.kind = item.kind
  span.append(entry(item))
  return span
}
const relation = (link, cls, caption) => {
  const b = el('button', cls, caption)
  b.dataset.wire = link.edge.i
  b.dataset.member = !!link.affiliation
  b.dataset.hot = !!link.edge.mark
  b.title = wireName(link.edge)
  b.setAttribute('aria-label', b.title)
  return b
}

// Use the same confirmed ties as the Web matrix. A mere mention is never
// a membership or even a filled cell. Headers remain visible while scrolling.
function matrix(rows, factions) {
  const table = el('table', 'dwNetMatrix')
  table.setAttribute('aria-label', '人物与势力交叉表')
  const head = table.createTHead().insertRow()
  const key = el('th', '', '人物 ／ 势力')
  key.scope = 'col'
  head.append(key)
  for (const faction of factions) {
    const th = el('th')
    th.scope = 'col'
    th.append(entry(faction))
    head.append(th)
  }
  const body = table.createTBody()
  for (const item of rows) {
    const row = body.insertRow()
    const th = el('th')
    th.scope = 'row'
    th.append(ref(item), el('small', '', item.groups.size))
    row.append(th)
    for (const faction of factions) {
      const cell = row.insertCell()
      const link = item.groups.get(faction.ref)
      if (!link) continue
      const b = relation(link, '', link.affiliation ? '◆' : '●')
      b.append(el('span', '', link.row.label))
      cell.append(b)
    }
  }
  return table
}

function branches(rows, scope) {
  const group = el('div', 'dwNetBranches')
  for (const item of rows) {
    const branch = el('div', 'dwNetBranch')
    branch.dataset.kind = item.kind
    const ties =
      scope === 'shared'
        ? [...item.groups.values()]
        : scope === 'multiple'
          ? [...item.groups.values()].filter((l) => l.affiliation)
          : item.links
    const header = el('div', 'dwBranchTop')
    header.append(ref(item), el('small', '', item.type + ' · ' + ties.length))
    branch.append(header)
    if (!ties.length) branch.append(el('small', '', '本页尚无连线'))
    for (const link of ties) {
      const { other, edge, row, affiliation } = link
      const pair = el('div', 'dwBranchLink')
      pair.dataset.hint = edge.hint
      pair.append(ref(other))
      if (other.kind === 'character' && other.groups.size > 1)
        pair.append(el('small', '', '×' + other.groups.size))
      const prefix = affiliation ? (row.to === item.ref ? '下属' : '隶属') : row.from === item.ref ? '→' : '←'
      pair.append(relation(link, 'dwBranchLabel', edge.hint ? '提及' : prefix + ' ' + row.label))
      branch.append(pair)
    }
    group.append(branch)
  }
  return group
}

export function makeOverview($, visit) {
  const port = $('directory'),
    scope = $('scope'),
    labels = $('labels')
  let index,
    isMatrix,
    selected = -1,
    picked
  function select(node, edge) {
    selected = node
    picked = edge
    for (const b of port.querySelectorAll('button[data-node]'))
      b.setAttribute('aria-pressed', String(Number(b.dataset.node) === node))
    for (const b of port.querySelectorAll('button[data-wire]'))
      b.setAttribute('aria-pressed', String(Number(b.dataset.wire) === edge?.i))
  }
  function render(reset) {
    const id = scope.value
    const rows =
      id === 'shared' || id === 'multiple' ? index[id] : index.list.filter((item) => !id || item.kind === id)
    port.replaceChildren(
      isMatrix ? matrix(id === 'character' ? index.people : rows, index.factions) : branches(rows, id)
    )
    if (reset) port.scrollTo(0, 0)
    select(selected, picked)
  }
  scope.onchange = () => {
    visit(null)
    render(true)
  }
  function captions(show) {
    labels.setAttribute('aria-pressed', String(show))
    port.dataset.labels = String(show)
  }
  labels.onclick = () => captions(port.dataset.labels !== 'true')
  port.onclick = (e) => {
    const b = e.target.closest('button')
    if (b)
      visit(b.hasAttribute('data-node') ? { node: Number(b.dataset.node) } : { wire: Number(b.dataset.wire) })
  }
  return {
    select,
    show(model, display, preserve) {
      isMatrix = display === 'matrix'
      const visible = (isMatrix || display === 'overview') && model.nodes.length > 0
      port.hidden = scope.hidden = !visible
      labels.hidden = !visible || !isMatrix
      for (const id of ['plus', 'minus', 'fit']) $(id).hidden = visible
      if (!visible) {
        index = null
        port.replaceChildren()
        return false
      }
      index = overviewIndex(model.nodes, model.edges)
      const options = new Map()
      if (isMatrix) options.set('character', '全部人物')
      else {
        options.set('', '所有实体')
        for (const item of index.list) options.set(item.kind, item.type)
      }
      if (index.shared.length) options.set('shared', '跨势力人物')
      if (index.multiple.length) options.set('multiple', '多重归属')
      const current =
        preserve && options.has(scope.value)
          ? scope.value
          : isMatrix
            ? 'character'
            : index.factions.length
              ? 'faction'
              : ''
      scope.replaceChildren(
        ...Array.from(options, ([id, title]) => new Option(title, id, false, current === id))
      )
      if (!preserve) captions(index.factions.length <= 4)
      render(!preserve)
      return true
    }
  }
}
