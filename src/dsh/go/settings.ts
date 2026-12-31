import { randomUUID } from 'node:crypto'
import { dispatch } from '../remote.js'
import {
  viewCards,
  perspectiveNames,
  perspectives,
  type AuthorSettings,
  type FollowView,
  type SettingGrant
} from '../../project/preferences.js'
import { type Entity, type Project } from '../../project/model.js'
import { suggestedReferences } from '../../project/viewAccess.js'
import { pinSettings, visibleSetting } from '../../project/settingGrants.js'
import {
  button,
  buttons,
  routes,
  disclosure,
  caption,
  clip,
  field,
  form,
  frame,
  heading,
  integer,
  list,
  note,
  pages,
  prose,
  row,
  type Desk,
  type Page,
  type Flow,
  type Screen,
  type Effect
} from './ui.js'

type Role = FollowView['perspective']
type Step =
  | 'overview'
  | 'preview'
  | 'pick'
  | 'volume'
  | 'perspective'
  | 'actor'
  | 'voice'
  | 'access'
  | 'subjects'
  | 'fields'
  | 'grant'
  | 'recommended'
  | 'revoke'
export type SettingsPage = {
  kind: 'settings'
  step: Step
  work?: string
  ref?: string
  field?: string
  query?: string
  index?: number
  related?: boolean
}
type Route = Extract<Page, { kind: 'settings' }>
export type SettingsCommand = { op: 'settings' } & SettingsChange
type SettingsChange =
  | { step: 'complete' }
  | { step: 'offstage' }
  | { step: 'reset' }
  | { step: 'scene'; enabled: boolean }
  | { step: 'add'; work?: string }
  | { step: 'toggle'; work: string; key: 'isolated' | 'paused' | 'includeSide' | 'range' }
  | { step: 'remove' | 'primary' | 'voice'; work: string }
  | { step: 'role'; work: string; perspective: Role; actor?: string }
  | { step: 'search'; work: string; page: 'actor' | 'subjects' }
  | { step: 'grant'; work: string; ref: string; field?: string; related?: boolean }
  | { step: 'revoke'; work: string; index: number }
  | { step: 'save'; catchUp: boolean }
type Forecast = {
  remaining: number
  volumes: { work: string; remaining: number; total: number }[]
  cards?: { work: string; since?: number; expired?: number[] }[]
}
const refOf = (e: Entity) => e.kind + ':' + e.id
const nameOf = (v: FollowView, entities: Entity[]) =>
  v.title ||
  (entities.find((e) => e.kind === 'character' && e.id === v.actor)?.name ||
    perspectiveNames[v.perspective]) + ' · 手稿'
const range = (g: SettingGrant) => 'T' + g.from + (g.until === undefined ? ' 起' : ' 至 T' + g.until)
const overview: SettingsPage = { kind: 'settings', step: 'overview' }
const perVolume = (work: string, step: Step = 'volume'): SettingsPage => ({ kind: 'settings', step, work })
const explanations: Record<Role, string> = {
  character: '只能取材于指定人物的感知、经历、消息与可查设定。',
  global: '可见该时刻的完整现场和世界事实，包括人物还不知道的内容。',
  narrator: '按讲述者获准的片段展开，控制披露时机。',
  external: '只写外界可见可听的细节，不进入人物内心。'
}
function volume(work: NonNullable<Project['works']>[number] | undefined, id: string): FollowView {
  const sample = work?.units.at(-1)
  const perspective = sample?.pov ? 'character' : (sample?.view ?? 'external')
  return {
    work: id,
    title: work?.title,
    perspective,
    actor: sample?.pov,
    includeSide: perspective === 'character' || perspective === 'global'
  }
}
function revision(s: Desk) {
  return JSON.stringify(s.db.authorSettings(s.session, s.book))
}

