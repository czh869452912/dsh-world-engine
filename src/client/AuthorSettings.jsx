import React, { useLayoutEffect, useEffect, useRef, useState } from 'react'
import { defaultSettings, viewCards, perspectiveNames } from '../project/preferences.ts'
import { fromWork, ViewCard } from './ViewCard.jsx'
import { followReference } from './composer.js'

export function AuthorSettings({ data, action, run, ask, running, close }) {
  const { head, authorSettings = defaultSettings } = data
  const [views, setViews] = useState(() => viewCards(authorSettings))
  const [primary, pin] = useState(authorSettings.primary ?? views[0]?.work)
  const [complete, requireComplete] = useState(!!authorSettings.complete)
  const [offstage, allowOffstage] = useState(!!authorSettings.offstage)
  const [selected, select] = useState(views.length === 1 ? 0 : -1)
  const [busy, lock] = useState(false)
  const [error, fail] = useState('')
  const [preview, show] = useState()
  const ref = useRef(null)
  const entities = head.project.entities ?? []
  const people = entities.filter((e) => e.kind === 'character')
  const valid = views.every((v) => v.perspective !== 'character' || people.some((p) => p.id === v.actor))
  const follow = views.some((v) => !v.paused)
  const settings = {
    follow,
    primary,
    complete,
    offstage,
    perspective: 'external',
    views: views.map((v) => ({
      ...v,
      title:
        v.title?.trim() ||
        (people.find((e) => e.id === v.actor)?.name ?? perspectiveNames[v.perspective]).slice(0, 188) +
          ' · 手稿',
      voice: v.voice?.trim() || undefined
    }))
  }
  const add = () => {
    const first = !views.some((v) => v.work === 'main')
    const existing = first && head.project.works?.find((w) => w.id === 'main')
    const next = fromWork(existing || undefined, first ? 'main' : 'view-' + crypto.randomUUID())
    if (!primary) pin(next.work)
    setViews([...views, next])
    select(views.length)
  }
  const update = (i, changes) => {
    const next = views.map((v, j) => (i === j ? { ...v, ...changes } : v))
    if (views[i].work === primary) pin(next[i].work)
    fail('')
    setViews(next)
  }
  const remove = (i) => {
    const next = views.filter((_, j) => i !== j)
    if (primary === views[i].work) pin(next[0]?.work)
    setViews(next)
    select(-1)
    fail('')
  }
  const base = head.base + 1
  const key = JSON.stringify([primary, views.map(({ title, voice, ...v }) => v)])
  const forecast = preview?.key === key ? preview : undefined
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  useEffect(() => {
    if (!follow || !valid) return
    let ignore = false
    action({ op: 'followPreview', base, settings }).then((result) => {
      if (!ignore && result) show({ ...result, key })
    })
    return () => {
      ignore = true
    }
  }, [key, base, valid])
  const save = async (catchUp = false) => {
    if (busy || !valid) return
    lock(true)
    try {
      if (!(await action({ op: 'authorSettings', base, settings }))) {
        fail('保存失败，请核对当前世界线、所选人物和版本。')
        return
      }
      await run({ op: 'state' })
      if (catchUp) await ask(followReference('按时间补齐 ' + forecast.remaining + ' 处缺场，保留现有段落。'))
      close()
    } catch (e) {
      fail(String(e))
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
        <div className="dwViewsHeading">
          <strong>手稿跟随</strong>
          <span>{views.filter((v) => !v.paused).length} 个视角跟随中</span>
          <button className="primary" onClick={add} disabled={views.length >= 32} aria-label="添加视角">
            ＋ 视角
          </button>
        </div>
        {views.length === 0 ? (
          <p className="dwViewEmpty">
            添加一个视角，让剧本随剧情写成手稿。可以同时跟随多位人物，也可以选择讲述者或全局视角。
          </p>
        ) : (
          <>
            <p>选择一份主稿作为默认读本。每个视角独立跟随，暂停或移除会保留手稿。</p>
            {views.map((v, i) => (
              <ViewCard
                key={v.work}
                {...{ head, views, v, i, valid }}
                preview={forecast}
                open={selected === i}
                toggle={() => select(selected === i ? -1 : i)}
                primary={v.work === primary}
                makePrimary={() => pin(v.work)}
                remove={() => remove(i)}
                update={(changes) => update(i, changes)}
              />
            ))}
            {follow && (
              <p>
                保存后在下次推进时跟随。补写只填缺场，不推进世界时间。
                {forecast?.scene && (
                  <>
                    将从 T{forecast.scene.at}「{forecast.scene.title}
                    」开始，按剧本顺序插入。原文保留，段号会随插入位置顺延。
                  </>
                )}
              </p>
            )}
          </>
        )}
        <div className="dwOption">
          <label>
            <input
              type="checkbox"
              role="switch"
              checked={complete}
              onChange={(e) => requireComplete(e.target.checked)}
            />
            新增剧本须交付完整现场
          </label>
          <p>新场须有场头、在场者、初态、动作与对白、收场和事件依据。自动推进始终核对完整现场。</p>
        </div>
        <div className="dwOption">
          <label>
            <input
              type="checkbox"
              role="switch"
              checked={offstage}
              onChange={(e) => allowOffstage(e.target.checked)}
            />
            允许场外人物独立选择回应
          </label>
          <p>
            故事推进和自动推进时，仅对已采纳的回应选项额外调用模型。每步最多委派 2 次，每稿最多 6 次，可能产生费用。
            关闭后停止新委派，已配置的目标和日程仍会推演。
          </p>
        </div>
        <div className="dwMandatory">
          <strong>送审前复核</strong>
          <small>始终开启</small>
        </div>
        <p>复核场外行动、关系与消息。设置仅影响本会话、本线的新任务，撤销授权会暂停旧稿的独立写作。</p>
        {error && <p role="alert">{error}</p>}
        <footer>
          <button disabled={busy} onClick={close}>
            取消
          </button>
          {follow && valid && !!forecast?.remaining && ask && (
            <button disabled={busy || running} onClick={() => save(true)} title="插入补写引用，发送后开始">
              保存并引用补写
            </button>
          )}
          <button className="primary" onClick={() => save()} disabled={!valid || busy}>
            {busy ? '正在保存…' : '保存设置'}
          </button>
        </footer>
      </div>
    </dialog>
  )
}
