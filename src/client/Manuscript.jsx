import { manuscriptScenes } from '../project/chronology.ts'
import { SceneJump, SceneMark } from './Chronology.jsx'
import { downloadWork } from './workDownload.js'
import { usageEvidence } from '../project/historyReview.ts'
import { assessDelivery } from '../project/delivery.ts'
import React, { useState, useRef, useLayoutEffect } from 'react'
import { chaptersOf } from '../project/chapters.ts'
import { reveal, usePageState } from './usePagePosition.js'

export function PassagePosition({ index, total, pick, passages, disabled = false }) {
  const dropdown = passages && total <= 120
  return (
    <form
      className="line"
      onSubmit={(e) => {
        e.preventDefault()
        if (!disabled && !dropdown) pick(e.currentTarget.elements.number.valueAsNumber - 1)
      }}
    >
      <button type="button" aria-label="上一段" disabled={!index || disabled} onClick={() => pick(index - 1)}>
        ‹
      </button>
      {dropdown ? (
        <select
          aria-label="选择段落"
          disabled={disabled}
          value={index}
          onChange={(e) => pick(Number(e.target.value))}
        >
          {passages.map((t, i) => (
            <option value={i} key={t.id}>
              {t.chapter || '正文'} · 第 {i + 1} 段
            </option>
          ))}
        </select>
      ) : (
        <>
          <input
            type="number"
            key={index}
            name="number"
            required
            min={1}
            max={total}
            disabled={disabled}
            aria-label="选择段落"
            defaultValue={index + 1}
          />
          <button type="submit" disabled={disabled}>
            定位
          </button>
        </>
      )}
      <button
        type="button"
        aria-label="下一段"
        disabled={index + 1 >= total || disabled}
        onClick={() => pick(index + 1)}
      >
        ›
      </button>
    </form>
  )
}

export function ReadingTools({ size, resize, reading, read }) {
  return (
    <div className="line">
      <button aria-label="减小字号" disabled={size <= 14} onClick={() => resize(size - 2)}>
        A−
      </button>
      <button aria-label="增大字号" disabled={size >= 26} onClick={() => resize(size + 2)}>
        A+
      </button>
      <button aria-pressed={reading} onClick={() => read(!reading)}>
        {reading ? '显示目录' : '专注阅读'}
      </button>
    </div>
  )
}

export function Passage({ page, pin, pinned, base, size, reading, edit, children }) {
  const [hasRange, setRange] = useState(false)
  const field = useRef()
  useLayoutEffect(() => {
    const el = field.current
    const fit = () => {
      el.style.height = '0px'
      el.style.height = el.scrollHeight + 4 + 'px'
    }
    let width = 0
    const observer = new ResizeObserver(() => {
      if (el.clientWidth !== width) {
        width = el.clientWidth
        fit()
      }
    })
    observer.observe(el)
    fit()
    return () => observer.disconnect()
  }, [page.text, size, reading])
  useLayoutEffect(() => {
    const el = field.current
    if (pinned?.base === base && pinned.passage === page.id) el.setSelectionRange(pinned.start, pinned.end)
    const sync = () => setRange(el.selectionStart !== el.selectionEnd)
    sync()
    el.addEventListener('selectionchange', sync)
    el.addEventListener('select', sync)
    return () => {
      el.removeEventListener('selectionchange', sync)
      el.removeEventListener('select', sync)
    }
  }, [base, page.id, pinned?.base, pinned?.passage, pinned?.start, pinned?.end])
  return (
    <div className="dwSelected">
      <textarea aria-label="正史原文" readOnly ref={field} rows={1} value={page.text} />
      <div className="line">
        <button onClick={edit}>改写本段</button>
        <button className="primary" onClick={() => pin(field.current, page)}>
          {hasRange ? '引用选段到对话' : '引用整段到对话'}
        </button>
        {children}
      </div>
    </div>
  )
}

