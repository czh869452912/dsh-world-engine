import React from 'react'

export function Chronology({ timeline }) {
  if (!timeline?.groups.length) return null
  const { groups, warnings } = timeline
  const checks = timeline.scenes?.filter((scene) => scene.check) ?? []
  const showTime = groups.length > 1 || warnings.length > 0
  if (!showTime && !checks.length) return null
  return (
    <div className="dwChronology">
      {showTime && (
        <div className="dwMoments" aria-label="本稿段落与时刻">
          {groups.map((g) => (
            <div key={g.from} title={g.title}>
              <b>T{g.at}</b>
              <span>
                第 {g.from}
                {g.to !== g.from ? '–' + g.to : ''} 段
              </span>
            </div>
          ))}
        </div>
      )}
      {checks.length > 0 && (
        <details className="dwSceneCheck">
          <summary>正文已改，{checks.length} 处场景摘要沿用原稿</summary>
          {checks.map((scene) => (
            <div key={scene.event}>
              <b>
                T{scene.at} · 第 {scene.check} 段
              </b>
              　{scene.detail}
            </div>
          ))}
        </details>
      )}
      {warnings.map((w) => (
        <div key={w.passage} className="dwPlanned">
          第 {w.position} 段发生在 T{w.at}，其中出现了 T{w.delivered} 才送达的消息原句。请核对叙事视角与时间。
        </div>
      ))}
    </div>
  )
}
