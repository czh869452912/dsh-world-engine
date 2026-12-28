import { claimLabels } from '../project/claims.ts'
import { shortLabel } from './movement.js'

const states = { verified: '逐字吻合', stale: '引文失效', external: '外部出处', linked: '关联' }
const operations = { 新增: '新增', 修改: '改写', 删除: '移除' }

function relations(claim, report, links) {
  const witnesses = new Map(links.map((c) => ['claim:' + c.id, c]))
  const out = []
  const reference = (e, label, id, check) => {
    const linked = witnesses.get(e.ref)
    const source = e.ref ?? e.passage ?? e.source
    const name = linked?.text ?? e.quote ?? source
    const type = linked ? claimLabels[linked.status] : e.ref ? '关联' : e.passage ? '正文' : '引文'
    out.push({
      id,
      ref: id,
      name,
      label,
      kindLabel: e.locator ? type + ' ' + shortLabel(e.locator, 4) : type,
      citation: e,
      linked,
      source,
      state: states[check?.state],
      current: check?.current,
      stale: check?.state === 'stale'
    })
  }
  const add = (field, index) => {
    const e = claim[field]?.[index]
    if (!e) return
    const check = report?.citations.find((r) => r.field === field && r.index === index)
    reference(e, field === 'supports' ? '支持' : '反证', field + ':' + index, check)
  }
  // Keep both sides of a disagreement visible, even with many sources.
  for (let i = 0; i < Math.max(claim.supports?.length ?? 0, claim.counters?.length ?? 0); i++) {
    add('supports', i)
    add('counters', i)
  }
  for (const id of report?.alternatives ?? []) {
    const other = out.find((r) => r.citation.ref === 'claim:' + id)
    if (other) other.alternative = true
    else reference({ ref: 'claim:' + id }, '互斥', 'alternative:' + id)
  }
  return out.sort((a, b) => Number(b.stale) - Number(a.stale))
}

// Only facts present in this revision can appear in the picture. Links are
// directed from the cited passage or witness to the statement it bears on.
export function evidenceFor(row, page, original = false) {
  const old = original || row.change === '删除'
  const claim = original ? row.before : row.claim
  const report = old ? undefined : row.report
  const links = relations(claim, report, (old ? page.previousLinks : page.links) ?? [])
  const root = {
    id: 'statement',
    ref: 'statement',
    name: claim.text,
    kindLabel: claimLabels[claim.status],
    change: original ? undefined : operations[row.change]
  }
  return { claim, report, root, links }
}

export function evidencePlot({ root, links }, group) {
  const leaves = links.slice(group * 4, group * 4 + 4)
  const nodes = new Map([root, ...leaves].map((n) => [n.id, n]))
  const edges = leaves.map((n) => ({
    id: 'edge:' + n.id,
    from: n.id,
    to: root.id,
    rows: [{ from: n.id, to: root.id, after: { label: n.label } }]
  }))
  return { nodes, edges }
}
