import React from 'react'
import { kinds, ink } from './wireLegend.js'
export { kinds, ink, toneOf, titleOf } from './wireLegend.js'

export function WireKey({ count, actual, wires, selected, mark, controls, children }) {
  return (
    <div className="dwFrameKey">
      {controls}
      <b>
        图中 {count} 个对象　{controls ? '实线共' : '实线'} {actual} 对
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
