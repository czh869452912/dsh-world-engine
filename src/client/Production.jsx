import React, { useMemo, useState } from 'react'
import { changes } from '../project/changes.ts'
import { describeChange, beatsBySource } from '../project/evidence.ts'
import { scriptIndex, readableBlocks, unitSources, matchesPages } from '../project/script.ts'
import { manuscriptFilename } from '../project/markdown.ts'
import { usePageState } from './usePagePosition.js'
import { cast } from './characters.js'
import { trackNames } from './story.js'

const medium = (id) => ({ novel: '小说', comic: '漫画分格', storyboard: '镜头清单' })[id] ?? id
const status = {
  success: '成功',
  failed: '失败',
  expired: '过期',
  waiting: '等待条件',
  planned: '尚未发生',
  missing: '缺少来源'
}
const title = (b) => b.title ?? b.id
const lines = (text) =>
  text
    .split('\n')
    .map((v) => v.trim())
    .filter(Boolean)
const field = (data, name) => String(data.get(name) ?? '').trim()

function Evidence({ beat, p, showEvent, open }) {
  const name = cast(p),
    track = trackNames(p)
  const bySource = beatsBySource(p)
  const label = (ref) => p.entities?.find((e) => e.kind + ':' + e.id === ref)?.name ?? ref
  const fact = (key, before, after) => {
    const holder = key.startsWith('持有/')
    const place = key.startsWith('位置/')
    if (!holder && !place) return
    const item = holder ? label('object:' + key.slice(3)) : name(key.slice(3))
    const who = (v) => (v == null ? '未定' : holder ? name(v) : label('location:' + v))
    return { item: item + (holder ? '的持有人' : '的位置'), before: who(before), after: who(after) }
  }
  const source = (id) => bySource.get(id)?.map(title).join('、') ?? id
  return (
    <article className="dwBeat">
      <small>
        {beat.threads.map(track).join(' / ')}　 · 　{beat.state}
      </small>
      <h3>{title(beat)}</h3>
      <div className="dwProdLinks">
        {[...(beat.place ? [{ ref: beat.place, role: '地点' }] : []), ...(beat.cast ?? [])].map(
          ({ ref, role }, i) =>
            open ? (
              <button key={i} onClick={() => open(ref)}>
                {role} · {label(ref)} ↗
              </button>
            ) : (
              <small key={i}>
                {role} · {label(ref)}
              </small>
            )
        )}
      </div>
      {beat.trigger && (
        <p>
          <b>起因</b>
          {beat.trigger}
        </p>
      )}
      <p>
        <b>意图</b>
        {beat.intent}
      </p>
      <p>
        <b>选择</b>
        {beat.choice}
      </p>
      <div className="dwProof">
        {beat.evidence.map((e) => (
          <div key={e.id}>
            <div className="dwProdLinks">
              <strong>
                {e.at != null && 'T' + e.at + '　'}
                {name(e.actor) ?? '外力'} · {status[e.status]}
              </strong>
              {showEvent && ['success', 'failed', 'expired'].includes(e.status) ? (
                <button title={e.id} onClick={() => showEvent(e.id)}>
                  事件依据 ↗
                </button>
              ) : (
                <small>{e.id}</small>
              )}
            </div>
            {e.issues.map((i, n) => {
              const v = fact(i.key, i.expected, i.actual)
              return (
                <small key={n} title={i.key}>
                  {v?.item ?? i.key}
                  {i.expected != null && ' · 需要 ' + (v?.before ?? i.expected)}
                  {i.actual != null && ' · 实际 ' + (v?.after ?? i.actual)}
                </small>
              )
            })}
            {e.causes.map((id) => (
              <div key={id}>前因　{source(id)}</div>
            ))}
            {e.informedBy.map((id) => (
              <div key={id}>知情依据　{source(id)}</div>
            ))}
            {e.changes.map((d, i) => {
              const v = d.kind === 'fact' && fact(d.key, d.before, d.after)
              return (
                <div key={i} title={d.key}>
                  T{d.at}　{v ? v.item + '　' + v.before + ' → ' + v.after : describeChange(d)}
                </div>
              )
            })}
            {e.delivered.map((m) => (
              <div key={m.index}>
                T{m.at}　{name(m.to)}收到消息 · {m.via}
              </div>
            ))}
            {e.uses.map((u) => (
              <div key={u.id + u.via}>
                ↳ T{u.at}　{u.via === 'cause' ? '条件影响' : '知情后行动'} · {name(u.actor)} {source(u.id)} ·{' '}
                {status[u.status]}
              </div>
            ))}
          </div>
        ))}
        {beat.state === '仅记录' && <small>尚无可验证的变化。谁接下来多了或失去了什么选择？</small>}
      </div>
      {beat.turn && (
        <p>
          <b>作者判断</b>
          {beat.turn.before} → {beat.turn.after}
          <br />
          {beat.turn.evidence}
        </p>
      )}
      <p>
        <b>未决</b>
        {beat.stakes}
      </p>
    </article>
  )
}