// This draft lives only in one authorized navigation. No view grants are
// serialized into button arguments, applied on a read or shared across lines.
export class SettingsEditor {
  private readonly original: string
  private views: FollowView[]
  private primary?: string
  private complete: boolean
  private offstage: boolean

  constructor(s: Desk) {
    const settings = s.db.authorSettings(s.session, s.book)
    this.original = JSON.stringify(settings)
    this.views = viewCards(settings)
    this.primary = settings.primary ?? this.views[0]?.work
    this.complete = !!settings.complete
    this.offstage = !!settings.offstage
  }
  private settings(entities: Entity[]): AuthorSettings {
    return {
      complete: this.complete,
      offstage: this.offstage,
      primary: this.primary,
      follow: this.views.some((v) => !v.paused),
      perspective: 'external',
      views: this.views.map((v) => ({ ...v, title: v.title || clip(nameOf(v, entities), 96) }))
    }
  }
  private forecast(s: Desk, entities: Entity[]) {
    return dispatch(
      s.db,
      {
        session: s.session,
        action: { op: 'followPreview', book: s.book, base: s.base, settings: this.settings(entities) }
      },
      false
    ) as Forecast
  }
  view(s: Screen, p: Route) {
    const cmd = (value: SettingsChange) => s.action({ op: 'settings', ...value })
    if (this.original !== revision(s))
      return frame(
        s,
        '创作设置',
        note('同一会话已在其他页面更新设置。请重新载入。', 'warn'),
        buttons(button('重新载入', cmd({ step: 'reset' })))
      )
    const head = s.db.workingHead(s.book)
    if (!head) return frame(s, '创作设置', note('请先选择作品。'))
    const { entities = [], works = [] } = head.project
    const title = (v: FollowView) => nameOf(v, entities)
    const item = this.views.find((v) => v.work === p.work)
    const open = (step: Step, extra: Partial<SettingsPage> = {}) =>
      s.goto({ kind: 'settings', step, work: p.work, ...extra })
    const preview = () => button('预览并保存', open('preview'))
    if (p.step === 'preview') {
      let forecast: Forecast
      try {
        forecast = this.forecast(s, entities)
      } catch (e) {
        return frame(
          s,
          '设置预览',
          note(
            e instanceof Error && /^[\u4e00-\u9fff]/.test(e.message)
              ? e.message
              : '请核对视角、设定与授权范围。',
            'warn'
          )
        )
      }
      return frame(
        s,
        '设置预览',
        caption(s.branch + ' · v' + s.base + '　只影响本会话的新任务'),
        note(
          (this.complete ? '新剧本要求完整现场。' : '按任务决定现场要求。') +
            (this.offstage ? ' 场外选择可额外调用模型，每步最多委派 2 次，每稿最多 6 次。' : '') +
            ' 系统将按时间核对各份手稿，当前待补 ' +
            forecast.remaining +
            ' 场。'
        ),
        ...pages(
          s,
          p,
          this.views,
          (v) => {
            const c = forecast.cards?.find((x) => x.work === v.work)
            const a = forecast.volumes.find((x) => x.work === v.work)
            return row(
              title(v),
              [
                perspectiveNames[v.perspective],
                v.isolated && '独立写稿',
                c?.since !== undefined && 'T' + c.since + ' 之后',
                v.references?.length && '授权 ' + v.references.length + ' 项',
                c?.expired?.length && '失效 ' + c.expired.length + ' 项'
              ]
                .filter(Boolean)
                .join(' · '),
              open('volume', { work: v.work }),
              'book',
              v.paused ? '已暂停' : a?.remaining ? '待补 ' + a.remaining + ' 场' : '已同步'
            )
          },
          '无跟随视角。保存后将停止本会话的手稿跟随。'
        ),
        buttons(
          button('确认保存设置', cmd({ step: 'save', catchUp: false })),
          forecast.remaining > 0 && button('保存并引用补写', cmd({ step: 'save', catchUp: true }))
        ),
        forecast.remaining > 0 && caption('补写要求会放入输入框，确认后再发送。')
      )
    }
    if (p.step === 'pick') {
      const available = works.filter(
        (w) => w.prose && w.module === 'novel' && !this.views.some((v) => v.work === w.id)
      )
      const first = !works.some((w) => w.id === 'main') && !this.views.some((v) => v.work === 'main')
      return frame(
        s,
        '添加跟随视角',
        note('可跟随已有小说手稿，或按新视角建立独立的一卷。已有正文的手稿沿用原视角。'),
        buttons(
          first && button('跟随原手稿', cmd({ step: 'add', work: 'main' })),
          button('新建视角卷', cmd({ step: 'add' }))
        ),
        ...pages(
          s,
          p,
          available,
          (w) => row(w.title, w.units.length + ' 场', cmd({ step: 'add', work: w.id }), 'book'),
          '暂无其他可选手稿。'
        )
      )
    }
    if (p.step === 'overview' || !item) {
      const requireScene = s.db.sceneRequired(s.session, s.book, s.base)
      return frame(
        s,
        '创作设置',
        caption(s.title + ' · ' + s.branch + ' v' + s.base),
        note('视角和创作要求先在这里调整，预览并确认后保存。返回创作台会放弃尚未保存的调整。'),
        list([
          row(
            this.complete ? '新任务要求完整现场' : '新任务按需写现场',
            undefined,
            cmd({ step: 'complete' }),
            'edit',
            '切换'
          ),
          row(
            this.offstage ? '已允许场外人物独立选择回应' : '场外人物独立选择回应已关',
            '故事推进或自动推进时按已采纳选项额外调用模型，可能产生费用。每步最多委派 2 次，每稿最多 6 次。',
            cmd({ step: 'offstage' }),
            'edit',
            '切换'
          )
        ]),
        heading('手稿跟随 · ' + this.views.length),
        ...pages(
          s,
          p,
          this.views,
          (v) =>
            row(
              title(v),
              [perspectiveNames[v.perspective], v.isolated && '独立写稿', v.includeSide && '含支线']
                .filter(Boolean)
                .join(' · '),
              open('volume', { work: v.work }),
              'book',
              [v.work === this.primary && '主稿', v.paused ? '暂停' : '跟随'].filter(Boolean).join(' · ')
            ),
          '还没有跟随视角。可为不同人物建立单独手稿。'
        ),
        routes(
          s,
          'follow',
          '调整跟随',
          this.views.length < 32 && button('添加跟随视角', open('pick')),
          preview()
        ),
        heading('仅对当前版本生效'),
        caption('以下开关立即生效，正史推进到下一版后自动失效。'),
        buttons(
          button(
            requireScene ? '取消本版完整现场要求' : '本版要求完整现场',
            cmd({ step: 'scene', enabled: !requireScene })
          )
        )
      )
    }
    const v = item
    const work = v.work
    const linked = works.find((w) => w.id === work)
    const fixed = !!linked?.units.length
    const back = () => button('回到设置', s.goto(overview))
    if (p.step === 'volume') {
      const actor = entities.find((e) => e.kind === 'character' && e.id === v.actor)
      const toggle = (key: 'isolated' | 'includeSide' | 'paused' | 'range') =>
        cmd({ step: 'toggle', work, key })
      return frame(
        s,
        title(v),
        caption(
          [
            work === this.primary ? '主稿' : '跟随卷',
            perspectiveNames[v.perspective],
            actor?.name,
            v.paused ? '已暂停' : '正在跟随'
          ]
            .filter(Boolean)
            .join(' · ')
        ),
        note(explanations[v.perspective]),
        routes(
          s,
          'voice',
          '视角与文风',
          !fixed && button('选择视角', open('perspective')),
          button('卷名与文风', open('voice'))
        ),
        list([
          row(
            '写稿方式',
            v.isolated ? '独立视角子智能体，只使用获准资料' : '由主会话写稿',
            toggle('isolated'),
            'edit',
            v.isolated ? '独立写稿' : '主会话'
          ),
          row(
            '跟随范围',
            v.range ? '仅写 T' + (v.since ?? head.through) + ' 之后' : '从已发生的现场开始补写',
            toggle('range'),
            'history',
            v.range ? '仅新增' : '全部'
          ),
          row('场外支线', undefined, toggle('includeSide'), 'fork', v.includeSide ? '包含' : '不含'),
          ...(v.isolated
            ? [
                row(
                  '可查设定',
                  '按档案字段和时刻授权',
                  open('access'),
                  'bookmark',
                  (v.references?.length ?? 0) + ' 项'
                )
              ]
            : [])
        ]),
        disclosure(
          s,
          '调整或移除跟随',
          buttons(
            button(v.paused ? '恢复跟随' : '暂停跟随', toggle('paused')),
            work !== this.primary && button('设为主稿', cmd({ step: 'primary', work })),
            button('移除跟随', cmd({ step: 'remove', work }))
          )
        ),
        routes(s, 'settings', '设置草稿', back(), preview())
      )
    }
    if (p.step === 'voice')
      return frame(
        s,
        '卷名与文风',
        caption(title(v)),
        form(
          cmd({ step: 'voice', work }),
          '应用到设置',
          ...(!linked ? [field(s.path('title'), '卷名', 100, false, title(v), v.title)] : []),
          field(s.path('voice'), '文风与写作要求', 600, false, '例如 过去时，少用评价句', v.voice)
        )
      )
    if (p.step === 'perspective') {
      return frame(
        s,
        '选择视角',
        note('更换视角会清除本卷尚在配置的可查设定和文风。保存前可重新设置。', 'warn'),
        list(
          perspectives.map((perspective) =>
            row(
              perspectiveNames[perspective],
              explanations[perspective],
              perspective === 'character' ? open('actor') : cmd({ step: 'role', work, perspective }),
              'user',
              perspective === v.perspective ? '当前' : undefined
            )
          )
        )
      )
    }
    return accessView(s, p, v, entities, head.through)
  }
  invoke(f: Flow, c: SettingsCommand): Effect {
    if (c.step === 'reset') return f.finish('已重新载入', overview)
    if (this.original !== revision(f)) throw Error('设置已更新，请重新载入')
    const head = f.db.workingHead(f.book)
    if (!head || head.base + 1 !== f.base) throw Error('版本已变化，请重新选择')
    const { entities = [], works = [] } = head.project
    if (c.step === 'save') {
      const forecast = this.forecast(f, entities)
      f.run({ op: 'authorSettings', book: f.book, base: f.base, settings: this.settings(entities) })
      const effect = f.finish('已保存创作设置')
      if (!c.catchUp || !forecast.remaining) return effect
      return {
        ...effect,
        toast: '已保存，请核对补写要求后发送',
        insert:
          '只补齐所选视角尚未写到的 ' +
          forecast.remaining +
          ' 场，不推进世界。先用 world_read() 核对版本和任务。\n' +
          JSON.stringify({ line: f.book, base: f.base, catchUp: true }) +
          '\n没有同一补写稿时，用 world_edit({line,base,objective:"按时间补齐各卷缺场",catchUp:true,changes:[]})。按 validation.follow 从早到晚补写，保留 before、原段落和事件。仅在 dispatch 为 writeView 时调度独立写稿。沿用最新 draft，核对感知、对白与接回位置，合稿送审。'
      }
    }
    if (c.step === 'offstage') {
      this.offstage = !this.offstage
      return f.go(overview)
    }
    if (c.step === 'complete') {
      this.complete = !this.complete
      return f.go(overview)
    }
    if (c.step === 'scene') {
      f.run({ op: 'requireScene', book: f.book, base: f.base, enabled: c.enabled })
      return { ...f.go(overview), toast: c.enabled ? '本版已要求完整现场' : '已取消本版单独要求' }
    }
    if (c.step === 'add') {
      if (this.views.length >= 32 || this.views.some((v) => v.work === c.work))
        throw Error('请选择尚未添加的手稿')
      const work = c.work ?? 'view-' + randomUUID()
      this.views.push(
        volume(
          works.find((w) => w.id === work),
          work
        )
      )
      this.primary ??= work
      return f.go(perVolume(work))
    }
    const v = this.views.find((x) => x.work === c.work)
    if (!v) throw Error('请重新选择手稿')
    const work = v.work
    switch (c.step) {
      case 'toggle':
        if (c.key === 'range') {
          v.range = v.range ? undefined : 'new'
          v.since = undefined
        } else v[c.key] = !v[c.key]
        break
      case 'search':
        return f.go({ ...perVolume(work, c.page), query: f.read('query', 60) })
      case 'role':
        if (works.find((w) => w.id === work)?.units.length) throw Error('已有场次的手稿保留原视角')
        if (c.perspective !== v.perspective || c.actor !== v.actor)
          Object.assign(v, {
            perspective: c.perspective,
            actor: c.actor,
            references: [],
            voice: undefined,
            includeSide: c.perspective === 'global' || c.perspective === 'character'
          })
        break
      case 'primary':
        this.primary = work
        break
      case 'voice':
        if (!works.some((w) => w.id === work)) v.title = f.read('title', 100) || undefined
        v.voice = f.read('voice', 600) || undefined
        break
      case 'remove':
        this.views = this.views.filter((x) => x !== v)
        if (this.primary === work) this.primary = this.views[0]?.work
        return f.go(overview)
      case 'revoke':
        v.references = v.references?.filter((_, i) => i !== c.index)
        return f.go(perVolume(work, 'access'))
      case 'grant': {
        if (!v.isolated) throw Error('请先开启独立写稿')
        if ((v.references?.length ?? 0) >= 256) throw Error('每卷最多 256 项设定')
        const from = integer(
          f.read('from', 7),
          0,
          1000000,
          head.through ? Math.min(1000000, head.through + 1) : 0
        )
        const raw = f.read('until', 7)
        const grant = {
          ref: c.ref,
          field: c.field,
          from,
          until: raw ? integer(raw, from, 1000000, from) : undefined,
          ...(c.related && { related: true as const })
        }
        const references = [...(v.references ?? []), grant]
        pinSettings(
          entities,
          references,
          viewCards(f.db.authorSettings(f.session, f.book)).find((x) => x.work === work)?.references ?? []
        )
        v.references = references
        return f.go(perVolume(work, 'access'))
      }
    }
    return f.go(perVolume(work))
  }
}

