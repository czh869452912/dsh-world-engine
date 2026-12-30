import React, { useLayoutEffect, useRef, useState } from 'react'
import { projectTransfer } from './projectFile.js'

const sizeOf = (bytes) =>
  bytes < 1048576 ? Math.max(1, Math.round(bytes / 1024)) + ' KiB' : (bytes / 1048576).toFixed(1) + ' MiB'

export function FileMark({ exporting = false }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 10V3h10l5 5v13H4v-3M14 3v5h5" />
      <path d={exporting ? 'M13 14H1m4-4-4 4 4 4' : 'M1 14h12m-4-4 4 4-4 4'} />
    </svg>
  )
}

export function Preview({ preview: p, title, rename, suggested }) {
  const contents = [
    p.entities && p.entities + ' 个实体',
    p.beats && p.beats + ' 个剧情节点',
    p.works && p.works + ' 部作品',
    p.passages && p.passages + ' 段主稿'
  ].filter(Boolean)
  const entries = [
    ['世界线', p.lines],
    ['已采纳版本', p.accepted],
    ['本地素材', p.media],
    ['草稿步骤', p.steps],
    ['待审', p.pending],
    ['已退回', p.rejected]
  ]
  return (
    <>
      <div className="dwPackageInfo">
        <strong>{p.world}</strong>
        <div>
          {p.branch} · {p.revision ? '正史 v' + p.revision : '首稿尚未采纳'}
        </div>
        {!!contents.length && <div>当前线　{contents.join(' · ')}</div>}
        <small>{new Date(p.exportedAt).toLocaleString('zh-CN')} 导出</small>
        <dl>
          {entries.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {!!p.pending && <p>确认后，副本中的待审稿可在本会话继续审阅。原会话与原稿保持不变。</p>}
        {p.sources?.length > 0 && (
          <details>
            <summary>原著核验 · {p.sources.length}{p.moreSources ? '+' : ''} 个版本</summary>
            <p>请在本机登记当前原著和历史版本。恢复时会核对原始文件字节，工程包不含原著文件。</p>
            {p.sources.map(({ source, version }) => (
              <p key={source + version}>
                {source}<br />
                <code style={{ overflowWrap: 'anywhere' }}>{version}</code>
              </p>
            ))}
            {p.moreSources && <p>仅列前 64 个版本，导入时仍会核对全部历史验收条件。</p>}
          </details>
        )}
      </div>
      <label>
        书架名称
        <input maxLength={200} value={title} onChange={(e) => rename(e.target.value)} />
      </label>
      <small>
        {suggested !== p.title ? '已为同名工程建议新名称。' : '将创建独立副本。'}
        书架名称不影响原文。
      </small>
      {p.settings && <p>视角设置会一起导入。自动跟随默认暂停，可在「创作设置」核对后启用。</p>}
    </>
  )
}

export function ProjectFile({ data, send, run, close }) {
  const dialog = useRef(null)
  const input = useRef(null)
  const transfer = useRef(null)
  const [progress, update] = useState(0)
  const [busy, setBusy] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, fail] = useState('')
  const [result, show] = useState()
  const [title, rename] = useState('')
  const exporting = !!data
  const version = data?.directory ?? data?.head
  const label = exporting ? '导出工程' : '导入工程'
  useLayoutEffect(() => {
    const el = dialog.current
    el.showModal()
    return () => {
      transfer.current?.cancel()
      el.close()
    }
  }, [])
  const process = async (file) => {
    if (busy || saving || (!exporting && !file)) return
    transfer.current?.cancel()
    const handle = projectTransfer(send, update)
    transfer.current = handle
    fail('')
    show()
    update(0)
    setBusy(true)
    try {
      if (exporting) show(await handle.download(data.book, version.request))
      else {
        const received = await handle.upload(file)
        rename(received.title)
        show(received)
      }
    } catch (e) {
      handle.cancel()
      fail(e.message)
    } finally {
      setBusy(false)
    }
  }
  const confirm = async () => {
    if (!title.trim() || saving || busy || !result?.preview) return
    setSaving(true)
    // The server consumes the preview on confirmation, including on rollback.
    transfer.current = null
    const ok = await run({ op: 'projectImport', title: title.trim(), token: result.token }, fail)
    if (!ok) {
      show()
      setSaving(false)
    }
  }
  return (
    <dialog
      ref={dialog}
      className="dwIndex dwProjectFile"
      aria-label={label}
      onCancel={(e) => (saving ? e.preventDefault() : close())}
      onClick={(e) => {
        if (e.target === dialog.current && !saving) close()
      }}
    >
      <div>
        <header>
          <strong>{label}</strong>
          <small>.dshworld</small>
          <button disabled={saving} onClick={close}>
            关闭
          </button>
        </header>
        {exporting ? (
          <>
            <div className="dwPackageInfo">
              <strong>{data.shelfName ?? data.directory?.world ?? data.head.project.world}</strong>
              <div>
                {data.directory?.branch ?? data.head.project.branch} ·{' '}
                {version.base < 0 ? '首稿' : '正史 v' + (version.base + 1)}
              </div>
            </div>
            <p>
              打包全部 {Math.max(1, data.lines.length)}{' '}
              条世界线，包含设定与关系、剧本、手稿、其他作品、历史版本、已保存的草稿、审阅记录和本地素材。
            </p>
            <p>
              工程包包含未公开剧情和退回的稿件，请妥善保管。外部素材只保留引用，聊天记录、密钥和写稿授权会留在本机。
            </p>
            <small>换机后，在新会话的「选择世界」中点「导入工程」。</small>
          </>
        ) : (
          <>
            <input
              hidden
              ref={input}
              type="file"
              accept=".dshworld"
              aria-label="工程包文件"
              onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (file) process(file)
              }}
            />
            {result?.preview ? (
              <Preview {...{ title, rename }} preview={result.preview} suggested={result.title} />
            ) : (
              !busy && (
                <>
                  <button
                    className="dwPickFile"
                    onClick={() => input.current.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault()
                      if (e.dataTransfer.files.length === 1) process(e.dataTransfer.files[0])
                      else fail('请一次选择一个工程包')
                    }}
                  >
                    <FileMark />
                    <b>选择工程包</b>
                    <small>或拖入 .dshworld 文件，最大 128 MiB</small>
                  </button>
                  <p>先预览工程内容，确认后在此会话打开副本。只导入你信任的文件。</p>
                </>
              )
            )}
          </>
        )}
        {busy && (
          <div role="status">
            {exporting ? '正在打包并下载工程…' : '正在读取工程目录…'}
            <progress max="1" value={progress || undefined} aria-label="工程包传输进度" />
          </div>
        )}
        {error && <p role="alert">{error}</p>}
        {result?.filename && (
          <p role="status">
            已请求下载 {result.filename} · {sizeOf(result.size)}
          </p>
        )}
        {exporting ? (
          <footer>
            <button className="primary" disabled={busy} onClick={() => process()}>
              <FileMark exporting />
              {result ? '再次下载' : '下载工程包'}
            </button>
          </footer>
        ) : (
          result?.preview && (
            <footer>
              <button disabled={saving} onClick={() => input.current.click()}>
                重选文件
              </button>
              <button className="primary" disabled={saving || !title.trim()} onClick={confirm}>
                {saving ? '正在校验并导入…' : '导入并打开'}
              </button>
            </footer>
          )
        )}
      </div>
    </dialog>
  )
}
