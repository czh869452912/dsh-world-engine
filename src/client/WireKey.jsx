import React from 'react'
export const kinds = {
  people: ['人物间', 'mark'],
  groups: ['势力间', 'org'],
  contact: ['人物与势力往来', 'blue'],
  other: ['设定联系', 'rose'],
  member: ['明确隶属', 'gold'],
  hint: ['待核实', 'mute']
}
export const ink = (tone) => 'var(--' + tone + ')'
export const toneOf = (kind) => ink(kinds[kind][1])
export const titleOf = (w) =>
  w.edge.current
    .map((r) => {
      const [a, b] = r.from === w.a.ref ? [w.a, w.b] : [w.b, w.a]
      return a.name + (w.edge.hint ? ' · ' : ' → ') + b.name + ' · ' + r.label
    })
    .join(' ／ ')

export function WireKey({ count, actual, wires, selected, mark, children }) {
  return (
    <div className="dwFrameKey">
      <b>
        图中 {count} 个对象　实线 {actual} 对
      </b>
      {Object.entries(kinds).map(([kind, [name, tone]]) => {
        const count = wires.filter((w) => w.kind === kind).length
        return (
          count > 0 && (
            <button
              key={kind}
              style={{ color: ink(tone) }}
              data-kind={kind}
              aria-label={'高亮' + name + ' ' + count + ' 对'}
              aria-pressed={selected === kind}
              title={'在原图高亮' + name + '，再点一次还原'}
              onClick={() => mark(selected === kind ? '' : kind)}
            >
              {name} {count}
            </button>
          )
        )
      })}
      <small>{children}</small>
    </div>
  )
}
