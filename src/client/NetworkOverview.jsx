import React, { useState } from 'react'
import { templates, kinds } from '../project/dossier.ts'

function EntityLink({ item, select, card }) {
  return (
    <span className="dwNetRef" data-kind={item.kind}>
      <button
        title={item.name + ' · ' + item.ref}
        aria-label={'聚焦' + item.name}
        onClick={() => select(item.ref)}
      >
        {item.name}
      </button>
      <button title="查看实体档案" aria-label={'查看档案 · ' + item.name} onClick={() => card(item.ref)}>
        ↗
      </button>
    </span>
  )
}

function Branch({ item, select, card, pick, edge, delta, active, hidden, reveal }) {
  const [expanded, toggle] = useState(false)
  const ties =
    active === 'shared'
      ? [...item.groups.values()]
      : active === 'multiple'
        ? [...item.groups.values()].filter((l) => l.affiliation)
        : item.links
  const links = expanded ? ties : ties.slice(0, 5)
  const pending = hidden?.get(item.ref)
  return (
    <div className="dwNetBranch" data-kind={item.kind}>
      <div className="dwBranchTop">
        <EntityLink {...{ item, select, card }} />
        <small>
          {active === 'shared' ? '关联势力' : active === 'multiple' ? '隶属势力' : templates[item.kind].title}{' '}
          · {ties.length}
        </small>
      </div>
      {!links.length && !pending && <small>尚无连线</small>}
      {links.map(({ other, edge: tie, affiliation, row }) => (
        <div className="dwBranchLink" key={tie.key} data-hint={tie.hint}>
          <EntityLink item={other} {...{ select, card }} />
          {other.kind === 'character' && other.groups.size > 1 && (
            <small title={'关联 ' + other.groups.size + ' 个势力'}>×{other.groups.size}</small>
          )}
          <button
            className="dwBranchLabel"
            onClick={() => pick(tie.key)}
            data-member={!!affiliation}
            data-hot={delta.changed.has(tie.key)}
            aria-pressed={edge === tie.key}
            title={tie.current.map((r) => r.label).join(' / ') + ' · 查看关系沿革'}
          >
            {affiliation
              ? row.to === item.ref
                ? '下属'
                : '隶属'
              : tie.hint
                ? '提及'
                : row.from === item.ref
                  ? '→'
                  : '←'}{' '}
            {!tie.hint && row.label}
          </button>
        </div>
      ))}
      {ties.length > 5 && (
        <button className="dwMoreTies" onClick={() => toggle(!expanded)}>
          {expanded ? '收起' : '展开其余 ' + (ties.length - 5) + ' 条'}
        </button>
      )}
      {!!pending && !['shared', 'multiple'].includes(active) && (
        <button className="dwMoreTies" onClick={() => reveal(item.ref)}>
          核实提及 · {pending} 对
        </button>
      )}
    </div>
  )
}

