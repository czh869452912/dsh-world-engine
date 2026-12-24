import React, { useState } from 'react'
import { removalTitle, unitRemoval } from '../project/unitRemoval.ts'

export function UnitRemoval({ w, u, p, index, samples = [], save }) {
  const [open, expand] = useState(false)
  const [mode, choose] = useState(!u.result ? 'plan' : w.id === 'main' ? 'unbind' : 'result')
  const impact = open && unitRemoval(p, w, u, mode, index.events)
  const count = samples.find((s) => s.work === w.id && s.unit === u.id)?.count ?? 0
  return (
    <details open={open} onToggle={(e) => expand(e.currentTarget.open)}>
      <summary>调整或撤销本场</summary>
      {impact && (
        <div className="dwProof">
          <label>
            操作　
            <select aria-label="场次操作" value={mode} onChange={(e) => choose(e.target.value)}>
              {!u.result && <option value="plan">{removalTitle.plan}</option>}
              {u.result && w.id === 'main' && <option value="unbind">{removalTitle.unbind}</option>}
              {u.result && <option value="result">{removalTitle.result}</option>}
            </select>
          </label>
          {mode === 'plan' ? (
            <p>只取消当前编排，保留剧本和世界事件。</p>
          ) : (
            <>
              <p>
                {mode === 'unbind'
                  ? '保留原文与段落版本，解除场次关联。'
                  : impact.pages
                    ? '将从主手稿移除本场全部 ' + impact.pages + ' 段正文。'
                    : '将从本作移除本场全部 ' + impact.blocks + ' 行成稿。'}
              </p>
              <p>
                保留编排，撤回本场 {impact.uses} 条引文与 {impact.disclosed} 条消息披露。
              </p>
            </>
          )}
          {!!impact.requiredBy.length && <div>依赖场次　{impact.requiredBy.join('、')}</div>}
          {!!impact.promises.length && <div>关联伏笔　{impact.promises.join('、')}</div>}
          {!!impact.assets.length && <div>关联素材　{impact.assets.join('、')}</div>}
          <small>旧版本和 {count} 份本地试样均保留。本次操作须经作者采纳。</small>
          {impact.blocked && <p role="status">{impact.blocked}</p>}
          <button
            disabled={!!impact.blocked}
            onClick={() =>
              save((impact.title + ' · ' + u.id).slice(0, 200), {
                op: 'work.remove',
                work: w.id,
                unit: u.id,
                mode
              })
            }
          >
            送审{impact.title}
          </button>
        </div>
      )}
    </details>
  )
}
