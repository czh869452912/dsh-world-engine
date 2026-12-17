import { evaluate, type Project } from '../project/schema.js'
import { bar, btn, el, hint, pill, select, stack, title } from './ui.js'
type Sim = ReturnType<typeof evaluate>
const status = { success: '成功', failed: '受阻', expired: '过期' }
export function consequences(before: Sim | undefined, next: Sim) {
  const events = new Map(before?.events.map((e) => [e.id, e]))
  const changes = stack(),
    results = stack()
  for (const e of next.events) {
    const old = events.get(e.id)
    events.delete(e.id)
    if (JSON.stringify(old) === JSON.stringify(e)) continue
    const diff: string[] = []
    for (const key of new Set([...Object.keys(old?.sets ?? {}), ...Object.keys(e.sets)])) {
      const a = old?.sets[key],
        b = e.sets[key]
      if (a !== b) diff.push(key + '　' + String(a ?? '未写入') + ' → ' + String(b ?? '未写入'))
    }
    if (old && old.at !== e.at) diff.push('发生时间 T' + old.at + ' → T' + e.at)
    if (old && JSON.stringify(old.messages) !== JSON.stringify(e.messages))
      diff.push('通知内容或送达条件变化')
    const label = !old
      ? '新增 · ' + status[e.status]
      : old.status === e.status
        ? '内容变化'
        : status[old.status] + ' → ' + status[e.status]
    changes.append(
      stack(
        bar(
          'T' + e.at + ' · ' + (e.fragment?.title ?? e.decision?.rule ?? e.id),
          pill(label, e.status !== 'success')
        ),
        ...diff.map(hint)
      )
    )
  }
  for (const old of events.values())
    changes.append(hint('不再发生　T' + old.at + ' · ' + (old.fragment?.title ?? old.id)))
  const missing = new Set(next.review.stale)
  if (missing.size) {
    results.append(el('p', 'notice', missing.size + ' 段失去依据，重新关联成功事件后才能采纳'))
    next.project.passages.forEach((v, i) => {
      if (missing.has(v.id))
        results.append(hint((v.chapter ?? '正文') + ' · 第 ' + (i + 1) + ' 段'), el('p', '', v.text))
    })
  }
  for (const clue of next.review.promises)
    results.append(bar(clue.title, pill(clue.state, clue.state === '待复核')))
  if (changes.childElementCount) results.append(title('事件变化'), el('div', 'scroll', changes))
  else results.append(hint('没有事件变化'))
  return results
}
export function trial(sim: Sim, apply: (p: Project) => void) {
  const dlg = document.querySelector('dialog')!
  const p = sim.project
  const choices = p.actions.flatMap((action, index) =>
    Object.entries(action.sets ?? {}).flatMap(([key, value]) =>
      (p.domains[key] ?? [])
        .filter((next) => value !== next)
        .map((next) => ({ action, index, key, value, next }))
    )
  )
  if (!choices.length) throw Error('先在世界设定中给一个属性添加多个可选值，并用事件改变这个属性。')
  const output = stack()
  function preview(n: number) {
    const { action, index, key, value, next } = choices[n]
    const copy = structuredClone(p)
    const changed = copy.actions[index]
    changed.sets![key] = next
    const fragment = {
      track: action.fragment?.track ?? '世界',
      title: key + ' · ' + next,
      detail: 'T' + action.at + '，' + key + '变为「' + next + '」。',
      relation: action.fragment?.relation
    }
    changed.fragment = fragment
    const recipients: string[] = []
    for (const m of changed.messages ?? []) {
      const direct = m.believes?.[key] === value
      const same = action.fragment && JSON.stringify(m.fragment) === JSON.stringify(action.fragment)
      if (direct && m.believes) m.believes[key] = next
      if (same) m.fragment = fragment
      if (same || direct) recipients.push(m.to)
    }
    try {
      const result = evaluate(copy)
      output.replaceChildren(
        hint(
          '保留原稿 · 推演至 T' +
            p.horizon +
            '。将以属性描述替换事件文案' +
            (recipients.length ? '，同步匹配原值或原文的通知给 ' + recipients.join('、') : '') +
            '。请复核原有自定义消息。'
        ),
        consequences(sim, result),
        bar(
          btn('放弃试演', () => dlg.close()),
          btn(
            '应用到本机草稿',
            () => {
              apply(result.project)
              dlg.close()
            },
            'primary'
          )
        )
      )
    } catch (e) {
      output.replaceChildren(
        el('p', 'notice', String(e)),
        btn('放弃试演', () => dlg.close())
      )
    }
  }
  const picker = select(
    choices.map(({ action, key, value, next }, i) => [
      String(i),
      'T' + action.at + ' ' + (action.fragment?.title ?? action.id) + ' · ' + key + ' ' + value + ' → ' + next
    ]),
    '0',
    (n) => preview(Number(n))
  )
  picker.setAttribute('aria-label', '试演条件')
  dlg.replaceChildren(
    stack(title('试演其他选择'), hint('仅在此处预演，不会修改原稿和正史。'), picker, output)
  )
  preview(0)
  dlg.showModal()
}
