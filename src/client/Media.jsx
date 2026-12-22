import React, { useEffect, useRef, useState } from 'react'
import { acceptMedia, localUri, mediaLimit, mediaMime, mediaTypes, attachments } from '../project/media.ts'
import { assetId } from '../project/model.ts'

const labels = { image: '设定图', audio: '音频', video: '视频', model3d: '三维模型', other: '其他' }
const local = (asset) => asset && localUri.test(asset.uri)
export function useMedia(asset, request, action) {
  const [result, set] = useState()
  const key = local(asset) && asset.key
  useEffect(() => {
    if (!key || !request) {
      set(undefined)
      return
    }
    let active = true,
      url
    action({ op: 'previewMedia', request, asset: key })
      .then((file) => {
        if (!active) return
        if (!file || mediaTypes[file.mime] !== asset.kind) return set({ request, key, error: true })
        const bytes = Uint8Array.fromBase64
          ? Uint8Array.fromBase64(file.data)
          : Uint8Array.from(atob(file.data), (s) => s.charCodeAt(0))
        url = URL.createObjectURL(new Blob([bytes], { type: file.mime }))
        set({ request, key, url })
      })
      .catch(() => {
        if (active) set({ request, key, error: true })
      })
    return () => {
      active = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [key, request, asset?.kind])
  return result && result.request === request && result.key === key ? result : {}
}

function Player({ asset, request, action }) {
  const { url, error } = useMedia(asset, request, action)
  const [broken, fail] = useState(false)
  const props = { src: url, onError: () => fail(true), 'aria-label': asset.name }
  if (!local(asset)) return <small>外部引用 · 不自动访问　{asset.uri}</small>
  if (error || broken) return <small role="alert">预览不可用，请核对文件或浏览器支持的编码。</small>
  if (!url) return <small>读取本地素材…</small>
  if (asset.kind === 'image') return <img {...props} alt={asset.name} />
  if (asset.kind === 'audio') return <audio {...props} controls preload="metadata" />
  if (asset.kind === 'video') return <video {...props} controls preload="metadata" playsInline />
  return null
}

function encode(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = () => reject(Error('无法读取该文件'))
    reader.readAsDataURL(file)
  })
}
function MediaForm({ node, head, items, action, inspect, close }) {
  const [file, choose] = useState()
  const [mediaId, version] = useState('')
  const [target, role] = useState('')
  const [credit, source] = useState('')
  const [busy, lock] = useState(false)
  const [error, warn] = useState('')
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])
  const select = (file) => {
    warn('')
    choose(null)
    version('')
    if (!file) return
    if (!file.size || file.size > mediaLimit) return warn('请选择非空且不超过 8 MiB 的文件。')
    const mime = mediaMime(file)
    if (!mime) return warn('不支持此格式，请核对文件类型。')
    choose(file)
    role(labels[mediaTypes[mime]])
  }
  const mime = file && mediaMime(file)
  const prior = [
    ...new Map(
      items
        .filter((a) => a.mediaId && a.kind === mediaTypes[mime])
        .reverse()
        .map((a) => [a.mediaId, a.name])
    ).entries()
  ]
  const save = async (e) => {
    e.preventDefault()
    if (busy || !file || !target.trim() || !credit.trim()) return
    lock(true)
    warn('')
    try {
      const data = await encode(file)
      if (!mounted.current) return
      const result = await action({
        op: 'importMedia',
        source: head.request,
        ref: node.ref,
        target,
        credit,
        ...(mediaId && { mediaId }),
        name: file.name.slice(0, 200),
        mime,
        data
      })
      if (!mounted.current) return
      if (result?.request) {
        close()
        await inspect(result.request)
      } else warn('未能导入，请核对文件与当前版本。')
    } catch (error) {
      if (mounted.current) warn(String(error))
    } finally {
      if (mounted.current) lock(false)
    }
  }
  return (
    <form onSubmit={save} className="dwMediaForm">
      <b>从本机导入</b>
      <small>PNG、JPEG、WebP、MP3、WAV、OGG、MP4 或 WebM，每个文件最多 8 MiB。</small>
      <input
        aria-label="本机素材文件"
        type="file"
        accept={acceptMedia}
        onChange={(e) => select(e.target.files?.[0])}
        disabled={busy}
      />
      {!!prior.length && (
        <select aria-label="素材版本" value={mediaId} onChange={(e) => version(e.target.value)}>
          <option value="">作为新素材</option>
          {prior.map(([id, name]) => (
            <option key={id} value={id}>
              追加版本 · {name}
            </option>
          ))}
        </select>
      )}
      <label>
        用途
        <input value={target} required maxLength={200} onChange={(e) => role(e.target.value)} />
      </label>
      <label>
        来源或署名
        <input
          placeholder="例如 作者自绘"
          value={credit}
          required
          maxLength={200}
          onChange={(e) => source(e.target.value)}
        />
      </label>
      <small>文件会保存在本地书库，退回后也可在历史稿查看。采纳后才会出现在正史档案。</small>
      {error && <small role="alert">{error}</small>}
      <div className="line">
        <button type="button" onClick={close} disabled={busy}>
          取消
        </button>
        <button className="primary" disabled={busy || !file || !credit.trim() || !target.trim()}>
          {busy ? '导入中…' : '导入并送审'}
        </button>
      </div>
    </form>
  )
}

