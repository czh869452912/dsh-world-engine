import { resultOf } from './turn.js'

export const progressKey = 'world-progress'
const tools = {
  world_read: '查阅世界',
  world_query: '查找资料',
  world_simulate: '试演走向',
  world_edit: '编写草稿',
  world_submit: '提交审阅'
}
export function describeCall(name, raw) {
  let args
  try {
    args = typeof raw === 'string' ? JSON.parse(raw) : raw
  } catch {}
  args ??= {}

  switch (name) {
    case 'world_read':
      if (args.preflight) return '送审前复核'
      if (args.script) return '查阅世界剧本'
      if (args.threads) return '梳理故事线'
      if (args.scene) return '读取写稿材料'
      if (args.unlinked) return '盘点待关联档案'
      if (args.refs && (args.related || args.include)) return '核对资料与关联'
      if (args.related) return args.mentions ? '核对文字提及' : '核对生效关系'
      if (args.removal || args.removals) return '核对删除影响'
      if (args.capabilities) return '核对工具用法'
      if (args.actor) return '核对人物所知'
      if (args.query) return args.draft ? '搜索草稿' : '查找资料'
      if (args.passage || args.selected) return '核对原文'
      if (args.refs) return args.draft ? '核对草稿资料' : '核对资料'
      if (args.since != null || args.compareTo) return '对照版本'
      if (args.draft) return '回看草稿'
      return '查阅世界'
    case 'world_edit':
      if (args.writeView) return '独立视角写稿'
      if (args.catchUp) return '核对手稿缺场'
      if (args.resume) return '恢复暂停稿'
      if (args.hold) return '保存暂停点'
      if (args.reached && !args.changes?.length) return '核对推进目标'
      if (args.milestones && !args.changes?.length) return '安排推进目标'
      if (args.changes?.some?.((c) => c?.op === 'work.bind')) return '关联旧手稿与剧本'
      if (args.changes?.some?.((c) => c?.op === 'work.write')) return '写入作品草稿'
      if (args.changes?.some?.((c) => c?.op === 'beat.put')) return '安排剧情节点'
      if (args.changes?.some?.((c) => c?.op === 'work.plan')) return '安排作品视角'
      if (args.changes?.some?.((c) => c?.op === 'work.profile')) return '设定作品文风'
      if (
        args.changes?.some?.((c) =>
          ['remove', 'message.remove', 'member.remove', 'asset.unlink', 'thread.detach'].includes(c?.op)
        )
      )
        return '拟定移除稿'
      if (args.draft) return '修订草稿'
      if (args.changes?.some?.((c) => c?.op === 'chapter.append')) return '续写场景'
      if (args.changes?.some?.((c) => c?.op === 'relation.batch')) return '批量维护关系'
      if (args.changes?.some?.((c) => c?.op === 'entity.put' || c?.op === 'entity.patch')) return '构建设定'
  }
  return tools[name]
}

// Keep only small, author-facing facts. Never put prompt, reasoning, tool
// arguments or raw errors in the progress projection or session header.
function issue(message) {
  const reason = message.content?.find((c) => c.type === 'text')?.text || ''
  if (/跳过剧本|场外情节请用|故事线行动需要剧本/.test(reason)) return '需先写世界剧本'
  if (/\.profile\b|档案字段/.test(reason)) return '需要核对档案字段'
  if (/仍有引用|仍被故事锚点引用/.test(reason)) return '还有引用需要修正'
  if (/没有登记实体|删除对象不存在/.test(reason)) return '请核对删除对象'
  if (/interruptWhen|duration|Interruption/.test(reason)) return '行动条件需要修正'
  if (/needs|sets|domain|Invalid value|values/.test(reason)) return '属性或取值不匹配'
  if (/response|消息依据/.test(reason)) return '人物行动缺少消息依据'
  if (/quote|原句|引用|伏笔/.test(reason)) return '引文与原文不匹配'
  if (/段落版本/.test(reason)) return '段落版本需要更新'
  if (/版本|基线/.test(reason)) return '版本已变化'
  if (/checks|验收/.test(reason)) return '验收条件需要修正'
  return '这一步未完成'
}
const stateNames = {
  validated: '校验通过',
  pending: '已送审',
  accepted: '已采纳',
  rejected: '已退回',
  blocked: '校验未通过',
  stale: '需对照新版本'
}
// Only an actual save or submission receipt can move this marker. Author
// searches and hypothetical timelines must never replace a saved draft.
function checkpoint(v, totals) {
  if (!Object.hasOwn(stateNames, v.status)) return
  const first = v.writing?.chapters?.[0]
  const title = v.objective && v.objective !== '创作草稿' ? v.objective : first
  const moments = v.changes?.paragraphTimes
  return {
    label: typeof title === 'string' && title ? title.slice(0, 60) : '本轮草稿',
    stage: stateNames[v.status],
    ...(typeof v.draft === 'string' && /^[a-f0-9-]{36}@[1-9]\d*$/.test(v.draft) && { draft: v.draft }),
    totals,
    mail: Array.isArray(v.changes?.mail)
      ? v.changes.mail
          .filter(
            (m) =>
              Number.isInteger(m?.at) &&
              typeof m.actor === 'string' &&
              ['在途', '送达', '移除', '变更'].includes(m.state)
          )
          .slice(0, 3)
          .map(({ at, actor, state }) => ({ at, actor: actor.slice(0, 200), state }))
      : [],
    moments: Array.isArray(moments)
      ? moments
          .filter((m) => Number.isInteger(m?.at) && Number.isInteger(m.from) && Number.isInteger(m.to))
          .slice(0, 10)
          .map(({ at, from, to, title }) => ({
            at,
            from,
            to,
            ...(typeof title === 'string' && { title: title.slice(0, 60) })
          }))
      : []
  }
}
export function awaitingScenes(r) {
  return (
    r.check.kind === 'work.delivery' &&
    !r.ok &&
    r.total > r.written &&
    r.issues?.every((i) => i.reason === '待写' || i.reason.startsWith('合计 '))
  )
}

