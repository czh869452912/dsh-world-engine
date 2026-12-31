import { perspectiveNames } from '../project/preferences.ts'
import React, { useState } from 'react'
import { perception } from './characters.js'

const labels = {
  scene: '取材范围',
  instructions: '写法要求',
  format: '交稿格式',
  at: '当时',
  tellingAt: '叙述时刻',
  pov: '视角',
  entry: '入场',
  visible: '允许使用',
  view: '叙述范围',
  perceptions: '片段要求',
  prompts: '作者提示序号（不能用作引文依据）',
  index: '材料序号（从 0 起）',
  verbatim: '逐字引用',
  spokenBy: '发话者',
  pace: '节奏',
  transition: '转场',
  reports: '收到的消息',
  via: '途径',
  believes: '相信的内容',
  note: '记忆',
  detail: '细节',
  goal: '表达目标',
  stop: '停笔',
  direction: '本场要求',
  spec: '表演与镜头要求',
  style: '文风',
  guide: '指引',
  examples: '样段',
  avoid: '慎用词',
  voice: '口吻'
}

const choices = {
  spokenBy: { pov: '本人说', other: '别人说，身份未指定' },
  pace: { linger: '展开', brief: '略写' },
  transition: { continue: '接上', cut: '跳切', return: '回到此线' },
  via: perception,
  view: perspectiveNames
}

function fieldValue(key, item) {
  if (key === 'prompts' && Array.isArray(item)) return item.join('、')
  if (key === 'verbatim' && item) return '须保留完整原话'
  if (Object.hasOwn(choices, key) && Object.hasOwn(choices[key], item)) return choices[key][item]
  return item
}

function Fields({ value, indexed }) {
  if (Array.isArray(value))
    return value.length ? (
      <ol start={indexed ? 0 : 1}>
        {value.map((item, i) => (
          <li key={i}>
            <Fields value={item} />
          </li>
        ))}
      </ol>
    ) : (
      <>无</>
    )
  if (!value || typeof value !== 'object') return <>{String(value)}</>
  return (
    <dl>
      {Object.entries(value).map(([key, item]) => (
        <React.Fragment key={key}>
          <dt>{Object.hasOwn(labels, key) ? labels[key] : key}</dt>
          <dd>
            {key === 'at' || key === 'tellingAt' ? 'T' : ''}
            <Fields
              indexed={key === 'visible' || key === 'reports'}
              value={fieldValue(key, item)}
            />
          </dd>
        </React.Fragment>
      ))}
    </dl>
  )
}

// The author sees the exact object the restricted writer would receive. A
// preview does not grant access, and a decision applies only to this snapshot.
export function WritingPreview({ target, action }) {
  const [snapshot, show] = useState()
  const [pending, wait] = useState(false)
  const [failed, fail] = useState(false)
  const [open, expand] = useState(false)
  const key = JSON.stringify(target)
  const current = snapshot?.key === key ? snapshot.data : null
  async function fetchPreview(decide = false) {
    if (pending) return
    wait(true)
    fail(false)
    try {
      const data = decide
        ? await action({ op: 'approveWriting', target, token: current.token, allow: !current.allowed })
        : await action({ op: 'previewWriting', target })
      show(data ? { key, data: decide ? { ...current, allowed: data.allowed } : data } : null)
      fail(!data)
    } finally {
      wait(false)
    }
  }
  return (
    <details
      className="dwGrant"
      onToggle={(e) => {
        const now = e.currentTarget.open
        expand(now)
        if (now) fetchPreview()
        else show(null)
      }}
    >
      <summary>核对独立写稿材料</summary>
      {open && (
        <>
          <small>逐项核对将交给独立会话的材料。主对话仍有作者上下文。</small>
          {current && (
            <>
              <p>
                v{current.base}
                {target.draft ? ' · 草稿第 ' + target.draft.step + ' 步' : ''} ·{' '}
                {current.allowed ? '已允许本场取材' : '尚未授权'}
              </p>
              <Fields value={current.brief} />
              <details>
                <summary>查看完整原始输入</summary>
                <pre>{JSON.stringify(current.brief, null, 2)}</pre>
              </details>
              <button disabled={pending} onClick={() => fetchPreview(true)}>
                {current.allowed ? '撤销本场授权' : '允许独立写稿者使用本场材料'}
              </button>
              <small>仅对当前版本、场次与材料生效。撤销后无法再次取材，已读内容仍留在原会话。</small>
            </>
          )}
          {failed && (
            <button disabled={pending} onClick={() => fetchPreview()}>
              重新核对材料
            </button>
          )}
          {pending && <small role="status">正在核对…</small>}
        </>
      )}
    </details>
  )
}

export function DraftMaterials({ report, action }) {
  const [chosen, choose] = useState(0)
  const targets = report.writingTargets ?? []
  if (!targets.length) return null
  const selected = targets[chosen] ?? targets[0]
  const { title, ...target } = selected
  return (
    <details className="dwGrant">
      <summary>草稿写稿授权 · {targets.length} 场</summary>
      <select
        aria-label="选择授权场次"
        value={targets.indexOf(selected)}
        onChange={(e) => choose(Number(e.target.value))}
      >
        {targets.map(({ title, unit }, i) => (
          <option key={i} value={i}>
            {title} · {unit}
          </option>
        ))}
      </select>
      <WritingPreview key={JSON.stringify(target)} {...{ target, action }} />
    </details>
  )
}
