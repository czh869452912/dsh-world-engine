import { authorBrief, deliverySummary } from '../application/brief.js'
import {
  beatExample,
  checkScriptInput,
  draftObjective,
  normalizeRecord,
  scriptGuide,
  historyExample
} from './authoring.js'
import { mainPageId, scriptPage } from '../project/script.js'
import { scriptReading } from '../project/scriptReading.js'
import { digest } from '../project/digest.js'
import { blockers } from '../application/blockers.js'
import { streamSketch } from '../application/live.js'
import { scopedRead } from '../knowledge/scope.js'
import { contrast } from '../application/lineage.js'
import { explorePaths } from '../application/worldlines.js'
import { assessAnchors } from '../project/anchors.js'
import { highlights } from '../plugins/responses.js'
import { randomUUID } from 'node:crypto'
import type { Context } from '@deepseek-ai/cordis'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { z } from 'zod'
import { applyBatch } from '../application/operations.js'
import { candidate, review, editTask, submit, changesSince } from '../application/tasks.js'
import type { Library } from '../project/store.js'
import { query, readNodes } from '../knowledge/query.js'
import { contextContacts, readRelated } from '../knowledge/related.js'
import { beliefs, forecast } from '../engine/index.js'
import { continuationTitle, passageTimes } from '../project/chapters.js'
import { writingBrief, authorManuscript } from '../project/works.js'
import { newStory } from './binding.js'
import { blank, evaluate, scenario } from '../project/schema.js'
import { compare } from '../project/changes.js'
import { threadPage } from '../project/threads.js'
import { actorScene, readScene } from './scene.js'
import { describeSelection } from '../knowledge/selection.js'
import { removalPreview, removalsPreview } from '../project/removal.js'

const str = { type: 'string' } as const,
  num = { type: 'integer' } as const
