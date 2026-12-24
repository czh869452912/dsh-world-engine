import React, { useState } from 'react'

function Prompt({ item }) {
  const p = item.provenance
  return (
    <>
      {item.input && (
        <div className="dwProof">
          <strong>{item.input.format}</strong>
          {item.input.lines.map((s, i) => (
            <p key={i}>{s}</p>
          ))}
        </div>
      )}
      {item.gaps.map((s, i) => (
        <p className="dwMissing" key={i}>
          {s}
        </p>
      ))}
      <details>
        <summary>取材与版本</summary>
        <small>
          {item.adapter} · {p.module} v{p.moduleVersion}
        </small>
        {p.reference && (
          <small>
            参考　{p.reference.mediaId} · v{p.reference.revision}
          </small>
        )}
        {p.claims.map((c, i) => (
          <div key={i}>
            <small>{[c.beat, c.step, c.facet].join(' / ')}</small>“{c.quote}”
          </div>
        ))}
        <pre>{JSON.stringify(p, null, 2)}</pre>
      </details>
    </>
  )
}

export function LocalSamples({ w, u, head, action, expanded }) {
  const [position, select] = useState(1)
  const [asset, choose] = useState('')
  const [simulation, write] = useState('')
  const [preview, show] = useState(null)
  const [saved, list] = useState()
  const [busy, lock] = useState(false)
  const [record, mark] = useState('')
  const references = new Map()
  for (const a of head.project.assets) {
    if (!a.mediaId) continue
    if ((a.revision ?? 1) > (references.get(a.mediaId)?.revision ?? 0))
      references.set(a.mediaId, { name: a.name, revision: a.revision ?? 1 })
  }
  const total = u.result?.pages?.length ?? u.result?.blocks?.length ?? 0
  const label = (row) =>
    u.result?.blocks?.[row - 1]?.shot?.id ??
    '第 ' + row + (w.prose ? ' 段' : w.module === 'comic' ? ' 格' : ' 行')
  const target = {
    request: head.request,
    work: w.id,
    unit: u.id,
    row: position,
    ...(asset && { reference: asset })
  }
  async function load(offset = 0) {
    const result = await action({ op: 'samples', work: w.id, unit: u.id, offset })
    if (result) list({ ...result, offset })
  }
  async function run(kind) {
    lock(true)
    mark('')
    try {
      if (kind === 'preview') show(await action({ op: 'previewSample', target }))
      else {
        const result = await action({
          op: 'saveSample',
          target,
          token: preview.token,
          ...(simulation.trim() && !preview.gaps.length && { simulation: simulation.trim() })
        })
        if (result) {
          mark(result.id)
          write('')
          await load()
        }
      }
    } finally {
      lock(false)
    }
  }
  function reset() {
    show(null)
    mark('')
    write('')
  }
  return (
    <details
      className="dwGrant dwSamples"
      open={expanded}
      onToggle={(e) => {
        if (e.currentTarget.open) load()
      }}
    >
      <summary>离线制作试样</summary>
      <small>只取此处有成稿引文的片段。试样保存在本机，须人工复核，不发送、不发布。</small>
      {total > 0 && !u.result.draft && (
        <>
          <label>
            成稿位置
            <select
              disabled={busy}
              value={position}
              onChange={(e) => {
                select(Number(e.target.value))
                reset()
              }}
            >
              {Array.from({ length: total }, (_, i) => (
                <option key={i} value={i + 1}>
                  {label(i + 1)}
                </option>
              ))}
            </select>
          </label>
          {!!references.size && (
            <label>
              参考素材　仅记录所选最新版本
              <select
                disabled={busy}
                value={asset}
                onChange={(e) => {
                  choose(e.target.value)
                  reset()
                }}
              >
                <option value="">无</option>
                {Array.from(references, ([key, item]) => (
                  <option value={key} key={key}>
                    {item.name} · v{item.revision}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button disabled={busy} onClick={() => run('preview')}>
            预览本地提示词
          </button>
          {preview && (
            <>
              <Prompt item={preview} />
              {!preview.gaps.length && (
                <label>
                  模拟结果说明（可选）
                  <textarea
                    value={simulation}
                    maxLength={2000}
                    disabled={busy}
                    onChange={(e) => {
                      mark('')
                      write(e.target.value)
                    }}
                  />
                </label>
              )}
              <button disabled={busy} onClick={() => run('save')}>
                {preview.gaps.length ? '记录缺项' : '保存待审试样'}
              </button>
              {record && <small role="status">已保留本地记录，读者进度不变。</small>}
            </>
          )}
        </>
      )}
      {saved?.rows.map((r) => (
        <details key={r.id}>
          <summary>
            待复核 · v{r.provenance.base} · {r.provenance.shot ?? label(r.provenance.target.row)}
            {r.changes.length ? ' · 有变更' : ''}
          </summary>
          {!!r.changes.length && <p className="dwMissing">{r.changes.join('、')}有变动</p>}
          <Prompt item={r} />
          {r.simulation && <p>模拟结果　{r.simulation}</p>}
        </details>
      ))}
      {!!saved?.offset && <button onClick={() => load(saved.offset - 10)}>较新记录</button>}
      {!!saved?.nextOffset && <button onClick={() => load(saved.nextOffset)}>较早记录</button>}
    </details>
  )
}
