import { historyExample } from '../dist/dsh/authoring.js'

export const cast = [
  { kind: 'character', id: 'lan', name: '林岚' },
  { kind: 'character', id: 'zhou', name: '周叔' },
  {
    kind: 'character',
    id: 'pei',
    name: '裴宁',
    profile: { 性别: '待定', 身份: '旅客', 动机: '等来一封重要的信' }
  },
  { kind: 'location', id: 'gate', name: '寄存处' },
  { kind: 'thread', id: 'hidden', name: '信件去向' }
]
export const targets = ['发现异常', '主动试探', '改变取件计划', '留下下一次联络的记号']
const lines = [
  ['听到敲击', '她敲了两下，窗里只回了一声。', '他抬起膝盖，松开卡住的抽屉。'],
  ['找到缺口', '她摸到柜台右侧有一道新划痕。', '他指尖压住信封的破口。'],
  ['借故找零', '她把一枚硬币立在窗缝。', '他把信封拨到零钱盒下。'],
  ['提出改期', '她把今天的取件条翻了个面。', '他把作废章从纸上挪开。'],
  ['带走存根', '她沿着折痕撕下半张存根。', '他把半张存根收进夹层。'],
  ['约定暗号', '她在窗台用粉笔写下一个叉。', '他用手背擦去半道白线。'],
  ['再访', '她把粉笔摆回窗台。', '他拿起压在台历下的钥匙。']
]
export function sceneAt(at) {
  const [title, heard, secret] = lines[at - 1]
  return {
    ...historyExample.beat,
    id: 'main-' + at,
    title,
    attempt: { id: 'ev-' + at, actor: 'lan', at },
    history: {
      ...historyExample.beat.history,
      order: at,
      silent: true,
      steps: [
        {
          id: 'observe',
          kind: 'action',
          actor: 'lan',
          text: heard,
          facets: [
            { id: 'own', viewer: 'lan', via: 'sight', text: heard },
            { id: 'public', scope: 'external', text: heard }
          ]
        },
        {
          id: 'reply',
          kind: 'action',
          actor: 'zhou',
          text: secret,
          facets: [
            { id: 'other', viewer: 'zhou', via: 'touch', text: secret },
            { id: 'all', scope: 'narrator', text: '旁白专属的隐情。' }
          ]
        }
      ]
    }
  }
}
export function parallelAt(at) {
  const scene = sceneAt(at)
  return {
    ...scene,
    id: 'second-' + at,
    title: '誊下信封编号',
    intent: '追查被人换过的信封',
    choice: '只记编号，暂不拆信',
    stakes: '若被看见，取信人会起疑',
    threads: ['hidden'],
    attempt: { id: 'back-' + at, at, actor: 'zhou' },
    history: {
      ...scene.history,
      act: 'second',
      present: ['zhou'],
      heading: '内景 · 寄存处柜台下 · 黄昏',
      start: '周叔膝上横着一本旧账簿，信封夹在封皮里。',
      steps: [
        {
          id: 'copy',
          kind: 'action',
          actor: 'zhou',
          text: '周叔在账簿角落记下信封编号，合上封皮。',
          facets: [{ id: 'ink', viewer: 'zhou', via: 'sight', text: '他抄到最后一位，墨水晕开了。' }]
        }
      ],
      end: '合上的账簿压在周叔膝头。'
    }
  }
}
export const advanceTo = (to) => ({ op: 'advance', to })
export const checkpoint = (index, at, side = false) => ({
  index,
  beat: 'main-' + at,
  step: 'observe',
  change: lines[at - 1][1],
  ...(side
    ? { parallel: 'second-' + at }
    : {
        wait: [
          '取件人尚未离开柜台，值班员暂时不能送信。',
          '零钱盒被人盯着，信封暂时取不出来。',
          '核对取件条时两人都守在窗口。',
          '约定的记号还没被接头人看到。'
        ][index - 1]
      })
})
export function adapt(at) {
  const unit = 'old-' + at
  return [
    {
      op: 'work.plan',
      unit,
      pov: 'lan',
      beats: ['main-' + at],
      picks: [{ beat: 'main-' + at, step: 'observe', facet: 'own' }],
      goal: '展开林岚的现场反应',
      stop: '停在手边的动作'
    },
    {
      op: 'work.write',
      unit,
      chapter: '第一章',
      paragraphs: [lines[at - 1][1], '她低头站了一会儿。'],
      uses: [{ pick: 0, row: 1, quote: lines[at - 1][1] }]
    }
  ]
}
export const visibleOnly = (input) => {
  const quote = input.visible[0]
  return JSON.stringify({ paragraphs: [quote, '夜风过门。'], uses: [{ pick: 0, row: 1, quote }] })
}