function accessView(s: Screen, p: Route, v: FollowView, entities: Entity[], through: number) {
  const work = v.work
  const action = (c: SettingsChange) => s.action({ op: 'settings', ...c })
  const go = (step: Step, extra: Partial<SettingsPage> = {}) => s.goto({ ...perVolume(work, step), ...extra })
  const lookup = (ref?: string) => entities.find((e) => refOf(e) === ref)
  const grants = v.references ?? []
  const saved = grants[p.index ?? -1]
  const e = lookup(p.ref)
  const label = (ref: string, key?: string) => (lookup(ref)?.name || '原档案') + ' · ' + (key || '仅名称')
  const back = button('返回本卷', go('volume'))
  if (p.step === 'actor' || p.step === 'subjects') {
    const actor = p.step === 'actor'
    const key = p.query?.toLowerCase()
    const items = entities.filter(
      (x) =>
        (!actor || x.kind === 'character') &&
        (!key || [x.name, ...(x.aliases ?? [])].some((n) => n.toLowerCase().includes(key)))
    )
    return frame(
      s,
      actor ? '选择视角人物' : '选择授权档案',
      form(
        action({ step: 'search', page: p.step, work }),
        '查找',
        field(s.path('query'), '名称或别名', 60, false, undefined, p.query)
      ),
      ...pages(
        s,
        p,
        items,
        (x) =>
          row(
            x.name,
            x.summary,
            actor
              ? action({ step: 'role', work, perspective: 'character', actor: x.id })
              : go('fields', { ref: refOf(x) }),
            'user'
          ),
        key ? '没有找到匹配的档案。' : '请先建档并采纳。'
      )
    )
  }
  if (!v.isolated) return frame(s, '可查设定', note('此卷已关闭独立写稿。'), buttons(back))
  if (p.step === 'fields' && e) {
    const fields = Object.entries(e.profile ?? {})
    return frame(
      s,
      '选择字段',
      heading(e.name),
      buttons(button('仅开放名称', go('grant', { ref: p.ref }))),
      ...pages(
        s,
        p,
        fields,
        ([field, value]) => row(field, String(value), go('grant', { ref: p.ref, field }), 'bookmark'),
        '没有其他已登记的字段。'
      )
    )
  }
  if (p.step === 'recommended') {
    const items = suggestedReferences(entities, v, through)
    return frame(
      s,
      '随场推荐',
      caption('逐项查看字段内容。只有明确加入并保存的项目才会开放。'),
      ...pages(
        s,
        p,
        items,
        (g) =>
          row(
            label(g.ref, g.field),
            String(lookup(g.ref)?.profile?.[g.field!]),
            go('grant', { ref: g.ref, field: g.field, related: true }),
            'bookmark'
          ),
        '暂时没有可推荐的设定。'
      )
    )
  }
  if (p.step === 'grant' && e) {
    const from = through ? Math.min(through + 1, 1000000) : 0
    return frame(
      s,
      '核对开放内容',
      heading(label(refOf(e), p.field)),
      ...prose(s, p, p.field ? String(e.profile?.[p.field]) : e.name),
      note(
        '开放字段时会一并提供名称。请确认本视角在指定时间有权知道完整内容。名称或字段变更后授权失效。',
        'warn'
      ),
      note(p.related ? '随场提供，仅在本场感知点名该对象时使用。' : '整卷可查，在设定的时间范围内生效。'),
      buttons(
        button(
          p.related ? '改为整卷可查' : '改为随场提供',
          go('grant', { ref: p.ref, field: p.field, related: !p.related })
        )
      ),
      form(
        action({ step: 'grant', work, ref: p.ref!, field: p.field, related: p.related }),
        '加入可查设定',
        field(s.path('from'), '生效时刻', 7, false, String(from), String(from)),
        field(s.path('until'), '截止时刻（留空不限）', 7)
      )
    )
  }
  if (p.step === 'revoke' && saved) {
    const entity = lookup(saved.ref)
    const valid = !saved.stamp || !!visibleSetting(entity, saved)
    return frame(
      s,
      '查看授权',
      heading(label(saved.ref, saved.field)),
      caption(range(saved) + ' · ' + (saved.related ? '随场' : '整卷')),
      ...(valid
        ? prose(s, p, String(saved.field ? entity?.profile?.[saved.field] : entity?.name))
        : [note('内容已变化，原授权已失效。请先移除，再重新选择。', 'warn')]),
      buttons(button('移除授权', action({ step: 'revoke', work, index: p.index! })))
    )
  }
  return frame(
    s,
    '可查设定',
    caption(nameOf(v, entities) + ' · ' + grants.length + ' / 256'),
    buttons(button('选择档案', go('subjects')), button('随场推荐', go('recommended'))),
    ...pages(
      s,
      p,
      grants,
      (g, index) =>
        row(
          label(g.ref, g.field),
          range(g),
          go('revoke', { index }),
          'bookmark',
          g.stamp && !visibleSetting(lookup(g.ref), g) ? '已失效' : g.related ? '随场' : '整卷'
        ),
      '尚未开放档案，可按需逐项授权。'
    ),
    buttons(back, button('预览并保存', go('preview')))
  )
}