export function MediaShelf({ head, node, action, inspect, open, registered, memory }) {
  const [adding, add] = useState(false)
  const [selected, select] = useState(memory.media ?? '')
  useEffect(() => {
    memory.media = selected
  }, [memory, selected])
  const items = attachments(head.project.assets, node.ref)
  const asset = items.find((v) => v.key === selected)
  return (
    <div className="dwMediaShelf">
      <div className="dwFlex">
        <b>参考素材</b>
        {registered && !adding && <button onClick={() => add(true)}>＋ 导入素材</button>}
      </div>
      <div className="dwMediaSlots">
        {['image', 'audio', 'video'].map((kind) => {
          const group = items.filter((v) => v.kind === kind)
          return (
            <button
              key={kind}
              disabled={!group.length}
              onClick={() => select(group[0].key)}
              aria-pressed={asset?.kind === kind}
            >
              <svg
                viewBox="0 0 24 24"
                width="19"
                height="19"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path
                  d={
                    kind === 'audio'
                      ? 'M2 10V14M6 6V18M10 3V21M14 6V17M18 8V16M22 10V14'
                      : kind === 'video'
                        ? 'M2 5H22V19H2ZM10 9L15 12 10 15Z'
                        : 'M2 3H22V21H2ZM2 17L9 10 14 15 18 11 22 15M15 7h3'
                  }
                />
              </svg>
              <span>{labels[kind]}</span>
              <strong>{group.length}</strong>
            </button>
          )
        })}
      </div>
      {!registered && <small>补建并采纳档案后可以导入素材。</small>}
      {!!items.length && (
        <select aria-label="参考素材与版本" value={asset?.key ?? ''} onChange={(e) => select(e.target.value)}>
          <option value="">选择素材与版本 · {items.length}</option>
          {items.map((a) => (
            <option key={a.key} value={a.key}>
              {a.target} · {a.name} / v{a.revision ?? 1}
            </option>
          ))}
        </select>
      )}
      {asset && (
        <div className="dwMediaView">
          <Player key={head.request + '/' + asset.key} asset={asset} request={head.request} action={action} />
          <div className="dwFlex">
            <small>{asset.credit || '未登记来源'}</small>
            <button data-return-key={'media:' + asset.key} onClick={() => open('asset:' + asset.key)}>
              素材资料 ↗
            </button>
          </div>
        </div>
      )}
      {adding && <MediaForm {...{ node, head, items, action, inspect }} close={() => add(false)} />}
    </div>
  )
}

export function MediaReview({ proposal, action }) {
  const old = new Map(proposal.baseline?.project.assets.map((v, i) => [assetId(v, i), v]))
  return proposal.project.assets.flatMap((v, i) => {
    const key = assetId(v, i)
    if (!local(v) || old.get(key)?.uri === v.uri) return []
    return [
      <div className="dwMediaView" key={proposal.request + '/' + key}>
        <b>
          {v.target} · {v.name} / v{v.revision ?? 1}
        </b>
        <Player asset={{ ...v, key }} request={proposal.request} action={action} />
        <small>来源　{v.credit}</small>
      </div>
    ]
  })
}
