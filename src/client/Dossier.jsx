import { ReferenceButton } from './ReferenceButton.jsx'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { attachments, localUri } from '../project/media.ts'
import { profileFor, templates, pendingFields } from '../project/dossier.ts'
import { isMembership, kindOf } from './clusters.js'
import { network } from '../knowledge/network.ts'
import { frame } from './network.js'
import { DossierArt } from './DossierArt.jsx'
import { MediaShelf, useMedia } from './Media.jsx'

const display = (v) => (typeof v === 'boolean' ? (v ? '是' : '否') : String(v))
const cover = (head, ref) =>
  attachments(head.project.assets, ref).find((a) => a.kind === 'image' && localUri.test(a.uri))

function Tile({ head, node, item, open, action }) {
  const el = useRef(null)
  const [visible, show] = useState(false)
  const image = cover(head, node.ref)
  useEffect(() => {
    if (!image) return
    const observer = new IntersectionObserver(([entry]) => show(entry.isIntersecting))
    observer.observe(el.current)
    return () => observer.disconnect()
  }, [image?.key])
  const { url } = useMedia(visible && image, head.request, action)
  const spec = templates[node.type]
  const info = profileFor(node.type, item?.profile)
  const missing = pendingFields(node.type, info).length
  const ambiguous = head.project.entities?.some(
    (e) => e.kind === node.type && e.name === node.title && e.kind + ':' + e.id !== node.ref
  )
  return (
    <button
      ref={el}
      className="dwItem dwFileTile"
      data-return-key={node.ref}
      aria-label={'查看' + spec.title + '档案 · ' + node.title + ' · ' + node.ref}
      onClick={() => open(node.ref)}
    >
      <DossierArt
        kind={node.type}
        id={node.ref.slice(node.type.length + 1)}
        name={node.title}
        gender={info.性别}
        image={url}
        label={image?.name}
        compact
      />
      <span className="dwFileData">
        <span className="dwFileName">
          <em>{spec.title}</em>
          <strong>{node.title}</strong>
        </span>
        <span className="dwFileBase">
          {item ? spec.core.map((k) => display(info[k])).join(' / ') : '来自世界记录 · 尚未建档'}
        </span>
        <span className="dwFileFoot">
          <span>{ambiguous && node.ref.slice(node.type.length + 1)}</span>
          {item && !!missing && <span>{missing} 项待定</span>}
          <span aria-hidden="true">↗</span>
        </span>
      </span>
    </button>
  )
}

export function DossierGrid({ head, entries, open, action }) {
  const index = useMemo(() => new Map(head.project.entities?.map((e) => [e.kind + ':' + e.id, e])), [head])
  return (
    <div className="dwFileGrid">
      {entries.map((node) => (
        <Tile key={node.ref} item={index.get(node.ref)} {...{ head, node, open, action }} />
      ))}
    </div>
  )
}

export function DossierFace({ head, item, action, registered = true, status, children }) {
  const { kind, id, name, aliases, profile, summary } = item
  const spec = templates[kind]
  const image = cover(head, kind + ':' + id)
  const { url } = useMedia(image, head.request, action)
  const fields = profileFor(kind, profile)
  const missing = pendingFields(kind, fields)
  const extras = Object.entries(fields).filter(([key]) => !spec.core.includes(key))
  return (
    <article className="dwFile" data-kind={kind} aria-label={name + ' · ' + spec.title + '档案'}>
      <div className="dwFileHero">
        <DossierArt kind={kind} id={id} name={name} gender={fields.性别} image={url} label={image?.name} />
        <div className="dwFileInfo">
          <div className="dwFileTag">
            <strong>{spec.title}档案</strong>
            <span>
              {status || (registered ? '正史 v' + (head.base + 1) : '尚未建档')}　/　T{head.through}
            </span>
          </div>
          <h2>{name}</h2>
          <details className="dwFileId">
            <summary>档案编号</summary>
            {kind}:{id}
          </details>
          {!!aliases?.length && <small>别名　{aliases.join('、')}</small>}
          <dl className="dwCoreFields">
            {spec.core.map((k) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd data-pending={missing.includes(k)}>{display(fields[k])}</dd>
              </div>
            ))}
          </dl>
          {summary && <p>{summary}</p>}
          {!registered && <small>由现有记录关联，尚无独立档案。</small>}
          {children && <div className="dwFileActions">{children}</div>}
        </div>
      </div>
      {!!extras.length && (
        <dl className="dwFileExtra">
          {extras.map(([key, value]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{display(value)}</dd>
            </div>
          ))}
        </dl>
      )}
    </article>
  )
}

function Contacts({ head, node, open, go, memory }) {
  const map = useMemo(() => frame(network(head, false), head.through, false), [head])
  return (
    <ContactList
      key={node.ref}
      map={map}
      root={node.ref}
      memory={memory}
      open={open}
      jump={(edge) => go('network', node.ref, { canon: true, edge })}
    />
  )
}