const strings = { type: 'array', items: str } as const
const objects = { type: 'array', items: { type: 'object', additionalProperties: true } } as const
const output = {
  schema: { type: 'string' as const },
  render: (_: unknown, value: string) => [{ type: 'text' as const, text: value }]
}
const encode = (task: string, step: number) => task + '@' + step
function decode(draft: string) {
  const i = draft.lastIndexOf('@'),
    step = Number(draft.slice(i + 1))
  if (i <= 0 || !Number.isSafeInteger(step) || step < 1)
    throw Error('草稿引用无效。首次写稿省略 draft，修订照抄上次返回的 draft（包含 @步骤号）。')
  return { task: draft.slice(0, i), step }
}
// Give the model a corrected field path and a compact domain example instead
// of sending the complete Zod error list back through the conversation.
function editError(error: unknown, draft?: string) {
  let reason = error instanceof Error ? error.message : String(error)
  if (error instanceof z.ZodError) {
    reason =
      error.issues
        .slice(0, 4)
        .map((issue) => {
          const path = issue.path.map((p, i) => (i === 0 && p === 'operations' ? 'changes' : p)).join('.')
          return path + ' ' + issue.message
        })
        .join(' / ') + '。操作格式见 world_read({capabilities:[]}) 及对应领域。'
  }
  const hints: string[] = []
  if (/\.history\b|\.facets\b|\.picks\b|\.place\b|\.cast\b|\.pov\b|找不到已登记的引用/.test(reason))
    hints.push(
      '用 world_read({capabilities:["script"]}) 的 historyExample 核对字段。place:"location:gate"，cast:[{ref:"character:lan",role:"取件人"}]，pov:"lan"。先核对登记 ID。'
    )
  if (/步骤|片段|前置披露|\.uses\b/.test(reason))
    hints.push(
      '用 world_read({script:true,beat,step,draft}) 核对原步骤和版本。编排重选用 work.plan，成稿检查 uses 的 pick、row 和 quote。'
    )
  if (/找不到档案/.test(reason))
    hints.push(
      '。请用 world_query({query:"名称",draft}) 查 ref。若对象只在已退回稿中，先用 world_read() 找原 draft，读取并修订该稿，不要从正史另建。'
    )
  if (/\.profile\b|档案字段|Unrecognized key.*(性别|年龄|身份|profile|gender|sex)/i.test(reason))
    hints.push(
      '名称用 name，性别、身份等放入 profile。新建要写齐基础字段，未知填“待定”。局部改动用 entity.patch。字段表见 world_read({capabilities:["characters"]})。'
    )
  if (
    /Unknown op (?:entity|relation)\.(?:delete|remove)|Unknown op delete|\.type Invalid enum value/.test(
      reason
    )
  )
    hints.push(
      '删除误建实体用 {op:"remove",type:"entity",id:"character:人物ID"}，只删误录关系用 {op:"remove",type:"relation",id:"记录ID"}。'
    )
  if (reason.includes('interruptWhen') || reason.startsWith('Interruption requires'))
    hints.push(
      'interruptWhen 需搭配同级 duration 正整数，如 duration:2,interruptWhen:{灯亮:true}。条件值必须在 domain.set 定义。'
    )
  if (/interruptWhen|Interruption requires|item\.kind|Unrecognized key.*note/.test(reason))
    hints.push(
      '描述性规矩请改用 {op:"entity.put",item:{kind:"lore",id:"禁忌",name:"禁忌",profile:{范围:"港内",内容:"禁止鸣笛"}}}。'
    )
  if (reason.includes('.values'))
    hints.push('属性范围示例 {op:"domain.set",key:"灯亮",values:[true,false]}，文字设定可改用 lore。')
  if (reason.includes('.needs') || reason.includes('.response'))
    hints.push('needs 用属性对象。仅基于已收到消息行动时才传 response，否则省略。')
  if (reason.includes('.through')) hints.push('through 是截至的世界时刻，不能晚于本稿。')
  if (reason.startsWith('Invalid value for ')) {
    reason +=
      '。sets、needs 和 believes 需使用已定义的值。请用 world_query({type:"domain"}) 核对，新增可用 domain.set(key,values)。'
  }
  return Error(
    (draft ? '修订未完成，请用原 draft 核对状态。' : '新稿未完成。请核对输入后重试，新建时省略 draft。') +
      reason.slice(0, 620) +
      hints.join('')
  )
}
function receipt(r: ReturnType<typeof review>, phase: 'read' | 'edit' | 'submit' = 'read', auto = false) {
  const { task, step, next: legacyNext, latestStep, ...rest } = r
  const clock = r.changes
  const scheduled =
    clock.totalPlanned &&
    '本稿只推演到 T' +
      clock.to +
      '。另有 ' +
      clock.totalPlanned +
      ' 项未来安排，最晚 T' +
      clock.lastPlanned +
      '，尚未发生。'
  const coverage =
    r.evolution?.events.length && r.evolution.threads && clock.to > clock.from
      ? '本轮有成功记录的故事线 ' +
        r.evolution.successfulThreads +
        '/' +
        r.evolution.threads +
        '。有实际变化 ' +
        r.evolution.changedThreads +
        ' 条，出现后续影响 ' +
        r.evolution.usedThreads +
        ' 条。核对动机、知情范围和未来安排。只有记录时想一想，谁接下来多了或失去了什么选择？允许暂缓。'
      : ''
  const next = latestStep
    ? '该步骤已有修订，用 world_read 读取 latestDraft。'
    : ((
        {
          validated:
            coverage +
            (scheduled
              ? scheduled +
                '若本章应包含这些行动，先 world_edit({draft,changes:[{op:"advance",to:' +
                clock.lastPlanned +
                '}]}) 推演到作者要求的时刻，确认后再送审。仅预排未来行动可直接送审。'
              : '本步校验已通过。未完成就用最新 draft 继续，目标已达再用 world_submit({draft})，无需 pause。'),
          pending:
            '已送审，等作者决定。若要求修改，作者可点“退回并修订”引用原稿。正史未变。' +
            (scheduled || '草稿世界时刻 T' + clock.to + '。') +
            '请区分推演结果和未来安排。',
          rejected:
            '此稿已解锁。按作者要求和 feedback 用 world_edit({draft,changes}) 修订同一草稿，完成后用最新 draft 重新 world_submit。',
          blocked:
            '按 validation 用 world_edit({draft,changes}) 修订同一草稿。' +
            (r.validation.production?.length
              ? '用 world_read({script:true,beat,draft}) 查步骤和版本。若仅调整幕后信息，请作者在任务中复核原稿。'
              : ''),
          stale: '正史已更新。用 world_read({since:base}) 核对后另建草稿。'
        } as Record<string, string>
      )[r.status] ?? legacyNext)
  // Setting edits need no list of possible offstage events. After successful
  // submission keep the counts, scene evidence and progress projection, but
  // avoid echoing the prose and thread lists. world_read({draft}) stays full.
  if (phase !== 'read' && clock.to === clock.from && !r.evolution?.events.length && !r.evolution?.check)
    delete rest.evolution
  const sent = phase === 'submit' && r.status === 'pending' && !latestStep
  const target = r.production?.next
  const prepare =
    target &&
    !sent &&
    !latestStep &&
    !r.validation.results.some(
      (v) => v.ok && v.check.kind === 'work.delivery' && v.check.work === target.work
    ) &&
    (r.status === 'blocked' || (r.status === 'validated' && !!r.production?.changedRemaining))
      ? (target.reason ??
        (target.brief ? '按 production.next.brief 的可见材料' : '先 world_read({scene:{work,unit},draft})') +
          '，仅在交付范围内沿用最新 draft 写 work.write。仅要大纲或编排才可停在节点。影视剧本写 screenplay，分镜写 storyboard。')
      : ''
  const scenes = r.writing?.scenes
  const pace =
    auto &&
    phase === 'edit' &&
    scenes &&
    scenes < 3 &&
    r.status === 'validated' &&
    !r.validation.results.some((v) => v.check.kind === 'scenes')
      ? '本稿已写 ' + scenes + ' 场。若作者未限定场数且情节尚未收束，可沿用最新 draft 继续到约 3 场。'
      : ''
  return JSON.stringify({
    ...rest,
    ...(sent && rest.production && { production: { ...rest.production, next: undefined, beats: undefined } }),
    ...(sent && rest.writing && { writing: { ...rest.writing, ending: undefined } }),
    ...(sent && rest.evolution && { evolution: { ...rest.evolution, candidates: undefined } }),
    draft: encode(task, step),
    step,
    ...(latestStep && { latestDraft: encode(task, latestStep) }),
    next:
      pace +
      (prepare ||
        (r.evolution?.check && r.status === 'validated' && !latestStep
          ? '尚未送审。检查 evolution.candidates 和场外人物。若有进展，用 world_edit({draft,changes:[{op:"thread.step",id,thread,origin,actor,title,detail}]})，origin 用本场 scene-场景ID，同刻推进，勿提前写入正文。若作者限定只写主线或没有合理变化，用 world_submit({draft,pause:"暂缓理由"})。'
          : clock.earlyQuotes?.length && r.status === 'validated'
            ? '有段落早于人物收到的消息却出现其中的原句，见 changes.earlyQuotes。核对段落时刻，用 passage.link 将段落关联到正确时刻的事件。若有意倒叙可保留。'
            : clock.scenes?.some((s) => s.check) && r.status === 'validated' && !latestStep
              ? '正文有改动，changes.scenes 中 check 是摘要未变的首个改写段号。如情节变化，请用 scene.describe 同步场景摘要。' +
                next
              : next))
  })
}
export function registerCompact(
  ctx: Context,
  db: Library,
  resolve: (exec: { agent?: { session: { id: string } } }) => string,
  sessions = false
) {
  const scriptEnabled = () => db.registry.domains.some((d) => d.id === 'script')
  const visibleCommand = (op: string) => !scriptEnabled() || !['chapter.append', 'thread.step'].includes(op)
  const unbound = (session?: string) => (sessions && session && !db.bound(session) ? session : undefined)
  const leads = (events: Parameters<typeof highlights>[0], at: number, since = -1) => {
    if (!db.registry.domains.some((d) => d.id === 'responses')) return {}
    const signals = highlights(events, at, since)
    return signals.length ? { signals } : {}
  }
  const current = (book: string, base?: number) => {
    const h = db.workingHead(book)
    if (!h) throw Error('尚未绑定正史')
    if (base !== undefined && h.base + 1 !== base) throw Error('正史已更新，请重新读取')
    return h
  }
  function source(book: string, draft?: string, base?: number) {
    const h = current(book, base)
    if (!draft) return { view: h, base: h.base + 1 }
    const { task, step } = decode(draft)
    const row = db.task(book, task, step)
    if (!row || row.base !== h.base + 1)
      throw Error('本线没有这份可修订的草稿，请用 world_read() 查看 drafts。新建草稿时省略 draft。')
    return { view: candidate(db, book, task, step), base: row.base }
  }
  function search(book: string, draft: string | undefined, base: number | undefined, args: unknown) {
    const s = source(book, draft, base)
    const { types, ...result } = query(s.view, args, db.registry, true)
    return JSON.stringify({
      base: s.base,
      ...result,
      ...(!result.results.length && {
        types,
        hint: '本次未匹配，types 是此时有记录的节点类型。可放宽筛选或仅用关键词查询。'
      })
    })
  }
  ctx.tools.register(
    defineTool({
      name: 'world_read',
      description:
        '空参读当前版本、剧本、作品和 drafts。script:true 按时间读剧本，可加 thread、query、offset、draft。精读用 beat 和可选 step，原段按 event，补建按 coverage。引用带 line、base 核对版本。draft 查稿件与审阅反馈。scene:{unit,work?} 取作者侧本场写稿预览，可带 draft。' +
        'threads:true 查故事线。actor 查人物所知，可带 at、draft。selected:true 读旧选段。passage 读原段。focus、sketch 分别单独读星图或草图引用。查作者原稿用 scene 加 manuscript:true，可传 shot 镜号或 offset。' +
        '按 refs 数组读对象，related 数组查生效关系，可加 kind、labels、direction、fields、followKinds、query、limit、offset、at、draft。unlinked:true 查孤立档案。removal 或 removals 查删除影响。' +
        'lines:true 查世界线。since 查版本变化。request、at、cut、mode(reader/author/character) 回看，人物加 actor。request 和 compareTo 比较版本。capabilities:[] 列操作，["script"] 或 ["beat.put"] 等领域或操作名查格式。',
      parameters: {
        removal: str,
        removals: strings,
        line: str,
        lines: { type: 'boolean' },
        threads: { type: 'boolean' },
        script: { type: 'boolean' },
        beat: { ...str, description: '与 script:true 搭配，按节点 ID 精读现场。按 nextOffset 续读。' },
        step: { ...str, description: '与 script:true,beat 搭配，按步骤 ID 核对原文与成稿引用。' },
        event: { ...str, description: '与 script:true 搭配，按原事件 ID 查连续原段、关联线和已建节点。' },
        coverage: {
          ...str,
          description:
            '与 script:true 搭配。missing 缺节点、unbound 未关联原稿、summaries 待展开、deferred 暂缓等决定。'
        },
        thread: { ...str, description: '只与 script:true 搭配，用登记线 ID 或“正文”筛选。' },
        scene: { type: 'object', properties: { work: str, unit: str }, additionalProperties: false },
        manuscript: { type: 'boolean' },
        shot: str,
        request: str,
        compareTo: str,
        mode: str,
        cut: num,
        query: str,
        actor: str,
        passage: str,
        selected: { type: 'boolean' },
        focus: {
          type: 'object',
          properties: { kind: str, key: str, viewer: str, time: num, base: num },
          additionalProperties: false
        },
        sketch: str,
        base: num,
        refs: strings,
        related: strings,
        followKinds: strings,
        unlinked: { type: 'boolean' },
        mentions: { type: 'boolean' },
        kind: str,
        direction: str,
        labels: strings,
        limit: num,
        fields: strings,
        offset: num,
        at: num,
        draft: str,
        since: num,
        capabilities: strings
      },
      output,
      async execute({ line, ...args }, exec) {
        const { actor, passage, selected, base, refs, fields, offset, at, draft, since, capabilities } = args
        const fresh = unbound(exec.agent?.session.id)
        if (line !== undefined) {
          if (fresh || line !== resolve(exec)) throw Error('引用来自其他世界线，请切回原线或重新引用。')
          if (base !== undefined) current(line, base)
        }
        if (line !== undefined && (args.focus !== undefined || args.sketch !== undefined)) delete args.base
        if (
          args.script !== undefined ||
          args.thread !== undefined ||
          args.beat !== undefined ||
          args.event !== undefined ||
          args.coverage !== undefined ||
          args.step !== undefined
        ) {
          if (
            !args.script ||
            !scriptEnabled() ||
            Object.keys(args).some(
              (k) =>
                ![
                  'script',
                  'thread',
                  'draft',
                  'base',
                  'query',
                  'offset',
                  'beat',
                  'step',
                  'event',
                  'coverage'
                ].includes(k)
            )
          )
            throw Error(
              '剧本仅供作者查看，请用 script:true 加 thread、query 或 beat、event、coverage 之一。可带 draft、base、offset。'
            )
          if (fresh) {
            if (draft || base) throw Error('此会话尚未绑定世界。')
            return JSON.stringify({ base: 0, beats: [], total: 0, next: scriptGuide })
          }
          const s = source(resolve(exec), draft, base)
          if (
            args.beat !== undefined ||
            args.event !== undefined ||
            args.coverage !== undefined ||
            args.step !== undefined
          ) {
            if (args.thread !== undefined || args.query !== undefined)
              throw Error('精读请单独指定 beat、event 或 coverage')
            return JSON.stringify({ base: s.base, draft, ...scriptReading(s.view, args) })
          }
          return JSON.stringify({ base: s.base, draft, ...scriptPage(s.view, args) })
        }
        if (args.focus !== undefined) {
          if (Object.keys(args).length !== 1) throw Error('请单独读取星图引用')
          const focus = z
            .object({
              kind: z.enum(['event', 'person', 'place']),
              key: z.string().min(1),
              viewer: z.string(),
              time: z.number().int(),
              base: z.number().int().positive()
            })
            .strict()
            .parse(args.focus)
          const head = db.head(resolve(exec))
          if (!head) throw Error('找不到星图对应的版本')
          return JSON.stringify(describeSelection(head, focus))
        }
        if (args.sketch !== undefined) {
          const session = exec.agent?.session.id
          if (Object.keys(args).length !== 1 || !session) throw Error('请在原会话单独读取草图引用')
          const book = resolve(exec)
          const request = db.head(book)?.request
          const sketch = request && db.sketch(session, book, request, args.sketch)
          if (!sketch) throw Error('草图已过期，请回到当前版本重新引用')
          return sketch.plan.prompt
        }
        if ((args.manuscript !== undefined || args.shot !== undefined) && (!args.scene || !args.manuscript))
          throw Error('读取原稿请给 scene 和 manuscript:true')
        if (args.scene !== undefined) {
          if (args.mode === 'reader' || args.mode === 'character') {
            const { scene, ...rest } = args
            const { work } = z
              .object({ work: z.string().min(1) })
              .strict()
              .parse(scene)
            return JSON.stringify(scopedRead(db, resolve(exec), { ...rest, work }))
          }
          const allowed = [
            'scene',
            'draft',
            'base',
            ...(args.manuscript ? ['manuscript', 'shot', 'offset'] : [])
          ]
          if (fresh || Object.keys(args).some((k) => !allowed.includes(k)))
            throw Error('请只用 scene 和可选的 draft、base 读取本场写稿材料。')
          const { work, unit } = z
            .object({ work: z.string().min(1).default('main'), unit: z.string().min(1) })
            .strict()
            .parse(args.scene)
          const book = resolve(exec)
          const s = source(book, draft, base)
          if (draft) {
            const { task, step } = decode(draft)
            if (db.task(book, task)?.step !== step) throw Error('请用最新草稿步骤读取本场')
          }
          if (args.manuscript)
            return JSON.stringify(authorManuscript(s.view.project, work, unit, args.shot, offset))
          return JSON.stringify(writingBrief(s.view, db.registry, work, unit))
        }
        if (
          args.limit !== undefined &&
          Object.keys(args).every((k) => ['query', 'draft', 'base', 'offset', 'limit'].includes(k))
        ) {
          if (fresh) return JSON.stringify({ results: [], hint: newStory })
          return search(resolve(exec), draft, base, {
            query: args.query,
            offset,
            limit: Math.min(args.limit, 20)
          })
        }
        if (
          ['related', 'unlinked', 'mentions', 'kind', 'labels', 'direction', 'limit', 'followKinds'].some(
            (k) => Object.hasOwn(args, k)
          )
        ) {
          if (fresh) throw Error('请先选择或建立世界。')
          if (
            Object.keys(args).some(
              (k) =>
                ![
                  'related',
                  'followKinds',
                  'unlinked',
                  'mentions',
                  'kind',
                  'direction',
                  'labels',
                  'query',
                  'fields',
                  'limit',
                  'offset',
                  'base',
                  'draft',
                  'at'
                ].includes(k)
            )
          )
            throw Error('关联摘要仅供作者查看，请勿混用人物视角、回看、选段或其他读取参数。')
          const s = source(resolve(exec), draft, base)
          if (!db.registry.forView(s.view, at).some((d) => d.id === 'characters'))
            throw Error('尚未启用档案与关系领域。')
          const { base: _base, draft: _draft, ...options } = args
          return JSON.stringify(readRelated(s.view, options, { base: s.base, draft }))
        }
        if (args.removal !== undefined || args.removals !== undefined) {
          if (fresh) throw Error('请先选择或建立世界。')
          const mode = args.removal !== undefined ? 'removal' : 'removals'
          if (Object.keys(args).some((k) => ![mode, 'draft', 'base', 'offset'].includes(k)))
            throw Error('删除影响仅供作者查看，只可搭配 draft、base、offset。')
          const s = source(resolve(exec), draft, base)
          return JSON.stringify({
            base: s.base,
            ...(args.removals !== undefined
              ? { draft, ...removalsPreview(s.view.project, args.removals, db.registry, offset) }
              : removalPreview(s.view.project, args.removal!, db.registry, offset))
          })
        }
        if (args.threads) {
          if (fresh) throw Error('请先选择或建立世界。')
          if (Object.keys(args).some((k) => !['threads', 'draft', 'base', 'offset', 'query'].includes(k)))
            throw Error('故事线进度只供作者查看，不能与其他视角或回看参数混用。')
          const s = source(resolve(exec), draft, base)
          if (base !== undefined && base !== s.base) throw Error('正史已更新，请重新读取')
          return JSON.stringify({ base: s.base, ...threadPage(s.view, offset, args.query) })
        }
        if (fresh && !capabilities) {
          if (draft || selected || args.request || args.compareTo || passage || refs)
            throw Error('此会话没有对应资料。' + newStory)
          return JSON.stringify({ base: 0, horizon: 0, passages: [], events: [], drafts: [], next: newStory })
        }
        if (
          args.query !== undefined &&
          Object.keys(args).every((k) => ['query', 'draft', 'base', 'offset'].includes(k))
        )
          return search(resolve(exec), draft, base, { query: args.query, offset })
        if (
          args.lines ||
          args.request !== undefined ||
          args.compareTo !== undefined ||
          args.mode !== undefined ||
          args.cut !== undefined ||
          args.query !== undefined
        ) {
          const book = resolve(exec)
          if (args.lines && Object.keys(args).length === 1)
            return JSON.stringify({ line: book, lines: db.lines(book) })
          if (args.request && args.compareTo && Object.keys(args).length === 2)
            return JSON.stringify(contrast(db, book, args.request, args.compareTo))
          if (!args.request || !args.mode || args.cut === undefined || at === undefined)
            throw Error(
              '回看需同时传 request、at、cut、mode。人物视角用 mode:"character" 并传 actor。作者搜索可单传 query，查草稿加 draft。'
            )
          return JSON.stringify(scopedRead(db, book, args))
        }
        if (
          selected &&
          (refs ||
            since !== undefined ||
            capabilities ||
            fields ||
            offset !== undefined ||
            draft !== undefined ||
            at !== undefined)
        )
          throw Error('请单独读取工作台选择')
        if (actor !== undefined) {
          if (refs || since !== undefined || capabilities || fields || offset !== undefined)
            throw Error('人物视角仅支持场景和段落')
          if (draft !== undefined || at !== undefined) {
            if (passage !== undefined || selected) throw Error('请单独选择时刻或段落')
            const s = source(resolve(exec), draft, base)
            if (base !== undefined && base !== s.base) throw Error('正史已更新，请重新读取')
            return actorScene(s.view, s.base, actor, at ?? s.view.through)
          }
        }
        if (passage !== undefined && draft !== undefined) {
          if (
            refs ||
            fields ||
            offset !== undefined ||
            at !== undefined ||
            capabilities ||
            since !== undefined
          )
            throw Error('请仅传 draft 和 passage 读取草稿原段')
          const s = source(resolve(exec), draft, base)
          const page = s.view.project.passages.find((p) => p.id === passage)
          if (!page) throw Error('草稿里找不到该段，用 world_read({draft}) 核对 changes.passages 中的段落 id')
          const scene = s.view.events.find(
            (e) => e.id === page.event && e.status === (page.outcome ?? 'success')
          )
          const horizon = passageTimes(s.view).get(page.id)
          return JSON.stringify({
            base: s.base,
            draft,
            passage: page,
            horizon,
            ...(scene?.actor && contextContacts(db.registry, s.view, ['character:' + scene.actor], horizon)),
            stale: s.view.review.stale.includes(passage)
          })
        }
        if (capabilities) {
          z.array(z.string()).max(12).parse(capabilities)
          const domains = db.registry.domains
          if (!capabilities.length) {
            const view = fresh
              ? evaluate(blank('新故事'), db.registry)
              : source(resolve(exec), draft, base).view
            const active = new Set(db.registry.forView(view))
            return JSON.stringify(
              domains
                .filter((d) => d.nodes || d.commands || d.checks || d.removals)
                .map((d) => ({
                  id: d.id,
                  active: active.has(d) || d.id === 'script',
                  commands: Object.keys(d.commands ?? {}).filter(visibleCommand),
                  ...(d.removals && { remove: Object.keys(d.removals) }),
                  ...((active.has(d) || d.id === 'script') && {
                    nodes: d.nodes,
                    checks: Object.keys(d.checks ?? {})
                  })
                }))
                .sort((a, b) => Number(b.active) - Number(a.active))
            )
          }
          const requested = new Set(
            capabilities.map((key) => {
              const d =
                domains.find((d) => d.id === key) ??
                domains.find(
                  (d) => Object.hasOwn(d.commands ?? {}, key) || Object.hasOwn(d.checks ?? {}, key)
                )
              if (!d)
                throw Error('未知领域或操作 ' + key + '。可用领域为 ' + domains.map((d) => d.id).join('、'))
              return !visibleCommand(key) ? 'script' : d.id
            })
          )
          return JSON.stringify(
            [...requested].map((id) => {
              const d = domains.find((d) => d.id === id)!
              const all = capabilities.includes(id)
              const wanted = (op: string) =>
                all ||
                capabilities.includes(op) ||
                (id === 'script' && op === 'beat.put' && capabilities.some((key) => !visibleCommand(key)))
              return {
                id,
                nodes: d.nodes,
                operations: Object.entries(d.commands ?? {})
                  .filter(([op]) => visibleCommand(op) && wanted(op))
                  .map(([op, c]) =>
                    op === 'passage.write' && scriptEnabled() ? c.help + ' 仅改已有段。' : c.help
                  ),
                ...(id === 'script' && {
                  workflow: scriptGuide,
                  ...((wanted('beat.put') || wanted('beat.step') || wanted('history.delivery')) && {
                    historyExample
                  }),
                  modules:
                    all || capabilities.some((op) => op.startsWith('work.'))
                      ? db.registry.currentWorkModules.map(({ id, version, help, prose }) => ({
                          id,
                          version,
                          help,
                          prose
                        }))
                      : undefined,
                  read: 'script:true 按 beat 精读，step 查使用位置，event 读原文，coverage 查 missing、unbound、summaries 或 deferred。可用 offset 续读、draft 读最新稿。scene:{work,unit} 预览简报，独立写稿需作者授权。scene:{work} 加 request、mode、cut、at 按读者或人物回看，main 数段落，其他作品数场次，忽略阶段稿。'
                }),
                checks: Object.entries(d.checks ?? {})
                  .filter(([key]) => wanted(key))
                  .map(([, c]) => c.help),
                remove: Object.keys(d.removals ?? {}),
                ...(d.removals && {
                  removeExample: {
                    op: 'remove',
                    type: Object.keys(d.removals)[0],
                    id: id === 'characters' ? 'character:人物ID' : id === 'assets' ? 'mediaId@1' : '原始ID'
                  }
                }),
                ...(id === 'simulation' && wanted('event.put')
                  ? {
                      example: {
                        op: 'event.put',
                        item: {
                          id: 'choice1',
                          actor: '沈澄',
                          at: 9,
                          expects: { 潮位: '涨' },
                          needs: { 潮位: '涨' },
                          fragment: { track: '渡口', title: '改走北岸', detail: '趁潮水上涨绕行。' }
                        }
                      }
                    }
                  : {})
              }
            })
          )
        }
        const book = resolve(exec)
        if (refs) {
          const s = source(book, draft, base)
          const results = readNodes(s.view, refs, at, offset, fields, db.registry)
          return JSON.stringify({
            base: s.base,
            results,
            ...(!fields &&
              !offset &&
              contextContacts(
                db.registry,
                s.view,
                results.filter((r) => !r.missing).map((r) => r.ref),
                at
              )),
            ...(results.some((r) => r.missing) && {
              hint: '引用格式为 类型:id。可用 world_query 传 query 搜索名称，复制返回的 ref。'
            })
          })
        }
        if (draft) {
          const d = decode(draft)
          return receipt(review(db, book, d.task, d.step))
        }
        if (since !== undefined) return JSON.stringify(changesSince(db, book, since))
        if (at !== undefined || fields || offset !== undefined) throw Error('对象字段、时刻和分页需要 refs')
        if (actor !== undefined || selected || passage !== undefined)
          return readScene(db, book, exec.agent?.session.id, { actor, passage, selected, base })
        return authorBrief(db, current(book, base))
      }
    })
  )
  ctx.tools.register(
    defineTool({
      name: 'world_query',
      description:
        '按名称、正文、节点类型或关系路径查询。路径包括旧记录，当前关系、持有物、地点用 world_read({related:[ref]})。from/to 用 type:id，depth 1..6，draft 可查询草稿。每页 limit 为 1–20，超出上限按 20 条返回，下一页传 offset=nextOffset。返回引用、摘要和路径。type=signal 可找场外线索，state=open 尚无回应，按需读 refs。',
      parameters: {
        query: str,
        type: str,
        from: str,
        to: str,
        depth: num,
        direction: str,
        state: str,
        edges: strings,
        belief: { type: 'object', additionalProperties: true },
        at: num,
        limit: num,
        offset: num,
        base: num,
        draft: str
      },
      output,
      async execute({ base, draft, ...args }, exec) {
        if (!draft && unbound(exec.agent?.session.id)) return JSON.stringify({ results: [], hint: newStory })
        return search(
          resolve(exec),
          draft,
          base,
          args.limit !== undefined && args.limit > 20 ? { ...args, limit: 20 } : args
        )
      }
    })
  )
  ctx.tools.register(
    defineTool({
      name: 'world_simulate',
      description:
        '可传 related:[完整引用] 一次查看试演截至 until 时的关系与相关档案，可同 world_read 加 kind、labels、direction、fields、followKinds、query、limit、offset。只作为假设，不与 paths 混用。' +
        '只读试演。until 为绝对时刻，默认只找下一次变化。传 assumptions:[] 一次看截至 until 的时间线，不要在试演中用 advance。传 assumptions 操作数组可试演自由行动 event.put（含主观 expects、客观 needs）等假设，与原方案对照。支持草稿。signals 是本次变化涉及的收信人、消息依据和最近行动。多世界线传 paths:[{id,anchors:[锚点ID],changes:[操作]}] 及 shared:[共同锚点ID]。2 至 4 条路径从同一版本独立试演，变化须在分岔后。锚点只验证，不生成行动。blockers 标出受阻的行动与依据。expects 取决于行动时已送达的消息，needs 取决于客观状态。',
      parameters: {
        base: num,
        draft: str,
        until: { ...num, required: true },
        assumptions: objects,
        related: strings,
        followKinds: strings,
        direction: str,
        labels: strings,
        limit: num,
        query: str,
        kind: str,
        fields: strings,
        offset: num,
        paths: objects,
        shared: strings
      },
      output,
      async execute({ base, draft, until, assumptions, paths, shared, related, ...options }, exec) {
        const book = resolve(exec),
          s = source(book, draft, base),
          v = s.view
        z.number().int().min(v.through).max(1000000).parse(until)
        if (!related && Object.keys(options).length) throw Error('请用 related 指定试演后要核对的对象。')
        if (related && !db.registry.forView(v).some((d) => d.id === 'characters'))
          throw Error('尚未启用档案与关系领域。')
        if (paths !== undefined) {
          if (related) throw Error('paths 与 related 请分开试演')
          if (assumptions !== undefined) throw Error('paths 与 assumptions 请分开试演')
          const request = current(book, s.base).request
          const session = exec.agent?.session.id
          const sketch =
            session && draft?.endsWith('@1') ? db.sketch(session, book, request, decode(draft).task) : null
          if (sketch && until !== sketch.plan.until) throw Error('草图要求推演至 T' + sketch.plan.until)
          const goals = sketch
            ? Array.from(
                new Set([
                  ...sketch.plan.anchors,
                  ...z
                    .array(z.string())
                    .max(16)
                    .parse(shared ?? [])
                ])
              )
            : shared
          if (sketch && session)
            return streamSketch(
              db,
              { session, book, source: request, task: sketch.task, base: s.base, signal: exec.signal },
              v,
              until,
              paths,
              goals
            )
          const report = explorePaths(v, db.registry, until, paths, goals)
          const json = JSON.stringify({ base: s.base, draft, source: request, book, ...report })
          return json
        }
        if (shared !== undefined) throw Error('shared 需要 paths')
        if (!assumptions && !related) {
          const result = forecast(scenario(v.project, db.registry), v.through, until)
          const events = [...v.events, ...result.events]
          const arrivals = result.deliveries.slice(0, 8).map(({ source, to, at, via }) => {
            const values = beliefs(events, to, at)
            const origin = events.find((e) => e.id === source)
            const keys =
              origin?.messages
                .filter((m) => m.to === to && m.via === via && origin.at + (m.delay ?? 0) === at)
                .flatMap((m) => Object.keys(m.believes ?? {})) ?? []
            return {
              actor: to,
              at,
              beliefs: Object.fromEntries(keys.slice(0, 8).map((k) => [k, values.get(k)?.value ?? null]))
            }
          })
          return JSON.stringify({
            base: s.base,
            ...result,
            ...(result.at !== null && leads(events, result.at, v.through)),
            ...(arrivals.length && {
              arrivals,
              guidance:
                '以上信念已在该时刻行动前生效，null 表示无确定认知。expects 是可选的行动门槛，非人物说出口的话。人物可以知情但嘴硬或掩饰，写入 fragment 和正文即可。要表达后续改观可新建事件传递消息。无需改写过去。可直接用 world_edit 合并推进、回应和正文，拿到 draft 后核对。'
            })
          })
        }
        const ops = z
          .array(db.registry.parser('op'))
          .max(50)
          .parse(assumptions ?? [])
        if (ops.some((o) => o.op === 'advance')) throw Error('请用 until 设置试演范围')
        const test = (list: typeof ops) =>
          applyBatch({ ...v.project, horizon: until }, list, 'simulation', db.registry)
        const original = test([]),
          alternate = ops.length ? test(ops) : original,
          diff = ops.length
            ? compare(original, alternate)
            : { events: [], trust: [], waiting: [], stale: alternate.review.stale }
        const future = alternate.events.filter((e) => e.at > v.through)
        return JSON.stringify({
          base: s.base,
          until,
          ...(related && {
            projection: {
              ...readRelated(alternate, { related, ...options }, { base: s.base, draft }),
              hypothetical: true
            }
          }),
          timeline: future.slice(0, 20).map((e) => ({
            id: e.id,
            at: e.at,
            actor: e.actor,
            status: e.status,
            title: e.fragment?.title,
            detail: e.fragment?.detail.slice(0, 160),
            ...(e.issues.length && { issues: e.issues.slice(0, 4) }),
            changes: e.sets
          })),
          remainingEvents: Math.max(0, future.length - 20),
          ...deliverySummary(alternate.events, v.through, until),
          ...leads(alternate.events, until),
          ...(!ops.length && {
            guidance:
              '按当前设定试演，尚未写入。用 advance 推进，beat.put 的 sources 可直接引用已发生事件，避免重复创建。'
          }),
          ...(alternate.project.storyAnchors?.length && { anchors: assessAnchors(alternate) }),
          changed: diff.events.length,
          events: diff.events.slice(0, 16),
          trust: diff.trust.slice(0, 12),
          waiting: diff.waiting.slice(0, 12),
          blockers: blockers(alternate, ops),
          attempts: ops
            .filter((o) => o.op === 'event.put')
            .map((o) => {
              const id = (o.item as { id: string }).id
              const e = alternate.events.find((e) => e.id === id)
              return {
                id,
                status: e?.status ?? 'unresolved',
                issues: e?.issues ?? alternate.waiting.find((w) => w.id === id)?.issues,
                causes: e?.causes,
                informedBy: e?.informedBy
              }
            }),
          stale: diff.stale
        })
      }
    })
  )
  ctx.tools.register(
    defineTool({
      name: 'world_edit',
      description:
        '原子保存。首次省略 draft，修订只传最新 draft 和 changes。' +
        scriptGuide +
        '例 ' +
        beatExample +
        ' 和 {op:"advance",to:1}。story 写剧本正文。暗线用登记线 ID。已有行动用 sources:["event:pass"] 替换 attempt。' +
        '小说场次可在 beat.put 加 scene:{show:["可披露动作"],goal:"表达目标",stop:"停笔处"}，下一步 work.write(unit,paragraphs)。passage.write 只改原段。影视先查 capabilities:["script"]。' +
        '新档 {op:"entity.put",kind:"character",id:"lin",name:"林岚",profile:{性别:"女",身份:"水手"}}。局部 {op:"entity.patch",ref:"character:lin",profile:{身份:"船长"}}。关系 {op:"relation.put",id,from,to,label}。其他格式见 world_read({capabilities:[]})。',
      parameters: {
        base: num,
        line: str,
        draft: { ...str, description: '仅修订时原样传回上次返回的 draft。新建请省略。' },
        ...(sessions && {
          title: {
            ...str,
            description: '仅在未绑定的会话首创故事时传书名或暂名。设定可停在 T0，第一章从 T1 开始。'
          }
        }),
        objective: { ...str, description: '仅首步填写本轮目标，后续沿用。' },
        checks: {
          ...objects,
          items: { ...objects.items, properties: { kind: str } },
          description: '仅首步可选，每项带 kind，后续不可更换。'
        },
        changes: {
          ...objects,
          required: true,
          items: {
            ...objects.items,
            properties: {
              op: {
                ...str,
                description:
                  '操作名，例如 entity.put、entity.patch、beat.put、advance、work.write。其余字段与 op 同级。'
              }
            }
          },
          description:
            '每项先写 op。大量设定建议每次 4–8 项，不并发写同一草稿，沿用回执 draft，最后合并送审。'
        }
      },
      output,
      async execute({ title, line, base, draft, objective, checks, changes }, exec) {
        const save = (book: string) => {
          const head = current(book, base)
          if (
            (line !== undefined && line !== book) ||
            (!draft && db.hasBranches(book) && (!line || base === undefined))
          )
            throw Error('请用 world_read 重新读取当前世界线并带上 line 和 base')
          if (draft && checks !== undefined)
            throw Error(
              '草稿的验收条件不可更换。修订请仅传 draft 和 changes，省略 objective 和 checks。核对进度可用 world_read({draft})。'
            )
          const { task, step } = draft ? decode(draft) : { task: randomUUID(), step: 0 }
          const project = draft ? source(book, draft, base).view.project : head.project
          const operations = changes.map((raw, index) => {
            const change = normalizeRecord(raw, project)
            if (!change.op || (change.op === 'entity.patch' && 'item' in change)) {
              const path =
                'changes[' + index + '] ' + (!change.op ? '缺少 op。' : 'entity.patch 不接收 item。')
              const item = change.item
              if (item && typeof item === 'object' && 'from' in item && 'to' in item)
                throw Error(path + '记录关系用 {op:"relation.put",item:{id,from,to,label}}。')
              throw Error(
                path +
                  '新建用 {op:"entity.put",kind,id,name,profile}，局部修改用 {op:"entity.patch",ref:"character:lin",profile:{身份:"船长"}}。缺 ref 时先用 world_query({query:"名称"}) 查找，改草稿加 draft。'
              )
            }
            return change.op === 'passage.write'
              ? {
                  id: randomUUID(),
                  chapter:
                    project.passages.find((p) => p.id === change.id)?.chapter ??
                    continuationTitle(project.passages),
                  ...change
                }
              : change
          })
          if (scriptEnabled()) checkScriptInput(operations, project)
          const writes = operations.flatMap((op) => {
            if (op.op === 'passage.write') return [op.id]
            if (op.op === 'chapter.append' && Array.isArray(op.paragraphs))
              return op.paragraphs.map((_, i) => op.id + '-' + (i + 1))
            if (op.op !== 'work.write' || (op.work && op.work !== 'main') || typeof op.unit !== 'string')
              return []
            const unit = op.unit.trim()
            const rows = op.paragraphs ?? op.output
            if (!Array.isArray(rows)) return []
            const pages =
              project.works?.find((w) => w.id === 'main')?.units.find((u) => u.id === unit)?.result?.pages ??
              []
            const start = op.append ? pages.length : 0
            return rows.map((_, i) => pages[start + i] ?? mainPageId(unit, start + i + 1, digest))
          })
          const criteria = checks?.map((check, index) => {
            if (typeof check.kind !== 'string')
              throw Error(
                'checks[' +
                  index +
                  '] 需要 kind。正文示例 {"kind":"passage","contains":"铁索"}，其他条件见 world_read({capabilities:[]})'
              )
            if (check.kind !== 'passage' || check.id !== undefined) return check
            if (writes.length !== 1)
              throw Error('checks[' + index + '] 请用 id 指定段落，如 work.write 的 c2-1 或 passage.write.id')
            return { ...check, id: writes[0] }
          })
          let report
          try {
            report = editTask(
              db,
              book,
              {
                base: head.base + 1,
                task,
                step,
                // Session models often repeat the latest subgoal. The saved objective and checks stay immutable.
                objective: draft
                  ? sessions
                    ? undefined
                    : objective
                  : (objective ?? draftObjective(operations, writes.length > 0)),
                checks: criteria,
                operations
              },
              true,
              exec.agent?.session.id
            )
          } catch (error) {
            throw editError(error, draft)
          }
          if (exec.agent)
            db.record(book, exec.agent.session.id, exec.name, exec.callId, undefined, report.base)
          return receipt(report, 'edit', sessions && db.writingMode(exec.agent?.session.id) === 'auto')
        }
        const session = unbound(exec.agent?.session.id)
        if (session && !draft && line === undefined && (base === undefined || base === 0))
          return db.startDraft(session, title ?? '未命名故事', save)
        const book = resolve(exec)
        if (title !== undefined && title.trim() !== current(book).project.world)
          throw Error('本会话已绑定作品。另写新故事请开启新会话，继续当前作品请省略 title。')
        return save(book)
      }
    })
  )
  ctx.tools.register(
    defineTool({
      name: 'world_submit',
      description: '把指定版本的草稿送给作者审阅。pending 等待作者决定，正史尚未改变。',
      parameters: {
        draft: { ...str, required: true },
        pause: { ...str, description: '仅当回执 evolution.check 为真且决定暂缓场外进展时，简述理由。' }
      },
      output,
      async execute({ draft, pause }, exec) {
        const book = resolve(exec),
          { task, step } = decode(draft)
        const report = review(db, book, task, step)
        if (report.status === 'validated' && report.evolution?.check && !pause?.trim()) return receipt(report)
        const r = submit(
          db,
          book,
          task,
          step,
          report.evolution?.check ? pause?.trim().slice(0, 500) : undefined
        )
        if (exec.agent)
          db.record(book, exec.agent.session.id, exec.name, exec.callId, r.request ?? undefined, r.base)
        return receipt(r, 'submit')
      }
    })
  )
}
