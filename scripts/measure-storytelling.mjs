// Offline research measurements. No model, project files or persistent library.
// Run after npm run build. Record what changes rather than pinning known gaps as requirements.
import assert from 'node:assert/strict'
import { isDeepStrictEqual } from 'node:util'
import { blank } from '../dist/project/model.js'
import { advance, mind, observe, snapshot } from '../dist/engine/index.js'
import { livingHarbor } from '../dist/sample/harbor.js'
import { applyBatch } from '../dist/application/operations.js'
import { candidate } from '../dist/application/tasks.js'
import { prepareView, saveView } from '../dist/application/viewWriter.js'
import { dispatch } from '../dist/dsh/remote.js'
import { highlights, signals } from '../dist/plugins/responses.js'
import { authorTools } from '../tests/world-tools-fixture.mjs'
import { sixTurns } from './measure-continuation.mjs'
import { adapt, advanceTo, cast, checkpoint, parallelAt, sceneAt } from './fixture-progression.mjs'

function station() {
  const entities = structuredClone(cast)
  entities.find((e) => e.id === 'pei').profile.动机 = '接到柜台传话就请值班员留件，免得旁人冒领。'
  return { ...blank('寄存处'), entities }
}

async function measure(project, inspect) {
  const tools = authorTools(null, project)
  try {
    tools.db.setWritingMode('author', 'auto')
    const value = await inspect(tools)
    assert.equal(tools.db.currentRevision(tools.book), 1, 'No author decision in these probes')
    return value
  } finally {
    tools.db.close()
  }
}

const profile = {
  op: 'work.profile',
  style: { guide: '贴近人物的停顿，让回应慢半句。', examples: ['例一', '例二', '例三'] }
}

function isolate(db, book, voice) {
  const pov = { perspective: 'character', actor: 'lan' }
  const views = [{ work: 'main', ...pov, isolated: true, voice }]
  const settings = { follow: true, primary: 'main', ...pov, views }
  dispatch(db, { session: 'author', action: { op: 'authorSettings', book, base: 1, settings } })
}

function packet(variant) {
  const ops = variant === 'acceptedStyle' ? [profile] : []
  for (let i = 1; i <= 3; i++) {
    const [plan, write] = adapt(i)
    // Long, distinct bookends let us tell an opening excerpt from an on-demand hit.
    write.paragraphs.push('起头标志' + i + '。' + '他把取件条往回抽。'.repeat(60) + '段尾' + i + '。')
    ops.push(sceneAt(i), advanceTo(i), plan, write)
  }
  return measure(applyBatch(station(), ops, 'baseline').project, async ({ db, book, edit }) => {
    const voice = variant === 'voice' ? '称自己为咱，句尾收得急。' : '短句，多停顿。'
    isolate(db, book, voice)
    const b = sceneAt(4)
    if (variant === 'startEnd') {
      b.history.start = '玻璃上凝了一层水汽。'
      b.history.end = '林岚把纸仍按在手指下面。'
    }
    if (variant === 'intentStakes') {
      b.intent = '要他主动提起母亲。'
      b.stakes = '不能暴露家里的难处。'
    }
    if (variant === 'pace') b.history.steps[0].facets[0].pace = 'linger'
    if (variant === 'transition') b.history.steps[0].facets[0].transition = 'continue'
    if (variant === 'facet') b.history.steps[0].facets[0].text = '纸翻过去，背面的红字直抵她指根。'
    const objective = variant === 'objective' ? '写出急切的试探。' : '写得散淡，留一口气。'
    const changes = [b, advanceTo(4)]
    if (variant === 'draftStyle') changes.push(profile)
    const r = await edit(changes, { objective })
    const job = prepareView(db, 'author', book, r.draft.split('@')[0], r.step)
    const data = JSON.parse(job.input)
    return {
      data,
      firstSceneHits: job.lookup({ kind: 'manuscript', query: '起头标志1' }).results.length
    }
  })
}

async function regularBrief() {
  return measure(station(), async ({ edit, read }) => {
    const [plan] = adapt(1)
    plan.direction = '把回答之前的犹豫留给读者。'
    const r = await edit([profile, sceneAt(1), advanceTo(1), plan])
    const { scene } = await read({ draft: r.draft, scene: { unit: plan.unit, work: 'main' } })
    return {
      direction: scene.direction === plan.direction,
      goal: scene.goal === plan.goal,
      stop: scene.stop === plan.stop,
      draftExamples: scene.style?.examples?.length
    }
  })
}