const previewKeys = {
  object: ['用途', '使用限制', '限制', '状态', '代价'],
  location: ['方位', '进入条件'],
  lore: ['范围', '内容', '例外'],
  thread: ['核心问题', '阶段'],
  character: ['身份', '目标'],
  faction: ['性质', '目标']
}
export function ContactList({ map, root, open, jump, memory }) {
  const [type, choose] = useState(memory?.contacts?.type ?? '')
  const [query, search] = useState(memory?.contacts?.query ?? '')
  const [count, show] = useState(memory?.contacts?.count ?? 6)
  useEffect(() => {
    if (memory) memory.contacts = { type, query, count }
  }, [memory, type, query, count])
  const entries = useMemo(
    () =>
      [...map.edges.values()]
        .filter((e) => !e.hint && (e.from === root || e.to === root))
        .sort((a, b) => Number(b.current.some(isMembership)) - Number(a.current.some(isMembership)))
        .map((e) => {
          const item = map.nodes.get(e.from === root ? e.to : e.from)
          const kind = kindOf(item.ref)
          const traits = previewKeys[kind].flatMap((key) => {
            const value = item.profile?.[key]
            return value == null || value === '待定' ? [] : [key + ' · ' + display(value)]
          })
          const relationship = e.current
            .map(
              (r) =>
                (isMembership(r)
                  ? r.from === root
                    ? '隶属 · '
                    : '下属 · '
                  : r.from === root
                    ? '→ '
                    : '← ') +
                r.label +
                (r.verify ? ' · 待核对' : '')
            )
            .join(' / ')
          return { key: e.key, kind, item, traits, relationship }
        }),
    [map, root]
  )
  if (!entries.length) return null
  const many = entries.length > 6
  const totals = new Map()
  for (const { kind } of entries) totals.set(kind, (totals.get(kind) ?? 0) + 1)
  const needle = many ? query.trim().toLowerCase() : ''
  const active = many && totals.has(type) ? type : ''
  const filtered = entries.filter(
    ({ kind, item, traits, relationship }) =>
      (!active || kind === active) &&
      (!needle ||
        [item.name, item.ref, ...(item.aliases ?? []), relationship, ...traits].some((s) =>
          s.toLowerCase().includes(needle)
        ))
  )
  return (
    <div className="dwContactList">
      <h3>
        当前联系　<small>{entries.length}</small>
      </h3>
      {many && (
        <>
          <div className="dwFileFilters" role="group" aria-label="联系类型">
            {[['', entries.length], ...totals].map(([kind, n]) => (
              <button
                key={kind}
                aria-pressed={active === kind}
                onClick={() => {
                  choose(kind)
                  show(6)
                }}
              >
                {kind ? templates[kind].title : '全部'} {n}
              </button>
            ))}
          </div>
          <div className="dwContactSearch">
            <input
              type="search"
              aria-label="搜索当前联系"
              placeholder="名称、关系、用途或限制"
              value={query}
              onChange={(e) => {
                search(e.target.value)
                show(6)
              }}
            />
            <small role="status">{filtered.length} 项</small>
          </div>
        </>
      )}
      {filtered.slice(0, count).map(({ key, item, traits, relationship }) => (
        <div className="dwContact" key={key}>
          <button data-return-key={'contact:' + key} onClick={() => open(item.ref)}>
            <strong>{item.name}</strong>
            <small>{item.ref}</small>
          </button>
          <button data-return-key={'link:' + key} onClick={() => jump(key)}>
            {relationship} ↗
          </button>
          {!!traits.length && (
            <div className="dwContactTraits">
              {traits.map((t) => (
                <span key={t} title={t}>
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
      {many && (
        <div className="dwContactFoot">
          {count < filtered.length && (
            <button onClick={() => show(count + 12)}>再看 {Math.min(12, filtered.length - count)} 项</button>
          )}
          {count > 6 && <button onClick={() => show(6)}>收起列表</button>}
          <button onClick={() => jump()}>在图中查看 ↗</button>
        </div>
      )}
    </div>
  )
}

export function Dossier({ head, node, action, ask, open, go, edit, inspect, memory }) {
  const { type, ref } = node
  const stored = head.project.entities?.find((e) => e.kind + ':' + e.id === ref)
  const registered = !!stored
  const item = stored ?? {
    kind: type,
    name: node.title,
    id: ref.slice(type.length + 1),
    summary: node.summary
  }
  const party = registered || type === 'character' || type === 'faction'
  return (
    <>
      <DossierFace {...{ head, item, registered, action }}>
        <ReferenceButton
          ask={ask}
          primary
          label={templates[type].title + '档案'}
          title={item.name}
          refs={[ref]}
        />
        <button onClick={() => edit({ item, registered, head, fixed: true })}>
          {registered ? '编辑档案' : '补建档案'}
        </button>
        {party && (
          <button data-return-key="dossier-network" onClick={() => go('network', ref, { canon: true })}>
            {type === 'faction' ? '势力关系 ↗' : '关系图谱 ↗'}
          </button>
        )}
        {type === 'character' && (
          <button data-return-key="dossier-person" onClick={() => go('people', item.id)}>
            切换人物视角
          </button>
        )}
        {type === 'thread' && registered && (
          <button
            onClick={() =>
              go('threads', ref, {
                locked: true,
                threads: { query: '', scope: 'all', offset: 0, row: ref }
              })
            }
          >
            追踪暗线 ↗
          </button>
        )}
      </DossierFace>
      <div className="dwFileLinks">
        <MediaShelf {...{ head, node, action, open, inspect, registered, memory }} />
        {party && <Contacts {...{ head, node, open, go, memory }} />}
      </div>
    </>
  )
}
