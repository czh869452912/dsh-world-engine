import { manuscriptMarkdown } from '../project/markdown.js'
import { library } from './assets.js'
import type { Project, evaluate } from '../project/schema.js'
import { btn, bar, details, el, form, hint, panel, pill, row, stack, title, type Field } from './ui.js'
import { goalProgress, snapshot } from '../engine/index.js'
const split = (s: string) =>
  s
    .split(/[,，]/)
    .map((t) => t.trim())
    .filter(Boolean)
const pairs = (s: string) =>
  Object.fromEntries(
    split(s).map((pair) => {
      const i = pair.indexOf('=')
      if (i < 1) throw Error('请填写 属性=值')
      return [pair.slice(0, i).trim(), pair.slice(i + 1).trim()]
    })
  )
const fmt = (a?: object) =>
  Object.entries(a ?? {})
    .map(([k, v]) => k + '=' + v)
    .join('，')
export function editors(
  tab: string,
  p: Project,
  s: ReturnType<typeof evaluate>,
  change: (fn: (p: Project) => void) => void,
  download: (name: string, text: string) => void,
  index = 0
) {
  const log = { ...s, world: p.world, branch: p.branch }
  const remove = (key: 'actions' | 'passages' | 'assets' | 'rules' | 'goals' | 'promises', i: number) =>
    btn('移除', () => {
      if (confirm('从当前草稿移除？')) change((c) => c[key].splice(i, 1))
    })
  const events = s.events.filter((e) => e.status === 'success').map((e) => [e.id, e.fragment?.title ?? e.id])
  const line = (t: string, ...buttons: HTMLElement[]) =>
    el('div', 'item', bar(el('h3', '', t), row(...buttons)))
  const move = (i: number, offset: number) =>
    btn(offset > 0 ? '↓' : '↑', () =>
      change((c) => {
        if (!c.passages[i + offset]) return
        c.passages.splice(i + offset, 0, ...c.passages.splice(i, 1))
      })
    )
  if (tab === '手稿') {
    function edit(i = p.passages.length) {
      const old = p.passages[i]
      form(
        old ? '修改段落' : '新写一段',
        {
          chapter: ['章节', old?.chapter ?? '第一章'],
          text: ['正文', old?.text, 11],
          event: ['关联事件', old?.event ?? '', [['', '自动创建场景事件'], ...events]],
          reveals: ['本段揭示的内容，用逗号分隔', old?.reveals.join('，')]
        },
        (d) =>
          change((c) => {
            if (!d.text.trim()) throw Error('请输入正文')
            const id = old?.id ?? crypto.randomUUID()
            const event = d.event || '场景-' + crypto.randomUUID()
            if (!d.event)
              c.actions.push({
                id: event,
                at: p.horizon,
                fragment: { track: '正文', title: d.chapter, detail: '正文场景' }
              })
            c.passages[i] = {
              id,
              version: old?.text === d.text && old.event === event ? old.version : crypto.randomUUID(),
              text: d.text,
              chapter: d.chapter,
              event,
              reveals: split(d.reveals)
            }
          })
      )
    }
    return stack(
      row(
        btn('新写一段', () => edit(), 'primary'),
        ...(p.passages[index]
          ? [btn('编辑', () => edit(index)), move(index, -1), move(index, 1), remove('passages', index)]
          : [])
      ),
      btn('导出 Markdown', () => download(p.world + '.md', manuscriptMarkdown(p.passages)))
    )
  }
  if (tab === '世界设定') {
    function recollection(i: number, j?: number) {
      const old = j === undefined ? undefined : p.actions[i].messages?.[j]
      const t = old?.memory?.trust
      form(
        '人物经历',
        {
          recipient: ['记住这件事的人', old?.to],
          via: ['获知渠道', old?.via ?? '亲历'],
          delay: ['送达延迟', String(old?.delay ?? 0)],
          note: ['经历内容', old?.memory?.note, 3],
          person: ['信任对象，可留空', t?.person],
          delta: ['信任变化，整数 -100 到 100', t ? String(t.delta) : '']
        },
        (d) =>
          change((c) => {
            if (!!d.person.trim() !== !!d.delta.trim()) throw Error('请同时填写信任对象和变化值')
            const messages = (c.actions[i].messages ??= [])
            messages[j ?? messages.length] = {
              ...old,
              to: d.recipient,
              via: d.via,
              delay: Number(d.delay),
              memory: {
                note: d.note,
                trust: d.person.trim() ? { person: d.person, delta: Number(d.delta) } : undefined
              }
            }
          })
      )
    }
    function action(i = p.actions.length) {
      const v = p.actions[i]
      form(
        '事件与关系',
        {
          name: ['事件名称', v?.fragment?.title ?? v?.id],
          at: ['故事时刻', String(v?.at ?? p.horizon)],
          track: ['故事线', v?.fragment?.track ?? '主线'],
          actor: ['行动人', v?.actor],
          detail: ['事件内容', v?.fragment?.detail, 3],
          relation: ['关系，例如 沈澄，沈舟，父女', v?.fragment?.relation?.join('，')],
          sets: ['改变属性，例如 信件=陆七', fmt(v?.sets)],
          after: ['前因事件 ID，逗号分隔', v?.after?.join('，')],
          to: [
            '通知给谁，逗号分隔',
            v?.messages
              ?.filter((m) => !m.memory)
              .map((m) => m.to)
              .join('，')
          ],
          delay: ['延迟时刻', String(v?.messages?.find((m) => !m.memory)?.delay ?? 0)]
        },
        (d) =>
          change((c) => {
            const relation = d.relation ? (split(d.relation) as [string, string, string]) : undefined
            const fragment = { title: d.name, track: d.track, detail: d.detail, relation }
            const sets = v && d.sets === fmt(v.sets) ? v.sets : pairs(d.sets)
            const messages = split(d.to).map((to, i) => {
              const same = v?.messages?.filter((m) => !m.memory && m.to === to)
              const prior =
                same?.[
                  split(d.to)
                    .slice(0, i)
                    .filter((t) => t === to).length
                ]
              if (prior && prior.via !== '场景同步') return prior
              return { to, delay: Number(d.delay), via: '场景同步', fragment, believes: sets }
            })
            c.actions[i] = {
              ...v,
              id: v?.id ?? d.name,
              at: Number(d.at),
              actor: d.actor || undefined,
              after: split(d.after),
              fragment,
              sets,
              messages: [...messages, ...(v?.messages ?? []).filter((m) => m.memory)]
            }
            c.horizon = Math.max(c.horizon, Number(d.at))
          })
      )
    }
    return el(
      'div',
      'cols',
      panel(
        bar(
          title('事件'),
          btn('添加事件', () => action(), 'primary')
        ),
        ...p.actions.map((v, i) =>
          el(
            'div',
            'item',
            line(
              (v.fragment?.title ?? v.id) + ' · T' + v.at,
              btn('编辑', () => action(i)),
              btn('添加经历', () => recollection(i)),
              remove('actions', i)
            ),
            hint('ID　' + v.id),
            ...(v.messages ?? []).flatMap((m, j) =>
              m.memory
                ? [
                    line(
                      m.to + ' · ' + m.memory.note,
                      btn('编辑经历', () => recollection(i, j)),
                      btn('移除经历', () => {
                        if (confirm('移除这条消息及随附的经历？'))
                          change((c) => {
                            c.actions[i].messages!.splice(j, 1)
                          })
                      })
                    )
                  ]
                : []
            ),
            details('条件与消息', v)
          )
        )
      ),
      panel(
        bar(
          title('属性与可选值'),
          btn('定义属性', () =>
            form('属性', { key: ['名称，例如 航道'], values: ['所有可能值，例如 开放，封港'] }, (d) =>
              change((c) => {
                c.domains[d.key] = split(d.values)
              })
            )
          )
        ),
        hint('用事件写入初值。属性表限定允许的状态。'),
        ...Object.entries(p.domains).map(([k, v]) =>
          line(
            k + '　' + v.join(' / '),
            btn('修改', () =>
              form(k, { values: ['可选值', v.join('，')] }, (d) =>
                change((c) => {
                  c.domains[k] = split(d.values)
                })
              )
            )
          )
        ),
        title('当前事实'),
        ...[...snapshot(log)].map(([k, v]) => bar(k, pill(String(v.value))))
      )
    )
  }
  if (tab === '行动与目标') {
    function trustFields(t?: { person: string; min: number }): Record<string, Field> {
      return {
        person: ['信任对象，可留空', t?.person],
        min: ['最低信任，整数 -100 到 100', t ? String(t.min) : '']
      }
    }
    function gate(d: Record<string, string>) {
      if (!!d.person.trim() !== !!d.min.trim()) throw Error('请同时填写信任对象和最低信任')
      return d.person.trim() ? { person: d.person, min: Number(d.min) } : undefined
    }
    function rule(i = p.rules.length) {
      const r = p.rules[i]
      form(
        '可用行动',
        {
          id: ['行动名', r?.id],
          actor: ['人物', r?.actor],
          needs: ['前提，例如 位置=岸，桥=通', fmt(r?.needs)],
          sets: ['结果，例如 位置=岛', fmt(r?.sets)],
          ...trustFields(r?.trust),
          cost: ['代价', String(r?.cost ?? 1)]
        },
        (d) =>
          change((c) => {
            c.rules[i] = {
              ...r,
              id: d.id,
              actor: d.actor,
              needs: pairs(d.needs),
              sets: pairs(d.sets),
              trust: gate(d),
              cost: Number(d.cost)
            }
          })
      )
    }
    function goal(i = p.goals.length) {
      const g = p.goals[i]
      form(
        '人物目标',
        {
          id: ['目标名', g?.id],
          actor: ['人物', g?.actor],
          via: ['触发渠道，留空按时启动', g?.trigger?.via],
          report: ['消息需包含，例如 航道=封港', fmt(g?.trigger?.believes)],
          ...trustFields(g?.trust),
          withdraw: ['撤销渠道，可留空', g?.withdraw?.via],
          when: ['撤销消息需包含', fmt(g?.withdraw?.believes)],
          motive: ['长期动机，可留空', g?.motive?.id],
          stage: ['阶段，从 1 开始', String(g?.motive?.stage ?? 1)],
          thread: ['动机所属故事线', g?.motive?.thread],
          priority: ['优先级，数值越大越优先', String(g?.priority ?? 0)],
          target: ['目标状态，例如 位置=岛', fmt(g?.target)],
          at: ['开始', String(g?.at ?? p.horizon + 1)],
          until: ['截止', String(g?.until ?? p.horizon + 5)]
        },
        (d) =>
          change((c) => {
            if (d.report.trim() && !d.via.trim()) throw Error('请填写触发渠道')
            if (d.when.trim() && !d.withdraw.trim()) throw Error('请填写撤销渠道')
            c.goals[i] = {
              ...g,
              id: d.id,
              actor: d.actor,
              motive: d.motive.trim()
                ? { id: d.motive, stage: Number(d.stage), thread: d.thread }
                : undefined,
              priority: Number(d.priority),
              target: pairs(d.target),
              trust: gate(d),
              withdraw: d.withdraw.trim() ? { via: d.withdraw, believes: pairs(d.when) } : undefined,
              trigger: d.via.trim() ? { via: d.via, believes: pairs(d.report) } : undefined,
              at: Number(d.at),
              until: Number(d.until)
            }
          })
      )
    }
    return el(
      'div',
      'cols',
      panel(
        bar(
          title('长期目标'),
          btn('添加目标', () => goal())
        ),
        hint('人物只凭收到的消息做计划。请在事件中指定通知对象，再推进时间。'),
        ...p.goals.map((g, i) =>
          el(
            'div',
            'item',
            line(
              g.actor + ' · ' + g.id,
              btn('编辑', () => goal(i)),
              btn(g.paused ? '恢复' : '暂停', () => change((c) => (c.goals[i].paused = !g.paused))),
              remove('goals', i)
            ),
            details('下一步', goalProgress(p, s.events, g, p.horizon))
          )
        ),
        ...s.waiting.map((w) => details('等待　' + w.id, w.issues))
      ),
      panel(
        bar(
          title('可用行动'),
          btn('添加行动', () => rule())
        ),
        ...p.rules.map((r, i) =>
          el(
            'div',
            'item',
            line(
              r.actor + ' · ' + r.id,
              btn('编辑', () => rule(i)),
              remove('rules', i)
            ),
            hint(fmt(r.needs) + ' → ' + fmt(r.sets))
          )
        )
      )
    )
  }
  if (tab === '伏笔') {
    function edit(i = p.promises.length) {
      const r = p.promises[i],
        fields: Record<string, Field> = { question: ['读者问题', r?.question] }
      const choices = p.passages.map((v, j) => [v.id, String(j + 1) + '　' + v.text.slice(0, 28)])
      const points = r ? r.evidence : [null]
      const anchors: [string, string, Project['promises'][number]['seed'] | undefined | null][] = [
        ['seed', '铺垫', r?.seed],
        ...points.map((v, j) => ['point' + j, '证据 ' + (j + 1), v] as [string, string, typeof v]),
        ['payoff', '兑现', r?.payoff]
      ]
      for (const [k, label, a] of anchors) {
        fields[k] = [label + '段落', a?.passage ?? '', [['', '未指定'], ...choices]]
        fields[k + 'Quote'] = ['原文摘录', a?.quote]
      }
      fields.earliest = ['最早回收段序', String(r?.earliest ?? 1)]
      fields.due = ['预计回收段序', String(r?.due ?? p.passages.length + 2)]
      form('伏笔', fields, (d) =>
        change((c) => {
          const anchor = (k: string) => {
            const v = p.passages.find((x) => x.id === d[k])
            if (!v || !d[k + 'Quote'] || !v.text.includes(d[k + 'Quote']))
              throw Error('请绑定段落并填写对应原文')
            return { passage: v.id, version: v.version, quote: d[k + 'Quote'] }
          }
          c.promises[i] = {
            question: d.question,
            seed: anchor('seed'),
            evidence: points.map((_, j) => (d['point' + j] ? anchor('point' + j) : null)),
            payoff: d.payoff ? anchor('payoff') : undefined,
            earliest: Number(d.earliest),
            due: Number(d.due)
          }
        })
      )
    }
    return panel(
      bar(
        title('伏笔与兑现'),
        btn('添加伏笔', () => edit())
      ),
      ...p.promises.map((v, i) =>
        el(
          'div',
          'item',
          line(
            v.question,
            pill(s.review.promises[i]?.state ?? '待复核'),
            btn('复核', () => edit(i)),
            btn('新增证据位', () => change((c) => c.promises[i].evidence.push(null))),
            remove('promises', i)
          ),
          ...p.passages
            .filter((x) => s.review.promises[i]?.anchors.includes(x.event))
            .map((x) => hint(x.text.slice(0, 130)))
        )
      )
    )
  }
  return library(p, s, change, remove)
}
