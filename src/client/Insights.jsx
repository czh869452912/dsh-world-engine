import { ReferenceButton } from './ReferenceButton.jsx'
import { Stations } from './DestinationIndex.jsx'
import { ProductionAgenda, RetainedQuotes } from './ProductionAgenda.jsx'
import { usePageState } from './usePagePosition.js'
import { Dossier, DossierGrid, useDossierTime } from './Dossier.jsx'
import { DossierEditor } from './DossierEditor.jsx'
import { isEntityKind, kinds, templates } from '../project/dossier.ts'
import { storyIndex } from './story.js'
import { Edition, FirstSetting, Activity } from './StoryOverview.jsx'
import { cast } from './characters.js'
import { Tracks } from './Tracks.jsx'
import { ThreadSummary } from './Threads.jsx'
import { Pulse } from './Pulse.jsx'
import React, { useEffect, useState } from 'react'
import { mind } from '../engine/index.ts'
export const names = {
  anchor: '故事锚点',
  signal: '场外线索',
  gap: '认知差异',
  attitude: '感受与意图',
  character: '人物',
  relation: '关系',
  event: '事件',
  faction: '势力',
  promise: '伏笔',
  location: '地点',
  object: '物品',
  thread: '故事线',
  lore: '世界观',
  goal: '目标',
  rule: '规则',
  memory: '记忆',
  asset: '素材',
  passage: '段落',
  chapter: '章节',
  drive: '动机',
  profile: '偏好',
  motive: '长期动机',
  trust: '信任',
  dispatch: '内报',
  holding: '资源',
  deal: '协商',
  journey: '行程',
  occupation: '占用',
  routine: '日程',
  opportunity: '暗线',
  fact: '事实',
  domain: '属性',
  action: '行动'
}
const title = (e) => e.fragment?.title || e.decision?.rule || e.id
export function CurrentTasks({ data, go, inspect }) {
  const { pending } = data
  const base = (data.head ?? data.directory).base + 1
  if (pending.length)
    return (
      <button
        className="dwCall"
        data-return-key="pending"
        onClick={() => (pending.length === 1 ? inspect(pending[0].request) : go('review'))}
      >
        <b>待审阅 · {pending.length}</b>
        <span>{pending[0].label}　›</span>
      </button>
    )
  const unfinished = data.tasks.filter((t) => t.base === base && (!t.status || t.status === 'rejected'))
  if (!data.draftCount && !unfinished.length) return null
  const focus = unfinished.find((t) => t.selected) ?? unfinished[0]
  return (
    <button className="dwCall" data-return-key="unfinished" onClick={() => go('tasks', focus?.task)}>
      <b>
        {focus?.readOnly || focus?.paused || data.mandate?.mode === 'read' ? '查看草稿' : '继续草稿'} ·{' '}
        {data.draftCount ?? unfinished.length}
      </b>
      <span>{focus?.caption || focus?.objective || '查看全部任务'}　›</span>
    </button>
  )
}

