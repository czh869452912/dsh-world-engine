import React from 'react'

const range = (g) => '第 ' + g.from + (g.to !== g.from ? '–' + g.to : '') + ' 段'
const moment = (g) => (g.sourceAt != null ? '现场 T' + g.sourceAt + ' · 叙述 T' : 'T') + g.at

export function SceneMark({ group, continued }) {
  if (!group) return null
  return (
    <div className="dwSceneMark">
      <b>{moment(group)}</b>
      <strong>
        {group.title}
        {continued ? ' · 续' : ''}
      </strong>
      <span>{range(group)}</span>
    </div>
  )
}

export function SceneJump({ groups, index, pick }) {
  if (!groups?.length) return null
  const current = groups.find((g) => g.from <= index + 1 && index + 1 <= g.to)
  if (!current) return null
  return (
    <label className="dwSceneJump">
      <span>选中第 {index + 1} 段</span>
      <select
        aria-label="跳到手稿场次"
        value={current.from === index + 1 ? current.from : ''}
        onChange={(e) => pick(Number(e.target.value) - 1)}
      >
        {current.from !== index + 1 && (
          <option value="" disabled>
            {moment(current)} · {current.title} · {range(current)}
          </option>
        )}
        {groups.map((g) => (
          <option key={g.from} value={g.from}>
            {moment(g)} · {g.title} · {range(g)}
          </option>
        ))}
      </select>
    </label>
  )
}

export function Insertion({ timeline, through }) {
  const info = timeline?.insertion
  if (!info) return null
  return (
    <section className="dwInsertion" aria-label="补写位置">
      <strong>
        插入 {info.inserted} 段{info.appended ? ' · 末尾新增 ' + info.appended + ' 段' : ''} · 原有{' '}
        {info.retained} 段原文及顺序保留
      </strong>
      {info.anchors.map((a) => (
        <div key={a.from}>
          {range(a)} 为补写，原第 {a.was} 段现为第 {a.now} 段{a.at != null && ' · T' + a.at}
          {a.title && ' ' + a.title}
        </div>
      ))}
      {info.gaps > info.anchors.length && <div>另有 {info.gaps - info.anchors.length} 处插入</div>}
      <small>仅展示本次新增正文{through != null && ' · 世界时刻仍为 T' + through}</small>
    </section>
  )
}

export function Chronology({ timeline }) {
  if (!timeline?.groups.length) return null
  const { groups, warnings } = timeline
  const checks = timeline.scenes?.filter((scene) => scene.check) ?? []
  const showTime = groups.length > 1 || !!timeline.insertion || warnings.length > 0
  if (!showTime && !checks.length) return null
  return (
    <div className="dwChronology">
      {showTime && (
        <div className="dwMoments" aria-label="本稿段落与时刻">
          {groups.map((g) => (
            <div key={g.from} title={g.title}>
              <b>{moment(g)}</b>
              <strong>{g.title}</strong>
              <span>{range(g)}</span>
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