function Unit({ u, w, p, index, openPassage, ask, save }) {
  const name = cast(p)
  const blocks = readableBlocks(p, w, u)
  const current = matchesPages(u, index.pageVersions)
  const [message, set] = useState('')
  let reports = [],
    problem
  try {
    reports = unitSources(u, index).reports
  } catch (e) {
    problem = e.message
  }
  return (
    <article className="dwUnit">
      <small>
        {medium(w.module)}　·　{u.pov ? name(u.pov) + ' 视角' : '叙述者'}　·　{u.result ? '已有成稿' : '待写'}
      </small>
      <h3 title={u.id}>{index.beats.get(u.id)?.title ?? u.id}</h3>
      <p>
        <b>表达目标</b>
        {u.goal}
      </p>
      {u.entry && (
        <p>
          <b>入场</b>
          {u.entry}
        </p>
      )}
      <div className="dwProof">
        <strong>可披露材料</strong>
        {u.show?.map((text, i) => (
          <div key={i}>{text}</div>
        ))}
        {reports.map((r, i) => (
          <div key={i}>
            T{r.at} · {r.via}　{r.note ?? r.detail ?? JSON.stringify(r.believes)}
            {u.result?.disclosed?.includes(i) && (
              <small>{current ? '已标记为读者知悉' : '段落已改，披露暂停，需重新核对'}</small>
            )}
          </div>
        ))}
        {problem && <div>{problem}</div>}
      </div>
      {u.direction && (
        <p>
          <b>本场调节</b>
          {u.direction}
        </p>
      )}
      <p>
        <b>停笔</b>
        {u.stop}
      </p>
      {!!blocks.length && (
        <div className="dwWorkText">
          {blocks.map((b, i) => (
            <div key={i}>
              {!w.prose && (
                <small>
                  {i + 1}
                  {b.seconds ? ' · ' + b.seconds + ' 秒' : ''}　
                </small>
              )}
              {b.text}
              {b.caption && <div>{b.caption}</div>}
            </div>
          ))}
        </div>
      )}
      {u.result && u.result.styleVersion !== w.style?.version && <small>沿用旧版文风 · 原稿已保留</small>}
      {current && u.result?.notes?.map((n, i) => <small key={i}>{n}</small>)}
      {save && u.result && !!reports.length && (
        <details key={u.result.version}>
          <summary>核对读者已知消息</summary>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const disclosed = new FormData(e.currentTarget).getAll('shown').map(Number)
              save('核对披露 · ' + u.id, { op: 'work.write', work: w.id, unit: u.id, disclosed })
            }}
          >
            <small>只勾选读完整场后，读者已从成稿中得知的消息。原稿和世界保持不变。</small>
            {reports.map((r, i) => (
              <label className="dwProdCheck" key={i}>
                <input
                  type="checkbox"
                  name="shown"
                  value={i}
                  defaultChecked={current && u.result.disclosed?.includes(i)}
                />
                T{r.at} · {r.via}　{r.note ?? r.detail ?? JSON.stringify(r.believes)}
              </label>
            ))}
            <button>送审披露</button>
          </form>
        </details>
      )}
      <div className="dwProdLinks">
        {openPassage && u.result?.pages && (
          <button onClick={() => openPassage(p.passages.findIndex((t) => t.id === u.result.pages[0]))}>
            定位正文 ↗
          </button>
        )}
        {ask && !problem && (
          <button
            disabled={!!message}
            onClick={async () => {
              set('正在发送…')
              try {
                await ask(w, u)
                set('已交给 Agent，待送审后核对。')
              } catch (e) {
                set('')
              }
            }}
          >
            {u.result ? '请 Agent 另拟一版' : '请 Agent 写这一场'}
          </button>
        )}
        {message && <small role="status">{message}</small>}
      </div>
    </article>
  )
}