async function writing() {
  const { data, firstSceneHits } = await packet('baseline')
  const changed = {}
  let acceptedExamples
  for (const key of ['objective', 'startEnd', 'intentStakes', 'voice', 'facet', 'pace', 'transition', 'acceptedStyle', 'draftStyle']) {
    const { data: other } = await packet(key)
    const fields = new Set([...Object.keys(data), ...Object.keys(other)])
    changed[key] = [...fields].filter((k) => !isDeepStrictEqual(data[k], other[k]))
    if (key === 'acceptedStyle') acceptedExamples = other.style?.examples?.length
  }
  return {
    regularBrief: await regularBrief(),
    earlier: data.earlier?.map((s) => ({ length: s.length, tail: s.slice(-4) })),
    firstSceneHits,
    acceptedExamples,
    changed
  }
}

function notice() {
  const b = sceneAt(1)
  b.attempt.messages = [{ to: 'pei', via: '柜台传话', delay: 1, memory: { note: '有信到站，请来取件。' } }]
  return b
}

function waits(mode) {
  return measure(station(), async ({ edit, read, submit }) => {
    const milestones = ['敲窗', '摸到划痕', '立起硬币', '翻过取件条']
    const times = mode === 'jump' ? [1, 12, 36, 60] : [1, 2, 3, 4]
    let r = await edit([], { milestones })
    const suggested = []
    for (const [i, at] of times.entries()) {
      const b = i === 0 && mode !== 'quiet' ? notice() : sceneAt(i + 1)
      b.attempt.at = at
      if (mode === 'break' && i === 0) b.history.end = '林岚攥着取件条站在窗口。'
      if (mode === 'break' && i === 1) b.history.start = '林岚一直在城北车站，从没见过取件条。'
      r = await edit([b, advanceTo(at)], { draft: r.draft, reached: [checkpoint(i + 1, i + 1)] })
      if (r.parallelCandidates?.signals.some((s) => s.actor === 'pei')) suggested.push(at)
    }
    const { validation } = await read({ draft: r.draft })
    const journey = validation.journey
    // The fixture supplies separate notes for the required preflight topics. No author approval.
    return {
      mode,
      suggested,
      waits: journey.records.filter((e) => e.wait).length,
      complete: journey.complete,
      sideScenes: journey.sideScenes,
      status: r.status,
      submitted: (await submit(r.draft)).status
    }
  })
}

function holdScene(basis, effect) {
  const b = parallelAt(2)
  const response = { ...basis, reason: '怕有人冒领，先请值班员留件。' }
  return {
    ...b,
    title: '留件',
    intent: '拦住冒领者',
    choice: '请值班员暂扣来信',
    stakes: '暂扣会引起领信人怀疑',
    cast: [{ ref: 'character:pei', role: '收信人' }],
    attempt: { id: 'back-2', actor: 'pei', at: 2, response, ...(effect && { sets: { 窗口: '留件' } }) },
    history: {
      ...b.history,
      heading: '内景 · 渡口值班室 · 夜',
      start: '裴宁在内线电话边听见传话。',
      present: ['pei'],
      silent: false,
      steps: [
        { kind: 'action', id: 'press', actor: 'pei', text: '裴宁按住通话键。' },
        { kind: 'dialogue', id: 'call', actor: 'pei', text: '那封信，替我留到明早。' }
      ],
      end: '裴宁搁下话筒。'
    }
  }
}

const goal = {
  op: 'goal.put',
  item: { id: 'hold', actor: 'pei', at: 1, until: 3, trigger: { via: '柜台传话' }, target: { 窗口: '留件' } }
}
const rule = {
  op: 'rule.put',
  item: {
    id: '留件',
    actor: 'pei',
    needs: {},
    sets: { 窗口: '留件' },
    fragment: { title: '留件', track: 'hidden', detail: '裴宁请值班员留件。' }
  }
}

