import { AttachStory, Backfill } from './StoryForms.jsx'
import { ProductionDiff, PassageMoves } from './ProductionDiff.jsx'
import { cast, perception } from './characters.js'
import { speechLabels } from '../project/history.ts'
import { NodePreview } from './NodePreview.jsx'
import { useSketch } from './Sketch.jsx'
import { LineMap } from './LineMap.jsx'
import { LineSky } from './LineSky.jsx'
import { ModeSwitch, useAppearance } from './Observatory.jsx'
import React, { useState, useEffect, useRef } from 'react'

const latest = (line) => line.versions.at(-1)
const show = (v) => (v === undefined ? '无' : typeof v === 'object' ? JSON.stringify(v) : String(v))
const flip = (values, v) => (values.includes(v) ? values.filter((x) => x !== v) : [...values, v])
function useRead(send, request) {
  const key = request && JSON.stringify(request)
  const [record, set] = useState({})
  useEffect(() => {
    if (!key) return
    let active = true
    send(request).then(
      (data) => {
        if (active) set({ key, data })
      },
      (e) => {
        if (active) set({ key, error: String(e) })
      }
    )
    return () => {
      active = false
    }
  }, [key])
  return record.key === key ? record : { loading: !!key }
}
function Facts({ facts }) {
  return (
    <div>
      {Object.entries(facts ?? {}).map(([key, v]) => (
        <div className="dwFlex" key={key}>
          <small>{key}</small>
          <b>{show(v)}</b>
        </div>
      ))}
    </div>
  )
}
function Observation({ book, version, send, at, clock, map }) {
  const [position, read] = useState(null),
    [mode, setMode] = useState('reader'),
    [actor, setActor] = useState(''),
    [query, search] = useState('')
  const maximum = mode === 'author' ? (version.authorCut ?? version.cut) : version.cut
  const people = React.useMemo(() => {
    if (!map) return []
    const names = new Map(
      map.entities.filter((n) => n.type === 'character').map((n) => [n.ref.slice(10), n.title])
    )
    for (const item of [...map.events, ...map.receipts]) {
      if (item.actor && !names.has(item.actor)) names.set(item.actor, item.actor)
    }
    const label = cast({ entities: [...names].map(([id, name]) => ({ kind: 'character', id, name })) })
    return [...names.keys()].map((id) => ({ id, label: label(id) }))
  }, [map])
  const cut = Math.min(position ?? maximum, maximum)
  const scope = { request: version.request, mode, at, cut, query, ...(mode === 'character' ? { actor } : {}) }
  const { data: v, error } = useRead(
    send,
    mode === 'character' && !actor ? null : { op: 'lineRead', book, scope }
  )
  return (
    <>
      <div className="dwLens">
        <label>
          故事时刻　<b>T{at}</b>
          <input
            aria-label="回看时刻"
            type="range"
            min="0"
            max={version.time}
            value={at}
            onChange={(e) => clock(+e.target.value)}
          />
        </label>
        <label>
          已读进度　
          <b>
            {cut} / {maximum} 段
          </b>
          <input
            aria-label="已读段数"
            type="range"
            min="0"
            max={maximum}
            value={cut}
            onChange={(e) => read(+e.target.value)}
          />
        </label>
      </div>
      <div className="line">
        <select aria-label="回看视角" value={mode} onChange={(e) => setMode(e.target.value)}>
          <option value="reader">读者 · 正文</option>
          <option value="character">人物 · 已披露的所知</option>
          <option value="author">作者 · 世界与手稿</option>
        </select>
        {mode === 'character' && (
          <select aria-label="回看人物" value={actor} onChange={(e) => setActor(e.target.value)}>
            <option value="">{!map ? '正在载入人物…' : people.length ? '选择人物' : '本版本暂无人物'}</option>
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        )}
        <input
          aria-label="回看检索"
          placeholder="检索当前范围"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      {error && <p role="alert">{error}</p>}
      {mode === 'reader' && !maximum && (
        <p className="dwMuted">
          这版还没有读者可见的手稿。作者可在故事脉络中点选事件，查看剧本和已登记的变化。
        </p>
      )}
      {mode !== 'author' && at < version.time && (
        <div className="line">
          <small>按已读段数截取，再隐藏较晚的叙述。倒叙时，前文可能暂时不可见。</small>
          <button onClick={() => clock(version.time)}>按作品顺序连读</button>
        </div>
      )}
      {v?.passages?.map((t) => (
        <article key={t.number}>
          <small>
            § {t.number}　{t.chapter} · T{t.at}
          </small>
          <p>{t.text}</p>
        </article>
      ))}
      {v?.passages?.length === 0 && (
        <p>
          {!maximum && version.authorCut ? '本版正文均为阶段稿，尚未向读者开放。' : '此范围没有匹配的正文。'}
        </p>
      )}
      {v?.events && (
        <>
          <h3>世界事实</h3>
          <Facts facts={v.facts} />
          <h3>已发生事件</h3>
          {v.events.map((e, i) => (
            <p key={i}>
              <b>
                T{e.at}　{e.title}
              </b>
              　{e.text}
            </p>
          ))}
        </>
      )}
      {v?.promises?.map((p, i) => (
        <p key={i}>
          {p.title} · {p.state}
        </p>
      ))}
      {v?.mind && (
        <>
          <small>仅含已读段落中有有效引文的感知，以及此时已收到并披露的消息。</small>
          <h3>感知引文</h3>
          {v.facets?.map((f, i) => (
            <p key={i}>
              {perception[f.via] ?? f.via}{f.spokenBy && ' · ' + speechLabels[f.spokenBy]} · 「{f.text}」
            </p>
          ))}
          {!v.facets?.length && <p>没有匹配的感知引文。</p>}
          <h3>已披露消息</h3>
          <Facts facts={v.mind.beliefs} />
          {v.observations.map((o, i) => (
            <p key={i}>
              T{o.at} · {o.via}　{o.memory?.note ?? o.fragment?.detail}
            </p>
          ))}
          {!v.observations.length && <p>没有匹配的已披露消息。</p>}
        </>
      )}
    </>
  )
}
function Difference({ book, left, right, send, from, to }) {
  const { data, error } = useRead(send, { op: 'lineCompare', book, left, right })
  if (!data) return <p>{error || '正在比较…'}</p>
  return (
    <div className="dwDiffLines">
      <div className="dwPair">
        <b>原版 · {from}</b>
        <b>对照版 · {to}</b>
      </div>
      <p>
        事件差异 {data.events.length}　事实差异 {data.facts.length}　人物差异 {data.minds.length}　正文差异{' '}
        {data.passages.length}
        　剧本差异 {data.production.filter((d) => !d.work).length}　作品差异{' '}
        {data.production.filter((d) => d.work).length}
      </p>
      <ProductionDiff key={left + '/' + right} rows={data.production} wide />
      <PassageMoves moves={data.passageOrder} />
      {data.anchors.map(({ item, other, same }) => (
        <p key={item.id}>
          ◆ {item.title} ·{' '}
          {!same
            ? '定义不同或缺失'
            : item.state === 'met' && other?.state === 'met'
              ? '共同达成'
              : '尚未共同达成'}
        </p>
      ))}
      {data.events.map((e) => (
        <div className="dwPair" key={e.id}>
          <span>
            {e.before ? 'T' + e.from + ' ' + e.before : '—'}
            {!!e.changed?.length && <small>　{e.changed.join('、')}不同</small>}
            <small>{e.statusBefore && e.statusBefore !== 'success' ? ' · 未成功' : ''}</small>
            {e.detailBefore && <p>{e.detailBefore}</p>}
          </span>
          <span>
            {e.after ? 'T' + e.to + ' ' + e.after : '—'}
            <small>{e.statusAfter && e.statusAfter !== 'success' ? ' · 未成功' : ''}</small>
            {e.detailAfter && <p>{e.detailAfter}</p>}
          </span>
        </div>
      ))}
      {data.facts.map((f) => (
        <p key={f.key}>
          {f.key}　{show(f.before)} → {show(f.after)}
        </p>
      ))}
      {data.minds.map((m) => (
        <details key={m.actor}>
          <summary>{m.actor} · 所知与经历</summary>
          <div className="dwPair">
            {[m.before, m.after].map((v, i) => (
              <div key={i}>
                <Facts facts={v.beliefs} />
                {v.memories.map((a, j) => (
                  <p key={j}>
                    T{a.at} {a.note}
                  </p>
                ))}
                {v.trust.map((a) => (
                  <p key={a.person}>
                    {a.person} · 信任 {a.score}
                  </p>
                ))}
                {v.relations?.map((a, k) => (
                  <p key={k}>
                    {a.person} · {a.aspect} {String(a.value)}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </details>
      ))}
      {data.passages.map((t) => (
        <div key={t.id} className="dwPair">
          <article>
            {t.chapterBefore && (
              <small>
                {t.chapterBefore}
                <br />
              </small>
            )}
            {t.before ?? '—'}
          </article>
          <article>
            {t.chapterAfter && (
              <small>
                {t.chapterAfter}
                <br />
              </small>
            )}
            {t.after ?? '—'}
          </article>
        </div>
      ))}
    </div>
  )
}
function ReviewLines({ plan }) {
  return (
    <div className="dwLinePreview">
      {plan.summaries.map((l) => (
        <div key={l.name}>
          <strong>
            {l.name} · T{l.through}
          </strong>
          <p>
            事件变化 {l.events.length}　段落变化 {l.passages.length}
          </p>
          {l.events.map((e) => (
            <p key={e.id}>
              {e.after ? 'T' + e.after.at : '移除'}　{e.after?.fragment?.title ?? e.id}　
              {e.after?.fragment?.detail}
            </p>
          ))}
          {l.passages.map((p) => (
            <article key={p.id}>{p.after?.text ?? '移除 ' + p.id}</article>
          ))}
          {l.anchors.map((a) => (
            <p key={a.id}>
              ◆ {a.title} ·{' '}
              {a.state === 'met'
                ? '已达成'
                : a.state === 'violated'
                  ? '未满足'
                  : a.state === 'unknown'
                    ? '依据不足'
                    : a.state === 'dormant'
                      ? '未激活'
                      : '等待中'}
            </p>
          ))}
          <details>
            <summary>核对事件、记忆与正文变更</summary>
            <pre>{JSON.stringify({ events: l.events, passages: l.passages, fields: l.fields }, null, 2)}</pre>
          </details>
        </div>
      ))}
    </div>
  )
}
function Plan({ book, source, other, kind, trial, send, run, done, fromLine }) {
  const [name, rename] = useState(trial?.name ?? ''),
    [otherName, setOtherName] = useState(''),
    [note, write] = useState(''),
    [chapter, setChapter] = useState('')
  const [actor, choose] = useState(''),
    [alias, setAlias] = useState(''),
    [recipient, to] = useState(''),
    [memories, pick] = useState([]),
    [requires, requireAnchor] = useState([]),
    [incoming, take] = useState([])
  const [preview, review] = useState(null),
    [error, fail] = useState(''),
    [busy, wait] = useState(false)
  const paired = kind === 'meeting' || kind === 'parallel'
  const local = useRead(send, paired || kind === 'fork' ? { op: 'lineInfo', book, request: source } : null)
  const visiting = useRead(
    send,
    paired ? { op: 'lineInfo', book, request: other, actor: actor || undefined } : null
  )
  const allowed = Object.keys(visiting.data?.facts ?? {}).filter(
    (k) => !k.startsWith('位置/') && local.data?.facts[k] !== visiting.data.facts[k]
  )
  const recipe = trial
    ? { ...trial, name }
    : {
        kind,
        source,
        name,
        other,
        note,
        otherName,
        chapter,
        requires,
        anchors: requires,
        actor,
        alias,
        recipient,
        memories,
        facts: allowed.filter((k) => incoming.includes(k)).map((key) => ({ key, choice: 'incoming' }))
      }
  const base = { op: 'linePlan', book, recipe }
  async function submit() {
    wait(true)
    fail('')
    try {
      if (!preview) review(await send(base))
      else if (await run({ ...base, token: preview.token })) done(name)
      else fail('未能保存，请检查名称或重新预览。')
    } catch (e) {
      fail(String(e))
    } finally {
      wait(false)
    }
  }
  const people = (label, values, value, change) => (
    <select aria-label={label} value={value} onChange={(e) => change(e.target.value)}>
      <option value="">{label}</option>
      {values?.map((n) => (
        <option key={n}>{n}</option>
      ))}
    </select>
  )
  return (
    <>
      {trial && (
        <p>
          从试演「{trial.path}」保存到 T{trial.until}，
          {trial.draft ? '另存候选稿会继承原稿验收条件。' : '使用所选正史版本。'}
          <br />
          <button
            disabled={busy || !!preview}
            onClick={async () => {
              wait(true)
              fail('')
              try {
                const result = await send({ op: 'trialDraft', book, recipe: trial })
                await run({ op: 'state' })
                fromLine('tasks', result.task)
              } catch (e) {
                fail(String(e))
              } finally {
                wait(false)
              }
            }}
          >
            另存为候选稿
          </button>
          <small>　仅留在创作任务中，不送审。也可在下方新建世界线。</small>
        </p>
      )}
      <fieldset disabled={busy || !!preview}>
        <input
          placeholder="新世界线名称"
          aria-label="新世界线名称"
          value={name}
          onChange={(e) => rename(e.target.value)}
        />
        {kind === 'fork' && (
          <small>从所选版本独立续写。可以勾选本线优先关注的锚点，全部锁定条件继续生效。</small>
        )}
        {kind === 'parallel' && (
          <>
            <input
              placeholder="第二条新线名称"
              value={otherName}
              onChange={(e) => setOtherName(e.target.value)}
            />
            <input placeholder="共同章节名称" value={chapter} onChange={(e) => setChapter(e.target.value)} />
            <small>同一段正文将分别追加到两条新线的下一刻。勾选必须在两边都达成的锚点。</small>
          </>
        )}
        {(kind === 'fork' || kind === 'parallel') &&
          local.data?.anchors.map((a) => (
            <label key={a.id}>
              <input
                type="checkbox"
                checked={requires.includes(a.id)}
                onChange={() => requireAnchor(flip(requires, a.id))}
              />
              {a.title} · {a.state === 'met' ? '已达成' : '待核对'}
            </label>
          ))}
        {kind === 'meeting' && (
          <>
            <small>
              以当前线为承接世界。选取另一条线的一名人物，用新身份在下一刻出现。只携带勾选的记忆原句。
            </small>
            <div className="line">
              {people('来访人物', visiting.data?.people, actor, (n) => {
                choose(n)
                pick([])
              })}
              {people('本线接触人', local.data?.people, recipient, to)}
            </div>
            <input
              aria-label="来访者新身份"
              placeholder="来访者新身份"
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
            />
            {visiting.data?.memories.map((m, i) => (
              <label key={i}>
                <input
                  type="checkbox"
                  checked={memories.includes(i)}
                  onChange={() => pick(flip(memories, i))}
                />{' '}
                T{m.at}　{m.note}
              </label>
            ))}
            {!!allowed.length && (
              <small>默认保留本线事实。仅勾选决定采用的来访线值，按承接世界的规则重新校验。</small>
            )}
            {allowed.map((k) => (
              <label key={k}>
                <input
                  type="checkbox"
                  checked={incoming.includes(k)}
                  onChange={() => take(flip(incoming, k))}
                />{' '}
                {k}　{show(local.data.facts[k])} → {show(visiting.data.facts[k])}
              </label>
            ))}
          </>
        )}
        {paired && (
          <textarea
            value={note}
            onChange={(e) => write(e.target.value)}
            placeholder={kind === 'parallel' ? '共用的正文段落' : '相遇经过（将写入接触人的记忆）'}
          />
        )}
      </fieldset>
      {(error || local.error || visiting.error) && (
        <p role="alert">{error || local.error || visiting.error}</p>
      )}
      {preview && <ReviewLines plan={preview} />}
      <div className="line">
        {preview && <button onClick={() => review(null)}>返回调整</button>}
        <button
          className="primary"
          disabled={
            busy ||
            !name.trim() ||
            (kind === 'meeting' && (!actor || !recipient || !alias.trim())) ||
            (kind === 'parallel' && (!chapter.trim() || !otherName.trim())) ||
            (paired && (!note.trim() || !local.data || !visiting.data))
          }
          onClick={submit}
        >
          {preview ? '确认创建世界线' : '预览世界线'}
        </button>
        <small>原世界线保持不变</small>
      </div>
    </>
  )
}
const stamp = (v) => 'v' + v.revision + ' · T' + v.time
export function LineDesk({
  data: { lines, book, head },
  trial: inputTrial,
  initial = {},
  fromLine,
  run,
  send,
  close,
  draft,
  ask,
  inspect
}) {
  const ref = useRef()
  const mode = useAppearance()
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  const [trial, setTrial] = useState(inputTrial)
  const current = lines.find((l) => l.book === book)
  const [source, start] = useState(trial?.source ?? latest(current).request)
  const [kind, action] = useState(trial ? 'trial' : (initial.kind ?? 'read')),
    [target, select] = useState(''),
    [notice, tell] = useState('')
  const version = current.versions.find((v) => v.request === source)
  const all = lines.flatMap((l) => l.versions.map((v) => ({ ...v, line: l })))
  const choices = all
    .filter((v) => (kind === 'compare' ? v.request !== source : v.line !== current))
    .reverse()
  const other = choices.find((v) => v.request === target) ?? choices[0]
  const [cursor, seek] = useState(initial.at == null ? null : { request: source, at: initial.at })
  const [peek, view] = useState(null),
    [point, focus] = useState(null)
  const reading = kind === 'read' && all.find((v) => v.request === peek)
  const looking = reading || (kind === 'compare' ? other : version)
  const at = cursor?.request === looking?.request ? (cursor?.at ?? looking?.time) : looking?.time
  const mapped = useRead(send, looking ? { op: 'lineMap', book, request: looking.request } : null)
  const tips = lines.map((l) => latest(l).request)
  const requests =
    looking &&
    !tips.includes(looking.request) &&
    !lines.some((l) => l.origin?.parents.includes(looking.request))
      ? [...tips, looking.request]
      : tips
  const plot = useRead(
    send,
    kind === 'read' && (lines.some((l) => latest(l).events || l.origin) || looking?.events)
      ? { op: 'linePlot', book, requests }
      : null
  )
  const [sky, setSky] = useState(null)
  const [trigger, setTrigger] = useState(null)
  const cameras = useRef(new Map())
  const caption = (looking?.line?.name ?? current.name) + ' · v' + looking?.revision
  // A specific event wins over another event at the same time. Scrubbing
  // away from it clears the evidence so it cannot describe a future state.
  const clock = (at) => {
    seek({ request: looking.request, at })
    const event = mapped.data?.events.findLast((e) => e.at === at && e.scene?.moments.length)
    focus((prev) =>
      prev?.request === looking.request && prev.value?.at === at
        ? prev
        : event
          ? { request: looking.request, value: { ...event, kind: '事件' } }
          : null
    )
  }
  const entry = useRef(initial.event ? { request: source, kind: '事件', id: initial.event } : null)
  const resolvePoint = (data, p) => {
    const list = p.kind === '收信' ? data.receipts : p.kind === '锚点' ? data.anchors : data.events
    const v = list.find((e) => e.id === p.id)
    return v && { ...v, kind: p.kind, at: v.at ?? v.when ?? v.end }
  }
  useEffect(() => {
    if (!mapped.data || !looking || mapped.data.request !== looking.request) return
    const jump = entry.current?.request === looking.request ? entry.current : null
    const event = jump
      ? resolvePoint(mapped.data, jump)
      : mapped.data.events.findLast((e) => e.at === at && e.scene?.moments.length)
    entry.current = null
    if (event) {
      focus({ request: looking.request, value: { kind: '事件', ...event } })
      if (event.at !== at) seek({ request: looking.request, at: event.at })
    }
  }, [mapped.data])
  const choose = (n) => {
    tell('')
    if (kind === 'compare') {
      if (n.request !== source) select(n.request)
      return
    }
    if (n.line === current) {
      start(n.request)
      view(null)
    } else {
      view(n.request)
      select(n.request)
    }
  }
  const go = (v, p) => {
    if (!v) return
    choose(v)
    seek({ request: v.request, at: p?.at ?? v.time })
    const ready = mapped.data?.request === v.request
    entry.current = p && !ready ? { ...p, request: v.request } : null
    focus(p && ready ? { request: v.request, value: resolvePoint(mapped.data, p) } : null)
  }
  const done = (name) => {
    tell(
      '已创建「' +
        name +
        '」' +
        (kind === 'parallel' ? '及另一条新线' : '') +
        '，当前仍在「' +
        current.name +
        '」。'
    )
    action('read')
  }
  // Release the modal focus trap only after the composer accepts the
  // reference. A rejected insertion leaves the author's drawing in place.
  const cite = (item) =>
    ask({
      ...item,
      onInserted: () => {
        ref.current?.close()
        close()
      }
    })
  const sketch = useSketch({
    active: kind === 'sketch',
    trigger,
    clearTrigger: () => setTrigger(null),
    book,
    version,
    send,
    ask: cite,
    line: current.name,
    stale: latest(current).request !== source,
    projection: mapped.data,
    back: () => {
      setTrigger(null)
      action('read')
    },
    save: (link) => {
      setTrial(link.trial)
      action('trial')
    }
  })
  const [compact, fold] = useState(false)

  return (
    <dialog
      data-mode={kind}
      data-compact={compact}
      ref={ref}
      className="dwLineDesk"
      aria-label="世界线"
      onCancel={close}
    >
      <NodePreview dialog={ref} />
      {sky && (
        <LineSky
          snapshot={sky}
          {...{ book, send }}
          cameras={cameras.current}
          close={() => setSky(null)}
          returnTo={(id, at) => {
            const v = all.find((n) => n.request === sky.request)
            setSky(null)
            if (v) go(v, { id, at, kind: '事件' })
          }}
        />
      )}
      <div className="dwLineTop">
        <strong>
          世界线观测台　<small>WORLDLINES / {String(lines.length).padStart(2, '0')}</small>
        </strong>
        <div className="dwHeadTools">
          <ModeSwitch mode={mode} />
          <button onClick={close}>关闭</button>
        </div>
      </div>
      {notice && <p role="status">{notice}</p>}
      <div className="dwLineGrid">
        <div className="dwMapPanel">
          <LineMap
            initial={initial}
            plot={plot}
            go={go}
            sketch={sketch}
            compact={compact}
            fold={fold}
            lines={lines}
            active={looking?.request}
            caption={caption}
            star={
              kind === 'read' && looking
                ? (event, time) => setSky({ event, time, caption, request: looking.request })
                : null
            }
            book={book}
            choose={choose}
            through={looking?.time}
            time={at}
            seek={clock}
            backfill={
              kind === 'read' && !reading && ask
                ? (e) =>
                    head.project.actions.some((a) => a.id === e.id && a.at === e.at) &&
                    (e.offstage ? (
                      looking.request === head.request &&
                      e.editable && (
                        <AttachStory
                          key={looking.request + e.id}
                          {...{ book, send, close, inspect }}
                          event={e}
                          request={looking.request}
                          events={mapped.data.events}
                          declarations={(head.project.entities ?? []).filter((t) => t.kind === 'thread')}
                        />
                      )
                    ) : (
                      <Backfill key={looking.request + e.id} event={e} ask={cite} />
                    ))
                : null
            }
            navigate={looking?.request === head.request && kind === 'read' ? fromLine : undefined}
            projection={mapped.data}
            error={mapped.error}
            focus={point && point.request === looking?.request ? point.value : null}
            onFocus={(value) => {
              focus({ request: looking.request, value })
              if (value?.at <= looking.time) seek({ request: looking.request, at: value.at })
            }}
            design={
              kind === 'read' && looking?.request === latest(current).request
                ? () => {
                    tell('')
                    fold(false)
                    action('sketch')
                  }
                : null
            }
            rehearse={
              kind === 'read' && looking?.request === head.request
                ? (id) => {
                    tell('')
                    fold(false)
                    setTrigger(id)
                    action('sketch')
                  }
                : null
            }
            compare={kind === 'compare'}
            locked={!['read', 'compare'].includes(kind)}
          />
        </div>
        {sketch ? (
          sketch.inspector
        ) : (
          <div className="dwLineWork">
            <div className="dwStation">
              <small>
                创作目标　/　{current.name}　{stamp(latest(current))}
              </small>
              <strong>
                {kind === 'compare'
                  ? '对照 · ' + other.line.name
                  : reading
                    ? '浏览 · ' + reading.line.name
                    : current.name}
                　{looking && stamp(looking)}
              </strong>
              {reading && (
                <div className="line">
                  <button
                    onClick={() => {
                      view(null)
                      action('compare')
                    }}
                  >
                    和起点对照
                  </button>
                  <button onClick={() => view(null)}>返回起点</button>
                </div>
              )}
            </div>
            <div className="line">
              <select
                aria-label="起点版本"
                disabled={kind === 'trial'}
                value={source}
                onChange={(e) => {
                  view(null)
                  start(e.target.value)
                }}
              >
                {[...current.versions].reverse().map((v) => (
                  <option key={v.request} value={v.request}>
                    {current.name} · {stamp(v)}
                  </option>
                ))}
              </select>
              <select
                aria-label="世界线操作"
                value={kind}
                onChange={(e) => {
                  view(null)
                  if (e.target.value === 'trial') start(trial.source)
                  action(e.target.value)
                  tell('')
                }}
              >
                <option value="read">回看</option>
                <option value="fork" disabled={!!reading}>
                  {reading ? '请先切换创作线再分岔' : '从此分岔'}
                </option>
                <option value="compare" disabled={all.length < 2}>
                  对照版本
                </option>
                <option value="parallel" disabled={lines.length < 2}>
                  共同章节
                </option>
                <option value="meeting" disabled={lines.length < 2}>
                  跨线相遇
                </option>
                {trial && <option value="trial">保存试演</option>}
              </select>
            </div>
            {['parallel', 'meeting', 'compare'].includes(kind) && (
              <select aria-label="对方版本" value={other?.request} onChange={(e) => select(e.target.value)}>
                {choices.map((v) => (
                  <option key={v.request} value={v.request}>
                    {v.line.name} · {stamp(v)}
                  </option>
                ))}
              </select>
            )}
            {!version ? (
              <p>未找到来源版本，请重新试演。</p>
            ) : kind === 'read' ? (
              <Observation
                key={looking.request}
                book={book}
                version={looking}
                map={mapped.data}
                send={send}
                at={at}
                clock={clock}
              />
            ) : kind === 'compare' ? (
              <Difference
                book={book}
                left={source}
                right={other.request}
                from={current.name + ' ' + stamp(version)}
                to={other.line.name + ' ' + stamp(other)}
                send={send}
              />
            ) : (
              <Plan
                key={[source, other?.request, kind].join('/')}
                {...{
                  book,
                  source,
                  other: other?.request,
                  kind,
                  trial: kind === 'trial' ? trial : null,
                  fromLine,
                  send,
                  run,
                  done
                }}
              />
            )}
          </div>
        )}
      </div>
      {!sketch && (
        <div className="dwSwitch">
          <b>切换创作</b>
          {lines.map((l) => (
            <button
              key={l.book}
              disabled={!!draft || l === current}
              aria-pressed={l === current}
              aria-label={'切换到' + l.name}
              onClick={async () => {
                if (!(await run({ op: 'lineSwitch', book, target: l.book }))) tell('切换失败，请关闭并刷新。')
              }}
            >
              {l === current ? '● ' : ''}
              {l.name}　v{latest(l).revision}
            </button>
          ))}
          <small>
            {draft
              ? '请先处理未送审的正文再切换。'
              : '切换会更改会话写入目标，保留聊天。请等待智能体结束当前任务。'}
          </small>
        </div>
      )}
    </dialog>
  )
}