export function outcome(name, message, result) {
  if (message.isError) return { state: 'error', detail: issue(message) }
  const v = result === undefined ? resultOf(message) : result
  if (!v) return { state: 'done', detail: '已返回' }
  if (
    name === 'world_read' &&
    v.scope === 'author' &&
    Array.isArray(v.relations) &&
    Number.isInteger(v.total)
  ) {
    const unit =
      v.mode === 'unlinked' ? ' 份待关联档案' : v.mode === 'mentions' ? ' 对待核实提及' : ' 条生效关系'
    return {
      state: 'done',
      detail: 'T' + v.at + ' · ' + v.total + unit + (v.nextOffset != null ? ' · 后续还有分页' : '')
    }
  }
  if (name === 'world_read' && v.preflightReport) {
    const r = v.preflightReport
    return {
      state: 'done',
      detail:
        '场外进展 ' +
        r.offstage +
        ' · 故事线进展 ' +
        r.progressed +
        ' · 关系变化 ' +
        r.relations +
        ' · 状态变化 ' +
        r.effects +
        ' · 消息送达 ' +
        r.delivered
    }
  }
  if (name === 'world_read' && Number.isInteger(v.blockers) && Number.isInteger(v.relations))
    return { state: 'done', detail: v.blockers + ' 处引用待核对 · 关联 ' + v.relations + ' 条关系' }
  if (name === 'world_edit' || name === 'world_submit') {
    const scenes = v.validation?.results?.find?.((r) => r.check?.kind === 'scenes')
    const delivery = v.validation?.results?.filter?.((r) => r.check?.kind === 'work.delivery') ?? []
    const pendingScenes = delivery.filter(awaitingScenes)
    const follow = v.validation?.follow
    const journey = v.validation?.journey
    const progressing =
      name === 'world_edit' &&
      v.status === 'blocked' &&
      journey &&
      !journey.complete &&
      v.validation.totalProduction === 1 + Number(!!follow?.remaining) &&
      !v.validation.stale?.length &&
      !v.validation.responses?.length &&
      !v.validation.anchors?.some((a) => a.blocked) &&
      v.validation.results.every((r) => r.ok || r === scenes)
    const following =
      !!follow?.remaining &&
      name === 'world_edit' &&
      v.status === 'blocked' &&
      v.validation.totalProduction === 1 &&
      !v.validation.stale?.length &&
      !v.validation.responses?.length &&
      !v.validation.anchors?.some((a) => a.blocked) &&
      v.validation.results.every((r) => r.ok)
    const advancing =
      v.status === 'blocked' &&
      ((scenes && !scenes.ok) || (name === 'world_edit' && pendingScenes.length > 0)) &&
      !v.validation.stale?.length &&
      !v.validation.production?.length &&
      !v.validation.responses?.length &&
      !v.validation.anchors?.some((a) => a.blocked) &&
      v.validation.results.every((r) => r.ok || r === scenes || pendingScenes.includes(r))
    const blocked =
      !progressing && !following && !advancing && (v.status === 'blocked' || v.status === 'stale')
    const clock = v.changes
    const parts = [
      v.acceptance?.checked === 0
        ? '无程序验收条件'
        : v.acceptance?.checked
          ? '已核对 ' + v.acceptance.passed + '/' + v.acceptance.checked + ' 项'
          : '',
      v.validation?.claims?.total ? v.validation.claims.total + ' 条待复核' : '',
      journey
        ? journey.total
          ? '目标 ' +
            journey.done +
            '/' +
            journey.total +
            ' · 剧本 ' +
            (journey.scenes + (journey.sideScenes ?? 0)) +
            ' 场'
          : '待规划目标'
        : '',
      follow?.reviews ? '来源待复核 ' + follow.reviews + ' 场' : '',
      follow?.backlog ? '待补旧场 ' + follow.backlog : '',
      follow ? '手稿跟随 ' + (follow.total - follow.remaining) + '/' + follow.total + ' 场' : '',
      scenes
        ? '正文 ' + scenes.actual + '/' + scenes.check.count + ' 场'
        : v.writing?.scenes
          ? '正文 ' + v.writing.scenes + ' 场'
          : '',
      v.writing?.characters ? v.writing.characters + ' 字' : '',
      v.writing?.added ? '新增 ' + v.writing.added + ' 段' : '',
      clock?.insertion?.retained ? '保留原稿 ' + clock.insertion.retained + ' 段' : '',
      v.writing?.revised ? '改写 ' + v.writing.revised + ' 段' : '',
      v.writing?.relinked ? '调整场景 ' + v.writing.relinked + ' 段' : '',
      clock?.totalEvents ? clock.totalEvents + ' 个事件' : '',
      v.offstage?.affected ? '场外影响主戏 ' + v.offstage.affected + ' 项' : '',
      v.offstage?.attention ? '场外选择待核对' : '',
      clock?.removed?.total ? '移除 ' + clock.removed.total + ' 项' : '',
      clock?.totalIncomplete ? clock.totalIncomplete + ' 份档案有待定项' : '',
      v.production?.totalBeats ? '剧情节点 ' + v.production.totalBeats + ' 个' : '',
      ...delivery
        .slice(0, 3)
        .map((r) =>
          [
            r.check.module === 'screenplay' ? '剧本' : r.check.module === 'storyboard' ? '分镜' : '作品',
            r.total != null && r.written + '/' + r.total + ' 场',
            r.seconds > 0 && r.seconds + ' 秒',
            !advancing && !r.ok && r.reason
          ]
            .filter(Boolean)
            .join(' ')
        ),
      v.evolution?.recordedOnly ? '仅记录 ' + v.evolution.recordedOnly + ' 条' : '',
      v.evolution?.threads && v.changes?.to > v.changes?.from
        ? '局面变化 ' + (v.evolution.changedThreads ?? 0) + '/' + v.evolution.threads
        : '',
      v.evolution?.pause ? '场外暂缓' : v.evolution?.check && v.status === 'validated' ? '待核对暗线' : '',
      clock && clock.from !== clock.to ? 'T' + clock.from + ' → T' + clock.to : '',
      clock?.totalMail ? clock.totalMail + ' 条消息变化' : '',
      clock?.totalPlanned ? clock.totalPlanned + ' 项待发生' : '',
      clock?.earlyQuotes?.length ? '需核对消息时刻' : '',
      clock?.scenes?.some?.((s) => s?.check) ? '需核对场景摘要' : '',
      v.writing?.promises?.some?.((c) => c.state === '已回收' && c.before !== '已回收') ? '伏笔已回收' : ''
    ]
    const totals = parts.filter(Boolean).join(' · ')
    const marker = checkpoint(v, totals)
    if (marker && v.status === 'validated' && v.acceptance?.checked === 0) marker.stage = '仅结构通过'
    if (marker && following) marker.stage = '继续写手稿'
    if (marker && v.preflight && v.status === 'validated') marker.stage = '待复核剧情'
    if (marker && v.reviewError) marker.stage = '复核未完成'
    if (marker && progressing) marker.stage = journey.hold ? '已暂停' : '继续推进'
    if (marker && advancing) marker.stage = '继续推进'
    if (marker && v.followPause) marker.stage = '跟随暂停'
    return {
      state: blocked ? 'error' : 'done',
      detail: [totals, marker?.stage].filter(Boolean).join(' · ') || '已返回',
      status: v.status,
      ...(marker && { marker })
    }
  }
  if (name === 'world_query' || (name === 'world_read' && Array.isArray(v.results)))
    return { state: 'done', detail: (v.total ?? v.results?.length ?? 0) + ' 项匹配' }
  if (name === 'world_simulate') {
    if (v.paths?.length) return { state: 'done', detail: v.paths.length + ' 条候选' }
    // Forecast stops at the next change. A full trial reports a bounded
    // timeline and arrivals separately. Never add the same delivery twice.
    const full = Array.isArray(v.timeline)
    const n = full ? v.timeline.length + (v.remainingEvents || 0) : (v.events?.length ?? 0)
    const mail = full
      ? (v.arrivals?.length ?? 0) + (v.remainingArrivals || 0)
      : (v.deliveries?.length ?? v.arrivals?.length ?? 0)
    const expired = v.expired?.length ?? 0
    const through = full ? '试演至 T' + v.until : v.at != null ? '下一次变化在 T' + v.at : '截至 T' + v.until
    return {
      state: 'done',
      detail: [
        through,
        n ? n + ' 个事件' : '',
        mail ? mail + ' 条消息送达' : '',
        expired ? expired + ' 项到期' : '',
        !n && !mail && !expired ? '没有新变化' : ''
      ]
        .filter(Boolean)
        .join(' · ')
    }
  }
  if (Array.isArray(v)) return { state: 'done', detail: v.length + ' 类资料' }
  if (v.mind)
    return { state: 'done', detail: 'T' + v.horizon + ' · ' + (v.observations?.length ?? 0) + ' 条观察' }
  if (v.passage)
    return {
      state: 'done',
      detail:
        [v.passage.chapter, v.horizon != null ? 'T' + v.horizon : ''].filter(Boolean).join(' · ') ||
        '已读取段落'
    }
  if (v.draft) return { state: 'done', detail: v.feedback ? '已读取审核意见' : '已读取草稿' }
  if (v.base === 0) return { state: 'done', detail: '新故事' }
  return {
    state: 'done',
    detail: v.base ? '正史 v' + v.base + (v.horizon == null ? '' : ' · T' + v.horizon) : '已查阅'
  }
}
export const progress = {
  kind: progressKey,
  match({ type, data }) {
    if (type === 'turn/start') return { id: String(data.turn), role: 'start' }
    if ((type === 'tool/call' && Object.hasOwn(tools, data.name)) || type === 'tool/result')
      return { id: String(data.turn), role: 'update' }
    return null
  },
  start(_, { event }) {
    return { turn: event.data.turn, started: event.time, steps: [] }
  },
  update({ state }, { event }) {
    const { name, callId, arguments: raw, message } = event.data
    const id = String(callId ?? message?.source?.callId)
    const index = state.steps.findIndex((c) => c.id === id)
    if (event.type === 'tool/call') {
      if (index !== -1) return state
      let args
      try {
        args = typeof raw === 'string' ? JSON.parse(raw) : raw
      } catch {}
      const step = {
        id,
        tool: name,
        title: describeCall(name, args || {}),
        state: 'running',
        at: event.time,
        ...(name === 'world_read' && typeof args?.actor === 'string' && { actor: args.actor.slice(0, 200) }),
        ...(name === 'world_query' && typeof args?.query === 'string' && { subject: args.query.slice(0, 32) })
      }
      return { ...state, steps: [...state.steps, step] }
    }
    if (index < 0 || !message || state.steps[index].state !== 'running') return state
    const steps = [...state.steps],
      old = steps[index]
    steps[index] = { ...old, ...outcome(old.tool, message), finished: event.time }
    return { ...state, steps }
  },
  buildLocationData({ state }, scope, previous) {
    if (scope !== 'turn' || !state) return null
    if (previous?.value === state) return previous
    return { kind: 'turn', turn: state.turn, key: progressKey, value: state }
  }
}
export function latestTurn(snapshot) {
  const timeline = snapshot?.views.get('chat')?.timeline
  return timeline?.turns.get(timeline.turnOrder.at(-1))
}
export function summarize(turn) {
  const data = turn?.data.get(progressKey)
  if (!data) return null
  const { steps, started } = data
  const open = turn.status === 'open' && !turn.end
  const active = steps.find((s) => s.state === 'running')
  const last = steps.at(-1)
  const saved = steps.findLast((s) => s.marker)
  const waiting = saved?.status === 'pending'
  const handled = new Set()
  const retried = new Set()
  for (let i = steps.length - 1; i >= 0; i--) {
    const step = steps[i]
    if (step.state === 'done') retried.add(step.tool)
    else if (step.state === 'error' && retried.has(step.tool)) handled.add(step.id)
  }
  const interrupted = turn.end && turn.end.data.reason?.kind !== 'completed'
  const heading = !open
    ? interrupted
      ? '本轮已停止'
      : waiting
        ? '送审完成'
        : last?.state === 'error'
          ? '需要处理'
          : saved?.status === 'validated'
            ? '已保存草稿'
            : '本轮完成'
    : active
      ? active.title
      : !last
        ? '等待模型回应'
        : last.state === 'error'
          ? '等待修正'
          : waiting
            ? '整理回复'
            : saved?.status === 'validated'
              ? '草稿已校验'
              : '等待模型回应'
  return {
    turn: data.turn,
    steps,
    started,
    open,
    heading,
    interrupted,
    ended: turn.end?.time,
    waiting,
    marker: saved?.marker,
    handled
  }
}