function crossing(mode) {
  const p = station()
  p.domains = { 窗口: ['开放', '留件'] }
  p.actions = [{ id: 'open', at: 0, sets: { 窗口: '开放' } }]
  return measure(p, async ({ db, book, edit, submit }) => {
    const end = sceneAt(3)
    end.attempt.needs = { 窗口: '开放' }
    const ops = { text: [], goal: [goal], rule: [rule], both: [goal, rule] }[mode]
    const milestones = ['发现异常', '尝试取件']
    const checks = [{ kind: 'thread.change', thread: 'hidden', after: 0, key: '窗口', used: true }]
    let r
    if (ops) {
      // All four take the same time step. Only the configured rules and goals differ.
      r = await edit([...ops, notice(), end, advanceTo(3)], {
        milestones,
        checks,
        reached: [checkpoint(1, 1), checkpoint(2, 3)]
      })
    } else {
      // Supply a candidate ourselves. The plugin did not generate this scene.
      const first = await edit([notice(), advanceTo(2)], { milestones, checks, reached: [checkpoint(1, 1)] })
      const signal = first.parallelCandidates.signals.find((s) => s.actor === 'pei')
      const side = holdScene(signal.basis, mode === 'effect')
      r = await edit([side, end, advanceTo(3)], {
        draft: first.draft,
        reached: [{ ...checkpoint(2, 3, true), parallel: side.id }]
      })
    }
    const v = candidate(db, book, r.draft.split('@')[0])
    return {
      mode,
      planned: v.events.filter((e) => e.decision).map((e) => [e.at, e.actor, e.decision.rule]),
      sideScenes: r.validation.journey.sideScenes,
      ...(r.offstage && {
        offstage: Object.fromEntries(Object.entries(r.offstage).filter(([, value]) => typeof value === 'number'))
      }),
      reply: signals(v.events, 3).find((s) => s.actor === 'pei')?.state,
      pickup: v.events.find((e) => e.id === 'ev-3').status,
      used: r.validation.results.find((c) => c.check.kind === 'thread.change').ok,
      submitted: (await submit(r.draft)).status
    }
  })
}

// Same hand-written scene in four fresh libraries. Keep the dialogue fixed when
// the event changes, then try explicitly binding the refusal to a failed pickup.
function vignette(hold, bind) {
  const p = station()
  const note = '林岚小时候跟周叔家隔一道矮墙。周家炸带鱼，她隔墙喊一声周叔，他会拿筷子夹一块递过来。要是鱼尾巴，她还敢让他换成中段。她好多年没这么叫过他了。'
  p.domains = { 窗口: ['开放', '留件'], 信件: ['柜内', '已交'] }
  p.actions = [
    { id: 'open', at: 0, sets: { 窗口: '开放', 信件: '柜内' }, messages: [{ to: 'lan', via: '旧事', memory: { note } }] },
    { id: 'dispatch', at: 1, messages: notice().attempt.messages }
  ]
  p.horizon = 1
  return measure(p, async ({ db, book, edit }) => {
    db.setWritingMode('author', 'story')
    const voice = '她惯于嘴硬。她求人时，先说一件对方自己就能想明白的事。'
    isolate(db, book, voice)
    const b = sceneAt(3)
    b.title = '头班船'
    b.intent = '林岚想在开船前拿到信。'
    b.choice = '林岚不再公事公办，叫了一声周叔。'
    b.stakes = '头班船要开，林岚等不了。'
    b.attempt.needs = { 窗口: '开放' }
    b.attempt.sets = { 信件: '已交' }
    const steps = []
    const paragraphs = []
    const uses = []
    function add(actor, text, prose) {
      const kind = prose ? 'action' : 'dialogue'
      const sense = prose ? { via: 'touch' } : { via: 'hearing', verbatim: true }
      const facets = [{ id: 'own', viewer: 'lan', text, ...sense }]
      const quote = prose ?? '“' + text + '”'
      paragraphs.push(quote)
      uses.push({ pick: steps.length, row: paragraphs.length, quote })
      steps.push({ id: 's' + steps.length, kind, text, actor, facets })
    }
    add('zhou', '明早来。')
    add(
      'zhou',
      '周叔把取件条往外送，林岚捏着这头没松手。纸在两只手中间拱起一道弯。',
      '周叔把取件条往外送。林岚捏着这头，没往回收。薄薄一张纸，在两只手中间拱起一道弯。'
    )
    add('lan', '你们几点开窗？')
    add('zhou', '头班船一靠。')
    add('lan', '林岚用拇指抹平纸上的弯。拇指一抬，纸又拱了起来。', '她拿拇指去抹那道弯。抹平了，一抬指头，又起来了。')
    paragraphs.push('小时候周家炸带鱼，林岚闻着味儿，隔墙喊一声周叔，墙头上就会冒出一双筷子。夹来的是尾巴，她还敢叫他换一块。')
    add('lan', '周叔。')
    add('zhou', '哎。')
    paragraphs.push('他倒答应得快。')
    add('lan', '我坐那班船走。')
    if (bind) steps[0].outcome = 'failed'
    Object.assign(b.history, {
      start: '周叔在渡口寄存处值夜。两人各捏着取件条一端。',
      end: '两个人还捏着取件条。',
      silent: false,
      steps
    })
    const r = await edit([...(hold ? [goal, rule] : []), b, advanceTo(3)])
    const id = r.draft.split('@')[0]
    const pickup = candidate(db, book, id).events.find((e) => e.id === 'ev-3')
    const gaps = r.production.beats.find((beat) => beat.id === b.id).history.gaps
    const result = { hold, bind, pickup: pickup.status, gaps }
    if (gaps.length) return { result }
    const job = prepareView(db, 'author', book, id, r.step)
    assert.doesNotMatch(job.input, /裴宁|柜台传话|冒领|留件/)
    const saved = saveView(db, 'author', book, id, r.step, job, { paragraphs, uses })
    assert.deepEqual(candidate(db, book, id).project.passages.map((p) => p.text), paragraphs)
    return {
      input: job.input,
      result: {
        ...result,
        memory: job.input.includes(note),
        picks: job.picks,
        rows: paragraphs.length,
        uses: uses.length,
        status: saved.status
      }
    }
  })
}

