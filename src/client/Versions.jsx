import React, { useLayoutEffect, useRef, useState } from 'react'

const short = (hash) => hash?.slice(0, 8) ?? '尚未保存'
function Value({ value }) {
  if (value === undefined) return <em>删除此项</em>
  let parsed
  try {
    parsed = JSON.parse(value)
  } catch {}
  const title = typeof parsed === 'string' ? parsed : (parsed?.text ?? parsed?.title ?? parsed?.name)
  return title ? (
    <span>{title}</span>
  ) : (
    <code>
      {value}
      {value.length === 480 ? '…' : ''}
    </code>
  )
}
const label = {
  entities: '档案',
  claims: '陈述',
  gates: '长期规则',
  actions: '行动',
  beats: '剧本',
  passages: '正文',
  goals: '目标',
  rules: '规则',
  works: '作品',
  storyAnchors: '锚点',
  relations: '关系',
  promises: '伏笔',
  domains: '属性',
  assets: '素材',
  '(order)': '顺序'
}
const pathText = ([group, ...rest]) => [label[group] ?? group, ...rest].join(' / ')

export function ReviewSource({ review: r }) {
  return (
    <div className="dwBranchOrigin">
      <b>工作分支合并</b>　{r.source} <code>{short(r.incoming)}</code> → {r.branch}{' '}
      <code>{short(r.target)}</code>
      <small>
        共同祖先 {short(r.ancestor)} · 检查规则 {r.checker} · 候选 {short(r.candidate)}
      </small>
      <small>采纳时，Git 历史会同时保留合并前的本机正式版和来源版本。</small>
    </div>
  )
}

function Conflicts({ report, choices, choose }) {
  const [page, setPage] = useState(0)
  const rows = report.conflicts
  if (!rows.length) return null
  return (
    <section>
      <h4>冲突处理 · {rows.length} 项</h4>
      <p>逐项选择要保留的内容。顺序冲突会保留两边的新增项。选择后重新比较，再核对完整提案。</p>
      {rows.slice(page, page + 6).map((row) => (
        <fieldset key={row.key}>
          <legend>{pathText(row.path)}</legend>
          <details>
            <summary>共同祖先</summary>
            <pre>{row.base ?? '没有此项'}</pre>
          </details>
          {['local', 'incoming'].map((side) => (
            <label key={side} className="dwBranchChoice">
              <span className="dwChoiceHeading">
                <input
                  type="radio"
                  name={row.key}
                  checked={choices[row.key] === side}
                  onChange={() => choose({ ...choices, [row.key]: side })}
                />
                {side === 'local' ? '保留本地' : '采用来源'}
              </span>
              <Value value={row[side]} />
            </label>
          ))}
          <details>
            <summary>核对原始字段</summary>
            {['local', 'incoming'].map((side) => (
              <pre key={side}>
                {row[side] ?? '删除此项'}
                {row[side]?.length === 480 ? '…' : ''}
              </pre>
            ))}
          </details>
        </fieldset>
      ))}
      {rows.length > 6 && (
        <div className="dwBranchLine">
          <button disabled={page <= 0} onClick={() => setPage(page - 6)}>
            上一页
          </button>
          <small>
            {page + 1} – {Math.min(page + 6, rows.length)} / {rows.length}
          </small>
          <button disabled={page + 6 >= rows.length} onClick={() => setPage(page + 6)}>
            下一页
          </button>
        </div>
      )}
    </section>
  )
}