function StyleFields({ style, people, pages }) {
  const [actors, add] = useState(style?.voices?.map((v) => v.actor) ?? [])
  const [examples, edit] = useState(style?.examples?.join('\n') ?? '')
  return (
    <>
      <label>
        文风指引
        <textarea
          name="guide"
          rows={3}
          maxLength={1200}
          defaultValue={style?.guide}
          placeholder="例如，贴近人物感官，危急时缩短句子，用动作收尾。"
        />
      </label>
      <label>
        示范句
        <textarea
          name="examples"
          rows={2}
          value={examples}
          onChange={(e) => edit(e.target.value)}
          placeholder="每行一例，仅填各场均可公开的文字。"
        />
      </label>
      {pages.length > 0 && (
        <label>
          选用已采纳样段
          <select
            value=""
            onChange={(e) => {
              const text = pages[Number(e.target.value)].text.replace(/\s*\n\s*/g, ' ')
              edit([examples, text].filter(Boolean).join('\n'))
            }}
          >
            <option value="" disabled>
              选入后请删去私密剧情和人名
            </option>
            {pages.map((t, i) => (
              <option key={t.id} value={i}>
                第 {i + 1} 段 · {t.text.slice(0, 26)}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        慎用词
        <input name="avoid" defaultValue={style?.avoid?.join('、')} placeholder="用顿号分隔" />
      </label>
      {actors.map((id, i) => (
        <label key={id}>
          {people.find((p) => p.id === id)?.name}的声线
          <input
            name={'voice' + i}
            maxLength={1200}
            defaultValue={style?.voices?.find((v) => v.actor === id)?.voice}
            placeholder="留空取消这条声线"
          />
          <input type="hidden" name="actor" value={id} />
        </label>
      ))}
      {actors.length < people.length && (
        <label>
          增加人物声线
          <select value="" onChange={(e) => add([...actors, e.target.value])}>
            <option value="" disabled>
              选择人物
            </option>
            {people
              .filter((p) => !actors.includes(p.id))
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
          </select>
        </label>
      )}
    </>
  )
}
function ProfileForm({ work, save, p, modules }) {
  const [error, fail] = useState('')
  const [source, copy] = useState('')
  const presets = p.works?.filter((w) => w.style && w.id !== work?.id) ?? []
  const current = source ? presets.find((w) => w.id === source)?.style : work?.style
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const guide = field(data, 'guide'),
          examples = lines(field(data, 'examples')),
          avoid = field(data, 'avoid')
            .split('、')
            .map((t) => t.trim())
            .filter(Boolean)
        const voices = data
          .getAll('actor')
          .map((actor, i) => ({ actor, voice: field(data, 'voice' + i) }))
          .filter((v) => v.voice)
        if (!guide && (examples.length || voices.length || avoid.length)) return fail('请补充文风指引。')
        const title = field(data, 'title')
        const id = work?.id ?? title
        if (!work && (id === 'main' || p.works?.some((w) => w.id === id)))
          return fail('已有同名作品，请换一个名称。')
        if (examples.length > 4 || avoid.length > 12) return fail('最多填写四个示例和十二个慎用词。')
        if (examples.some((t) => t.length > 1200)) return fail('请把每个示例精简到 1200 字以内。')
        fail('')
        save('作品设置 · ' + title, {
          op: 'work.profile',
          work: id,
          title,
          module: field(data, 'module') || work?.module,
          style: guide ? { guide, examples, avoid, voices } : null
        })
      }}
    >
      <label>
        作品名
        <input required name="title" maxLength={180} defaultValue={work?.title} />
      </label>
      {!work?.moduleVersion && (
        <label>
          作品模块
          <select name="module" defaultValue="novel">
            {modules
              .filter((m) => !work || m.prose)
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {medium(m.id)}
                </option>
              ))}
          </select>
        </label>
      )}
      {!!presets.length && (
        <label>
          复用已有文风
          <select value={source} onChange={(e) => copy(e.target.value)}>
            <option value="">当前设置</option>
            {presets.map((w) => (
              <option key={w.id} value={w.id}>
                {w.title}
              </option>
            ))}
          </select>
        </label>
      )}
      <StyleFields
        key={source}
        style={current}
        pages={p.passages}
        people={(p.entities ?? []).filter((e) => e.kind === 'character')}
      />
      <small>设置随本作保存。只会影响后续写稿。全部留空恢复模块默认文风。</small>
      {error && <small role="alert">{error}</small>}
      <button>送审作品设置</button>
    </form>
  )
}

function AdaptForm({ p, work, beat, save, index, through }) {
  const [pov, select] = useState('')
  const sources = index.inspect(beat).evidence
  const earliest = Math.max(...sources.map((e) => e.at ?? 0))
  const [at, setAt] = useState(Math.max(through, earliest))
  const [error, fail] = useState('')
  const messages = sources.flatMap((e) =>
    e.delivered
      .filter((m) => m.to === pov)
      .map((m) => {
        const row = index.events.get(e.id).messages[m.index]
        return {
          ...m,
          source: 'event:' + e.id,
          text: row.memory?.note ?? row.fragment?.detail ?? JSON.stringify(row.believes)
        }
      })
  )
  return (
    <details>
      <summary>编排新场次</summary>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          const unit = field(data, 'unit')
          const show = lines(field(data, 'show'))
          const reports = data.getAll('report').map((i) => {
            const { source, index } = messages[Number(i)]
            return { source, index }
          })
          if (!show.length && !reports.length) return fail('请填写可披露材料或选一条已送达的消息。')
          if (reports.length > 8) return fail('每场最多选八条消息。')
          fail('')
          save('编排 · ' + unit, {
            op: 'work.plan',
            work: work.id,
            unit,
            beats: [beat.id],
            pov: pov || undefined,
            at: Number(at),
            show,
            reports,
            entry: field(data, 'entry') || undefined,
            direction: field(data, 'direction') || undefined,
            goal: field(data, 'goal'),
            stop: field(data, 'stop')
          })
        }}
      >
        <label>
          场次名
          <input
            name="unit"
            required
            maxLength={180}
            defaultValue={beat.id + '-' + (work.units.length + 1)}
          />
        </label>
        <label>
          视角
          <select name="pov" value={pov} onChange={(e) => select(e.target.value)}>
            <option value="">叙述者</option>
            {p.entities
              ?.filter((e) => e.kind === 'character')
              .map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
          </select>
        </label>
        <label>
          场次时刻
          <input
            name="at"
            type="number"
            required
            min={earliest}
            step={1}
            value={at}
            onChange={(e) => setAt(e.target.value)}
          />
        </label>
        {!!pov && (
          <small>
            {messages.length
              ? '选给写稿者参考的消息。成稿后再核对读者已知。'
              : '这名人物尚未收到来自本节点的消息。'}
          </small>
        )}
        {messages.map((m, i) => (
          <label key={m.source + '#' + m.index} className="dwProdCheck">
            <input type="checkbox" name="report" value={i} disabled={m.at > Number(at)} />T{m.at} · {m.via}　
            {m.text}
            {m.at > Number(at) && '（本场尚未送达）'}
          </label>
        ))}
        <label>
          入场状态（选填）
          <input name="entry" maxLength={1200} placeholder="人物进场时在做什么？" />
        </label>
        <label>
          可披露材料
          <textarea name="show" rows={3} placeholder="只写本场允许呈现的画面或动作，每行一项。" />
        </label>
        <label>
          表达目标
          <input name="goal" required placeholder="读者离场时应感受到什么？" />
        </label>
        <label>
          停笔处
          <input name="stop" required placeholder="写到哪个动作？" />
        </label>
        <label>
          本场调节（选填）
          <input name="direction" maxLength={1200} placeholder="例如，把脚步声写得更近。" />
        </label>
        {error && <small role="alert">{error}</small>}
        <button>送审编排</button>
      </form>
    </details>
  )
}

