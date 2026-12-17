import React, { useState, useEffect } from 'react'
import { Worldlines } from './Worldlines.jsx'
const options = { guided: '引导', preferred: '偏好', exploratory: '探索', locked: '锁定' }
const fresh = (at) => ({ key: crypto.randomUUID(), title: '', strength: 'guided', at })

export function useSketch({ active, book, line, version, projection, send, ask, back, save, stale }) {
  const source = version?.request
  const [nodes, write] = useState([]),
    [selected, select] = useState(''),
    [intent, brief] = useState(''),
    [link, connect] = useState(null)
  const [saved, store] = useState(null),
    [busy, wait] = useState(true),
    [error, fail] = useState(''),
    [sent, mark] = useState(false),
    [path, show] = useState(0)
  const node = nodes.find((n) => n.key === selected)
  const report = saved?.report
  const [frame, receive] = useState(null)
  const [cursor, seek] = useState(null)
  const replay = report && saved.replay
  const index = replay && cursor?.attempt === report.attempt ? cursor.index : -1
  const frameAt = replay?.frames[index]
  const progress = frameAt
    ? { ...frameAt, from: report.from, until: report.until }
    : active && !report && saved && frame?.task === saved.task
      ? frame.progress
      : null
  const moveTo = (index) => seek({ attempt: report.attempt, index })
  const events = projection?.events.filter((e) => e.status === 'success') ?? []
  const [past, remember] = useState([]),
    [future, redo] = useState([])
  const [loaded, load] = useState(null)
  useEffect(() => {
    if (!active || !source || source === loaded) return
    wait(true)
    fail('')
    show(0)
    mark(false)
    connect(null)
    boxSelect([])
    remember([])
    redo([])
    let live = true
    send({ op: 'sketchRead', book, source })
      .then(({ sketch }) => {
        if (!live) return
        const list = sketch?.plan.nodes ?? [fresh(version.time + 1)]
        load(source)
        store(sketch)
        write(list)
        select(list[0].key)
        brief(sketch?.plan.intent ?? '')
      })
      .catch((e) => {
        if (live) fail(String(e))
      })
      .finally(() => {
        if (live) wait(false)
      })
    return () => {
      live = false
    }
  }, [active, source])
  useEffect(() => {
    if (!active || !saved || (report && !report.attempt) || loaded !== source) return
    let live = true,
      timer,
      cursor = report?.attempt,
      failed = false
    async function poll() {
      let delay = report ? 1200 : sent ? 95 : 700
      try {
        const result = await send({ op: 'sketchWatch', book, source, task: saved.task, cursor })
        if (!live) return
        if (result.report) {
          show(0)
          seek(null)
          store({ ...saved, report: result.report, replay: result.replay })
          receive(null)
          fail('')
          return
        }
        if (report && !result.unchanged) {
          show(0)
          store({ ...saved, report: null, replay: null })
          mark(true)
        }
        if (result.failure) {
          receive(null)
          fail(result.failure)
          enable(true)
          failed = true
          cursor = result.cursor
        }
        if (result.progress) {
          cursor = result.cursor
          failed = false
          receive({ task: saved.task, progress: result.progress })
          fail('')
        }
        if (!report && cursor) delay = failed ? 700 : 95
      } catch (e) {
        if (live) fail(String(e))
        delay = 1500
      }
      if (live) timer = setTimeout(poll, delay)
    }
    poll()
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [active, saved, sent, source, loaded])
  const [box, boxSelect] = useState([])
  const subset = new Set(box.filter((k) => nodes.some((n) => n.key === k)))
  // Selecting a dependent event must not silently drop its trigger.
  for (const key of subset) {
    const parent = nodes.find((n) => n.key === key)?.parent
    if (parent) subset.add(parent)
  }
  function narrow() {
    const list = nodes.filter((n) => subset.has(n.key))
    if (!list.length) return
    dirty()
    connect(null)
    write(list)
    select(list[0].key)
  }
  function snapshot() {
    return { nodes, selected, intent, saved, path }
  }
  function restore(item) {
    boxSelect([])
    write(item.nodes)
    select(item.selected)
    brief(item.intent)
    store(item.saved)
    show(item.path)
    fail('')
    mark(false)
    connect(null)
  }
  function dirty() {
    boxSelect([])
    remember([...past.slice(-49), snapshot()])
    redo([])
    store(null)
    receive(null)
    fail('')
    mark(false)
    enable(false)
    show(0)
  }
  function change(part, key = selected) {
    dirty()
    write(nodes.map((n) => (n.key === key ? { ...n, ...part } : n)))
  }
  function pick(key, from = link) {
    if (from) {
      const start = nodes.find((n) => n.key === from),
        end = nodes.find((n) => n.key === key)
      connect(null)
      if (!start || start.at >= end.at) return fail('请从较早的锚点连向较晚的锚点。')
      change({ parent: from, after: undefined }, key)
    }
    select(key)
  }
  function add(at) {
    if (busy || nodes.length >= 16) return
    const next = fresh(Number.isInteger(at) ? at : Math.max(version.time, ...nodes.map((n) => n.at)) + 1)
    dirty()
    write([...nodes, next])
    select(next.key)
    connect(null)
  }
  function remove() {
    const rest = nodes
      .filter((n) => n !== node)
      .map((n) => (n.parent === selected ? { ...n, parent: undefined } : n))
    dirty()
    write(rest)
    select(rest[0]?.key)
    connect(null)
  }
  async function submit(deliver) {
    wait(true)
    fail('')
    connect(null)
    try {
      const entry = saved ?? (await send({ op: 'sketchCreate', book, plan: { source, intent, nodes } }))
      store(entry)
      if (deliver) {
        await ask(entry.plan.prompt)
        mark(true)
      }
    } catch (e) {
      fail(String(e))
    } finally {
      wait(false)
    }
  }
  const invalid =
    !nodes.length ||
    nodes.some(
      (n) =>
        !n.title.trim() ||
        n.at <= version.time ||
        !Number.isInteger(n.at) ||
        n.at > 999999 ||
        nodes.some((p) => p.key === n.parent && p.at >= n.at)
    )
  const status = report?.paths[path]
  const [retry, enable] = useState(false)
  useEffect(() => {
    if (!sent || report) return
    const timer = setTimeout(() => enable(true), 30000)
    return () => clearTimeout(timer)
  }, [sent, report])
  if (!active) return null
  const editAgain = () => {
    dirty()
    connect(null)
  }
  const retrying = sent && !report
  const controls = replay?.frames.length ? (
    frameAt ? (
      <div className="dwReplay">
        <div>
          <button aria-label="上一步" disabled={index === 0} onClick={() => moveTo(index - 1)}>
            ‹
          </button>
          <input
            type="range"
            min={0}
            max={replay.frames.length - 1}
            value={index}
            aria-label="推演回看时刻"
            aria-valuetext={'T' + frameAt.at}
            onChange={(e) => moveTo(Number(e.target.value))}
          />
          <button
            aria-label="下一步"
            disabled={index === replay.frames.length - 1}
            onClick={() => moveTo(index + 1)}
          >
            ›
          </button>
        </div>
        <button onClick={() => seek(null)}>返回推演结果</button>
      </div>
    ) : (
      <button onClick={() => moveTo(0)}>回看推演 · {replay.frames.length} 个时刻</button>
    )
  ) : null
  const inspector = (
    <div className="dwLineWork dwEditor">
      {progress ? (
        <div
          className="dwLive"
          data-mode={frameAt ? 'replay' : 'live'}
          data-tick={progress.at}
          aria-live="polite"
        >
          <small>
            {frameAt
              ? '回看　/　第 ' + (index + 1) + ' 步，共 ' + replay.frames.length + ' 步'
              : 'LIVE　/　世界线推演'}
          </small>
          <h3>
            {frameAt ? '回看至' : '已推演至'} T{progress.at}　<small>目标 T{progress.until}</small>
          </h3>
          {frameAt ? (
            controls
          ) : (
            <progress value={progress.at - progress.from} max={progress.until - progress.from} />
          )}
          <p>
            {progress.firstDifference === null
              ? '尚未出现分歧'
              : 'T' + progress.firstDifference + ' 首次分歧'}
          </p>
          {progress.paths.map((p, i) => (
            <section key={p.id}>
              <button aria-pressed={i === path} onClick={() => show(i)}>
                {p.id}　{p.totalEvents} 件事
              </button>
              {p.events.slice(-4).map((e) => (
                <p key={e.id}>
                  T{e.at}　{e.title}
                  {e.status !== 'success' ? ' · 未成功' : ''}
                </p>
              ))}
            </section>
          ))}
          {frameAt ? (
            <small>
              {replay.samples > replay.frames.length ? '长推演仅保留部分时刻。' : ''}回看不会再次运行 Agent。
            </small>
          ) : (
            <small>正在验证候选路径，完成后可另存。</small>
          )}
          {error && <p role="alert">{error}</p>}
        </div>
      ) : report ? (
        <>
          <div className="dwStation">
            <small>
              推演结果　/　候选 {path + 1} · {report.paths.length}
            </small>
            <strong>{status.id}</strong>
          </div>
          {controls}
          {report.repair && <small>候选路径仍有缺口。若 Agent 再次试演，此处会自动更新。</small>}
          <Worldlines report={report} save={save} onSelect={show} choice={path} />
          <button onClick={editAgain}>调整意图并重新推演</button>
        </>
      ) : (
        <>
          <div className="dwStation">
            <small>
              {line} · v{version.revision} · T{version.time}
            </small>
            <strong>{report ? '对照推演结果' : '设计未来事件'}</strong>
          </div>
          {node && (
            <fieldset disabled={busy}>
              <label>
                锚点事件
                <input
                  aria-label="锚点事件"
                  maxLength={200}
                  placeholder="例如，小满在礼堂门口说出真相"
                  value={node.title}
                  onChange={(e) => change({ title: e.target.value })}
                />
              </label>
              <div className="line">
                <label>
                  故事时刻
                  <input
                    type="number"
                    min={version.time + 1}
                    max={999999}
                    value={node.at || ''}
                    onChange={(e) => change({ at: Number(e.target.value) })}
                  />
                </label>
                <label>
                  约束
                  <select value={node.strength} onChange={(e) => change({ strength: e.target.value })}>
                    {Object.entries(options).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label>
                行动人物
                <select
                  value={node.actor ?? ''}
                  onChange={(e) => change({ actor: e.target.value || undefined })}
                >
                  <option value="">交由 Agent 安排</option>
                  {projection?.entities
                    .filter((n) => n.type === 'character')
                    .map((n) => (
                      <option value={n.ref.slice(10)} key={n.ref}>
                        {n.title}
                      </option>
                    ))}
                </select>
              </label>
              <label>
                前置条件
                <select
                  value={node.parent ? 'p' + node.parent : node.after ? 'e' + node.after : ''}
                  onChange={(e) => {
                    const v = e.target.value
                    change({
                      parent: v[0] === 'p' ? v.slice(1) : undefined,
                      after: v[0] === 'e' ? v.slice(1) : undefined
                    })
                  }}
                >
                  <option value="">无前置条件</option>
                  {nodes
                    .filter((n) => n.key !== node.key && n.at < node.at)
                    .map((n) => (
                      <option key={n.key} value={'p' + n.key}>
                        ◆ T{n.at} {n.title}
                      </option>
                    ))}
                  {events.map((n) => (
                    <option key={n.id} value={'e' + n.id}>
                      正史 T{n.at} {n.title}
                    </option>
                  ))}
                </select>
              </label>
              <div className="line">
                <button
                  disabled={!node.after && !node.parent}
                  onClick={() => change({ after: undefined, parent: undefined })}
                >
                  断开连线
                </button>
                <button onClick={remove}>移除锚点</button>
              </div>
            </fieldset>
          )}
          <label>
            推演意图
            <textarea
              maxLength={1000}
              rows={2}
              disabled={busy}
              aria-label="推演意图"
              value={intent}
              placeholder="希望比较哪些可能性？"
              onChange={(e) => {
                dirty()
                brief(e.target.value)
              }}
            />
          </label>
          {invalid && !busy && <small>请填写事件标题，时刻晚于起点及前置事件。</small>}
          {error && <p role="alert">{error}</p>}
          {stale && <p role="alert">正史已推进，请返回最新版本规划。</p>}
          {saved && (
            <p role="status">
              {report
                ? '已收到推演结果，修改草图将另建草稿。'
                : sent
                  ? '已发往对话，等待 Agent 提交候选行动。'
                  : '已保存独立草稿。'}
            </p>
          )}
          {sent && !report && retry && (
            <button
              onClick={() => {
                mark(false)
                enable(false)
              }}
            >
              对话未返回结果？允许再次发送
            </button>
          )}
          {saved && (
            <details>
              <summary>查看推演请求</summary>
              <pre>{saved.plan.prompt}</pre>
            </details>
          )}
          <div className="line">
            <button disabled={busy || invalid || !!saved || stale} onClick={() => submit(false)}>
              保存草图
            </button>
            <button
              className="primary"
              disabled={busy || invalid || sent || !!report || stale}
              onClick={() => submit(true)}
            >
              交给 Agent 推演
            </button>
          </div>
        </>
      )}
      {report && <small role="status">已收到推演结果，尚未写入正史。</small>}
      <button disabled={busy} onClick={back}>
        ← 返回谱系
      </button>
    </div>
  )
  function move(key, delta) {
    const at = nodes.find((n) => n.key === key).at + delta
    const next = nodes.map((n) => (n.key === key ? { ...n, at } : n))
    if (
      at <= version.time ||
      at > 999999 ||
      next.some((n) => n.parent && next.find((x) => x.key === n.parent)?.at >= n.at)
    )
      return fail('请保持前置事件早于目标事件。')
    change({ at }, key)
    select(key)
  }
  return {
    inspector,
    subset,
    boxSelect,
    narrow,
    nodes,
    selected,
    pick,
    link,
    connect,
    add,
    move,
    report: progress ?? report,
    replaying: !!frameAt,
    progress,
    path,
    show,
    busy,
    events,
    retrying,
    undo: past.length
      ? () => {
          redo([snapshot(), ...future])
          remember(past.slice(0, -1))
          restore(past.at(-1))
        }
      : null,
    redo: future.length
      ? () => {
          remember([...past, snapshot()])
          redo(future.slice(1))
          restore(future[0])
        }
      : null
  }
}
