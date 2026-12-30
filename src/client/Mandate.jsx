import React, { useState } from 'react'
import { reference } from './composer.js'

const scopes = { read: '只查阅与试演', draft: '只留草稿', review: '允许送审' }

export function Mandate({ action, ask, fail, refresh, base, value }) {
  const [edit, set] = useState(null)
  const [busy, wait] = useState(false)
  const save = async (next) => {
    wait(true)
    try {
      if (await action({ op: 'mandate', base, value: next })) {
        set(null)
        await refresh()
      }
    } catch (error) {
      fail(String(error))
    } finally {
      wait(false)
    }
  }
  if (!edit)
    return (
      <div className="dwMandate">
        <div className="dwFlex">
          <button onClick={() => set(value ?? { mode: 'draft' })}>
            {value ? '委托范围 · ' + scopes[value.mode] : '设置委托范围'}
          </button>
          {value && ask && (
            <button
              onClick={() =>
                ask(
                  reference(
                    '创作委托',
                    [value.objective, scopes[value.mode], value.source, value.stop]
                      .filter(Boolean)
                      .join(' · '),
                    { mandate: value },
                    '请用 world_read() 确认当前授权。仅在作者要求下开始工作。遇到未决问题或达到约定轮次时先停下报告，勿自动延长。'
                  )
                ).catch((e) => fail(String(e)))
              }
            >
              引用到对话
            </button>
          )}
        </div>
        {value?.objective && <small>{value.objective}</small>}
        {value && (
          <small>
            {[value.source, value.stop, value.rounds && '建议至多 ' + value.rounds + ' 轮']
              .filter(Boolean)
              .join(' · ')}
          </small>
        )}
      </div>
    )
  const field = (key) => ({
    value: edit[key] ?? '',
    onChange: (e) => set({ ...edit, [key]: e.target.value || undefined })
  })
  return (
    <form
      className="dwMandate"
      onSubmit={(e) => {
        e.preventDefault()
        save({ ...edit, rounds: edit.rounds ? Number(edit.rounds) : undefined })
      }}
    >
      <label>
        本会话 · Agent 权限
        <select {...field('mode')}>
          {Object.entries(scopes).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <small>保存后立即生效。新稿保留创建时的委托，已有稿件遵守两者中更严格的权限。只有你能采纳。</small>
      <label>
        创作要求
        <textarea
          rows={2}
          maxLength={1200}
          placeholder="可选，例如比较两章对钟声的描述"
          {...field('objective')}
        />
      </label>
      <label>
        指定材料
        <input maxLength={200} placeholder="可选，来源名、章节或行号" {...field('source')} />
      </label>
      <label>
        何时停下
        <input maxLength={400} placeholder="可选，例如原文无法核实就停下" {...field('stop')} />
      </label>
      <label>
        建议轮数
        <input type="number" min={1} max={1000} placeholder="可选" {...field('rounds')} />
      </label>
      <small>
        材料、停止条件与轮数是给 Agent 的要求。持续任务和实际轮次上限仍由宿主设置。保存不会发消息或启动任务。
      </small>
      <div className="line">
        <button type="submit" className="primary" disabled={busy}>
          保存委托
        </button>
        <button type="button" disabled={busy} onClick={() => set(null)}>
          取消
        </button>
        {value && (
          <button type="button" disabled={busy} onClick={() => save(null)}>
            恢复默认权限
          </button>
        )}
      </div>
    </form>
  )
}

export function TaskControls({ report, busy, control }) {
  const { paused, selected, readOnly, acceptance, status, latestStep } = report
  const open = !latestStep && ['validated', 'blocked', 'rejected'].includes(status)
  const terms = acceptance?.mandate
  const [manage, toggle] = useState(false)
  const button = (command, name) => (
    <button disabled={busy} onClick={() => control(command)}>
      {name}
    </button>
  )
  return (
    <div className="dwTaskTools">
      <div className="dwFlex">
        <small>
          {readOnly
            ? '其他会话 · 只读'
            : paused
              ? '已暂停写入'
              : !open
                ? '已保存记录'
                : [selected && '当前稿', scopes[acceptance?.mode]].filter(Boolean).join(' · ') ||
                  '已保存草稿'}
        </small>
        {button('refresh', '重新核验')}
        {open && report.canManage && (
          <button aria-expanded={manage} onClick={() => toggle(!manage)}>
            {manage ? '收起管理' : '管理草稿'}
          </button>
        )}
        {!latestStep && status === 'stale' && paused && !readOnly && button('resume', '恢复写入以迁移')}
        {open &&
          readOnly &&
          !paused &&
          !report.followPause &&
          !report.validation.journey?.hold &&
          button('copy', '复制为我的稿件')}
      </div>
      {open && manage && report.canManage && (
        <>
          {terms && (
            <small>
              {[terms.objective, terms.source, terms.stop, terms.rounds && '建议至多 ' + terms.rounds + ' 轮']
                .filter(Boolean)
                .join(' · ')}
            </small>
          )}
          <div className="line">
            {!selected && button('select', '设为当前稿')}
            {paused ? button('resume', '恢复写入') : button('pause', '暂停写入')}
            {terms?.mode === 'draft'
              ? button('review', '本稿允许 Agent 送审')
              : button('draft', '本稿只留草稿')}
          </div>
          <small>当前稿用于同一目标下的恢复。暂停只限制本稿的写入与送审。会话权限仍然有效。</small>
        </>
      )}
      {acceptance?.checked === 0 && <small>尚无程序验收条件 · 仅检查结构，内容需你判断。</small>}
    </div>
  )
}