export const sourcePrompt = '演练同场补感知后复核来源'
export const rolePrompt = '接着写到她去取信，留件人另有隐情。'
export const samplePrompt = '演练连续推进到约定暗号'
export const repairPrompt = '演练补写两份视角'
export const backfillPrompt = '演练从旧对话补齐开篇'
export const backfillSizes = [7, 15, 8, 16, 17, 16]
export const backfillAt = (n) => n * 6 - 3
function firstExchange() {
  const scene = sceneAt(1)
  scene.history.silent = false
  for (const [actor, spokenBy, text] of [['zhou', 'other', '谁？'], ['lan', 'pov', '我。']]) {
    scene.history.steps.push({
      id: 'line-' + actor,
      kind: 'dialogue', actor, text,
      facets: [{ id: 'heard', viewer: 'lan', via: 'hearing', verbatim: true, spokenBy, text }]
    })
  }
  return scene
}
export function backfillText(n, quote) {
  const paragraphs = Array.from(
    { length: backfillSizes[n - 1] },
    (_, i) => '柜台边，信纸又翻过一页。' + n + '·' + (i + 1)
  )
  paragraphs[1] = quote
  return { paragraphs, uses: [{ pick: 0, row: 2, quote }] }
}
export const checks = {
  reset: false,
  stop: false,
  steered: false,
  lookups: 0,
  corrected: false,
  restored: false,
  grants: 0,
  roles: 0,
  global: 0,
  local: 0,
  errors: []
}
const content = (m) =>
  typeof m.content === 'string' ? m.content : (m.content ?? []).map((c) => c.text ?? '').join('')
