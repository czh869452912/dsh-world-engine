import React from 'react'
import { duration, lineLabel, shotRanges } from '../project/film.ts'

export const medium = (id) =>
  ({ novel: '小说', screenplay: '影视剧本', comic: '漫画分格', storyboard: '文字分镜' })[id] ?? id

function Performance({ rows, row }) {
  return (
    <div className="dwWorkText dwPerformance">
      {rows.map(({ part, text }, i) => {
        switch (part?.type) {
          case 'heading':
            return (
              <div key={i} className="dwSceneSlug" data-linked={row === i + 1}>
                <strong>{[part.scene, part.setting, text, part.time].join('　')}</strong>
                <small>
                  {part.cast.length ? '出场　' + part.cast.join('、') : '空镜'}　·　
                  {part.silent ? '无对白' : '有对白'}
                </small>
              </div>
            )
          case 'dialogue':
            return (
              <div key={i} className="dwLine" data-row={i} data-linked={row === i + 1}>
                <strong>{lineLabel(part)}</strong>
                {text}
              </div>
            )
          case 'sound':
          case 'end':
            return (
              <div
                key={i}
                className="dwStage"
                data-row={part.type === 'sound' ? i : undefined}
                data-linked={row === i + 1}
              >
                <b>{part.type === 'sound' ? '声音' : '收尾'}</b>
                {text}
              </div>
            )
          default:
            return (
              <div key={i} data-row={i} data-linked={row === i + 1}>
                {text}
              </div>
            )
        }
      })}
    </div>
  )
}

function Board({ rows, fps, selected, row: linkedRow }) {
  const ranges = shotRanges(rows, fps)
  const seconds = ranges.at(-1)?.end
  return (
    <div className="dwBoard">
      <div className="dwProdLinks dwBoardTime">
        <strong>
          {rows.length} 镜　{seconds} 秒
        </strong>
        {!!fps && (
          <small>
            {fps} fps{ranges.at(-1)?.to !== undefined && '　·　' + ranges.at(-1).to + ' 帧'}
          </small>
        )}
      </div>
      <div className="dwShotBand" aria-hidden="true">
        {rows.map((row, i) => (
          <span
            key={i}
            style={{ flexGrow: row.seconds }}
            data-focus={!!selected && row.shot?.id === selected}
          />
        ))}
      </div>
      {rows.map(({ shot, seconds, text, caption }, i) => {
        if (selected && shot?.id !== selected) return null
        const { start, end, from, to } = ranges[i]
        return (
          <article
            key={i}
            className="dwShot"
            data-linked={linkedRow === i + 1}
            data-focus={!!selected && shot?.id === selected}
          >
            <div className="dwProdLinks">
              <strong>{shot?.id ?? '镜头 ' + (i + 1)}</strong>
              <span>{shot?.framing}</span>
              <small>
                {start}–{end} s　·　{seconds ? duration(seconds) + ' 秒' : '时长待定'}
                {from !== undefined && '　·　F' + from + '–' + (to - 1)}
              </small>
            </div>
            <div className="dwShotAction">{text}</div>
            <dl>
              {shot && (
                <>
                  <dt>机位</dt>
                  <dd>{shot.camera}</dd>
                  <dt>调度</dt>
                  <dd>{shot.blocking}</dd>
                </>
              )}
              {shot?.dialogue?.map((d, j) => (
                <React.Fragment key={j}>
                  <dt>对白</dt>
                  <dd>
                    {lineLabel(d)}　{d.line}
                  </dd>
                </React.Fragment>
              ))}
              {caption && (
                <>
                  <dt>声音</dt>
                  <dd>{caption}</dd>
                </>
              )}
              {shot?.poses && (
                <>
                  <dt>姿势</dt>
                  <dd className="dwPoses">
                    {shot.poses.map((k, j) => (
                      <span key={j}>
                        <b>F{(from ?? 0) + k.frame}</b>
                        {k.pose}
                      </span>
                    ))}
                  </dd>
                </>
              )}
              {shot && (
                <>
                  <dt>衔接</dt>
                  <dd>{shot.cut}</dd>
                </>
              )}
            </dl>
          </article>
        )
      })}
    </div>
  )
}

export function WorkText({ work, unit, rows, selected, row }) {
  if (!rows.length) return null
  if (work.module === 'screenplay') return <Performance rows={rows} row={row} />
  if (work.module === 'storyboard')
    return <Board rows={rows} fps={unit.spec?.fps} selected={selected} row={row} />
  return (
    <div className="dwWorkText">
      {rows.map((b, i) => (
        <div key={i} data-linked={row === i + 1}>
          {!work.prose && (
            <small>
              {work.module === 'comic' ? '第 ' + (i + 1) + ' 格' : i + 1}
              {b.seconds && ' · ' + b.seconds + ' 秒'}
            </small>
          )}
          {b.text}
          {b.caption && <div className="dwStage">{b.caption}</div>}
        </div>
      ))}
    </div>
  )
}
