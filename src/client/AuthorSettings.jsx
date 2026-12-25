import React, { useLayoutEffect, useRef, useState } from 'react'
import { defaultSettings } from '../project/preferences.ts'

export function AuthorSettings({ data, action, run, close }) {
  const { head, authorSettings = defaultSettings } = data
  const [form, set] = useState(authorSettings)
  const [busy, lock] = useState(false)
  const [error, fail] = useState('')
  const ref = useRef(null)
  const people = head.project.entities?.filter((e) => e.kind === 'character') ?? []
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  const valid = !form.follow || form.perspective !== 'character' || people.some((e) => e.id === form.actor)
  const save = async () => {
    if (busy || !valid) return
    lock(true)
    try {
      if (
        !(await action({
          op: 'authorSettings',
          base: head.base + 1,
          settings:
            !form.follow && form.perspective === 'character' && !people.some((e) => e.id === form.actor)
              ? { ...form, perspective: 'external' }
              : form
        }))
      ) {
        fail('保存失败，请确认当前世界线和版本。')
        return
      }
      await run({ op: 'state' })
      close()
    } finally {
      lock(false)
    }
  }
  return (
    <dialog className="dwIndex dwAuthorSettings" ref={ref} aria-label="创作设置" onCancel={close}>
      <div>
        <header>
          <strong>创作设置</strong>
          <small>AUTHOR / {head.project.branch}</small>
        </header>
        <small>只作用于本会话、本世界线的新任务。已有草稿沿用开始时的设置。</small>
        <div className="dwOption">
          <label>
            <input
              type="checkbox"
              role="switch"
              checked={form.follow}
              onChange={(e) => set({ ...form, follow: e.target.checked })}
            />
            手稿自动跟随
          </label>
          <p>
            推进剧本时，在同一份草稿中写出新增明线现场的主手稿，标注每场对应的段落。不会补写旧稿或自动采纳。
          </p>
          {form.follow && (
            <>
              <label>
                手稿视角
                <select
                  value={form.perspective}
                  onChange={(e) => set({ ...form, perspective: e.target.value })}
                >
                  <option value="external">外部观察</option>
                  <option value="narrator">叙述者</option>
                  <option value="character" disabled={!people.length}>
                    指定人物
                  </option>
                </select>
              </label>
              {form.perspective === 'character' && (
                <label>
                  视角人物
                  <select
                    value={valid ? form.actor : ''}
                    onChange={(e) => set({ ...form, actor: e.target.value })}
                  >
                    <option value="" disabled>
                      选择已登记人物
                    </option>
                    {people.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <small>
                {form.perspective === 'character'
                  ? '只能使用该人物实际感知的片段。若人物不在场，需调整场景或另起任务。'
                  : '只使用该视角获准的场内片段。'}{' '}
                同步撰写会增加模型用量。
              </small>
            </>
          )}
        </div>
        <div className="dwOption">
          <label>
            <input
              type="checkbox"
              role="switch"
              checked={!!form.complete}
              onChange={(e) => set({ ...form, complete: e.target.checked })}
            />
            新增剧本须交付完整现场
          </label>
          <p>新场须有场头、在场者、初态、动作与对白、收场和事件依据。写大纲、简记前可关闭。</p>
        </div>
        <div className="dwMandatory">
          <strong>送审前复核</strong>
          <small>始终开启</small>
        </div>
        <p>剧情推进后，复核场外行动、关系和事实消息。没有变化时，记录原因供你审阅。</p>
        {error && <p role="alert">{error}</p>}
        <footer>
          <button disabled={busy} onClick={close}>
            取消
          </button>
          <button className="primary" onClick={save} disabled={!valid || busy}>
            {busy ? '正在保存…' : '保存设置'}
          </button>
        </footer>
      </div>
    </dialog>
  )
}