function LinkEvent({ view, save }) {
  const events = view.events.filter((e) => e.actor && e.id.length <= 1200)
  if (!events.length)
    return <p>在对话中交代谁想做什么、眼前有什么阻碍。请 Agent 先拟剧本，再决定怎样呈现。</p>
  const name = cast(view.project)
  return (
    <details>
      <summary>从已有事件补写剧本</summary>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          const id = field(data, 'title')
          save('补写剧本 · ' + id, {
            op: 'beat.put',
            id,
            title: id,
            sources: ['event:' + field(data, 'event')],
            threads: [field(data, 'thread')],
            intent: field(data, 'intent'),
            choice: field(data, 'choice'),
            stakes: field(data, 'stakes')
          })
        }}
      >
        <label>
          已裁决事件
          <select name="event" defaultValue={events.at(-1).id}>
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                T{e.at} · {name(e.actor)} · {e.fragment?.title ?? e.id} · {status[e.status]}
              </option>
            ))}
          </select>
        </label>
        <label>
          故事线
          <select name="thread">
            <option>正文</option>
            {view.project.entities
              ?.filter((e) => e.kind === 'thread')
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
          </select>
        </label>
        <label>
          节点名
          <input required name="title" maxLength={180} />
        </label>
        <label>
          意图
          <input required name="intent" placeholder="谁想改变什么？" />
        </label>
        <label>
          选择
          <textarea rows={3} required name="choice" placeholder="压力是什么？做了什么？" />
        </label>
        <label>
          未决
          <input required name="stakes" placeholder="谁接下来要承担什么？" />
        </label>
        <button>送审剧本</button>
      </form>
    </details>
  )
}

