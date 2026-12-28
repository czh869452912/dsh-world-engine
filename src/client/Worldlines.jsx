import React from 'react'
import { assessAnchors, changedGates, changedLocks, conditionLabel } from '../project/anchors.ts'
const states = {
  met: '已达成',
  pending: '窗口未结束',
  dormant: '未激活',
  unknown: '依据不足',
  violated: '未满足'
}
const levels = { guided: '引导', preferred: '偏好', locked: '锁定', exploratory: '探索' }
export function AnchorReview({ before, view, confirmed, onConfirm }) {
  const rows = assessAnchors(view)
  const changed = changedLocks(before, view.project)
  const gates = view.project.gates ?? []
  const guardChanges = changedGates(before, view.project)
  if (!rows.length && !changed.length && !gates.length && !guardChanges.length) return null
  return (
    <div className="dwBlock dwAnchors">
      {(!!rows.length || !!changed.length) && <strong>故事锚点</strong>}
      {rows.map((r, i) => (
        <section key={r.id}>
          <div className="dwFlex">
            <b>
              {r.title} · {levels[r.strength]}
            </b>
            <span>
              {states[r.state]}
              {r.blocked ? ' · 已阻止采纳' : ''}
            </span>
          </div>
          <small>
            {conditionLabel(view.project.storyAnchors[i])}
            {r.evidence ? '　依据 ' + r.evidence : ''}
          </small>
        </section>
      ))}
      {!!gates.length && <strong>长期规则 · 每次采纳都将复验</strong>}
      {gates.map((g) => (
        <details key={g.id}>
          <summary>{g.title} · {g.check.kind}</summary>
          <pre>{JSON.stringify(g.check, null, 2)}</pre>
        </details>
      ))}
      {(!!changed.length || !!guardChanges.length) && (
        <div className="dwWarnings">
          {guardChanges.map((g) => (
            <details key={g.id}>
              <summary>原长期规则 · {g.title}（{gates.some((x) => x.id === g.id) ? '已修改' : '已移除'}）</summary>
              <pre>{JSON.stringify(g.check, null, 2)}</pre>
            </details>
          ))}
          {changed.map((a) => (
            <p key={a.id}>
              原锁定条件 · {a.title}　{conditionLabel(a)}
              {!view.project.storyAnchors?.some((x) => x.id === a.id) && '（已移除）'}
            </p>
          ))}
          <label>
            <input type="checkbox" checked={confirmed} onChange={(e) => onConfirm(e.target.checked)} />{' '}
            我确认更改上述锁定条件
          </label>
        </div>
      )}
    </div>
  )
}
export function Worldlines({ report: r, save, onSelect, choice }) {
  const [index, set] = React.useState(0)
  const selected = choice ?? index
  const path = r.paths[selected] ?? r.paths[0]
  return (
    <div className="dwPaths">
      <div className="dwFlex">
        <strong>世界线试演</strong>
        <small>
          T{r.from} → T{r.until} ·{' '}
          {r.firstDifference == null ? '事件记录相同' : 'T' + r.firstDifference + ' 首次分岔'}
        </small>
      </div>
      {r.paths.map((p, i) => (
        <button
          key={p.id}
          aria-pressed={selected === i}
          onClick={() => {
            set(i)
            onSelect?.(i)
          }}
        >
          <b>{p.id}</b>
          <span className="dwPathLine">
            {p.events.map((e, j) => (
              <i
                key={j}
                title={e.title}
                style={{ left: ((e.at - r.from) / Math.max(1, r.until - r.from)) * 100 + '%' }}
              />
            ))}
          </span>
          <small>{p.valid ? p.totalEvents + ' 件事' : '校验受阻'}</small>
        </button>
      ))}
      {path.reviewDelta && (
        <div>
          <strong>待复核 {path.reviewDelta.remaining} 条</strong>
          {Object.entries({ added: '新增疑点', resolved: '不再提示', removed: '已移除陈述' }).map(
            ([key, label]) => {
              const group = path.reviewDelta[key]
              return group.total ? (
                <div key={key}>
                  {label} {group.total} · {group.items.map((item) => item.text).join('、')}
                  {group.total > group.items.length && '…'}
                </div>
              ) : null
            }
          )}
          <small>以上为试演结果，不代表作者已确认。</small>
        </div>
      )}
      {path.taskChecks && <div>草稿条件 · {path.taskChecks.ok ? '通过' : '未通过'}</div>}
      {path.events.map((e) => (
        <div key={e.id}>
          <small>T{e.at}</small>　{e.actor}　{e.title}
          {e.status === 'success' ? '' : ' · 未成功'}
        </div>
      ))}
      {path.totalEvents > path.events.length && <small>显示前 {path.events.length} 项</small>}
      {path.blockers?.map((b, i) => (
        <div key={i}>
          <strong>
            计划 T{b.planned} · {b.title}
          </strong>
          <p>
            {b.actor}　{b.key}
            {b.expected !== undefined && (
              <>
                {' '}
                · 要求「{String(b.expected)}」，{b.kind === 'belief' ? '当前认知' : '实际'}「
                {String(b.actual ?? '未知')}」
              </>
            )}
          </p>
          {b.basis && (
            <small>
              T{b.basis.delivered} 收到 · {b.basis.via}　
            </small>
          )}
          <small>{b.hint}</small>
        </div>
      ))}
      {path.anchors.map((a) => (
        <div key={a.id}>
          ◆ {a.title} · {states[a.state]}
          {a.when !== undefined ? ' T' + a.when : ''}
        </div>
      ))}
      {r.shared.map((a) => (
        <div key={a.id}>
          共同锚点 · {path.anchors.find((x) => x.id === a.id)?.title} ·{' '}
          {a.allMet ? '各线均达成' : '尚未全部达成'}
        </div>
      ))}
      {Object.entries(path.facts).map(([k, v]) => (
        <div key={k}>
          {k} · {String(v ?? '未知')}
        </div>
      ))}
      {!!r.differentMinds.length && <small>认知或记忆有差异 · {r.differentMinds.join('、')}</small>}
      {save && r.source && path.recipe && (
        <button
          className="dwSaveLine"
          disabled={!path.valid}
          onClick={() =>
            save({ book: r.book, trial: { ...path.recipe, name: path.id, source: r.source, draft: r.draft } })
          }
        >
          保存选中路径 ↗
        </button>
      )}
    </div>
  )
}