function MergeSummary({ report: r }) {
  const checks = r.checks
  if (r.unresolved) return null
  return (
    <>
      {r.error && <p role="alert">{r.error}</p>}
      {checks && (
        <section>
          <h4>{checks.ok ? '重放与结构检查通过' : '需要先修复再送审'}</h4>
          <small>
            共同祖先 {short(r.ancestor)} · {checks.version} · 候选 {short(checks.candidate)}
          </small>
          <p>变更范围　{r.fields.map((k) => label[k] ?? k).join('、') || '仅分支历史'}</p>
          {!!r.changes.length && (
            <details>
              <summary>来源改动 · {r.total} 项</summary>
              <ul>
                {r.changes.map((p, i) => (
                  <li key={i}>{pathText(p)}</li>
                ))}
              </ul>
              {r.total > r.changes.length && <small>显示前 {r.changes.length} 项。完整改动见审阅。</small>}
            </details>
          )}
          <div className="dwBranchLine">受影响事件　{r.impact.after.count} 项</div>
          {!!r.impact.after.passages.length && <p>关联段落　{r.impact.after.passages.join('、')}</p>}
          {!!r.impact.after.promises.length && <p>关联伏笔　{r.impact.after.promises.join('、')}</p>}
          {!!checks.locks.length && <p className="dwWarnings">变更已锁定锚点　{checks.locks.join('、')}</p>}
          {!!checks.changedGates?.length && (
            <p className="dwWarnings">变更长期规则　{checks.changedGates.join('、')}</p>
          )}
          {checks.gates?.map((g) => (
            <p key={g.gate.id} className={g.ok ? '' : 'dwWarnings'}>
              {g.ok ? '通过' : '未通过'} · {g.gate.title}　{g.reason || g.kind}
            </p>
          ))}
          {!!checks.stale.length && <p role="alert">失效引用　{checks.stale.join('、')}</p>}
          {checks.anchors?.map((x) => (
            <p key={x.id}>
              {x.title} · {x.state} · 截至 T{x.end}
            </p>
          ))}
          {checks.issues.map((x, i) => (
            <p key={i} role="alert">
              {x.reason}
            </p>
          ))}
          {checks.responses?.map((x, i) => (
            <p key={i} role="alert">
              回应依据失效　{x.reason ?? x.id ?? JSON.stringify(x)}
            </p>
          ))}
          {checks.earlyQuotes.map((x) => (
            <p key={x.passage} className="dwWarnings">
              第 {x.position} 段在 T{x.at} 使用了 T{x.delivered} 才送达的原话，请核对叙事顺序。
            </p>
          ))}
          {!!checks.claims && (
            <p className="dwWarnings">另有 {checks.claims.total} 条陈述的依据或解释待复核。</p>
          )}
        </section>
      )}
    </>
  )
}

