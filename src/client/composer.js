// Only the native composer owns message contents, selection, undo and send.
// Reference builders opt in to individual context fields, never whole views.
export function reference(label, body, context, guidance = '') {
  return { label, body, context, guidance }
}

export function deriveReference({ task, step, objective }) {
  return reference(
    '另起一稿',
    objective + ' · 第 ' + step + ' 步',
    { fromDraft: task + '@' + step },
    '先用 world_read({line,base,draft:fromDraft}) 核对选中步骤。按本次要求用 world_edit({line,base,fromDraft,changes}) 另起一稿，勿改原稿。可补充新目标 objective、进度 checkpoint 和新增检查 checks，已有检查会保留。只讨论时不改稿，未经要求不送审。'
  )
}

export function followReference(body) {
  return reference(
    '补齐手稿',
    body,
    { catchUp: true },
    '只补所选视角尚未写到的已发生现场，不推进世界。先用 world_read() 核对 line、base 与在写任务。没有同一补写稿时用 world_edit({line,base,objective:"按时间补齐各卷缺场",catchUp:true,changes:[]})。按 validation.follow 从早到晚补写，保留 before、原段落和事件。先核对各视角能感知的问答、动作回应和转场时地。完成后用 changes.paragraphTimes 和 insertion 说明场名、时刻与接回原文的位置，勿把内部编号当场序。仅 validation.follow.dispatch 为 writeView 时用 world_edit({draft,writeView:true,changes:[]}) 调用该视角子智能体。checkDialogue 时先核对对方对白，complete 时停止调度。沿用最新 draft，全部完成后合稿送审。'
  )
}

export async function insertReference(host, item) {
  const { sidebar, summary, book, base } = host
  if (!host.input?.insertQuote) throw Error('当前主对话尚未就绪，请重新打开对话后引用。')
  const current = await summary()
  if (current.book !== book || current.version !== base)
    throw Error('当前书籍或版本已改变，请刷新后重新引用。')
  const { label, body, context, guidance } = item
  const header = [
    label,
    body.replace(/\s+/gu, ' ').slice(0, 120),
    [current.world, current.branch].filter(Boolean).join(' · ') + ' v' + base
  ].join(' · ')
  const text = [header, JSON.stringify({ line: book, base, ...context }), guidance].filter(Boolean).join('\n')
  const display = {
    label,
    title: label,
    detail: [current.world, current.branch].filter(Boolean).join(' · ') + ' · v' + base,
    body
  }
  // A responsive layout change can replace the native editor during the request.
  const input = host.input
  if (!input?.insertQuote(text, display)) throw Error('主对话暂时无法插入引用，请在可编辑时重试。')
  item.onInserted?.()
  // On a phone the host may keep the dock fullscreen after exitFullscreen.
  if (sidebar?.isFullscreen()) {
    sidebar.exitFullscreen()
    if (sidebar.isFullscreen()) sidebar.toggleExpanded()
  }
  input.focus()
}

export function passageReference(page, start, end) {
  const excerpt = page.text.slice(start, end)
  return reference(
    '手稿选段',
    excerpt.length > 160 ? excerpt.slice(0, 160) + '…' : excerpt,
    { passage: page.id, start, end },
    '用 world_read({line,base,passage}) 读取原文，在原段按 UTF-16 取 [start,end)，保留其余内容。'
  )
}

export function productionReference(work, unit, beat, shot, view, linked, context = {}) {
  const at = unit?.at ?? context.time
  if (!unit && beat?.history)
    return reference(
      '世界剧本',
      beat.title ?? beat.id,
      { script: true, beat: beat.id },
      '用 world_read({line,base,script:true,beat}) 按 nextOffset 读完节点和步骤。局部修改用 beat.step，按原节点版本和步骤 ID 定位。改编按视角选择 picks，保留未选材料。'
    )
  if (!unit)
    return reference(
      '剧情节点',
      beat.title ?? beat.id,
      { refs: ['beat:' + beat.id] },
      '用 world_read({line,base,refs}) 读取世界剧本。要求展开旧稿时，保留原节点 ID、sources 和时序，按 historyExample 将场头、动作、原话和接续反应写入同一场。已有改编需核对取材与引文，勿重复推演。'
    )
  if (linked?.reference) {
    const { row, quote } = linked.link
    const location =
      shot ||
      (context.index != null && work.id === 'main'
        ? '手稿第 ' + (context.index + 1) + ' 段'
        : '本场第 ' + row + (work.prose ? ' 段' : work.module === 'comic' ? ' 格' : ' 行'))
    const position = {
      scene: { work: work.id, unit: unit.id },
      manuscript: true,
      ...(shot ? { shot } : { offset: row - 1 })
    }
    const { beat, step, facet } = linked.reference
    return reference(
      linked.expired || !linked.located ? '待复核引文' : '成稿引文',
      [location, '「' + quote + '」', work.title, '第 ' + (work.units.indexOf(unit) + 1) + ' 场', view]
        .filter(Boolean)
        .join(' · '),
      position,
      '按上面的参数用 world_read 核对原稿首条。另用 world_read({line,base,script:true,beat:' +
        JSON.stringify(beat) +
        ',step:' +
        JSON.stringify(step) +
        '}) 核对片段 ' +
        JSON.stringify(facet) +
        ' 和实际使用的原句。' +
        (linked.expired || !linked.located ? '原句待复核，请先重新定位。' : '') +
        '先读 world_read({line,base,scene}) 的获准材料，修订时保留未涉及的其他内容和有效引文。'
    )
  }
  return reference(
    shot ? '镜头' : '作品场次',
    [shot, work.title, '第 ' + (work.units.indexOf(unit) + 1) + ' 场', view, at >= 0 && 'T' + at]
      .filter(Boolean)
      .join(' · '),
    { scene: { work: work.id, unit: unit.id }, shot },
    '用 world_read({line,base,scene}) 取本场可披露简报。查原稿和改编用的节点编号另读 world_read({line,base,scene,manuscript:true' +
      (shot ? ',shot' : '') +
      '})。' +
      (shot ? '只修改该镜时 work.write 加 replaceShot，output 只传该镜。' : '') +
      '局部交付用 work.delivery 的 units 限定本场。按作者要求改稿，保留其他场次和既有事实。'
  )
}