const asJson = (s) => {
  try {
    return JSON.parse(s)
  } catch {
    return {}
  }
}
function offstage(messages, names) {
  // DSH can request a separate tool-free title for the author's chat.
  if (!names.length && messages.some((m) => m.role === 'system' && /title for an AI coding-assistant session/.test(content(m))))
    return '渡口取件'
  if (!names.includes('world_edit')) {
    const prompt = content(messages.find((m) => m.role === 'user') ?? {})
    const data = asJson(prompt.slice(prompt.indexOf('{')))
    if (names.join(',') !== 'structured_output') checks.errors.push('unexpected tools: ' + names.join(','))
    if (data.menu?.[0]?.label !== '请柜台留件' || data.letter?.note !== '请拦一下取信的人。')
      checks.errors.push('missing choice or message')
    if (!prompt.startsWith('Agent lead sent a message:')) checks.errors.push('unexpected sender')
    if (!messages.some((m) => m.role === 'system' && content(m).includes('刚刚收到口信的人')))
      checks.errors.push('wrong role')
    const forbidden = [rolePrompt, 'private-origin', '幕后交易', '不公开的动机', '私密事件原文',
      'world_read', 'world_edit', 'world_lookup', 'cua_run_code', process.cwd()]
    for (const m of messages)
      for (const [i, marker] of forbidden.entries())
        if (content(m).includes(marker)) checks.errors.push('scope ' + m.role + '#' + i)
    checks.roles++
    return ['structured_output', { choice: 1 }]
  }
  const start = messages.findLastIndex((m) => m.role === 'user' && content(m).includes(rolePrompt))
  if (start < 0) return
  const tools = messages.slice(start + 1).filter((m) => m.role === 'tool')
  if (!tools.length) return ['world_read', {}]
  const r = asJson(content(tools.at(-1)))
  if (tools.length === 1 && r.script?.offstageChoices) {
    const scene = sceneAt(3)
    scene.history.present = [...scene.history.present, 'pei']
    const [plan, write] = adapt(3)
    write.paragraphs[1] = '收信人0把箱子推了过来。有人喊了一句：「请拦一下取信的人。」'
    return ['world_edit', { key: 'counter', changes: [scene, advanceTo(3), plan, write] }]
  }
  if (r.status === 'pending') return '取信受阻，已送审。'
  if (r.preflightReport) {
    const notes = {
      offstage: '收信人已请柜台留件，原消息无需再回应。',
      effects: '柜台已留件，取信未能成功，未发生转交。',
      relations: '取信人尚未识别办事者，关系未变。'
    }
    return ['world_submit', {
      draft: r.draft, preflight: r.preflightReport.preflight,
      ...Object.fromEntries(r.preflightReport.required.map((key) => [key, notes[key]]))
    }]
  }
  if (r.status === 'validated' && r.offstage?.decisions?.selected === 1 && r.offstage.main?.[0].status === 'failed')
    return r.preflight ? ['world_read', { draft: r.draft, preflight: true }] : ['world_submit', { draft: r.draft }]
  checks.errors.push('wrong receipt ' + JSON.stringify([tools.length, r.status, r.offstage?.decisions]))
  return '场外选择演练失败。'
}
function action(req) {
  const messages = req.messages
  const names = req.tools?.map((t) => t.function?.name) ?? []
  if (process.argv.includes('--offstage')) return offstage(messages, names)
  if (names.includes('world_lookup')) {
    const prompt = content(messages.find((m) => m.role === 'user'))
    const data = asJson(prompt.slice(prompt.indexOf('{')))
    if (
      !data.visible ||
      !prompt.startsWith('Agent lead sent a message:') ||
      !messages.some((m) => m.role === 'system' && content(m).includes('独立的小说视角写作者'))
    ) {
      checks.errors.push('Expected a new DSH spawn with its own persona')
      return ['structured_output', { needs: '未收到本场材料' }]
    }
    const global = data.view === 'global'
    const forbidden = [
      samplePrompt,
      repairPrompt,
      backfillPrompt,
      sourcePrompt,
      'world_edit',
      'world_read',
      'world_submit',
      'cua_run_code',
      process.cwd()
    ]
    const leaks = messages.flatMap((m) =>
      forbidden.flatMap((marker, i) => (content(m).includes(marker) ? [m.role + '#' + i] : []))
    )
    if (names.sort().join(',') !== 'structured_output,world_lookup' || leaks.length)
      checks.errors.push('Unexpected child scope: ' + names.join(',') + ' / ' + leaks.join(','))
    if (!messages.some((m) => m.role === 'tool')) {
      if (global) checks.global++
      else checks.local++
      if (!global && /膝盖|旁白专属|约定暗号|柜内|信封的破口/.test(JSON.stringify(data)))
        checks.errors.push('Leaked material')
      if (data.at === 1 && process.argv.includes('--progression')) {
        const sides = data.perceptions?.flatMap((f) => f.spokenBy ?? []) ?? []
        if (sides.join(',') !== (global ? '' : 'other,pov') || (!global && /zhou|周叔/.test(prompt)))
          checks.errors.push('Incorrect disclosure of speakers')
      }
      return ['world_lookup', { kind: 'setting', query: '柜台' }]
    }
    // Force one malformed citation through the real host guard. The same
    // child should see a precise diagnostic and repair before delivery.
    if (data.at === 7 && !global && process.argv.includes('--progression')) {
      const results = messages.filter((m) => m.role === 'tool')
      if (results.length === 1) {
        const draft = JSON.parse(visibleOnly(data))
        draft.uses[0].row = 3
        return ['structured_output', draft]
      }
      if (results.length > 2 || !/uses\[0\]\.row.*只重交/.test(content(results.at(-1))))
        checks.errors.push('Missing in-child citation correction')
      checks.corrected = true
    }
    checks.lookups++
    const allowed = content(messages.find((m) => m.role === 'tool')).includes('柜台')
    if (global && allowed) checks.errors.push('Shared per-view field')
    if (!global && allowed) checks.grants++
    if (process.argv.includes('--backfill')) {
      const n = [1, 2, 3].find((n) => backfillAt(n) === data.at)
      if (!n || /取件条翻|沿着折痕|粉笔写下/.test(JSON.stringify(data))) checks.errors.push('Wrong time')
      return ['structured_output', backfillText(n, data.visible[0])]
    }
    const draft = JSON.parse(visibleOnly(data))
    if (data.at === 7 && !global && process.argv.includes('--progression'))
      return ['structured_output', { uses: draft.uses }]
    return ['structured_output', draft]
  }
  if (!names.includes('world_edit')) return
  const i = messages.findLastIndex(
    (m) =>
      m.role === 'user' &&
      (content(m).includes(sourcePrompt) ||
        content(m).includes(samplePrompt) ||
        content(m).includes(repairPrompt) ||
        content(m).includes(backfillPrompt))
  )
  if (i < 0) return
  const restore = content(messages[i]).includes(sourcePrompt)
  const backfill = content(messages[i]).includes(backfillPrompt)
  const repair = backfill || content(messages[i]).includes(repairPrompt)
  const history = messages.slice(i + 1)
  const tools = history.filter((m) => m.role === 'tool')
  const r = asJson(tools.length ? content(tools.at(-1)) : '{}')
  if (!tools.length) return ['world_read', {}]
  if (restore && tools.length === 1) {
    return [
      'world_edit',
      {
        objective: '续写第七场',
        milestones: ['她带回粉笔'],
        reached: [checkpoint(1, 7)],
        changes: [sceneAt(7), advanceTo(7)]
      }
    ]
  }
  if (tools.length === 1)
    return repair
      ? [
          'world_edit',
          { base: r.base, objective: backfill ? '补齐开篇' : '补齐两份手稿', catchUp: true, changes: [] }
        ]
      : [
          'world_edit',
          {
            base: r.base,
            objective: '从取件窗口的异常写到留下暗号',
            milestones: targets,
            changes: [firstExchange(), sceneAt(2), sceneAt(3), advanceTo(3)],
            reached: [checkpoint(1, 2), checkpoint(2, 3)]
          }
        ]
  if (!r.draft) {
    checks.errors.push(content(tools.at(-1)).slice(0, 190))
    return '测试工具错误。'
  }
  if (restore && r.status === 'pending') return '已核对原场来源并送审。'
  if (r.status === 'pending')
    return backfill ? '开篇已补齐。' : repair ? '两份手稿已补齐。' : '已推进到约定暗号。'
  if (r.preflightReport) {
    return [
      'world_submit',
      {
        draft: r.draft,
        preflight: r.preflightReport.preflight,
        ...Object.fromEntries(
          r.preflightReport.required.map((k) => [
            k,
            {
              offstage: '值班员已将存根藏好，取件人仍守在窗口，他暂时不能出门送信。',
              relations: '林岚仍将柜员视为普通值守人，尚未认出他的身份。',
              effects: '取件条的暗号尚未被收信人看见，未发生新的消息送达。'
            }[k]
          ])
        )
      }
    ]
  }
  if (restore) {
    const f = r.validation?.follow
    if (tools.length === 3) {
      const { attempt, ...b } = sceneAt(7)
      b.history.steps[1].facets.push({ id: 'extra', scope: 'global', text: '钥匙映出夕光。' })
      return ['world_edit', { draft: r.draft, changes: [{ ...b, sources: ['event:ev-7'] }] }]
    }
    if (f?.repair) {
      if (f.remaining || f.reviews !== 1 || !r.next.includes('writeView') || r.next.includes('work.write'))
        checks.errors.push('Wrong source review route')
      checks.restored = true
    }
    if ((f?.remaining || f?.repair) && tools.length < 7)
      return ['world_edit', { draft: r.draft, writeView: true, changes: [] }]
  }
  if (repair) {
    if (r.validation?.follow?.remaining)
      return ['world_edit', { draft: r.draft, writeView: true, changes: [] }]
    return ['world_submit', { draft: r.draft }]
  }
  if (r.validation?.journey?.done === 2) {
    if (!history.some((m) => m.role === 'user' && content(m).includes('本轮自动推进尚未完成'))) {
      checks.stop = true
      return '试着在第三场结束。'
    }
    checks.steered = true
    if (tools.length === 2) return ['world_read', { draft: r.draft }]
    return [
      'world_edit',
      {
        draft: r.draft,
        changes: [parallelAt(4), sceneAt(4), sceneAt(5), sceneAt(6), advanceTo(6)],
        reached: [checkpoint(3, 4, true), checkpoint(4, 6)]
      }
    ]
  }
  if (r.status === 'validated') return ['world_read', { draft: r.draft, preflight: true }]
  checks.errors.push(r.next?.slice(0, 150) ?? r.status)
  return '测试校验错误。'
}
export function progressionResponse(req, res) {
  const value = action(req)
  if (!value) return false
  const call = Array.isArray(value)
  const answer = call
    ? {
        tool_calls: [
          {
            index: 0,
            id: 'call_' + crypto.randomUUID(),
            type: 'function',
            function: { name: value[0], arguments: JSON.stringify(value[1]) }
          }
        ]
      }
    : { content: value }
  const chunk = (delta, end = null) => ({
    id: 'test',
    object: 'chat.completion.chunk',
    created: 1,
    model: 'world-fixture',
    choices: [{ index: 0, delta, finish_reason: end }]
  })
  res.writeHead(200, { 'content-type': 'text/event-stream' })
  for (const part of [chunk({ role: 'assistant', ...answer }), chunk({}, call ? 'tool_calls' : 'stop')])
    res.write('data: ' + JSON.stringify(part) + '\n\n')
  res.end('data: [DONE]\n\n')
  return true
}