const main = { id: 'main', title: '主手稿', module: 'novel', units: [] }

export function Production({
  data,
  initial,
  memory,
  run,
  action,
  inspect,
  ask,
  open,
  go,
  openPassage,
  showEvent
}) {
  const { head, book, workModules = [] } = data
  const p = head.project,
    base = head.base + 1
  const works = p.works?.some((w) => w.id === 'main') ? p.works : [main, ...(p.works ?? [])]
  const index = useMemo(() => scriptIndex(head), [head])
  const [selected, choose] = usePageState(memory, 'beat', initial)
  const [selectedWork, switchTo] = usePageState(memory, 'work', 'main')
  const [filter, search] = usePageState(memory, 'filter', '')
  const [error, fail] = useState('')
  const track = trackNames(p)
  const list = (p.beats ?? []).filter(
    (b) =>
      !filter.trim() ||
      [b.title, b.id, b.choice, b.intent, b.stakes, ...b.threads.map(track)].some((t) =>
        t?.includes(filter.trim())
      )
  )
  const beat = list.find((b) => b.id === selected) ?? list.at(-1)
  const work = works.find((w) => w.id === selectedWork) ?? works[0]
  const available = workModules.some(
    (m) => m.id === work.module && (!work.moduleVersion || m.version === work.moduleVersion)
  )
  const count = work.units.filter((u) => u.result).length
  const save = async (label, change) => {
    if (change.op === 'beat.put' && index.beats.has(change.id)) return fail('该节点名已使用，请换一个。')
    if (change.op === 'work.plan' && work.units.some((u) => u.id === change.unit))
      return fail('该场次已存在，请换一个名称。')
    const request = crypto.randomUUID()
    fail('')
    if (await run({ op: 'production', book, base, request, label, changes: [change] })) inspect(request)
  }
  const draft = async (w, u) => {
    await ask(
      '请先核对当前世界线和已采纳版本 ' +
        JSON.stringify({ line: book, base }) +
        '，如有变化请停下。只用 world_read 读取 ' +
        JSON.stringify({ scene: { work: w.id, unit: u.id } }) +
        ' 的本场写稿材料。按文风和停笔处写一版，用 work.write 写入该作品和场次，提交审阅。保持时间、剧本和其他作品不变。'
    )
  }
  const download = async () => {
    const result = await action({ op: 'workExport', request: head.request, work: work.id })
    if (!result) return
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([result.markdown], { type: 'text/markdown;charset=utf-8' }))
    link.download = manuscriptFilename(work.title, p.branch, base)
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  return (
    <section className="dwProduction" aria-label="剧本与作品">
      <header>
        <strong>剧本与作品</strong>
        <small>
          {base ? '正史 v' + base : '尚未采纳'}　·　T{head.through}
        </small>
        <button onClick={() => go('threads')}>看并行故事线 ↗</button>
      </header>
      {error && <p role="alert">{error}</p>}
      <div className="dwProdSplit">
        <div>
          <h3>发生了什么</h3>
          {p.beats?.length ? (
            <div className="dwProdPick">
              <input
                type="search"
                aria-label="查找剧本"
                value={filter}
                onChange={(e) => search(e.target.value)}
                placeholder="搜索剧本"
              />
              <select aria-label="选择剧本" value={beat?.id ?? ''} onChange={(e) => choose(e.target.value)}>
                {list.map((b) => (
                  <option key={b.id} value={b.id}>
                    {title(b)} · {b.threads.map(track).join(' / ')}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <p>还没有剧本节点。可选已有事件，补上人物的意图、选择和代价。原文和世界时间保持不变。</p>
          )}
          {beat ? (
            <Evidence beat={index.inspect(beat)} {...{ p, open, showEvent }} />
          ) : (
            !!filter && <small>没有匹配的节点。</small>
          )}
          {!!base && <LinkEvent view={head} save={save} />}
        </div>
        <div key={work.id}>
          <h3>作品怎样呈现</h3>
          <select aria-label="切换作品" value={work.id} onChange={(e) => switchTo(e.target.value)}>
            {works.map((w) => (
              <option key={w.id} value={w.id}>
                {w.title} · {medium(w.module)}
              </option>
            ))}
          </select>
          <div className="dwProdLinks">
            <small>
              已写 {count} / {work.units.length} 场
            </small>
            {(work.id === 'main' ? p.passages.length : count) > 0 && (
              <button onClick={download}>导出已采纳稿</button>
            )}
          </div>
          <p>{work.style?.guide ?? '沿用模块默认文风'}</p>
          {!available && <p>此版本的作品模块未加载，仍可阅读和导出保存的原稿。</p>}
          {!!base && available && (
            <details>
              <summary>调整文风与声线</summary>
              <ProfileForm {...{ p, work, save }} modules={workModules} />
            </details>
          )}
          {!!base && workModules.length > 0 && (
            <details>
              <summary>新建另一部作品</summary>
              <ProfileForm {...{ p, save }} modules={workModules} />
            </details>
          )}
          {beat && !work.units.some((u) => u.beats.includes(beat.id)) && (
            <p>此节点尚未编入本作。可以留作幕后原因。</p>
          )}
          {beat &&
            work.units
              .filter((u) => u.beats.includes(beat.id))
              .map((u) => (
                <Unit
                  key={u.id}
                  w={work}
                  {...{ p, index, u, openPassage }}
                  ask={available ? draft : undefined}
                  save={base && available ? save : undefined}
                />
              ))}
          {!!base && beat && available && (
            <AdaptForm key={beat.id} {...{ p, work, beat, save, index }} through={head.through} />
          )}
          {!!work.units.length && (
            <details>
              <summary>本作顺序 · {work.units.length} 场</summary>
              {work.units.map((u, i) => (
                <div className="dwProdLinks" key={u.id}>
                  <button
                    onClick={() => {
                      search('')
                      choose(u.beats[0])
                    }}
                  >
                    {i + 1}　{u.id}
                  </button>
                  <small>{u.result ? '已有成稿' : '待写'}</small>
                  {i > 0 && (
                    <button
                      aria-label={'上移并送审 · ' + u.id}
                      onClick={() =>
                        save('调整作品顺序 · ' + u.id, {
                          op: 'work.order',
                          work: work.id,
                          unit: u.id,
                          before: work.units[i - 1].id
                        })
                      }
                    >
                      上移送审
                    </button>
                  )}
                </div>
              ))}
            </details>
          )}
        </div>
      </div>
    </section>
  )
}

export function ProductionReview({ proposal, diff }) {
  const prior = proposal.baseline.project,
    p = proposal.project
  if (!diff.fields.some((f) => f === 'beats' || f === 'works')) return null
  const beats = changes(prior.beats ?? [], p.beats ?? [])
  const works = changes(prior.works ?? [], p.works ?? [])
  const index = scriptIndex(proposal)
  return (
    <section className="dwProduction" aria-label="审阅剧本和作品">
      <header>
        <strong>剧本与作品</strong>
        <small>
          节点 {beats.length}　·　作品 {works.length}
        </small>
      </header>
      <div className="dwProdSplit">
        <div>
          <h3>发生了什么</h3>
          {!beats.length && <p>沿用已有剧本</p>}
          {beats.map(({ id, before, after }) => (
            <details key={id} open={beats.length === 1}>
              <summary>
                {title(after ?? before)} · {after ? index.inspect(after).state : '移除'}
              </summary>
              {before && <p>原选择　{before.choice}</p>}
              {after && <Evidence beat={index.inspect(after)} p={p} />}
            </details>
          ))}
        </div>
        <div>
          <h3>作品怎样呈现</h3>
          {!works.length && <p>作品编排和文风保持原样</p>}
          {works.map(({ id, before, after: w }) =>
            w ? (
              <div key={id}>
                <strong>
                  {w.title} · {medium(w.module)}
                </strong>
                {before &&
                  before.units.map((u) => u.id).join('\n') !== w.units.map((u) => u.id).join('\n') && (
                    <p>
                      <b>本作顺序</b>
                      {w.units.map((u) => u.id).join(' → ')}
                    </p>
                  )}
                {before?.style?.version !== w.style?.version && (
                  <div className="dwProof">
                    {before?.style && <small>原文风　{before.style.guide}</small>}
                    <p>{w.style?.guide ?? '恢复默认文风'}</p>
                    {w.style?.examples?.map((t, i) => (
                      <p key={i}>{t}</p>
                    ))}
                    {!!w.style?.avoid?.length && <small>慎用　{w.style.avoid.join('、')}</small>}
                    {w.style?.voices?.map((s) => (
                      <div key={s.actor}>
                        {cast(p)(s.actor)} · {s.voice}
                      </div>
                    ))}
                  </div>
                )}
                {changes(before?.units ?? [], w.units).map(({ id, after: u }) =>
                  u ? (
                    <details key={id} open={w.units.length === 1}>
                      <summary>
                        {id} · {u.result ? '核对成稿' : '核对编排'}
                      </summary>
                      <small>取材　{u.beats.map((b) => title(index.beats.get(b))).join('、')}</small>
                      <Unit {...{ p, w, u, index }} />
                    </details>
                  ) : (
                    <p key={id}>移除场次　{id}</p>
                  )
                )}
              </div>
            ) : (
              <p key={id}>移除作品　{before.title}</p>
            )
          )}
        </div>
      </div>
    </section>
  )
}