export function Digest({
  desk,
  data,
  action,
  go,
  showEvent,
  open,
  openPassage,
  select,
  inspect,
  viewPerson,
  children,
  memory
}) {
  const agenda = React.useRef(null)
  const { head, focus } = data,
    p = head.project
  const index =
    focus?.base === head.base + 1
      ? p.passages.findIndex((x) => x.id === focus.passage)
      : p.passages.length - 1
  const page = p.passages[index]
  const pinned = page && focus?.base === head.base + 1
  const quote = pinned && page.text.slice(focus.start, focus.end)
  const last = head.events.at(-1)
  const name = cast(p)
  const story = React.useMemo(() => storyIndex(head), [head])
  return (
    <>
      <CurrentTasks {...{ data, go, inspect }} />
      <Stations {...{ go, desk }} available={!!data.lines.length} />
      {data.scriptEnabled && <ProductionAgenda {...{ data, go, inspect, showEvent, memory, action }} />}
      {!!data.retained && <RetainedQuotes {...{ data, go, action, memory, openPassage }} />}
      {children}
      {head.base >= 0 && (!!story.entities.length || !!page || !!last) && (
        <Edition {...{ data, story, inspect, go, agenda }} />
      )}
      {head.base >= 0 && !page && !last && story.entities.length > 0 ? (
        <FirstSetting {...{ story, go, open }} />
      ) : (
        head.base >= 0 && (
          <div className="dwScene">
            <div className="dwFlex">
              <small>{pinned ? '本会话选段 · v' + focus.base : page ? '当前手稿' : '当前场景'}</small>
              <button data-return-key="excerpt" onClick={() => openPassage(Math.max(index, 0))}>
                手稿 ↗
              </button>
            </div>
            <h3>{page?.chapter || (last ? title(last) : '写下第一个场景')}</h3>
            <p>
              {quote || page?.text || last?.fragment?.detail || '在对话里描述人物、地点或一件刚发生的事。'}
            </p>
          </div>
        )
      )}
      <ThreadSummary {...{ head, go }} />
      <Tracks head={head} compact {...{ showEvent, select, memory }} />
      <Activity {...{ story, open, name, showEvent, viewPerson, agenda, memory }} />
      <Pulse {...{ data, go, open, showEvent, memory }} />
    </>
  )
}
export function Attitudes({ actor, name = (id) => id }) {
  const people = [...new Set(actor.relations?.map((r) => r.person))]
  return people.map((person) => (
    <div className="dwFeel" key={person}>
      <strong>对{name(person)}的感受与意图</strong>
      {actor.relations
        .filter((r) => r.person === person)
        .map((r) => (
          <div className="dwFlex" key={r.aspect}>
            <small>{r.aspect}</small>
            <span>{String(r.value)}</span>
          </div>
        ))}
    </div>
  ))
}
export function Catalog({
  data,
  ask,
  action,
  open,
  object,
  search,
  change,
  go,
  showEvent,
  openPassage,
  memory,
  run,
  inspect
}) {
  const name = cast(data.head.project)
  const { head } = data
  const [types, setTypes] = useState([])
  const [response, set] = useState(null)
  const [editor, edit] = useState(null)
  const form = editor && (
    <DossierEditor source={editor} {...{ data, run, inspect }} close={() => edit(null)} />
  )
  const [offset, page] = usePageState(memory, 'offset', 0)
  const time = useDossierTime(head, object)
  const { at } = time
  const { query, type, start, dossiers, incomplete = false } = search
  const searchKey = JSON.stringify([
    head.request,
    object,
    query,
    type,
    start,
    offset,
    dossiers,
    incomplete,
    at
  ])
  const result = response?.key === searchKey ? response.data : null
  useEffect(() => {
    let live = true
    set(null)
    const timer = setTimeout(
      async () => {
        const r = await action({
          op: 'catalog',
          base: head.base + 1,
          ...(object
            ? { ref: object, offset, at }
            : { query, type: type || undefined, offset: start, dossiers, incomplete })
        })
        if (live) {
          if (r?.node) memory.title = r.node.title
          if (r?.types) setTypes(r.types)
          set({ key: searchKey, data: r ?? false })
        }
      },
      object ? 0 : 140
    )
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [head.request, object, query, type, start, offset, dossiers, incomplete, at])
  const list = (items) =>
    items.map((n) => (
      <button key={n.ref} data-return-key={n.ref} className="dwItem" onClick={() => open(n.ref)}>
        <em>{names[n.type] || n.type}</em>
        <span>
          {n.title}
          <small>{n.summary?.slice(0, 70)}</small>
        </span>
        <b>›</b>
      </button>
    ))
  if (!object)
    return (
      <>
        {form}
        <div className="dwCatalogHead">
          <div className="dwModes">
            <button
              aria-pressed={dossiers}
              onClick={() => change({ query, type: '', start: 0, dossiers: true })}
            >
              实体档案
            </button>
            <button
              aria-pressed={!dossiers}
              onClick={() => change({ query, type: '', start: 0, dossiers: false })}
            >
              全部资料
            </button>
          </div>
          <button
            className="primary"
            onClick={() =>
              edit({
                head,
                item: { id: '', name: '', kind: isEntityKind(type) ? type : 'character' }
              })
            }
          >
            ＋ 新建档案
          </button>
        </div>
        <div className="dwSearch">
          <input
            type="search"
            aria-label="搜索世界"
            placeholder={dossiers ? '搜索名称、别名、档案字段…' : '搜索人物、事件、原文…'}
            maxLength={400}
            value={query}
            onChange={(e) => change({ ...search, query: e.target.value, start: 0 })}
          />
          <select
            aria-label="资料类型"
            value={type}
            onChange={(e) =>
              change({
                type: e.target.value,
                query,
                start: 0,
                incomplete,
                dossiers: isEntityKind(e.target.value) || (!e.target.value && dossiers)
              })
            }
          >
            <option value="">全部类型</option>
            {[...new Set([...types, ...(type ? [type] : [])])].map((t) => (
              <option key={t} value={t}>
                {names[t] || t}
              </option>
            ))}
          </select>
        </div>
        {dossiers && (
          <div className="dwFileFilters" aria-label="档案分类">
            {kinds
              .filter((k) => types.includes(k))
              .map((k) => (
                <button
                  key={k}
                  aria-pressed={type === k}
                  onClick={() => change({ ...search, type: k === type ? '' : k, start: 0 })}
                >
                  {templates[k].title}
                </button>
              ))}
            {(incomplete || !!result?.incomplete) && (
              <button
                aria-pressed={incomplete}
                className="dwIncomplete"
                title="只看尚未建档或有基础字段待定的对象"
                onClick={() => change({ ...search, start: 0, incomplete: !incomplete })}
              >
                待完善{result && ' · ' + result.incomplete}
              </button>
            )}
            {result?.total != null && <small>{result.total} 份</small>}
          </div>
        )}
        {!query && !type && data.panels.some((p) => p.placement === 'catalog' && p.rows?.length) && (
          <select className="dwTopics" aria-label="资料专题" value="" onChange={(e) => go(e.target.value)}>
            <option value="" disabled>
              按专题浏览资料
            </option>
            {data.panels
              .filter((p) => p.placement === 'catalog' && p.rows?.length)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} · {p.rows.length}
                </option>
              ))}
          </select>
        )}
        {result?.results && (
          <>
            {dossiers ? (
              <DossierGrid entries={result.results} {...{ head, action, open }} />
            ) : (
              list(result.results)
            )}
            {!result.results.length && (
              <p>
                {dossiers && incomplete
                  ? '当前范围没有待完善档案。'
                  : dossiers && !query && !type
                    ? '还没有档案。可新建一份，或在对话中请 Agent 整理设定。'
                    : '暂无匹配资料'}
              </p>
            )}
            {!result.results.length && dossiers && query && (
              <button onClick={() => change({ query, type: '', start: 0, dossiers: false })}>
                在全部资料中搜索 ↗
              </button>
            )}
            <div className="line">
              {start > 0 && <button onClick={() => change({ ...search, start: start - 20 })}>上一页</button>}
              {result.nextOffset !== null && (
                <button onClick={() => change({ ...search, start: result.nextOffset })}>下一页</button>
              )}
            </div>
          </>
        )}
      </>
    )
  if (!result?.node)
    return (
      <>
        {form}
        <small>{result === false ? '资料已变更或不再可用' : '正在读取…'}</small>
      </>
    )
  const { node: n, related, total } = result
  const key = n.ref.slice(n.type.length + 1)
  const actor =
    n.type === 'character'
      ? mind({ ...head, world: head.project.world, branch: head.project.branch }, key, at)
      : null
  const passages = head.project.passages
  const text = passages.findIndex((p) => p.id === key)
  const contributions = related.filter((r) => !['event', 'memory', 'trust'].includes(r.type))
  return (
    <>
      {form}
      {isEntityKind(n.type) ? (
        <Dossier node={n} {...{ head, action, ask, open, go, edit, inspect, memory, time }} />
      ) : (
        <div className="dwScene">
          <small>
            {names[n.type] || n.type} · T{head.through}
          </small>
          <h2>{n.title}</h2>
          <ReferenceButton ask={ask} label={names[n.type] || '资料'} title={n.title} refs={[n.ref]} />
          {n.summary && n.type !== 'gap' && <p>{n.summary}</p>}
          {n.type === 'gap' && (
            <div className="dwContrast">
              <button onClick={() => showEvent(n.data.source)}>
                <small>{name(n.data.actor)}以为</small>
                <strong>{String(n.data.belief)}</strong>查看认知来源 ↗
              </button>
              <button onClick={() => showEvent(n.data.basis)}>
                <small>世界事实</small>
                <strong>{String(n.data.truth)}</strong>查看事实依据 ↗
              </button>
              <button onClick={() => go('people', n.data.actor)}>查看{name(n.data.actor)}的视角 ↗</button>
            </div>
          )}
          {n.type === 'event' && <button onClick={() => showEvent(key)}>在时间线查看</button>}
          {n.type === 'passage' && text >= 0 && <button onClick={() => openPassage(text)}>查看原文</button>}
        </div>
      )}
      {actor && (
        <>
          <h3>人物所知{at !== head.through && ' · T' + at}</h3>
          {Object.entries(actor.beliefs).map(([k, v]) => (
            <div className="dwFlex" key={k}>
              <span>{k}</span>
              <strong>{String(v)}</strong>
            </div>
          ))}
          <Attitudes actor={actor} name={name} />
          {actor.trust.map((t) => (
            <button className="dwTrust" key={t.person} onClick={() => open('character:' + t.person)}>
              <span>
                对{name(t.person)}的信任 {t.score}
              </span>
              <span>
                <i
                  style={{
                    width: Math.abs(t.score) / 2 + '%',
                    left: 50 + Math.min(t.score, 0) / 2 + '%',
                    background: t.score < 0 ? 'var(--danger)' : 'var(--mark)'
                  }}
                />
              </span>
            </button>
          ))}
          {actor.memories.slice(-4).map((m, i) => (
            <blockquote key={i}>
              {m.note}
              <small>
                T{m.at} · {m.via}
              </small>
            </blockquote>
          ))}
          {!actor.memories.length && !Object.keys(actor.beliefs).length && <small>暂无已送达的消息</small>}
        </>
      )}
      {contributions.length > 0 && (
        <>
          <h3>关联资料{at !== head.through && ' · T' + at}</h3>
          {list(contributions)}
        </>
      )}
      {related.length > contributions.length && (
        <>
          <h3>事件与依据{at !== head.through && ' · T' + at}</h3>
          {list(related.filter((r) => !contributions.includes(r)).reverse())}
        </>
      )}
      <div className="line">
        {offset > 0 && <button onClick={() => page(offset - 40)}>上一页</button>}
        {total > offset + 40 && <button onClick={() => page(offset + 40)}>更多关联</button>}
      </div>
      <details>
        <summary>原始资料</summary>
        <pre>{JSON.stringify(n.data, null, 2)}</pre>
      </details>
    </>
  )
}