async function demonstration() {
  const held = await vignette(true, false)
  const heldBound = await vignette(true, true)
  const open = await vignette(false, false)
  const bound = await vignette(false, true)
  return {
    sameWriterInput: !!held.input && held.input === open.input,
    cases: [held.result, open.result, heldBound.result, bound.result]
  }
}

async function notices() {
  const p = blank('候选')
  p.horizon = 1
  const messages = Array.from({ length: 8 }, (_, i) => ({
    to: '客' + i,
    via: '传话',
    memory: { note: '请来取信。' }
  }))
  p.actions = [{ id: 'm1', at: 1, messages }]
  const many = await measure(p, async ({ db, book, read, query }) => {
    const { events } = db.head(book)
    return {
      open: (await query({ type: 'signal', state: 'open' })).results.length,
      highlights: highlights(events, 1).length,
      brief: (await read()).signals.length
    }
  })
  const first = { id: 'm2', at: 1, messages: [{ to: '甲', via: '传话', believes: { 票: '有' } }] }
  const run = advance({ ...p, domains: { 票: ['无', '有'] }, actions: [first] }, 1)
  return { many, firstBelief: mind(run, '甲', 1).beliefs, firstSignals: signals(run.events, 1).length }
}

function channel(scheduled) {
  const p = blank('航道')
  p.domains = { 航道: ['开放', '封闭'] }
  p.actions = [
    { id: 'open', at: 0, sets: { 航道: '开放' } },
    { id: 'depart', at: 3, needs: { 航道: '开放' } }
  ]
  const routines = ['封闭', '开放'].map((state, i) => ({
    op: 'routine.put',
    item: { id: state, at: 2 + 2 * i, every: 6, end: 10, sets: { 航道: state } }
  }))
  const v = applyBatch(p, [...(scheduled ? routines : []), advanceTo(10)], 'channel')
  return {
    initial: snapshot(v, 0).get('航道').value,
    final: snapshot(v, 10).get('航道').value,
    changes: v.events.filter((e) => e.routine).map((e) => [e.at, e.sets.航道]),
    departure: v.events.find((e) => e.id === 'depart').status
  }
}

function harbor(remove) {
  const s = livingHarbor()
  if (remove) s.actions.find((a) => a.id === 'hide').messages = []
  const r = advance(s, 16)
  return {
    decisions: r.events.filter((e) => e.decision).map((e) => [e.at, e.actor, e.decision.rule]),
    sameProtagonistObservations: isDeepStrictEqual(observe(r, '沈澄', 16), observe(r, '沈澄', 8))
  }
}

const report = {
  writing: await writing(),
  sixTurns: await sixTurns(),
  waits: await Promise.all(['quiet', 'notice', 'break', 'jump'].map(waits)),
  crossing: await Promise.all(['text', 'goal', 'rule', 'both', 'record', 'effect'].map(crossing)),
  demonstration: await demonstration(),
  notices: await notices(),
  channel: { scheduled: channel(true), alwaysOpen: channel(false) },
  harbor: { original: harbor(false), noReport: harbor(true) }
}
console.log(JSON.stringify(report, null, 2))
