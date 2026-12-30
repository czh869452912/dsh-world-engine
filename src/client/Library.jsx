import React, { useEffect, useState } from 'react'
import { Masthead } from './Observatory.jsx'
import { FileMark, ProjectFile } from './ProjectFile.jsx'
import { Mandate } from './Mandate.jsx'
import { Versions } from './Versions.jsx'
import { ProjectSync } from './Sync.jsx'

const starts = [
  [false, '空白世界', '用自己的故事开篇'],
  [true, '港口', '灯塔、密信和一场封港风波'],
  ['campus', '文化祭', '从一张纸条开始的误会'],
  ['tide', '渡船会', '跟随渡船会的航程与消息'],
  ['pact', '雾港同盟', '观察势力之间的谈判与选择']
]

export function SourceGuide({ send }) {
  const [sources, set] = useState(null)
  const [retry, read] = useState(0)
  useEffect(() => {
    let active = true
    set(null)
    send({ op: 'sources' })
      .then((result) => {
        if (active) set(result?.sources ?? false)
      })
      .catch(() => {
        if (active) set(false)
      })
    return () => {
      active = false
    }
  }, [retry])
  return (
    <div className="dwSourceGuide">
      <small>
        在对话里用 @ 选择原文供 Agent 阅读。程序逐字核验还需要在启动时用 DSH_WORLD_SOURCES 登记原著。
      </small>
      {sources === null ? (
        <small role="status">读取已登记的原著…</small>
      ) : (
        <>
          <div className="dwFlex">
            <b>{!sources ? '未能读取原著目录' : !sources.length ? '尚无已登记的原著' : '可核验的原著'}</b>
            <button onClick={() => read((n) => n + 1)}>刷新来源</button>
          </div>
          {sources &&
            sources.map(({ source, version, lines }) => (
              <small key={source} title={version}>
                {source} · {version ? lines + ' 行 · ' + version.slice(7, 19) : '无法读取，请检查文件'}
              </small>
            ))}
        </>
      )}
    </div>
  )
}

export function Library({ library, mode, run, send, writingMode, mandate, fail, resourceStamp }) {
  const [importing, open] = useState(false)
  const [syncing, sync] = useState(false)
  const [versions, branches] = useState(false)
  const [name, rename] = useState('')
  const [choice, choose] = useState(0)
  const [query, find] = useState('')
  const [busy, setBusy] = useState(false)
  const [sample, label, hint] = starts[choice]
  const select = async (action) => {
    if (busy) return
    setBusy(true)
    try {
      await run(action)
    } finally {
      setBusy(false)
    }
  }
  const books = library.filter((v) =>
    (v.world + ' ' + v.branch).toLowerCase().includes(query.trim().toLowerCase())
  )
  return (
    <div className="dwBody dwLibrary">
      <Masthead title="开始创作" mode={mode}>
        <button className="dwImportButton" onClick={() => open(true)} disabled={busy} aria-haspopup="dialog">
          <FileMark />
          导入工程
        </button>
      </Masthead>
      {importing && <ProjectFile {...{ send, run }} close={() => open(false)} />}
      <button className="dwImportButton" disabled={busy} aria-haspopup="dialog" onClick={() => sync(true)}>订阅工程</button>
      {syncing && <ProjectSync {...{ send, run }} close={() => sync(false)} />}
      <div className="dwWelcome">
        {writingMode === 'analysis' ? (
          <>
            <h3>选一段原著，说明想查到哪一步</h3>
            <blockquote>比较前两章的钟声证词。逐字核对引文，列出两种解释。最多两轮，只留草稿。</blockquote>
            <SourceGuide key={resourceStamp} send={send} />
            <small>也可以只讨论。可先限定写入与送审范围，持续工作和轮数由宿主控制。</small>
          </>
        ) : (
          <>
            <h3>有想法，直接在对话里说</h3>
            <p>描述人物、背景或一个场景。写好后，从对话打开审阅，核对改动再采纳。</p>
            <blockquote>写《末班车》第一章。司机在空车上捡到一张明天的车票，先别揭晓它的来历。</blockquote>
          </>
        )}
      </div>
      <Mandate
        value={mandate}
        base={0}
        fail={fail}
        action={send}
        refresh={() => run({ op: 'state' }, fail)}
      />
      {!!library.length && (
        <div className="dwShelf">
          <h3>继续已有作品</h3>
          <small>选定后，这次会话将一直属于该作品。换书时请新建会话。</small>
          {library.length > 4 && (
            <input
              type="search"
              aria-label="查找作品或世界线"
              placeholder="查找作品或世界线"
              value={query}
              onChange={(e) => find(e.target.value)}
            />
          )}
          {books.map((b) => (
            <button disabled={busy} key={b.book} onClick={() => select({ op: 'bind', book: b.book })}>
              <strong>{b.world}</strong>
              <small>{b.branch}</small>
            </button>
          ))}
          {!books.length && <p>没有找到匹配的作品</p>}
        </div>
      )}
      <button className="dwImportButton" disabled={busy} aria-haspopup="dialog" onClick={()=>branches(true)}>打开工作分支</button>
      {versions && <Versions {...{send,run}} close={()=>branches(false)} />}
      <details className="dwManualStart">
        <summary>手动创建世界或从样例开始</summary>
        <form
          className="dwStart"
          onSubmit={(e) => {
            e.preventDefault()
            if (name.trim()) select({ op: 'create', name: name.trim(), sample })
          }}
        >
          <div>
            <input
              aria-label="世界名称"
              placeholder="书名或世界名称"
              maxLength={200}
              value={name}
              onChange={(e) => rename(e.target.value)}
            />
            <select aria-label="创作起点" value={choice} onChange={(e) => choose(Number(e.target.value))}>
              {starts.map(([, title], i) => (
                <option key={title} value={i}>
                  {title}
                  {i ? '样例' : ''}
                </option>
              ))}
            </select>
          </div>
          <div>
            <small>{hint}</small>
            <button className="primary" disabled={busy || !name.trim()}>
              {sample ? '从' + label + '样例创建' : '创建空白世界'}
            </button>
          </div>
        </form>
      </details>
    </div>
  )
}
