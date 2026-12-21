import React, { useEffect, useMemo, useRef, useState } from 'react'
import { attachments, localUri } from '../project/media.ts'
import { profileFor, templates, pendingFields } from '../project/dossier.ts'
import { isMembership } from './clusters.js'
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
  return (
    <button
      ref={el}
      className="dwItem dwFileTile"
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
          <span>{node.ref.slice(node.type.length + 1)}</span>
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
          <div className="dwFileId">
            {kind}:{id}
          </div>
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

function Contacts({ head, node, open, go }) {
  const map = useMemo(() => frame(network(head, false), head.through, false), [head])
  const entries = [...map.edges.values()]
    .filter((e) => e.from === node.ref || e.to === node.ref)
    .sort((a, b) => Number(b.current.some(isMembership)) - Number(a.current.some(isMembership)))
  if (!entries.length) return null
  return (
    <div className="dwContactList">
      <h3>
        当前联系　<small>{entries.length}</small>
      </h3>
      {entries.slice(0, 6).map((e) => {
        const other = node.ref === e.from ? e.to : e.from
        return (
          <div className="dwContact" key={e.key}>
            <button onClick={() => open(other)}>
              <strong>{map.nodes.get(other).name}</strong>
              <small>{other}</small>
            </button>
            <button onClick={() => go('network', node.ref, { canon: true, edge: e.key })}>
              {e.current
                .map(
                  (r) =>
                    (isMembership(r)
                      ? r.from === node.ref
                        ? '隶属 · '
                        : '下属 · '
                      : r.from === node.ref
                        ? '→ '
                        : '← ') + r.label
                )
                .join(' / ')}{' '}
              ↗
            </button>
          </div>
        )
      })}
      {entries.length > 6 && (
        <button onClick={() => go('network', node.ref, { canon: true })}>查看其余联系 ↗</button>
      )}
    </div>
  )
}

export function Dossier({ head, node, action, open, go, edit, inspect }) {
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
        <button className="primary" onClick={() => edit({ item, registered, head, fixed: true })}>
          {registered ? '编辑档案' : '补建档案'}
        </button>
        {party && (
          <button onClick={() => go('network', ref, { canon: true })}>
            {type === 'faction' ? '势力关系 ↗' : '关系图谱 ↗'}
          </button>
        )}
        {type === 'character' && <button onClick={() => go('people')}>切换人物视角</button>}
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
        <MediaShelf {...{ head, node, action, open, inspect, registered }} />
        {party && <Contacts {...{ head, node, open, go }} />}
      </div>
    </>
  )
}