function OpenBranch({ catalog, call, work, run, busy }) {
  const [repository, select] = useState('')
  const [name, setName] = useState('')
  const [preview, show] = useState()
  const [title, rename] = useState('')
  const [history, list] = useState()
  const [revision, pick] = useState('')
  const [local, create] = useState('')
  const item = catalog.find((r) => r.repository === repository)
  const branches = item?.branches ?? []
  const branch = branches.find((b) => b.name === name)
  const asNew = name.startsWith('origin/') || (revision && revision !== branch?.commit)
  const readHistory = (offset = 0) =>
    work(async () => {
      const result = await call('history', { repository, branch: name, tip: branch.commit, offset })
      list({ ...result, offset })
      pick('')
      show()
    })
  const inspect = () =>
    work(async () => {
      const p = await call('inspect', {
        repository,
        branch: name,
        commit: revision || branch.commit,
        tip: branch.commit
      })
      show(p)
      rename(p.title)
      const suggested = name.replace(/^origin\//, '')
      create(asNew && !branches.some((b) => b.name === suggested) ? suggested : '')
    })
  return (
    <>
      <p>从本机的 Git 版本库打开独立工作副本。原书和其他工作分支会保留。只打开可信来源。</p>
      {!catalog.length ? (
        <p role="status">
          还没有版本库。在已有作品的「更多选项」打开「版本与分支」，或先将私有版本库克隆至本机。
        </p>
      ) : (
        <>
          <label>
            世界工程
            <select
              value={repository}
              disabled={busy}
              onChange={(e) => {
                select(e.target.value)
                setName('')
                list()
                pick('')
                show()
              }}
            >
              <option value="">选择工程</option>
              {catalog.map((r) => (
                <option key={r.repository} value={r.repository} disabled={r.unavailable}>
                  {r.title ?? '不可用'} · {short(r.repository)}
                </option>
              ))}
            </select>
          </label>
          {item && (
            <label>
              工作分支
              <select
                aria-label="工作分支"
                value={name}
                disabled={busy}
                onChange={(e) => {
                  setName(e.target.value)
                  list()
                  pick('')
                  show()
                }}
              >
                <option value="">选择工作分支</option>
                {branches.map((b) => (
                  <option key={b.name} value={b.name}>
                    {b.name} · {short(b.commit)}
                  </option>
                ))}
              </select>
            </label>
          )}
          {branch && history && (
            <>
              <label>
                Git 提交
                <select
                  value={revision}
                  aria-label="Git 提交"
                  disabled={busy}
                  onChange={(e) => {
                    pick(e.target.value)
                    show()
                  }}
                >
                  <option value="">最新提交 · {short(branch.commit)}</option>
                  {history.rows
                    .filter((r) => r.commit !== branch.commit)
                    .map((r) => (
                      <option key={r.commit} value={r.commit}>
                        {short(r.commit)} · {r.message}
                      </option>
                    ))}
                </select>
              </label>
              {(history.offset > 0 || history.nextOffset !== null) && (
                <div className="dwBranchLine">
                  <button disabled={busy || !history.offset} onClick={() => readHistory(history.offset - 20)}>
                    较新提交
                  </button>
                  <button
                    disabled={busy || history.nextOffset === null}
                    onClick={() => readHistory(history.nextOffset)}
                  >
                    更早提交
                  </button>
                </div>
              )}
            </>
          )}
          {branch && !preview && (
            <footer>
              {!history && (
                <button disabled={busy} onClick={() => readHistory()}>
                  浏览历史
                </button>
              )}
              <button disabled={busy} onClick={inspect}>
                预览工作副本
              </button>
            </footer>
          )}
          {preview && (
            <>
              <section>
                <h4>
                  {preview.title} · {preview.storyline} · T{preview.through}
                </h4>
                <small>
                  {preview.events} 件事 · {preview.entities} 份档案 · {preview.claims} 条陈述 ·{' '}
                  {preview.passages} 段正文 · {preview.assets} 份素材
                </small>
                {preview.draft && (
                  <p>另含未采纳草稿「{preview.draft}」。只恢复工作进度，不会自动继续或采纳。</p>
                )}
                {!!preview.gates?.length && <p>长期规则　{preview.gates.join('、')}</p>}
              </section>
              {asNew && (
                <label>
                  新本地分支名
                  <input
                    aria-label="新本地分支名"
                    maxLength={100}
                    value={local}
                    onChange={(e) => create(e.target.value)}
                  />
                  <small>从 {short(preview.commit)} 创建，原分支和已采纳版本保持不变。</small>
                </label>
              )}
              <label>
                本机书架名称
                <input value={title} maxLength={200} onChange={(e) => rename(e.target.value)} />
              </label>
              <footer>
                <button
                  disabled={busy || !title.trim() || !!(asNew && !local.trim())}
                  className="primary"
                  onClick={() =>
                    work(async () => {
                      await run(
                        {
                          op: 'versionOpen',
                          repository,
                          branch: name,
                          commit: preview.commit,
                          tip: branch.commit,
                          localBranch: asNew ? local.trim() : undefined,
                          title: title.trim()
                        },
                        (msg) => {
                          throw Error(msg)
                        }
                      )
                    })
                  }
                >
                  打开独立副本
                </button>
              </footer>
            </>
          )}
        </>
      )}
    </>
  )
}

function ManageBranches({ state: s, work, call, refresh, inspect, busy }) {
  const [draft, carry] = useState('')
  const [message, describe] = useState('')
  const [name, setName] = useState('')
  const [source, select] = useState('')
  const [report, show] = useState()
  const [choices, choose] = useState({})
  const [changed, mark] = useState(false)
  const [notice, tell] = useState('')
  const selected = s.branches?.find((b) => b.name === source)
  const reset = () => {
    show()
    choose({})
    mark(false)
    tell('')
    select('')
  }
  const compare = () =>
    work(async () => {
      const result = await call('compare', { branch: source, commit: selected.commit, choices })
      show(result)
      mark(false)
    })
  const submit = () =>
    work(async () => {
      const result = await call('propose', {
        branch: source,
        commit: selected.commit,
        choices,
        proof: report.proof
      })
      await inspect(result.request)
    })
  const save = () =>
    work(async () => {
      reset()
      await call('save', { message: message.trim() || undefined })
      await refresh()
      describe('')
      tell('已保存本地 Git 版本。')
    })
  const fork = () =>
    work(async () => {
      const selected = s.drafts?.find((d) => d.task + '@' + d.step === draft)
      if (draft && !selected) throw Error('草稿已变化，请重新选择')
      const result = await call('fork', {
        name: name.trim(),
        draft: selected && { task: selected.task, step: selected.step }
      })
      carry('')
      reset()
      setName('')
      await refresh()
      tell('已创建 ' + result.branch + '。请在新会话的「选择世界」里点「打开工作分支」。')
    })
  return (
    <>
      {s.linked ? (
        <div className="dwBranchOrigin">
          <b>{s.branch}</b>　<code>{short(s.cursor)}</code> · 书库 v{s.revision}
          <small>
            {s.unfinished
              ? '引用更新待完成'
              : !s.tip
                ? '本地分支已移除。可从当前正式版新建分支。'
                : s.advanced
                  ? '此分支有新提交，请比较后合入'
                  : s.dirty
                    ? '有已采纳内容尚未保存至 Git'
                    : '已与本地分支一致'}
          </small>
        </div>
      ) : (
        <>
          <h3>为这条世界线建立版本库</h3>
          <p>
            把已采纳的 v{s.revision} 和引用的工程素材保存到本机
            Git。对话、草稿、其他世界线和授权不会进入版本库。
          </p>
          <p>每个工作分支都可以独立修稿。合并前会重放历史并交给你审阅。</p>
        </>
      )}
      {(!s.linked || s.unfinished || (s.dirty && !s.advanced)) && (
        <>
          {!s.unfinished && (
            <label>
              版本说明（选填）
              <input
                maxLength={200}
                value={message}
                placeholder={'保存已采纳版本 ' + s.revision}
                onChange={(e) => describe(e.target.value)}
              />
            </label>
          )}
          <footer>
            <button className="primary" disabled={busy} onClick={save}>
              {s.linked ? (s.unfinished ? '继续保存' : '保存版本') : '建立本地版本库'}
            </button>
          </footer>
        </>
      )}
      {notice && <p role="status">{notice}</p>}
      {s.linked && !s.unfinished && (
        <>
          {!report && (
            <section>
              <h4>从当前正式版本新建分支</h4>
              {!!s.drafts?.length && (
                <label>
                  可携带一份本会话的在写稿
                  <select
                    aria-label="携带草稿"
                    disabled={busy}
                    value={draft}
                    onChange={(e) => carry(e.target.value)}
                  >
                    <option value="">只保存已采纳版本</option>
                    {s.drafts.map((d) => (
                      <option key={d.task} value={d.task + '@' + d.step}>
                        {d.objective} · 第 {d.step} 步
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {draft && (
                <p className="dwWarnings">
                  草稿、目标、证据和待办将保留在 Git 历史中。请只在可信的私有仓库中共享。
                </p>
              )}
              <div className="dwBranchLine">
                <input
                  aria-label="新工作分支名"
                  maxLength={100}
                  placeholder="例如 修订/第三卷"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <button disabled={!name.trim() || busy} onClick={fork}>
                  新建分支
                </button>
              </div>
            </section>
          )}
          <section>
            <h4>合并到 {s.branch}</h4>
            {s.dirty && <p>本机正式版尚未保存。采纳合并提案时，这一版也会完整保留在 Git 历史中。</p>}
            <div className="dwBranchLine">
              <select
                aria-label="来源工作分支"
                value={source}
                disabled={busy}
                onChange={(e) => {
                  reset()
                  select(e.target.value)
                }}
              >
                <option value="">选择要比较的分支</option>
                {s.branches
                  .filter((b) => b.commit !== s.cursor && (!s.advanced || b.commit === s.tip))
                  .map((b) => (
                    <option value={b.name} key={b.name}>
                      {b.name} · {short(b.commit)}
                    </option>
                  ))}
              </select>
              {report ? (
                <button disabled={busy} onClick={reset}>
                  取消比较
                </button>
              ) : (
                <button disabled={!selected || busy} onClick={compare}>
                  比较差异
                </button>
              )}
            </div>
            {!report && (
              <small>
                对比本地已采纳的内容。相同的版本会自动隐藏。可先用 Git 获取其他设备的提交，再刷新。
              </small>
            )}
          </section>
          {report && (
            <>
              <Conflicts
                key={report.stamp}
                report={report}
                choices={choices}
                choose={(value) => {
                  choose(value)
                  mark(true)
                }}
              />
              {!changed && <MergeSummary report={report} />}
              <footer>
                {changed ? (
                  <button disabled={busy} onClick={compare}>
                    应用选择并比较
                  </button>
                ) : (
                  <button className="primary" disabled={busy || !report.canPropose} onClick={submit}>
                    提交合并审阅
                  </button>
                )}
              </footer>
            </>
          )}
          <details>
            <summary>跨设备同步</summary>
            <p>版本库包含未公开作品。仅在自己的设备或可信的私有仓库之间传递。</p>
            <label>
              本机裸仓库路径
              <input readOnly onFocus={(e) => e.target.select()} value={s.directory} />
            </label>
            <p>
              可从此目录用 Git 推送工作分支。在另一台设备的 world-git 目录克隆同名裸仓库，再从新会话打开分支。
            </p>
            <small>
              已配置 origin 时，在裸仓库目录执行以下命令获取远端分支。刷新后比较 origin 下的版本。
            </small>
            <pre>git fetch origin "refs/heads/*:refs/remotes/origin/*"</pre>
          </details>
        </>
      )}
      <footer>
        <button
          disabled={busy}
          onClick={() =>
            work(async () => {
              reset()
              await refresh()
            })
          }
        >
          刷新分支
        </button>
      </footer>
    </>
  )
}

export function Versions({ data, send, run, close, inspect }) {
  const dialog = useRef(null)
  const version = data?.head ?? data?.directory
  const [state, show] = useState()
  const [busy, wait] = useState(false)
  const [error, fail] = useState('')
  const label = data ? '版本与分支' : '打开工作分支'
  const call = (kind, args = {}) =>
    send({
      op: 'versions',
      version: { kind, ...(data && { book: data.book, request: version.request }), ...args }
    })
  const work = async (fn) => {
    wait(true)
    fail('')
    try {
      await fn()
    } catch (e) {
      fail(e.message || String(e))
    } finally {
      wait(false)
    }
  }
  const refresh = async () => show(await call(data ? 'status' : 'catalog'))
  useLayoutEffect(() => {
    const el = dialog.current
    el.showModal()
    work(refresh)
    return () => el.close()
  }, [])
  const review = async (request) => {
    if (await run({ op: 'state' }, fail)) {
      close()
      inspect(request)
    }
  }
  return (
    <dialog
      className="dwIndex dwProjectFile dwVersions"
      ref={dialog}
      aria-label={label}
      onCancel={(e) => (busy ? e.preventDefault() : close())}
      onClick={(e) => {
        if (e.target === dialog.current && !busy) close()
      }}
    >
      <div>
        <header>
          <strong>{label}</strong>
          <small>Git</small>
          <button disabled={busy} onClick={close}>
            关闭
          </button>
        </header>
        {state && data && <ManageBranches {...{ state, work, call, refresh, busy }} inspect={review} />}
        {state && !data && <OpenBranch catalog={state.repositories} {...{ call, work, run, busy }} />}
        {busy && <small role="status">正在核对版本…</small>}
        {error && <p role="alert">{error}</p>}
      </div>
    </dialog>
  )
}
