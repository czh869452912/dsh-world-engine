import React, { useMemo } from 'react'
import { scriptCoverage } from '../project/coverage.ts'
import { workReview } from '../project/workReview.ts'
import { usePageState } from './usePagePosition.js'
import { taskState } from './TaskList.jsx'
import { LocalSamples } from './LocalSamples.jsx'

export function RetainedQuotes({ data, go, action, memory, openPassage }) {
  const { request } = data.head
  const [open, expand] = usePageState(memory, 'retained', false)
  const [cursor, move] = usePageState(memory, 'retainedCursor', null)
  const offset = cursor?.request === request ? cursor.offset : 0
  const [response, set] = React.useState(null)
  React.useEffect(() => {
    if (!open) return
    let live = true
    action({ op: 'retainedQuotes', request, offset }).then((result) => {
      if (live) set(result ?? false)
    })
    return () => {
      live = false
    }
  }, [open, request, offset])
  const list = response?.request === request && response.page.offset === offset ? response : null
  const page = list?.page
  const visit = ({ work, unit, page, position, shot, row }) => {
    if (page) return openPassage(position - 1)
    go('production', undefined, { selection: { work, unit, shot, row } })
  }
  return (
    <details className="dwReviewList dwRetained" open={open} onToggle={(e) => expand(e.currentTarget.open)}>
      <summary>留在作品里的旧引文 · {data.retained} 条</summary>
      <small>这些原句仍在作品里。原引文已移除或移位，不能据此认定读者已知。修改来源时请核对原句。</small>
      {open &&
        (list ? (
          <div>
            {list.items.map((item, i) => (
              <button key={i} onClick={() => visit(item)} data-return-key={'retained:' + (i + offset)}>
                <small>
                  {item.beat} / {item.step} / {item.facet}
                </small>
                <br />
                {item.position
                  ? '手稿第 ' + item.position + ' 段'
                  : item.work + ' · ' + item.unit + ' · ' + (item.shot || '第 ' + item.row + ' 行')}
                {'　「' + item.quote + '」 ↗'}
              </button>
            ))}
            {page.total > page.size && (
              <div className="dwFlex">
                <button
                  disabled={page.previous === undefined}
                  onClick={() => move({ request, offset: page.previous })}
                >
                  上一页
                </button>
                <small>
                  {page.offset + 1}–{page.offset + page.size} / {page.total}
                </small>
                <button
                  disabled={page.next === undefined}
                  onClick={() => move({ request, offset: page.next })}
                >
                  下一页
                </button>
              </div>
            )}
          </div>
        ) : (
          <p role="status">{response === false ? '读取失败，请重新展开' : '正在读取原句…'}</p>
        ))}
    </details>
  )
}

function entries(head) {
  const p = head.project
  const units = new Set()
  const versions = new Map(p.passages.map((t) => [t.id, t.version]))
  const works = (p.works ?? []).flatMap((w) => {
    for (const u of w.units) units.add(JSON.stringify([w.id, u.id]))
    return workReview(w, versions).review.map((r) => ({ ...r, title: w.title }))
  })
  return { units, works, coverage: scriptCoverage(head) }
}

export function ProductionAgenda({ data, go, inspect, showEvent, memory, action }) {
  const { head } = data
  const base = head.base + 1
  const { works, units, coverage } = useMemo(() => entries(head), [head])
  const [open, expand] = usePageState(memory, 'productionAgenda', false)
  const [count, show] = usePageState(memory, 'agendaRows', 6)
  const blocked = [],
    check = [],
    reference = []
  const scene = (item, section) => () =>
    go('production', undefined, {
      selection: { work: item.work, unit: item.unit },
      section
    })
  for (const t of data.tasks) {
    const state = taskState(t, base)
    if (state !== 'blocked' && state !== 'validated' && state !== 'rejected') continue
    const label = { blocked: '待修正', rejected: '已退回', validated: '待送审' }[state]
    const group = state === 'blocked' ? blocked : check
    group.push({
      text: label + ' · ' + (t.caption ?? t.objective) + ' · 第 ' + t.step + ' 步',
      run: () => go('tasks', t.task)
    })
  }
  for (const item of data.pending) {
    if (item.base === base) check.push({ text: '待审阅 · ' + item.label, run: () => inspect(item.request) })
  }
  for (const w of works) {
    const group = w.changed || w.draft ? check : reference
    group.push({
      text: w.title + ' / ' + w.unit + ' · ' + w.reason,
      run: scene(w, w.changed ? 'plan' : undefined)
    })
  }
  for (const sample of data.samples ?? []) {
    const live = units.has(JSON.stringify([sample.work, sample.unit]))
    const text = [sample.work, sample.unit, sample.count + ' 份本地试样', !live && '原场次已移除']
      .filter(Boolean)
      .join(' · ')
    check.push(live ? { text, run: scene(sample, 'samples') } : { text, sample })
  }
  const { unbound, missing, summaries } = coverage
  if (unbound.length)
    reference.push({
      text: '核对未关联原稿 · ' + unbound.length + ' 场',
      run: () => go('production', undefined, { selection: { nodes: true }, section: 'bindings' })
    })
  for (const r of missing)
    reference.push({
      text: '未建节点 · T' + r.at + ' · ' + (r.title ?? r.event),
      run: () => showEvent(r.event)
    })
  for (const r of summaries)
    reference.push({
      text: '待展开 · ' + r.beat,
      run: () => go('production', r.beat, { selection: { nodes: true, beat: r.beat }, fullAct: false })
    })
  if (!blocked.length && !check.length && !reference.length) return null
  const groups = [
    ['无法送审', blocked],
    ['需确认', check],
    ['仅供参考', reference]
  ]
  return (
    <details className="dwReviewList" open={open} onToggle={(e) => expand(e.currentTarget.open)}>
      <summary>
        创作复核 · v{base}　{groups.map(([name, rows]) => name + ' ' + rows.length).join(' · ')}
      </summary>
      <small>
        按当前版本及近期任务汇总。结构检查可核对时长、帧数、原句和来源。请另行核对走位、道具连续性和视角是否泄露。
      </small>
      {open &&
        groups.map(
          ([label, rows]) =>
            !!rows.length && (
              <div key={label}>
                <b>
                  {label} · {rows.length}
                </b>
                {rows.slice(0, count).map(({ text, run, sample }, i) =>
                  sample ? (
                    <div key={i}>
                      <p>{text}</p>
                      <LocalSamples w={{ id: sample.work }} u={{ id: sample.unit }} {...{ head, action }} />
                    </div>
                  ) : (
                    <button key={i} data-return-key={'agenda:' + label + i} onClick={run}>
                      {text} ↗
                    </button>
                  )
                )}
              </div>
            )
        )}
      {open && groups.some(([, rows]) => rows.length > count) && (
        <button onClick={() => show(count + 12)}>查看更多复核项</button>
      )}
    </details>
  )
}