export function Manuscript({
  memory,
  action,
  head,
  p,
  page,
  index,
  jump,
  base,
  edit,
  draft,
  sendDraft,
  merge,
  pin,
  pinned,
  scripted,
  size,
  resize,
  reading,
  read,
  review,
  current,
  showEvent,
  label,
  go
}) {
  const main = p.works?.find((w) => w.id === 'main')
  const staged = React.useMemo(() => !!main && !assessDelivery(main).complete, [main])
  const download = () => downloadWork(action, head, 'main', p.world, staged)
  const [term, find] = usePageState(memory, 'term', '')
  const unit = React.useMemo(() => main?.units.find((u) => u.result?.pages?.includes(page?.id)), [main, page])
  const citations = React.useMemo(
    () => (unit ? usageEvidence(p, main, unit).filter((e) => e.active && e.page === page?.id) : []),
    [unit, main, page, p]
  )
  const targets = React.useMemo(
    () => (scripted && main ? main.units.filter((u) => (u.result?.pages?.length ?? 0) < 100) : []),
    [scripted, main]
  )
  const appending = !!draft?.unit
  const options = React.useMemo(() => {
    if (!appending) return null
    const titles = new Map(p.beats?.map((b) => [b.id, b.title]))
    const position = new Map(main.units.map((u, i) => [u.id, i + 1]))
    return targets.map((u) => (
      <option key={u.id} value={u.id}>
        第 {position.get(u.id)} 场 · {u.beats.map((id) => titles.get(id) ?? id).join('、')}
        {u.result?.draft && ' · 阶段稿'}
      </option>
    ))
  }, [appending, targets, p.beats, main])
  const paper = useRef()
  const chapters = React.useMemo(() => chaptersOf(p.passages), [p.passages])
  const chapter = chapters.find((c) => index >= c.start && index < c.start + c.items.length)
  const scenes = React.useMemo(() => manuscriptScenes(head), [head])
  const groups = chapter
    ? scenes.filter((g) => g.from > chapter.start && g.to <= chapter.start + chapter.items.length)
    : []
  const starts = new Map(groups.map((g) => [g.first, g]))
  const selected = groups.find((g) => g.from <= index + 1 && g.to > index)
  const needle = term.trim().toLowerCase()
  const hits = needle
    ? p.passages.flatMap((t, i) => {
        const at = t.text.toLowerCase().indexOf(needle)
        return at < 0 && !t.chapter?.toLowerCase().includes(needle)
          ? []
          : [{ i, text: t.text.slice(Math.max(0, at - 12), Math.max(0, at) + 38) }]
      })
    : []
  useLayoutEffect(() => {
    const el = paper.current?.querySelector('.dwSelected')
    if (el) reveal(el)
  }, [index, reading, !!draft])
  const pick = (n) => {
    jump(n)
    find('')
  }
  return (
    <div className={'dwBook' + (reading ? ' dwQuiet' : '')} style={{ '--size': size + 'px' }}>
      {!reading && (
        <aside>
          <div className="dwFlex">
            <strong>目录</strong>
            <small>
              {chapters.length} 章 · {p.passages.length} 段
            </small>
          </div>
          <input
            type="search"
            placeholder="查找章节或正文"
            aria-label="检索手稿"
            value={term}
            disabled={!!draft}
            onChange={(e) => find(e.target.value)}
          />
          <div className="dwOutline">
            {needle ? (
              <>
                <small>{hits.length} 个匹配段落</small>
                {hits.map(({ i, text }) => (
                  <button key={i} disabled={!!draft} onClick={() => pick(i)}>
                    <small>第 {i + 1} 段</small>
                    {text}
                  </button>
                ))}
              </>
            ) : (
              chapters.map((c) => (
                <button
                  key={c.start}
                  aria-pressed={c === chapter}
                  disabled={!!draft}
                  onClick={() => pick(c.start)}
                >
                  <span>{c.title}</span>
                  <small>{c.characters} 字</small>
                </button>
              ))
            )}
          </div>
        </aside>
      )}
      <div className="dwPaper" ref={paper}>
        <div className="dwFlex dwTools">
          <PassagePosition
            {...{ index, pick }}
            passages={p.passages}
            total={p.passages.length}
            disabled={!!draft}
          />
          <ReadingTools {...{ size, resize, reading, read }} />
        </div>
        {draft ? (
          <div className="dwDraft">
            {draft.unit && (
              <label>
                追加到本稿场次
                <select
                  aria-label="追加到本稿场次"
                  value={draft.unit}
                  onChange={(e) => edit({ ...draft, unit: e.target.value })}
                >
                  {options}
                </select>
              </label>
            )}
            {draft.unit && targets.find((u) => u.id === draft.unit)?.result?.draft && (
              <small>追加后本场仍为阶段稿，不计入读者进度。</small>
            )}
            <input
              aria-label="章节"
              value={draft.chapter}
              onChange={(e) => edit({ ...draft, chapter: e.target.value })}
            />
            <textarea
              aria-label="修改正文"
              rows={10}
              value={draft.text}
              onChange={(e) => edit({ ...draft, text: e.target.value })}
            />
            <small>
              {Array.from(draft.text).length} 字 ·{' '}
              {draft.base !== base ? '正史已更新，请复制草稿后重新编辑。' : '仅在本面板暂存，关闭前请送审。'}
            </small>
            <div className="line">
              <button onClick={() => edit(null)}>取消编辑</button>
              <button
                className="primary"
                disabled={draft.base !== base || !draft.text.trim() || !draft.chapter.trim()}
                onClick={sendDraft}
              >
                送审
              </button>
            </div>
          </div>
        ) : (
          <>
            {chapter && (
              <article>
                <small>
                  第 {chapters.indexOf(chapter) + 1} 章　/　{chapter.items.length} 段 · {chapter.characters}{' '}
                  字
                </small>
                <h2>{chapter.title}</h2>
                {!reading && <SceneJump {...{ groups, index, pick }} />}
                {chapter.items.map((t, n) => (
                  <React.Fragment key={t.id}>
                    {!reading && <SceneMark group={starts.get(t.id)} />}
                    {chapter.start + n === index ? (
                      <Passage
                        key={t.id}
                        {...{ page, pin, pinned, base, size, reading }}
                        edit={() => edit({ ...page, chapter: chapter.title, base })}
                      >
                        {!reading && selected?.checkDialogue && (
                          <button
                            className="dwDialogueCheck"
                            onClick={() => go('production', selected.checkDialogue.beat)}
                          >
                            对方 {selected.checkDialogue.count} 句对白均未选入本场 · 核对取材 ↗
                          </button>
                        )}
                        {citations.map(({ reference: { beat, step }, link }, i) => (
                          <button
                            key={i}
                            className="dwPassageSource"
                            title={link.quote}
                            onClick={() => go('production', beat, { targetStep: { beat, step } })}
                          >
                            本段取材 · {p.beats?.find((b) => b.id === beat)?.title ?? beat} · {step} ↗
                          </button>
                        ))}
                        {!!unit?.beats.length && (
                          <details className="dwPassagePlan">
                            <summary>
                              {citations.length ? '同场编排' : '本段未标引文 · 查看编排'} ·{' '}
                              {unit.beats.length} 场
                            </summary>
                            {unit.beats.map((id) => (
                              <button key={id} onClick={() => go('production', id)}>
                                剧情 · {p.beats?.find((b) => b.id === id)?.title ?? id} ↗
                              </button>
                            ))}
                          </details>
                        )}
                        {current && (
                          <button
                            data-return-key={'passage-event:' + t.id}
                            onClick={() => showEvent(current.id)}
                          >
                            T{current.at} · {selected?.title ?? label(current)}
                          </button>
                        )}
                      </Passage>
                    ) : (
                      <button key={t.id} className="dwProse" onClick={() => pick(chapter.start + n)}>
                        {t.text}
                      </button>
                    )}
                  </React.Fragment>
                ))}
              </article>
            )}
            {!page && (
              <p>
                {scripted
                  ? '暂无小说正文。先在世界剧本中安排情节，确定改编场次后即可起笔。'
                  : '暂无正文，可从对话或面板起笔。'}
              </p>
            )}
            <details className="dwManuscriptTools">
              <summary>{page ? '整理章节与导出' : '手动起笔'}</summary>
              <div className="line">
                {scripted && !targets.length ? (
                  <button onClick={() => go('production')}>查看剧本与作品 ↗</button>
                ) : (
                  <button
                    onClick={() =>
                      edit({
                        base,
                        text: '',
                        chapter: chapter?.title || '第一章',
                        unit: (targets.includes(unit) ? unit : targets.at(-1))?.id
                      })
                    }
                  >
                    追加一段
                  </button>
                )}
                {chapter?.start > 0 && (
                  <button onClick={() => merge(chapter)} title="仅调整本章的章名，保留正文、段落和场景">
                    并入上一章送审
                  </button>
                )}
                {p.passages.length > 0 && (
                  <button onClick={download} title={'当前世界线 v' + base + ' 的全部已采纳正文'}>
                    {staged ? '导出阶段稿 Markdown' : '导出正文 Markdown'}
                  </button>
                )}
              </div>
            </details>
            <div className="line">
              {review.promises.length > 0 && (
                <button data-return-key="passage-clues" onClick={() => go('promises')}>
                  截至第 {index + 1} 段 · {review.promises.length} 条伏笔
                </button>
              )}
            </div>
            {review.promises.map((q, i) => (
              <div key={i}>
                <small>
                  {q.title} · {q.state}
                </small>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  )
}