// Paginate rows, keep the two headers pinned while the author scans across
// factions. Empty cells never create a relationship or an inferred membership.
function Matrix({ people, factions, pick, select, card, edge, labels }) {
  return (
    <table className="dwNetMatrix" aria-label="人物与势力交叉表">
      <thead>
        <tr>
          <th scope="col">人物 ／ 势力</th>
          {factions.map((f) => (
            <th scope="col" key={f.ref}>
              <button title={f.name} onClick={() => select(f.ref)}>
                {f.name}
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {people.map((person) => (
          <tr key={person.ref}>
            <th scope="row">
              <EntityLink item={person} {...{ select, card }} />
              <small>{person.groups.size}</small>
            </th>
            {factions.map((f) => {
              const link = person.groups.get(f.ref)
              if (!link) return <td key={f.ref} />
              const text =
                person.name + ' ／ ' + f.name + ' · ' + link.edge.current.map((r) => r.label).join(' / ')
              return (
                <td key={f.ref}>
                  <button
                    data-member={!!link.affiliation}
                    title={text}
                    aria-label={text}
                    aria-pressed={edge === link.edge.key}
                    onClick={() => pick(link.edge.key)}
                  >
                    {link.affiliation ? '◆' : '●'}
                    {labels && <span>{link.row.label}</span>}
                  </button>
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function NetworkOverview({ index, matrix, memory, layer, ...actions }) {
  const { list, factions, people, shared, multiple } = index
  const [filters, choose] = useState(memory?.overviewFilter ?? {})
  const scope = matrix ? 'matrix' : layer
  const filter = filters[scope] ?? {}
  const { kind, text = '', page = 0, labels = false } = filter
  const defaultKind = factions.length && ['all', 'groups', 'members'].includes(layer) ? 'faction' : ''
  const active =
    kind === 'multiple' && multiple.length
      ? 'multiple'
      : kind === 'shared' && shared.length
        ? 'shared'
        : matrix
          ? 'character'
          : kind === '' || list.some((n) => n.kind === kind)
            ? kind
            : defaultKind
  const source =
    active === 'shared'
      ? shared
      : active === 'multiple'
        ? multiple
        : matrix
          ? people
          : list.filter((n) => !active || n.kind === active)
  const query = text.trim().toLowerCase()
  const filtered = query
    ? source.filter((n) => [n.name, n.ref, ...(n.aliases ?? [])].some((s) => s.toLowerCase().includes(query)))
    : source
  const limit = matrix ? 30 : 18
  const last = Math.max(0, Math.ceil(filtered.length / limit) - 1)
  const current = Math.min(last, page)
  const items = filtered.slice(current * limit, (current + 1) * limit)
  const update = (patch) => {
    const next = { ...filters, [scope]: { ...filter, page: 0, ...patch } }
    if (memory) memory.overviewFilter = next
    choose(next)
  }
  return (
    <div className="dwNetOverview">
      <div className="dwOverviewTools">
        {[
          ...(matrix
            ? [['character', '全部人物', people.length]]
            : [
                ['', '所有实体', list.length],
                ...kinds.map((k) => [k, templates[k].title, list.filter((n) => n.kind === k).length])
              ]),
          ['shared', '跨势力人物', shared.length],
          ['multiple', '多重归属', multiple.length]
        ].map(
          ([id, title, count]) =>
            count > 0 && (
              <button key={id} aria-pressed={active === id} onClick={() => update({ kind: id, text: '' })}>
                {title} {count}
              </button>
            )
        )}
        {matrix && (
          <button aria-pressed={labels} onClick={() => update({ labels: !labels, page: current })}>
            显示关系名
          </button>
        )}
        <input
          type="search"
          value={text}
          onChange={(e) => update({ text: e.target.value })}
          aria-label="筛选总览"
          placeholder={matrix ? '查找人物或别名' : '查找本类名称、别名或 ID'}
        />
        {last > 0 && (
          <span>
            <button aria-label="总览上一页" disabled={!current} onClick={() => update({ page: current - 1 })}>
              ‹
            </button>{' '}
            {current + 1} / {last + 1}{' '}
            <button
              aria-label="总览下一页"
              disabled={current === last}
              onClick={() => update({ page: current + 1 })}
            >
              ›
            </button>
          </span>
        )}
      </div>
      <div className="dwOverviewKey">
        {matrix
          ? '◆ 任职或隶属　● 其他联系　仅计实线，点格子看依据' +
            (!multiple.length && shared.length ? '。尚无明确的多重归属，旧稿可从关系详情标注隶属。' : '')
          : active === 'shared'
            ? '列出与同一人物有明确联系的各个势力，含任职、合作和对立。'
            : active === 'multiple'
              ? '只列同一人物同时任职或隶属的势力。'
              : '× 数字为关联势力数　点名称聚焦，↗ 查看档案'}
      </div>
      <div key={[active, text, current, matrix].join('/')} className="dwOverviewPort">
        {!items.length ? (
          <p>没有匹配的实体</p>
        ) : matrix ? (
          <Matrix people={items} {...{ factions, labels, ...actions }} />
        ) : (
          <div className="dwNetBranches">
            {items.map((item) => (
              <Branch key={item.ref} {...{ item, active, ...actions }} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
