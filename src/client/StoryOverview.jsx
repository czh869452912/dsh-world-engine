import React from 'react'
import { usePageState } from './usePagePosition.js'

export function Edition({ data, story, inspect, go, agenda, expand }) {
  const { directory, lines, book } = data
  const head = data.head ?? directory
  const upcoming = directory?.upcoming ?? story.upcoming.length
  const versions = lines.find((l) => l.book === book)?.versions
  const previous = versions?.at(-2)
  const count = story.chapters
    ? story.chapters + ' 章 · ' + story.characters.toLocaleString('zh-CN') + ' 字'
    : (directory?.entities ?? story.entities.length) + ' 项设定'
  const items = [
    [count, '手稿', () => go(story.chapters ? 'manuscript' : 'catalog')],
    [(directory?.cast ?? story.cast.length) + ' 人', '人物', () => go('network')],
    [story.open + ' 条伏笔', '待解', () => go('promises')],
    [
      upcoming + ' 项',
      '未来安排',
      upcoming
        ? (expand ??
          (() => {
            agenda.current?.focus()
            agenda.current?.scrollIntoView({ block: 'center' })
          }))
        : null
    ]
  ]
  return (
    <div className="dwEdition">
      <button className="dwSince" data-return-key="script" onClick={() => go('production')}>
        <strong>世界剧本</strong>
        <span>
          {directory?.beats ?? head.project.beats?.length ?? 0} 个节点 ·{' '}
          {directory?.works ?? head.project.works?.length ?? 0} 部作品
        </span>
        <span>阅读 ›</span>
      </button>
      <div className="dwTotals">
        {items.map(([v, k, act], i) => (
          <button key={k} data-return-key={'total:' + k} onClick={act} disabled={!act}>
            <small>{!i && !story.chapters ? '世界资料' : k}</small>
            <b>{v}</b>
          </button>
        ))}
      </div>
      {previous && (
        <button className="dwSince" data-return-key="changes" onClick={() => inspect(head.request)}>
          <span>
            本版变化　v{previous.revision} → v{head.base + 1}
          </span>
          <strong>
            T{previous.time} → T{head.through}
          </strong>
          <span>对照 ›</span>
        </button>
      )}
    </div>
  )
}

export function FirstSetting({ story, open, go }) {
  const main =
    story.entities.find((e) => e.kind === 'lore') ??
    story.entities.find((e) => e.kind === 'location') ??
    story.entities[0]
  const links = story.entities.filter((e) => e.kind === 'thread' && e !== main)
  return (
    <div className="dwScene dwSettingIntro">
      <div className="dwFlex">
        <small>世界设定</small>
        <button onClick={() => go('catalog')}>资料库 ↗</button>
      </div>
      <h3>{main.name}</h3>
      {main.summary && <p>{main.summary}</p>}
      {links.length > 0 && (
        <div className="dwThreads">
          <small>故事线索</small>
          {links.slice(0, 3).map((e) => (
            <button key={e.id} onClick={() => open('thread:' + e.id)}>
              {e.name} ›
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const title = (e) => e.fragment?.title ?? e.id
export function Activity({ story, open, name, showEvent, viewPerson, agenda, memory }) {
  const [all, expand] = usePageState(memory, 'people', false)
  const { cast, upcoming, entities } = story
  const bios = new Map(entities.filter((e) => e.kind === 'character').map((e) => [e.id, e.summary]))
  const active = cast.some((e) => e.action || e.message)
  return (
    <>
      {cast.length > 0 && (
        <div className="dwBlock dwPeople">
          <div className="dwFlex">
            <strong>{active ? '人物动向' : '登场人物'}</strong>
            {cast.length > 4 && (
              <button aria-expanded={all} onClick={() => expand(!all)}>
                {all ? '收起' : '全部 ' + cast.length + ' 人'}
              </button>
            )}
          </div>
          {active && (
            <div className="dwActorRow dwActorLegend">
              <span>人物</span>
              <span>最近行动</span>
              <span>最近收到</span>
            </div>
          )}
          {cast.slice(0, all ? cast.length : 4).map(({ id, action, title: beatTitle, message }) => (
            <div key={id} className="dwActorRow">
              <button
                data-return-key={'person:' + id}
                title={'查看人物资料 · ' + name(id)}
                onClick={() => open('character:' + id)}
              >
                {name(id)}
              </button>
              {!active ? (
                <span className="dwBio">{bios.get(id) || '暂无简介'}</span>
              ) : (
                <>
                  {action ? (
                    <button
                      data-return-key={'action:' + id}
                      onClick={() => showEvent(action.id)}
                      title={beatTitle ?? title(action)}
                    >
                      <small>T{action.at}</small> {beatTitle ?? title(action)}
                      {action.status !== 'success' && ' · 未成功'}
                    </button>
                  ) : (
                    <span>暂无行动</span>
                  )}
                  {message ? (
                    <button
                      data-return-key={'message:' + id}
                      title={message.note || message.via}
                      onClick={() => viewPerson(id)}
                    >
                      <small>T{message.at}</small> {message.note || message.via}
                    </button>
                  ) : (
                    <span>暂无收信记录</span>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      )}
      {upcoming.length > 0 && (
        <div ref={agenda} tabIndex={-1} className="dwBlock dwFuture">
          <div className="dwFlex">
            <strong>接下来</strong>
            <small>尚未发生</small>
          </div>
          {upcoming.slice(0, 3).map(({ title, source, actor, at, kind }, i) => (
            <button key={i} onClick={() => (kind === '送达' ? showEvent(source) : open('action:' + source))}>
              <small>T{at}</small>
              <span>
                {actor ? name(actor) + ' · ' : ''}
                {title}
              </span>
              <em>{kind} ›</em>
            </button>
          ))}
          {upcoming.length > 3 && (
            <details
              open={memory.upcoming}
              onToggle={(e) => {
                memory.upcoming = e.currentTarget.open
              }}
            >
              <summary>另有 {upcoming.length - 3} 项</summary>
              {upcoming.slice(3).map(({ at, title, kind, source }, i) => (
                <button
                  key={i}
                  onClick={() => (kind === '送达' ? showEvent(source) : open('action:' + source))}
                >
                  <small>T{at}</small>
                  <span>{title}</span>
                  <em>{kind} ›</em>
                </button>
              ))}
            </details>
          )}
        </div>
      )}
    </>
  )
}
