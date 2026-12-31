import test from 'node:test'
import assert from 'node:assert/strict'
import { suggestedReferences, knowledgeOptions } from '../dist/project/viewAccess.js'
import { Library } from '../dist/project/store.js'
import { blank } from '../dist/project/model.js'
import { applyBatch } from '../dist/application/operations.js'
import { candidate, review } from '../dist/application/tasks.js'
import { registerCompact } from '../dist/dsh/compact.js'
import { registerViewpoint } from '../dist/dsh/viewpoint.js'
import { checkViewOutput, prepareView, viewDelivery } from '../dist/application/viewWriter.js'
import { dispatch } from '../dist/dsh/remote.js'
import { checked } from './preflight-fixture.mjs'
import {
  cast,
  sceneAt,
  advanceTo,
  parallelAt,
  targets,
  checkpoint,
  adapt,
  visibleOnly
} from '../scripts/fixture-progression.mjs'
import { writingRequest } from '../dist/project/continuation.js'

const single = { follow: true, perspective: 'character', actor: 'lan' }
const lan = {
  work: 'main',
  actor: 'lan',
  perspective: 'character',
  isolated: true,
  includeSide: true,
  voice: '短句，多停顿'
}
const zhou = { ...lan, work: 'view-zhou', actor: 'zhou', voice: '慢条斯理' }
const multiple = { ...single, primary: 'main', views: [lan, zhou] }
function fixture(t, { ops = [], settings, entities = cast, auto = false, model } = {}) {
  const db = new Library(':memory:')
  t.after(() => db.close())
  const v = applyBatch({ ...blank('寄存处'), entities }, ops, 'baseline')
  const session = 'author'
  db.createBound(session, v.project)
  const book = db.bound(session)
  const tools = new Map(),
    listeners = {},
    notices = [],
    requests = []
  const agent = {
    session: { id: session },
    inbox: { nextTurn: [], nextStep: [] },
    model: { current: () => ({ provider: 'local', model: 'synthetic' }) },
    steer: (x) => notices.push(x)
  }
  const signal = new AbortController()
  const children = new Map()
  let guard, system, onInput
  registerViewpoint(
    {
      on: (_, fn) => (onInput = fn),
      tools: {
        setRoot(root) {
          const installed = ['cua_run_code', 'structured_output', 'world_lookup', 'world_read', 'spawn']
          root.include({
            get: (name) => (installed.includes(name) ? { name } : undefined),
            getAll: () => installed.map((name) => ({ name }))
          })
          assert.deepEqual(
            root
              .getAll()
              .map((t) => t.name)
              .sort(),
            ['structured_output', 'world_lookup']
          )
          assert.equal(root.get('cua_run_code'), undefined)
          assert.equal(root.get('world_lookup').name, 'world_lookup')
        },
        register: (tool) => children.set(tool.name, tool),
        guard: (fn) => (guard = fn)
      },
      systemPrompt: {
        section: (s) => (system = s),
        suppressRuntimeContext() {}
      }
    },
    db
  )
  const activations = []
  const ctx = {
    tools: { register: (tool) => tools.set(tool.name, tool) },
    on: (key, fn) => (listeners[key] = fn),
    inject(keys, fn) {
      fn(this)
    },
    effect() {},
    subagents: {
      resolveMaxDepth: () => 1,
      async startActivation(spec) {
        assert.equal(spec.parent, agent)
        assert.equal(spec.provider, 'spawn')
        assert.equal(spec.delivery, 'caller')
        assert.equal(spec.maxDepth, 1)
        assert.equal(spec.agentPreset, 'world-viewpoint')
        assert.equal(system.complete, true)
        assert.ok(spec.outputSchema.properties.uses)
        const child = { session: { id: spec.childId } }
        const entry = { child, spec, disposed: false }
        activations.push(entry)
        onInput({ agent: child, message: { source: { kind: 'agent-message', senderSessionId: session } } })
        const result = (async () => {
          const messages = [{ role: 'user', content: spec.prompt }]
          for (;;) {
            spec.signal.throwIfAborted()
            const req = { messages: [...messages], tools: [...children.values()], system: system.text }
            requests.push(req)
            const response = await model?.(req, requests.length)
            const tool = response && typeof response === 'object'
            const name = tool ? (response.name ?? 'world_lookup') : 'structured_output'
            const args = JSON.parse(
              tool ? (response.arguments ?? '{}') : (response ?? visibleOnly(JSON.parse(spec.prompt[0].text)))
            )
            const exec = { agent: child, signal: spec.signal, name, arguments: args }
            const error = guard(exec)
            if (tool && response.denied) {
              assert.match(error, response.denied)
              messages.push({ role: 'assistant' }, { role: 'tool', content: [{ type: 'text', text: error }] })
              continue
            }
            if (error) throw Error(error)
            if (!tool) return { stopReason: 'completed', structured: args }
            const text = await children.get(name).execute(args, exec)
            messages.push({ role: 'assistant' }, { role: 'tool', content: [{ type: 'text', text }] })
          }
        })()
        return {
          childId: spec.childId,
          result,
          async dispose() {
            entry.disposed = true
          }
        }
      }
    }
  }
  registerCompact(ctx, db, () => book, true)
  const call = async (name, args = {}) =>
    JSON.parse(
      await tools
        .get(name)
        .execute(JSON.parse(JSON.stringify(args)), { name, agent, callId: name, signal: signal.signal })
    )
  const edit = (changes = [], draft, more = {}) => call('world_edit', { changes, draft, ...more })
  const write = (draft) => edit([], draft, { writeView: true })
  const configure = (settings, base = 1) =>
    dispatch(db, { session, action: { op: 'authorSettings', book, base, settings } }).settings
  const claim = (turn = 1, kind = 'user') =>
    listeners['agent/inbox/claimed']({ agent, turn, message: { source: { kind } } })
  const stop = (turn = 1) => listeners['agent/turn-stopping']({ agent, turn, signal: signal.signal })
  const view = (r) => candidate(db, book, r.draft.split('@')[0])
  if (auto) db.setWritingMode(session, 'auto')
  if (settings) configure(settings)
  claim()
  return {
    db,
    book,
    session,
    agent,
    signal,
    notices,
    requests,
    ctx,
    onInput,
    children,
    activations,
    claim,
    stop,
    call,
    edit,
    write,
    configure,
    view
  }
}
const scenes = (start, end) => Array.from({ length: end - start + 1 }, (_, i) => sceneAt(i + start))
const opening = [...scenes(1, 6), advanceTo(6), ...adapt(4), ...adapt(5), ...adapt(6)]

test('manual story receipts count one host turn across several saves independently of the draft', async (t) => {
  const { db, session, claim, edit, call, notices } = fixture(t)
  db.setWritingMode(session, 'story')
  const r = await edit([sceneAt(1), advanceTo(1)])
  assert.deepEqual(r.turn, { from: 0, to: 1, advanced: 1 })
  const written = await edit(adapt(1), r.draft)
  assert.deepEqual(written.turn, r.turn)
  assert.match(written.next, /本轮.*T0.*T1.*停笔/)
  assert.equal((await call('world_read', { draft: written.draft })).turn, undefined)
  const more = await edit([sceneAt(2), advanceTo(2), ...adapt(2)], written.draft)
  assert.deepEqual(more.turn, { from: 0, to: 2, advanced: 2 })
  claim(2)
  const revision = await edit([adapt(2)[1]], more.draft)
  assert.equal(revision.turn, undefined)
  const next = await edit([sceneAt(3), advanceTo(3), ...adapt(3)], revision.draft)
  assert.deepEqual(next.turn, { from: 2, to: 3, advanced: 1 })
  assert.equal(next.changes.from, 0)
  const parallel = await edit([sceneAt(1), advanceTo(1)])
  assert.deepEqual(parallel.turn, r.turn)
  claim(3, 'world-progress')
  const follow = await edit([sceneAt(4), advanceTo(4)], next.draft)
  assert.equal(follow.turn, undefined)
  assert.equal(notices.length, 0)
})

test('a keyed first edit belongs to the original turn, even when it is replayed later', async (t) => {
  const { db, session, claim, edit } = fixture(t)
  db.setWritingMode(session, 'story')
  const create = () => edit([sceneAt(1), advanceTo(1)], undefined, { key: 'first-step' })
  const first = await create()
  assert.deepEqual(first.turn, { from: 0, to: 1, advanced: 1 })
  assert.deepEqual((await create()).turn, first.turn)
  claim(2)
  const repeated = await create()
  assert.equal(repeated.draft, first.draft)
  assert.equal(repeated.turn, undefined)
  const next = await edit([sceneAt(2), advanceTo(2)], repeated.draft)
  assert.deepEqual(next.turn, { from: 1, to: 2, advanced: 1 })
})

test('a viewpoint can retry just the citations without rewriting or echoing its entire first prose', async (t) => {
  const paragraphs = ['指节落下两次。', '窗里只肯应她一声。', '她的手还停在那里。']
  const uses = [{ pick: 0, row: 2, quote: paragraphs[1] }]
  const { edit, write, view, db, book, requests } = fixture(t, {
    settings: { ...single, primary: 'main', views: [lan] },
    model: (_, n) => {
      if (n === 1)
        return {
          name: 'structured_output',
          denied: /第 1 段.*只重交/,
          arguments: JSON.stringify({ paragraphs, uses: [{ ...uses[0], row: 1 }] })
        }
      if (n === 2)
        return {
          name: 'structured_output',
          denied: /段号.*只重交/,
          arguments: JSON.stringify({ uses: [{ ...uses[0], row: 4 }] })
        }
      return JSON.stringify({ uses })
    }
  })
  const first = await edit([sceneAt(1), advanceTo(1)])
  const saved = await write(first.draft)
  assert.equal(requests.length, 3)
  assert.equal(saved.step, first.step + 1)
  assert.equal(saved.status, 'validated')
  assert.deepEqual(
    view(saved).project.passages.map((p) => p.text),
    paragraphs
  )
  assert.deepEqual(view(saved).project.works[0].units[0].result.uses, uses)
  // The author sees the first line and cited excerpt in the change summary.
  assert.doesNotMatch(JSON.stringify(saved), /她的手还停在那里|暂留正文/)
  assert.equal(db.head(book).project.passages.length, 0)
})

test('citation repair is scoped to one activation, checked again and discarded on a replacement', () => {
  const job = { picks: 2, seen: new Set([0]), verbatim: ['明天。'] }
  const make = () => viewDelivery(job)
  const delivery = make()
  const patch = { uses: [{ pick: 0, row: 1, quote: '明天。' }] }
  const partial = { uses: [{ pick: 0, row: 1, quote: '明天' }] }
  const first = { paragraphs: ['“明天。”'], ...partial }
  assert.throws(() => delivery.validate(first), /完整原话.*只重交/)
  assert.throws(() => make().validate(patch), /paragraphs/)
  assert.throws(() => checkViewOutput(job, delivery.resolve(patch)), /paragraphs/)
  delivery.validate(patch)
  assert.deepEqual(delivery.resolve(patch), { paragraphs: first.paragraphs, ...patch })
  assert.throws(() => checkViewOutput(job, delivery.resolve(partial)), /paragraphs/)
  assert.throws(() => delivery.validate(first), /只重交/)
  assert.throws(() => delivery.validate({ uses: [{ ...patch.uses[0], pick: 1 }] }), /尚未调阅/)
  assert.throws(() => delivery.validate(patch), /paragraphs/)
  assert.throws(() => delivery.validate(first), /只重交/)
  const full = { paragraphs: ['明天。她听清了。'], ...patch }
  delivery.validate(full)
  assert.deepEqual(delivery.resolve(full), full)
  assert.throws(() => delivery.validate(patch), /paragraphs/)
  assert.throws(() => delivery.validate(first), /只重交/)
  delivery.validate({ needs: '缺身份依据。' })
  assert.throws(() => delivery.validate(patch), /paragraphs/)
})

test('a route is a durable sequence of changes, not a scene quota, and survives early turn endings', async (t) => {
  const { edit, call, claim, stop, notices, db, book } = fixture(t, { auto: true })
  let r = await edit([], undefined, { milestones: targets, objective: '从异常一直写到约定暗号' })
  assert.equal(r.status, 'blocked')
  const first = r.draft
  r = await edit([...scenes(1, 3), advanceTo(3)], r.draft, { reached: [checkpoint(1, 2), checkpoint(2, 3)] })
  assert.equal(r.validation.journey.scenes, 3)
  assert.equal(r.validation.journey.current, targets[2])
  assert.equal((await call('world_submit', { draft: r.draft })).status, 'blocked')
  await assert.rejects(call('world_read', { draft: r.draft, preflight: true }), /validation/)
  await assert.rejects(edit([], r.draft, { milestones: [targets[0]] }), /不可|已保存/)
  assert.equal((await call('world_read', { draft: first })).latestDraft, r.draft)
  stop()
  assert.equal(notices.length, 1)
  assert.ok(notices[0].content[0].text.includes(r.draft))
  claim(1, 'world-progress')
  stop()
  assert.equal(notices.length, 1, 'no reply loop without saved progress')
  r = await edit([parallelAt(4), sceneAt(4), advanceTo(4)], r.draft, { reached: [checkpoint(3, 4, true)] })
  stop()
  assert.equal(notices.length, 2)
  r = await edit([...scenes(5, 6), advanceTo(6)], r.draft, { reached: [checkpoint(4, 6)] })
  assert.equal(r.validation.journey.complete, true)
  assert.equal(r.status, 'validated', JSON.stringify(r.validation))
  const result = await call('world_read', { draft: r.draft })
  assert.equal(result.validation.journey.records[2].parallel, 'second-4')
  assert.equal(result.validation.journey.scenes, 6)
  const pending = await call('world_submit', await checked(call, r.draft))
  assert.equal(pending.status, 'pending')
  stop()
  assert.equal(notices.length, 2)
  assert.equal(db.head(book).through, 0)
})

test('auto mode enforces current, ordered evidence and reopens edited action, not a new facet', async (t) => {
  const { edit, call } = fixture(t, { auto: true })
  const r = await edit([sceneAt(1), sceneAt(2), advanceTo(2)])
  assert.equal(r.validation.journey.total, 0)
  assert.equal(r.status, 'blocked')
  for (const reached of [
    [checkpoint(2, 1)],
    [checkpoint(1, 2), checkpoint(2, 1)],
    [checkpoint(1, 1), checkpoint(2, 1)],
    [checkpoint(1, 1, true)],
    [{ ...checkpoint(1, 1), wait: undefined }],
    [{ ...checkpoint(1, 1), step: 'missing' }]
  ]) {
    await assert.rejects(edit([], r.draft, { milestones: targets.slice(0, 2), reached }))
  }
  const reached = [checkpoint(1, 1), checkpoint(2, 2)]
  const done = await edit([], r.draft, { milestones: targets.slice(0, 2), reached })
  const old = sceneAt(1)
  delete old.attempt
  old.sources = ['event:ev-1']
  old.history.steps[0].facets.push({ id: 'echo', via: 'hearing', viewer: 'lan', text: '响声拖得很长。' })
  const extra = await edit([old], done.draft)
  assert.equal(extra.validation.journey.complete, true)
  old.history.steps[0].text = '林岚转身离开。'
  const changed = await edit([old], extra.draft)
  assert.equal(changed.status, 'blocked')
  assert.equal(changed.validation.journey.done, 0)
  assert.ok(changed.validation.journey.reopened)
  assert.equal((await call('world_submit', { draft: changed.draft })).status, 'blocked')
  assert.equal((await edit([], changed.draft, { reached })).validation.journey.complete, true)
})

test('automatic steering yields on pause, new human input, cancellation, other turn and changed choices', async (t) => {
  for (const reason of ['pause', 'human', 'cancel', 'later', 'queued', 'mode']) {
    const { edit, agent, claim, signal, stop, notices, db, session } = fixture(t, { auto: true })
    const part = await edit([sceneAt(1), advanceTo(1)], undefined, { milestones: targets })
    if (reason === 'pause') {
      const paused = await edit([], part.draft, { hold: '请作者决定出航方向' })
      assert.match(paused.validation.journey.hold, /出航/)
      stop()
      assert.equal(notices.length, 0)
      claim(2)
      const resumed = await edit([sceneAt(2), advanceTo(2)], paused.draft)
      assert.equal(resumed.validation.journey.hold, undefined)
      stop(2)
      assert.equal(notices.length, 1)
      continue
    }
    if (reason === 'human') claim()
    if (reason === 'cancel') signal.abort()
    if (reason === 'queued') agent.inbox.nextTurn.push({})
    if (reason === 'mode') db.setWritingMode(session, 'story')
    stop(reason === 'later' ? 2 : 1)
    assert.equal(notices.length, 0, reason)
  }
})

test('normal progression has natural cuts, explicit scene budgets survive and settings do not wake a route', async (t) => {
  const { edit, db, session, stop, notices } = fixture(t, { auto: true })
  const setup = await edit([{ op: 'entity.patch', ref: 'character:lan', profile: { 身份: '旅客' } }])
  assert.equal(setup.status, 'validated')
  assert.equal(setup.validation.journey, undefined)
  db.setWritingMode(session, 'story')
  const freely = await edit([...scenes(1, 5), advanceTo(5)])
  assert.equal(freely.status, 'validated')
  assert.equal(freely.validation.journey, undefined)
  stop()
  assert.equal(notices.length, 0)
  const options = { book: 'line', base: 1, through: 10, split: 'natural' }
  assert.doesNotMatch(writingRequest({ ...options, count: 0 }), /checks|共写|一场完整/)
  assert.match(writingRequest({ ...options, count: 5 }), /共写 5 场.*\n.*\n.*\n.*\n.*"count":5/)
})

test('catch up earliest first before existing chapters, do not change earlier paragraphs, versions or resolved history', async (t) => {
  const { call, edit, view, db, book } = fixture(t, { ops: opening, settings: single })
  const was = db.head(book)
  assert.equal((await call('world_read')).script.missingScenes, 3)
  let r = await edit([], undefined, { catchUp: true })
  assert.equal(r.validation.follow.backlog, 3)
  assert.equal(r.changes.from, r.changes.to)
  const wrong = await edit(adapt(1), r.draft)
  assert.equal(wrong.status, 'blocked')
  assert.equal(wrong.validation.follow.order.unit, 'old-1')
  const corrected = await edit([{ ...wrong.validation.follow.order, before: 'old-4' }], wrong.draft)
  r = corrected
  for (const i of [2, 3]) {
    const { plan, backlog } = r.validation.follow
    assert.equal(backlog, 4 - i)
    assert.equal(plan.before, 'old-4')
    const [, prose] = adapt(i)
    r = await edit([plan, { ...prose, unit: plan.unit }], r.draft)
  }
  assert.equal(r.validation.follow.remaining, 0)
  assert.equal(r.status, 'validated', JSON.stringify(r.validation))
  const after = view(r)
  assert.deepEqual(after.project.passages.slice(6), was.project.passages)
  assert.deepEqual(after.project.works[0].units.slice(3), was.project.works[0].units)
  assert.deepEqual(after.events, was.events)
  assert.deepEqual(
    after.project.works[0].units.flatMap((u) => u.beats),
    scenes(1, 6).map((b) => b.id)
  )
  await assert.rejects(
    edit([{ op: 'passage.write', id: was.project.passages[0].id, text: '覆盖前文。' }], r.draft),
    /补写任务只能补齐/
  )
  await assert.rejects(edit([{ op: 'work.order', unit: 'old-5', before: 'old-4' }], r.draft), /不能改动原段/)
  const sent = await call('world_submit', { draft: r.draft })
  assert.equal(sent.status, 'pending')
  assert.deepEqual(db.head(book).project.passages, was.project.passages)
  db.decide(sent.request, true)
  assert.deepEqual(db.head(book).events, was.events)
  await assert.rejects(edit([], undefined, { catchUp: true }), /没有缺场/)
})

test('enabling follow after three scenes catches earlier gaps on the next advance, new-only since is persistent', async (t) => {
  const ops = [...scenes(1, 3), advanceTo(3)]
  const { edit, configure, db, book, call } = fixture(t, { ops, settings: single })
  const r = await edit([...scenes(4, 6), advanceTo(6), ...adapt(4), ...adapt(5), ...adapt(6)])
  const { plan, backlog } = r.validation.follow
  assert.equal(backlog, 3)
  assert.equal(plan.before, 'old-4')
  assert.deepEqual(plan.beats, ['main-1'])
  const newOnly = configure({ ...single, views: [{ ...lan, isolated: false, range: 'new', since: 1 }] })
  assert.equal(newOnly.views[0].since, 3)
  assert.equal((await call('world_read', { draft: r.draft })).validation.follow.backlog, 3)
  const next = await edit([sceneAt(4), advanceTo(4), ...adapt(4)])
  assert.equal(next.status, 'validated', JSON.stringify(next.validation))
  assert.equal(next.validation.follow.total, 1)
  db.decide((await call('world_submit', await checked(call, next.draft))).request, true)
  assert.equal(configure(newOnly, 2).views[0].since, 3)
  assert.equal(db.head(book).through, 4)
  assert.equal((await call('world_read')).script.missingScenes, 0)
  configure(single, 2)
  assert.equal((await call('world_read')).script.missingScenes, 3)
})

test('an isolated POV uses its own materials, voice, bounded past and a single private lookup tool', async (t) => {
  const settings = multiple
  const { edit, write, view, requests, db, book, call } = fixture(t, {
    settings,
    model: (_, n) => (n % 2 ? { arguments: '{"kind":"perception"}' } : undefined)
  })
  let r = await edit([sceneAt(1), sceneAt(2), parallelAt(2), advanceTo(2)])
  assert.deepEqual(
    r.validation.follow.volumes.map((v) => v.remaining),
    [2, 3]
  )
  await assert.rejects(edit(adapt(1), r.draft), /独立视角/)
  const seen = []
  for (let i = 0; i < 5; i++) {
    const f = r.validation.follow
    const earlier = seen.filter((w) => w === f.work)
    r = await write(r.draft)
    assert.equal(r.validation.follow.remaining, 4 - i)
    const req = requests.at(-1)
    assert.deepEqual(
      req.tools.map((t) => t.name),
      ['world_lookup']
    )
    assert.match(req.system, /structured_output/)
    assert.equal(req.messages.length, 3)
    assert.equal(req.messages[2].role, 'tool')
    const packet = JSON.parse(req.messages[0].content[0].text)
    const context = JSON.stringify(req.messages)
    assert.doesNotMatch(
      context,
      /原信留在柜内|旁白专属|世界设定|寄存处|信件去向|main-\d|back-\d|view-preview|ev-\d|重要的信/
    )
    if (f.pov === 'lan') {
      assert.equal(packet.pov, '林岚')
      assert.match(context, /短句/)
      assert.doesNotMatch(context, /周叔|慢条斯理|膝盖|信封的破口/)
    } else {
      assert.equal(packet.pov, '周叔')
      assert.match(context, /慢条斯理/)
      assert.doesNotMatch(context, /林岚|短句|窗里只回|一道新划痕/)
    }
    if (!earlier.length) assert.ok(!packet.earlier)
    else assert.ok(packet.earlier.length <= 2)
    seen.push(f.work)
    assert.doesNotMatch(JSON.stringify(r), /夜风过门/, 'do not copy child prose into the parent tool receipt')
  }
  assert.equal(r.status, 'validated', JSON.stringify(r.validation))
  const { project } = view(r)
  assert.equal(project.passages.length, 4)
  assert.equal(project.works.find((w) => w.id === zhou.work).units.length, 3)
  assert.equal(db.head(book).project.passages.length, 0)
  assert.equal(db.trace(book).filter((r) => r.source === '视角查证设定').length, 5)
  assert.equal((await call('world_submit', await checked(call, r.draft))).status, 'pending')
})

const venue = {
  kind: 'location',
  id: 'gate',
  name: '寄存处',
  profile: { 类型: '柜台', 方位: '北堤', 进入条件: '须出示红色票根', 机密: '密室另有一道暗门' }
}
const references = [
  { ref: 'location:gate', field: '进入条件', from: 0, until: 2 },
  { ref: 'location:gate', field: '类型', from: 0 },
  { ref: 'location:gate', field: '方位', from: 2 }
]
const entities = cast.map((e) => (e.id === 'gate' ? venue : e))
test('lookup filters BEFORE searching, enforces pinned fields, perspective, deliveries, and the original time of a backfill', async (t) => {
  const first = sceneAt(1)
  first.attempt.messages = [
    { to: 'lan', via: '耳语', memory: { note: '换票推迟一日' }, delay: 1 },
    { to: 'lan', via: '口信', memory: { note: '未来的约定' }, delay: 2 },
    { to: 'zhou', via: '传话', memory: { note: '仅值班员知情' } }
  ]
  const ops = [first, sceneAt(2), sceneAt(3), advanceTo(3)]
  const { db, book, session, write, configure, edit } = fixture(t, {
    entities,
    ops,
    settings: {
      ...multiple,
      views: [
        { ...lan, references: references.slice(0, 2) },
        { ...zhou, references: references.slice(1) }
      ]
    }
  })
  assert.throws(
    () => configure({ ...multiple, views: [{ ...lan, references: [references[0], references[0]] }] }),
    /重复/
  )
  assert.throws(() => configure({ ...multiple, views: [{ ...lan, actor: 'unregistered' }] }), /人物/)
  assert.throws(() => configure({ ...multiple, views: [lan, lan] }), /只能对应/)
  let r = await edit([], undefined, { catchUp: true })
  const job = () => prepareView(db, session, book, ...r.draft.split('@').map((x, i) => (i ? Number(x) : x)))
  const l1 = job()
  assert.match(JSON.stringify(l1.lookup({})), /红色票根/)
  for (const q of [
    '密室',
    '北堤',
    '未来的约定',
    '换票推迟',
    '仅值班员知情',
    '敲了两下',
    '把一枚硬币',
    '不存在'
  ]) {
    assert.deepEqual(l1.lookup({ query: q }), { results: [] })
  }
  for (const key of ['pov', 'actor', 'book', 'at', 'line', 'draft', 'fields', 'scope']) {
    assert.throws(() => l1.lookup({ [key]: 'zhou' }))
  }
  r = await write(r.draft)
  const z1 = job()
  assert.match(JSON.stringify(z1.lookup({})), /柜台/)
  assert.doesNotMatch(JSON.stringify(z1.lookup({})), /红色票根|北堤|密室|仅值班员知情/)
  r = await write(r.draft)
  const l2 = job()
  assert.match(JSON.stringify(l2.lookup({})), /换票推迟/)
  assert.match(JSON.stringify(l2.lookup({ kind: 'perception' })), /敲了两下/)
  assert.doesNotMatch(JSON.stringify(l2.lookup({})), /值班员|未来的约定|抽屉|另一道暗门|一道新划痕/)
  r = await write(r.draft)
  const z2 = job()
  assert.match(JSON.stringify(z2.lookup({})), /北堤/)
  assert.match(JSON.stringify(z2.lookup({})), /仅值班员知情/)
  assert.doesNotMatch(JSON.stringify(z2.lookup({})), /红色票根|敲了两下/)
  r = await write(r.draft)
  const l3 = job()
  assert.match(JSON.stringify(l3.lookup({})), /未来的约定/)
  assert.doesNotMatch(JSON.stringify(l3.lookup({})), /红色票根|北堤/)
  const change = await edit([
    { op: 'entity.patch', ref: 'location:gate', profile: { 进入条件: '临时暗号' } },
    sceneAt(4),
    advanceTo(4)
  ])
  r = change
  assert.doesNotMatch(JSON.stringify(job().lookup({})), /临时暗号|红色票根/)
})

test('subwriter refuses foreign tool dispatch, invalid quotes, missing evidence, repeated calls or a permission change without partial saves', async (t) => {
  for (const mode of ['unsafe', 'invalid', 'missing', 'revoked', 'abort', 'extra', 'loop']) {
    let control
    control = fixture(t, {
      settings: multiple,
      model: async (req) => {
        if (mode === 'unsafe') return { name: 'world_edit', arguments: '{}' }
        if (mode === 'loop') return {}
        if (mode === 'invalid')
          return JSON.stringify({ paragraphs: ['未发生。'], uses: [{ pick: 0, row: 2, quote: '不符' }] })
        if (mode === 'missing') return JSON.stringify({ needs: '请核对入场凭证' })
        if (mode === 'revoked') control.configure({ ...multiple, views: [{ ...lan, isolated: false }, zhou] })
        if (mode === 'abort') control.signal.abort()
        if (mode === 'extra')
          return JSON.stringify({
            ...JSON.parse(visibleOnly(JSON.parse(req.messages[0].content[0].text))),
            changes: ['advance']
          })
      }
    })
    const { edit, db, book, write, requests, view } = control
    const r = await edit([sceneAt(1), advanceTo(1)])
    await assert.rejects(write(r.draft), mode === 'missing' ? /入场凭证/ : undefined)
    assert.equal(db.taskState(book, r.draft.split('@')[0]).step, 1)
    assert.equal(view(r).project.passages.length, 0)
    assert.equal(view(r).project.works?.length ?? 0, 0)
    assert.ok(requests.length >= 1 && requests.length <= (mode === 'loop' ? 11 : 7))
  }
})

test('a second dispatch cannot race a pending POV or overwrite a draft that changed while waiting', async (t) => {
  let unblock, started
  const wait = new Promise((resolve) => (unblock = resolve))
  const running = new Promise((resolve) => (started = resolve))
  const { edit, write, requests, db, book, view } = fixture(t, {
    settings: multiple,
    model: async () => {
      started()
      await wait
    }
  })
  const r = await edit([sceneAt(1), advanceTo(1)])
  const first = write(r.draft)
  await running
  await assert.rejects(write(r.draft), /并发/)
  const newer = await edit([sceneAt(2), advanceTo(2)], r.draft)
  unblock()
  await assert.rejects(first, /最新草稿/)
  await assert.rejects(write(r.draft), /最新草稿/)
  assert.equal(requests.length, 1)
  assert.equal(view(newer).project.passages.length, 0)
  assert.equal(db.taskState(book, r.draft.split('@')[0]).step, 2)
})

const omniscient = {
  work: 'view-all',
  title: '渡口全景',
  perspective: 'global',
  isolated: true,
  includeSide: true
}
const narrator = { work: 'view-guide', title: '窗边的讲述者', perspective: 'narrator', isolated: true }

test('the primary is a reading and quota preference independent of storage, role, scope and start', async (t) => {
  const { db, book, edit, configure, call, view, write } = fixture(t, { ops: [sceneAt(1), advanceTo(1)] })
  const saved = configure({
    ...multiple,
    views: [lan, { ...omniscient, range: 'new' }, { ...narrator, paused: true }],
    primary: omniscient.work
  })
  assert.equal(saved.perspective, 'global')
  assert.equal(saved.views[1].since, 1)
  assert.equal(saved.views[0].since, undefined)
  const home = await call('world_read')
  assert.equal(home.script.primary, omniscient.work)
  assert.equal(home.script.volumes, 2)
  assert.equal(home.script.missingScenes, 1)
  assert.equal(home.currentChapter, undefined)
  const initial = await edit([sceneAt(2), parallelAt(2), advanceTo(2)], undefined, {
    checks: [{ kind: 'scenes', after: 1, count: 2 }]
  })
  assert.equal(initial.validation.results[0].check.work, omniscient.work)
  let done = initial
  for (let i = 0; i < 4; i++) done = await write(done.draft)
  assert.equal(done.status, 'validated', JSON.stringify(done.validation))
  assert.equal(done.validation.results[0].actual, 2)
  assert.equal(view(done).project.works.length, 2)
  db.decide((await call('world_submit', await checked(call, done.draft))).request, true)
  const head = db.head(book)
  const alt = configure({ ...saved, primary: 'main' }, 2)
  assert.equal(alt.actor, 'lan')
  assert.equal(alt.views[1].since, 1)
  assert.equal((await call('world_read')).script.missingScenes, 0)
  const resumed = configure(
    { ...alt, primary: narrator.work, views: [...saved.views.slice(0, 2), narrator] },
    2
  )
  assert.equal(resumed.perspective, 'narrator')
  assert.equal((await call('world_read')).script.missingScenes, 2)
  assert.deepEqual(db.head(book).project, head.project)
  assert.throws(() => configure({ ...resumed, primary: 'unknown' }, 2), /选择已有/)
  assert.throws(
    () => configure({ ...resumed, primary: 'main', views: [{ ...lan, actor: 'zhou' }] }, 2),
    /已有其他视角/
  )
  assert.match(
    writingRequest({ book, base: 2, through: 2, count: 5, work: omniscient.work, isolated: true }),
    /view-all.*chapter.*\n.*\n.*"work":"view-all".*writeView/
  )
})

test('a global card sees history and current facts while a storyteller sees only narrator facets, never future events', async (t) => {
  const one = sceneAt(1),
    two = sceneAt(2),
    three = sceneAt(3)
  one.attempt.sets = { 闸门: '开' }
  three.attempt.sets = { 闸门: '封锁' }
  const { edit, db, book, session, write } = fixture(t, {
    ops: [{ op: 'domain.set', key: '闸门', values: ['开', '封锁'] }, one, two, three, advanceTo(3)],
    settings: { ...multiple, primary: omniscient.work, views: [narrator, omniscient] }
  })
  let r = await edit([], undefined, { catchUp: true })
  const job = () => prepareView(db, session, book, r.draft.split('@')[0], r.step)
  assert.equal(r.validation.follow.work, omniscient.work)
  assert.match(job().input, /膝盖/)
  assert.match(JSON.stringify(job().lookup({})), /闸门.*开/)
  assert.doesNotMatch(JSON.stringify(job().lookup({})), /封锁|硬币/)
  r = await write(r.draft)
  assert.equal(r.validation.follow.work, narrator.work)
  assert.doesNotMatch(job().input, /膝盖|柜内|未来/)
  assert.match(job().input, /旁白专属/)
  assert.deepEqual(job().lookup({ query: '闸门' }), { results: [] })
  r = await write(r.draft)
  assert.match(JSON.stringify(job().lookup({ query: '膝盖' })), /膝盖/)
  assert.doesNotMatch(JSON.stringify(job().lookup({})), /封锁|硬币/)
  r = await write(r.draft)
  assert.deepEqual(job().lookup({ query: '膝盖' }), { results: [] })
  assert.match(JSON.stringify(job().lookup({})), /旁白专属/)
})

test('catch up tasks accept only actual new perceptions and prose, reject simulation edits and preserve existing volumes', async (t) => {
  const ops = [sceneAt(1), advanceTo(1)]
  const { edit, write, db, book, call, view, stop, notices } = fixture(t, { ops, settings: multiple })
  const initial = await edit([], undefined, { catchUp: true })
  stop()
  assert.equal(notices.length, 1)
  const held = await edit([], initial.draft, { hold: '先等作者核对一处感知。' })
  stop()
  assert.equal(notices.length, 1)
  assert.match(held.followPause, /核对/)
  const beat = view(held).project.beats[0]
  const original = beat.history.steps[0]
  const update = { op: 'beat.step', id: beat.id, version: beat.version, step: original.id }
  for (const op of [
    advanceTo(9),
    { op: 'entity.patch', ref: 'character:lan', profile: { 身份: '管理员' } },
    { ...update, replace: { ...original, text: '换掉原来的行为。' } },
    { ...update, replace: { ...original, facets: [] } }
  ])
    await assert.rejects(edit([op], held.draft), /补写/)
  const resumed = await edit(
    [
      {
        ...update,
        replace: {
          ...original,
          facets: [...original.facets, { id: 'trace', viewer: 'lan', via: 'hearing', text: '回声很短。' }]
        }
      }
    ],
    held.draft
  )
  assert.equal(resumed.followPause, undefined)
  let r = await write(resumed.draft)
  r = await write(r.draft)
  assert.equal(r.status, 'validated', JSON.stringify(r.validation))
  db.decide((await call('world_submit', { draft: r.draft })).request, true)
  const work = db.head(book).project.works.find((w) => w.id === zhou.work)
  const next = await edit([sceneAt(2), advanceTo(2)])
  await assert.rejects(
    edit([{ op: 'work.write', work: work.id, unit: work.units[0].id, paragraphs: ['替换。'] }], next.draft),
    /不能改动原手稿/
  )
})

test('a previously selected scene resumes by id without leaking private notes, prompt overrides or raw plans', async (t) => {
  const [plan] = adapt(1)
  plan.show = ['幕后密码是暗流']
  plan.goal = '把隐情告诉作者'
  plan.direction = '泄露指令'
  const { edit, write, requests, view, call } = fixture(t, {
    ops: [sceneAt(1), advanceTo(1), plan],
    settings: { ...single, views: [lan] }
  })
  const first = await edit([], undefined, { catchUp: true })
  assert.equal(first.validation.follow.unit, plan.unit)
  assert.equal(first.validation.follow.plan.materials, 1)
  assert.equal((await call('world_read', { draft: first.draft })).validation.follow.plan.picks, undefined)
  await assert.rejects(edit([{ ...plan, show: ['替换取材'] }], first.draft), /独立视角/)
  const result = await write(first.draft)
  assert.equal(result.status, 'validated', JSON.stringify(result.validation))
  assert.doesNotMatch(JSON.stringify(requests[0].messages), /幕后密码|隐情|泄露指令|暗流/)
  const units = view(result).project.works[0].units
  assert.equal(units.length, 1)
  assert.equal(units[0].id, plan.unit)
  assert.deepEqual(units[0].show, plan.show)
  assert.equal(units[0].result.pages.length, 2)
})

test('an unresolved automatic scene cannot be sent as completed progress', async (t) => {
  const { edit, call } = fixture(t, { auto: true })
  const first = await edit([sceneAt(1)])
  assert.equal(first.status, 'blocked')
  assert.equal(first.validation.journey.scenes, 0)
  assert.equal((await call('world_submit', { draft: first.draft })).status, 'blocked')
  await assert.rejects(
    edit([], first.draft, { milestones: [targets[0]], reached: [checkpoint(1, 1)] }),
    /已经发生/
  )
  const end = await edit([advanceTo(1)], first.draft, {
    milestones: [targets[0]],
    reached: [checkpoint(1, 1)]
  })
  assert.equal(end.status, 'validated')
})

test('prepare missing perceptions for both views before the first child writes from the shared scene', async (t) => {
  const scene = sceneAt(1)
  const reply = scene.history.steps[1]
  reply.facets = reply.facets.filter((f) => f.viewer !== 'zhou')
  scene.history.steps.push({ id: 'turn', kind: 'action', actor: 'lan', text: '她把凳子转向木门。' })
  const { edit, write, view, requests } = fixture(t, { ops: [scene, advanceTo(1)], settings: multiple })
  const first = await edit([], undefined, { catchUp: true })
  assert.deepEqual(first.validation.follow.checkPerceptions, [
    { pov: 'lan', available: 1, unmarked: 1 },
    { pov: 'zhou', available: 0, unmarked: 1 }
  ])
  assert.equal(first.validation.follow.work, zhou.work)
  assert.equal(first.validation.follow.plan, undefined)
  await assert.rejects(write(first.draft), /没有可交给/)
  assert.equal(requests.length, 0)
  const patch = (result, position, facet) => {
    const beat = view(result).project.beats[0]
    const step = beat.history.steps[position]
    return {
      op: 'beat.step',
      id: beat.id,
      version: beat.version,
      step: step.id,
      replace: { ...step, facets: [...(step.facets ?? []), facet] }
    }
  }
  const withReply = await edit(
    [patch(first, 1, { id: 'touch', viewer: 'zhou', via: 'touch', text: '膝盖碰到抽屉。' })],
    first.draft
  )
  assert.equal(withReply.validation.follow.work, lan.work)
  assert.match(withReply.validation.follow.next, /checkPerceptions/)
  const ready = await edit(
    [patch(withReply, 2, { id: 'leg', viewer: 'lan', via: 'hearing', text: '凳脚在地面擦响。' })],
    withReply.draft
  )
  assert.equal(ready.validation.follow.checkPerceptions, undefined)
  const result = await write((await write(ready.draft)).draft)
  assert.equal(result.status, 'validated', JSON.stringify(result.validation))
  assert.match(JSON.stringify(requests[0].messages), /凳脚/)
  assert.doesNotMatch(JSON.stringify(requests[0].messages), /膝盖/)
  assert.match(JSON.stringify(requests[1].messages), /膝盖/)
  assert.doesNotMatch(JSON.stringify(requests[1].messages), /凳脚/)
})

test('reconstructing a scene from an accepted event in auto mode does not trigger a new journey', async (t) => {
  const prior = sceneAt(1)
  const { edit } = fixture(t, { auto: true, ops: [prior, advanceTo(1)] })
  const { attempt: _, ...second } = sceneAt(2)
  const r = await edit([{ ...second, sources: ['event:' + prior.attempt.id] }])
  assert.equal(r.validation.journey, undefined)
  assert.equal(r.status, 'validated', JSON.stringify(r.validation))
})

test('revoked fields remain unavailable while a different card or primary is edited', async () => {
  const { pinSettings, visibleSetting } = await import('../dist/project/settingGrants.js')
  const granted = pinSettings([venue], [references[0]], [])
  assert.ok(visibleSetting(venue, granted[0]))
  const missing = { ...venue, profile: {} }
  assert.deepEqual(pinSettings([missing], granted, granted), granted)
  assert.deepEqual(pinSettings([], granted, granted), granted)
  assert.equal(visibleSetting(missing, granted[0]), undefined)
  const changed = { ...venue, profile: { 进入条件: '收到新口令' } }
  const preserved = pinSettings([changed], granted, granted)
  assert.equal(visibleSetting(changed, preserved[0]), undefined)
  assert.throws(() => pinSettings([changed], [{ ...granted[0], from: 2 }], granted), /重新核对/)
  const renewed = pinSettings([changed], [references[0]], granted)
  assert.equal(visibleSetting(changed, renewed[0]).value, '收到新口令')
})

test('the parent can start a chapter without sharing its title, and a backfilled opening keeps a named first chapter', async (t) => {
  const [plan, text] = adapt(2)
  const opts = {
    ops: [sceneAt(1), sceneAt(2), advanceTo(2), plan, { ...text, chapter: '第一章 · 新来客' }],
    settings: { ...single, views: [lan] }
  }
  const { edit, write, view, requests } = fixture(t, opts)
  const draft = await edit([sceneAt(3), advanceTo(3)])
  const recovered = await write(draft.draft)
  assert.deepEqual(
    view(recovered).project.passages.map((p) => p.chapter),
    Array(4).fill('第一章 · 新来客')
  )
  const chapter = '第二章 · 柜底藏信的真相'
  await assert.rejects(edit([], recovered.draft, { chapter }), /work.write/)
  const next = await edit([], recovered.draft, { writeView: true, chapter })
  assert.equal(next.status, 'validated', JSON.stringify(next.validation))
  assert.deepEqual(
    view(next)
      .project.passages.slice(-2)
      .map((p) => p.chapter),
    [chapter, chapter]
  )
  for (const req of requests) assert.doesNotMatch(JSON.stringify(req.messages), /新来客|柜底藏信/)
  const secondary = fixture(t, { settings: { ...multiple, views: [lan, zhou], primary: zhou.work } })
  const initial = await secondary.edit([sceneAt(1), advanceTo(1)])
  await assert.rejects(secondary.edit([], initial.draft, { writeView: true, chapter }), /原手稿 main/)
  assert.equal(secondary.requests.length, 0)
})

test('long scenes keep their last pick, page only projected material and can cite the final paragraph', async (t) => {
  const scene = sceneAt(1)
  const details = Array.from({ length: 40 }, (_, i) => ({
    id: 'slow-' + i,
    kind: 'action',
    actor: 'lan',
    text: '她摸到窗沿的第' + i + '处缺口。' + '木纹有些粗糙。'.repeat(93),
    facets: [
      {
        id: 'edge-' + i,
        viewer: 'lan',
        via: 'touch',
        text: '第' + i + '处缺口，' + '掌心触到木屑。'.repeat(108)
      }
    ]
  }))
  const last = details.at(-1).facets[0].text
  scene.history.steps.push(...details)
  const { edit, db, book, session, write, view } = fixture(t, {
    ops: [scene, advanceTo(1)],
    settings: { ...multiple, views: [lan, omniscient] },
    model: (_, n) => {
      if (n === 1) return { arguments: JSON.stringify({ kind: 'scene', query: '第39处缺口' }) }
      return JSON.stringify({ paragraphs: [last], uses: [{ pick: 40, row: 1, quote: last.slice(0, 14) }] })
    }
  })
  const r = await edit([], undefined, { catchUp: true })
  const job = prepareView(db, session, book, r.draft.split('@')[0], r.step)
  assert.ok(job.input.length <= 24576 && JSON.parse(job.input).referenceIndex.moreScene > 0)
  assert.doesNotMatch(job.input, /第39处|膝盖|木纹/)
  const cite = { paragraphs: [last], uses: [{ pick: 40, row: 1, quote: last.slice(0, 14) }] }
  assert.throws(() => checkViewOutput(job, cite), /尚未调阅/)
  const page = job.lookup({ kind: 'scene' })
  assert.ok(page.nextOffset)
  assert.ok(job.lookup({ kind: 'scene', offset: page.nextOffset }).results[0].pick > page.results.at(-1).pick)
  assert.deepEqual(job.lookup({ kind: 'scene', query: '膝盖' }).results, [])
  assert.deepEqual(job.lookup({ kind: 'scene', query: '木纹' }).results, [])
  assert.equal(job.lookup({ kind: 'scene', query: '第39处' }).results[0].pick, 40)
  assert.deepEqual(checkViewOutput(job, cite), cite)
  const done = await write(r.draft)
  assert.equal(view(done).project.passages[0].text, last)
  assert.equal(done.validation.follow.remaining, 1)
  const global = prepareView(db, session, book, done.draft.split('@')[0], done.step)
  assert.ok(global.input.length <= 24576)
  assert.match(JSON.stringify(global.lookup({ kind: 'scene', query: '膝盖' })), /膝盖/)
  assert.match(JSON.stringify(global.lookup({ kind: 'scene', query: '木纹' })), /木纹/)
})

const isolatedMain = { ...single, primary: 'main', views: [lan] }
function conversation() {
  const scene = sceneAt(1)
  const h = scene.history
  h.silent = false
  h.heading = '内景 · 柜台 · 密信到达的清晨'
  h.steps.push(
    {
      id: 'reply-time',
      kind: 'dialogue',
      actor: 'zhou',
      text: '三天后开门。'
    },
    {
      id: 'question',
      kind: 'dialogue',
      actor: 'lan',
      text: '我再来一趟。',
      facets: [{ id: 'own', viewer: 'lan', via: 'hearing', text: '我再来一趟。', verbatim: true }]
    }
  )
  return scene
}

test('catch-up checks the other half of a dialogue before dispatch without granting ambient knowledge', async (t) => {
  const ops = [conversation(), sceneAt(2), advanceTo(2), ...adapt(2)]
  const { edit, write, view, requests, db, book } = fixture(t, { ops, settings: isolatedMain })
  const first = await edit([], undefined, { catchUp: true })
  assert.equal(first.validation.follow.checkPerceptions, undefined)
  assert.deepEqual(first.validation.follow.dialogueReview, [
    { work: 'main', pov: 'lan', other: 1, selected: 0, needsReview: true }
  ])
  assert.match(first.validation.follow.next, /dialogueReview/)
  assert.equal(first.validation.follow.dispatch, 'checkDialogue')
  assert.equal(first.validation.follow.plan, undefined)
  assert.match(first.next, /dialogueReview.*beat.step/)
  assert.deepEqual(first.validation.follow.timeReview, [
    { work: 'main', context: true, steps: ['reply-time'] }
  ])
  await assert.rejects(write(first.draft), /对方.*对白/)
  assert.equal(requests.length, 0)
  const b = view(first).project.beats[0]
  const line = b.history.steps.find((s) => s.id === 'reply-time')
  const filled = await edit(
    [
      {
        op: 'beat.step',
        id: b.id,
        version: b.version,
        step: line.id,
        replace: {
          ...line,
          facets: [{ id: 'heard', viewer: 'lan', via: 'hearing', text: line.text, verbatim: true }]
        }
      }
    ],
    first.draft
  )
  assert.equal(filled.validation.follow.dialogueReview, undefined)
  assert.deepEqual(filled.validation.follow.speechReview, [
    { work: 'main', count: 2, steps: ['reply-time', 'question'] }
  ])
  assert.deepEqual(filled.validation.follow.timeReview, [{ work: 'main', context: true, steps: [] }])
  await assert.rejects(
    edit([], filled.draft, { writeView: true, unheard: '不该由父对话补写' }),
    /无需 unheard/
  )
  const result = await write(filled.draft)
  assert.equal(result.status, 'validated', JSON.stringify(result.validation))
  const input = JSON.parse(requests[0].messages[0].content[0].text)
  assert.deepEqual(input.visible.slice(-2), ['三天后开门。', '我再来一趟。'])
  assert.equal(input.at, 1)
  assert.doesNotMatch(JSON.stringify(input), /密信到达|膝盖|柜台右侧有一道新划痕/)
  const after = view(result)
  assert.equal(after.project.works[0].units[0].at, 1)
  assert.deepEqual(after.project.passages.slice(2), db.head(book).project.passages)
})

test('a justified inaudible reply stays out of child context and its basis is recorded for author review only', async (t) => {
  const { edit, requests, db, book, call } = fixture(t, {
    ops: [conversation(), advanceTo(1)],
    settings: isolatedMain
  })
  const first = await edit([], undefined, { catchUp: true })
  const unheard = '玻璃已合拢，窗外只能看到口型。'
  await assert.rejects(edit([], first.draft, { unheard }), /仅用于/)
  const result = await edit([], first.draft, { writeView: true, unheard })
  assert.equal(result.status, 'validated')
  assert.doesNotMatch(JSON.stringify(requests), /玻璃已合拢|三天后开门/)
  assert.doesNotMatch(JSON.stringify(await call('world_read', { draft: result.draft })), /玻璃已合拢/)
  const report = review(db, book, result.draft.split('@')[0], undefined, true)
  assert.equal(report.dialogueNotes[0].unheard, unheard)
})

test('catch-up rejects changed clocks on new and accepted scenes and repairs insertions before earlier material', async (t) => {
  const { edit, view, call } = fixture(t, {
    ops: [...scenes(1, 4), advanceTo(4), ...adapt(1), ...adapt(4)],
    settings: single
  })
  const first = await edit([], undefined, { catchUp: true })
  const [plan, prose] = adapt(2)
  await assert.rejects(edit([{ ...plan, at: 4 }], first.draft), /现场时刻 T2/)
  await assert.rejects(edit([{ ...adapt(1)[0], at: 4 }], first.draft), /已有正文的时刻/)
  const early = await edit([{ ...plan, before: 'old-1' }, prose], first.draft)
  assert.equal(early.validation.follow.order.unit, plan.unit)
  assert.equal(early.validation.follow.order.before, 'old-4')
  assert.equal((await call('world_submit', { draft: early.draft })).status, 'blocked')
  const corrected = await edit([early.validation.follow.order], early.draft)
  assert.equal(corrected.validation.follow.order, undefined)
  assert.deepEqual(
    view(corrected).project.works[0].units.map((u) => u.id),
    ['old-1', 'old-2', 'old-4']
  )
})

test('new catch-up units cannot duplicate a covered scene, import another POV or import an excluded thread', async (t) => {
  const { edit, write } = fixture(t, { ops: opening, settings: single })
  const initial = await edit([], undefined, { catchUp: true })
  const duplicate = adapt(4).map((o) => ({ ...o, unit: 'extra' }))
  await assert.rejects(edit(duplicate, initial.draft), /重复补写/)
  await assert.rejects(
    edit(
      [{ ...adapt(1)[0], pov: 'zhou', picks: [{ beat: 'main-1', step: 'reply', facet: 'other' }] }],
      initial.draft
    ),
    /所选视角/
  )
  const outside = parallelAt(5)
  const { edit: part } = fixture(t, {
    ops: [...opening.slice(0, 6), outside, advanceTo(6)],
    settings: single
  })
  const f = await part([], undefined, { catchUp: true })
  await assert.rejects(
    part([{ ...adapt(1)[0], beats: [outside.id], picks: undefined, show: ['手上记着编号'] }], f.draft),
    /跟随范围/
  )
  await assert.rejects(write(initial.draft), /没有可交给/)
})

test('sampling a long scene protects its only available reply and never authorizes other steps', async (t) => {
  const scene = conversation()
  const steps = scene.history.steps
  const reply = steps.find((s) => s.id === 'reply-time')
  reply.facets = [{ viewer: 'lan', via: 'hearing', id: 'reply', text: reply.text, verbatim: true }]
  const extra = Array.from({ length: 126 }, (_, n) => ({
    kind: 'action',
    id: 'touch-' + n,
    actor: 'lan',
    text: '她数着木板上的细纹。',
    facets: [{ id: 'detail', viewer: 'lan', via: 'touch', text: '木板上第' + n + '道细纹。' }]
  }))
  steps.push(...extra)
  const { edit, write, requests } = fixture(t, { ops: [scene, advanceTo(1)], settings: isolatedMain })
  const first = await edit([], undefined, { catchUp: true })
  assert.equal(first.validation.follow.plan.materials, 64)
  assert.equal(first.validation.follow.dialogueReview, undefined)
  await write(first.draft)
  const { visible } = JSON.parse(requests[0].messages[0].content[0].text)
  assert.equal(visible[1], reply.text)
  assert.equal(visible.at(-1), extra.at(-1).facets[0].text)
  assert.doesNotMatch(JSON.stringify(visible), /膝盖|密信到达/)
})

test('an already selected action may lose a time cue without granting it to the isolated writer', async (t) => {
  const scene = sceneAt(1)
  scene.history.steps[0].text = '她把三日后取信的单子折好。'
  const { edit, write, requests } = fixture(t, { ops: [scene, advanceTo(1)], settings: isolatedMain })
  const first = await edit([], undefined, { catchUp: true })
  assert.deepEqual(first.validation.follow.timeReview[0].steps, ['observe'])
  assert.match(first.validation.follow.next, /timeReview/)
  assert.equal((await write(first.draft)).status, 'validated')
  assert.doesNotMatch(JSON.stringify(requests), /三日后|timeReview/)
})

function updateFacet(view, r, actor = 'zhou', text = '木头硌着膝盖。', replace = false) {
  const b = view(r).project.beats[0]
  const s = b.history.steps[actor === 'zhou' ? 1 : 0]
  const facets = replace
    ? s.facets.map((f) => (f.viewer === actor ? { ...f, text } : f))
    : [...s.facets, { id: 'more', viewer: actor, via: 'touch', text }]
  return { op: 'beat.step', id: b.id, version: b.version, step: s.id, replace: { ...s, facets } }
}
const firstGoal = { milestones: [targets[0]], reached: [checkpoint(1, 1)] }
for (const order of ['after', 'before', 'legacy']) {
  test(
    'isolated follow ' + order + ' a second POV facet preserves prose and reaches one review',
    async (t) => {
      const { edit, write, view, call, requests, db, book, stop, notices, claim } = fixture(t, {
        auto: true,
        settings: multiple
      })
      let r = await edit([sceneAt(1), advanceTo(1)], undefined, firstGoal)
      const task = r.draft.split('@')[0]
      if (order === 'before') r = await edit([updateFacet(view, r)], r.draft)
      r = await write(r.draft)
      const original = view(r).project
      if (order === 'legacy') {
        // Simulate the handoff's pre-upgrade proof format, with no context digest.
        db.db
          .prepare(
            "UPDATE creative_tasks SET payload=json_remove(payload,'$.viewWrites[0].scope') WHERE task=? AND step=?"
          )
          .run(task, r.step)
      }
      if (order !== 'before') r = await edit([updateFacet(view, r)], r.draft)
      assert.equal(r.validation.follow.work, zhou.work)
      assert.match(r.next, /writeView/)
      r = await write(r.draft)
      const other = view(r).project.works[1]
      assert.equal(r.validation.journey.complete, true)
      assert.equal(r.validation.follow.remaining, 0)
      if (order !== 'before') {
        assert.equal(r.validation.follow.reviews, 1)
        assert.equal(r.production.remaining, 1)
        assert.equal(r.validation.follow.repair.unit, original.works[0].units[0].id)
        assert.equal(review(db, book, task, r.step, true).confirmation, undefined)
        for (const receipt of [
          r,
          await call('world_read', { draft: r.draft }),
          await call('world_submit', { draft: r.draft })
        ]) {
          assert.equal(receipt.status, 'blocked')
          assert.equal(receipt.request, null)
          assert.match(receipt.next, /writeView/)
          assert.doesNotMatch(receipt.next, /work\.write|work\.plan/)
        }
        await assert.rejects(
          edit([{ op: 'work.write', unit: r.production.next.unit, paragraphs: ['重写首场。'] }], r.draft),
          /独立视角/
        )
        await assert.rejects(call('world_read', { draft: r.draft, preflight: true }), /validation/)
        r = await edit([], r.draft, { hold: '等待作者核对来源。' })
        stop()
        assert.equal(notices.length, 0)
        assert.match(r.next, /resume/)
        await assert.rejects(write(r.draft), /暂停/)
        claim(2)
        r = await edit([], r.draft, { resume: true })
        assert.match(r.next, /writeView/)
        await assert.rejects(edit([], r.draft, { resume: true }), /暂停/)
        r = await write(r.draft)
        assert.equal(db.trace(book).filter((e) => e.source === '独立视角核对来源').length, 1)
        const proof = JSON.parse(db.task(book, task).payload).viewWrites[0]
        assert.equal(proof.action, 'refresh')
        assert.ok(proof.scope)
      }
      const after = view(r).project
      assert.equal(requests.length, 2)
      assert.deepEqual(after.passages, original.passages)
      assert.deepEqual(after.works[1], other)
      assert.equal(after.works[0].units.length, 1)
      const u = after.works[0].units[0]
      assert.deepEqual(u.result.uses, original.works[0].units[0].result.uses)
      assert.equal(u.result.sources[0].version, after.beats[0].version)
      assert.equal(r.status, 'validated', JSON.stringify(r.validation))
      await assert.rejects(write(r.draft), /没有可交给/)
      const request = await checked(call, r.draft)
      const sent = await call('world_submit', request)
      assert.equal(sent.status, 'pending')
      assert.equal((await call('world_submit', request)).request, sent.request)
      assert.equal(db.head(book).through, 0)
      db.decide(sent.request, true)
      assert.equal(db.head(book).through, 1)
      assert.deepEqual(db.head(book).project.passages, original.passages)
    }
  )
}

test('changed perception is reselected by a new child on the original unit without delivering the invalid old text', async (t) => {
  const { edit, write, view, call, requests, activations, db, book } = fixture(t, { settings: multiple })
  let r = await edit([sceneAt(1), advanceTo(1)])
  r = await write(r.draft)
  r = await write(r.draft)
  const before = view(r).project
  const text = '她只听到雨水敲窗。'
  r = await edit([updateFacet(view, r, 'lan', text, true)], r.draft)
  assert.equal(r.validation.follow.remaining, 0)
  assert.equal(r.validation.follow.reviews, 2)
  assert.match(r.next, /writeView/)
  assert.doesNotMatch(r.next, /work\.write|work\.plan/)
  await assert.rejects(write(r.draft + '1'), /最新草稿/)
  r = await write(r.draft)
  assert.equal(requests.length, 3)
  assert.equal(new Set(activations.map((a) => a.spec.childId)).size, 3)
  assert.match(JSON.stringify(requests.at(-1).messages), /雨水敲窗/)
  assert.doesNotMatch(JSON.stringify(requests.at(-1).messages), /敲了两下|抽屉/)
  assert.equal(r.validation.follow.reviews, 1)
  assert.equal(r.validation.follow.work, zhou.work)
  r = await write(r.draft)
  assert.equal(requests.length, 3)
  const after = view(r).project
  const sibling = after.works[1].units[0]
  assert.deepEqual(sibling.result.blocks, before.works[1].units[0].result.blocks)
  assert.deepEqual(sibling.result.uses, before.works[1].units[0].result.uses)
  assert.equal(after.works[0].units.length, 1)
  assert.equal(after.works[0].units[0].id, before.works[0].units[0].id)
  assert.deepEqual(
    after.passages.map((p) => p.id),
    before.passages.map((p) => p.id)
  )
  assert.equal(after.passages[0].text, text)
  assert.equal(r.status, 'validated', JSON.stringify(r.validation))
  const proof = JSON.parse(db.task(book, r.draft.split('@')[0]).payload).viewWrites[0]
  assert.equal(proof.action, 'revise')
  assert.equal(proof.child, activations.at(-1).spec.childId)
  assert.equal((await call('world_submit', await checked(call, r.draft))).status, 'pending')
})

test('a child gets approved self and linked settings, prior experience and beliefs without author-side identity or outcomes', async (t) => {
  const first = sceneAt(1)
  first.attempt.sets = { 通道: '关闭' }
  first.attempt.messages = [
    { to: 'lan', via: '口信', believes: { 通道: '畅通' }, memory: { note: '接头人称过桥无阻' }, delay: 1 },
    { to: 'lan', via: '短信', memory: { note: '今晚临时改道' }, delay: 2 },
    { to: 'zhou', via: '暗语', memory: { note: '藏在信封里的钥匙' } }
  ]
  const next = sceneAt(2)
  const s = next.history.steps[0]
  s.facets[0].text = '她看见寄存处门边多了一道刻痕。'
  s.links = [
    { ref: 'location:gate', role: '幕后交易所' },
    { ref: 'character:pei', role: '暗中监视' }
  ]
  const extras = Array.from({ length: 18 }, (_, n) => ({
    kind: 'lore',
    id: 'law' + n,
    name: '不相关条目' + n
  }))
  const people = entities.map((e) =>
    e.id === 'lan' ? { ...e, profile: { 性别: '待定', 身份: '见习领航员', 动机: '潜伏进船队' } } : e
  )
  const { edit, write, requests } = fixture(t, {
    entities: [...people, ...extras],
    settings: {
      ...single,
      views: [
        {
          ...lan,
          references: [
            ...extras.map((e) => ({ ref: 'lore:' + e.id, from: 0 })),
            ...references.slice(0, 2),
            { ref: 'character:lan', field: '身份', from: 0 }
          ]
        }
      ]
    }
  })
  let r = await edit([{ op: 'domain.set', key: '通道', values: ['关闭', '畅通'] }, first, next, advanceTo(2)])
  r = await write(r.draft)
  await write(r.draft)
  const { continuity, referenceIndex } = JSON.parse(requests[1].messages[0].content[0].text)
  assert.deepEqual(referenceIndex.settings.slice(0, 2), ['林岚', '寄存处'])
  for (const cue of ['见习领航员', '红色票根', '接头人称过桥无阻', '畅通', '敲了两下'])
    assert.ok(JSON.stringify(continuity).includes(cue), cue)
  assert.doesNotMatch(
    JSON.stringify(requests),
    /关闭|暗中监视|幕后交易所|裴宁|潜伏进船队|今晚临时改道|藏在信封|密室/
  )
})

test('same-tick continuity requires explicit earlier order within the same act, including for excerpts', async (t) => {
  const one = sceneAt(1)
  const two = sceneAt(2)
  two.attempt.at = 1
  const other = sceneAt(3)
  other.attempt.at = 1
  other.history.act = 'elsewhere'
  other.threads = ['hidden']
  const { edit, write, db, session, book } = fixture(t, {
    settings: { ...single, views: [{ ...lan, includeSide: false }] }
  })
  let r = await edit([other, one, two, advanceTo(1)])
  function job() {
    return prepareView(db, session, book, r.draft.split('@')[0], r.step)
  }
  assert.doesNotMatch(job().input, /硬币|划痕/)
  r = await write(r.draft)
  const j = job()
  assert.match(j.input, /敲了两下/)
  assert.match(JSON.stringify(j.lookup({ kind: 'perception' })), /敲了两下/)
  assert.doesNotMatch(j.input + JSON.stringify(j.lookup({})), /硬币|信封/)
})

test('new child access expires on settlement and refuses a stale, unrelated or unbound session', async (t) => {
  let control
  const probe = (agent) =>
    control.children.get('world_lookup').execute(
      {},
      {
        agent,
        signal: control.signal.signal,
        name: 'world_lookup'
      }
    )
  control = fixture(t, {
    entities,
    settings: { ...single, views: [{ ...lan, references }] },
    model: async () => {
      const child = control.activations[0].child
      assert.match(await probe(child), /红色票根/)
      await assert.rejects(probe(control.agent), /没有授权/)
      control.configure({ ...single, views: [lan] })
      await assert.rejects(probe(child), /授权/)
    }
  })
  const r = await control.edit([sceneAt(1), advanceTo(1)])
  await assert.rejects(control.write(r.draft), /授权/)
  await assert.rejects(probe(control.activations[0].child), /没有授权/)
  assert.equal(control.view(r).project.passages.length, 0)
})

test('a published DSH activation is disposed on cancel and partial output is never accepted', async (t) => {
  for (const mode of ['cancel', 'max-tokens', 'no-structured', 'disabled', 'provider-error']) {
    const { ctx, edit, write, signal, view, db, book, onInput } = fixture(t, { settings: isolatedMain })
    let disposed = 0
    ctx.subagents.resolveMaxDepth = () => (mode === 'disabled' ? 0 : 1)
    ctx.subagents.startActivation = async (spec) => {
      if (mode === 'disabled') {
        assert.equal(spec.maxDepth, 0)
        throw Object.assign(Error('host unavailable'), { code: 'DEPTH_EXCEEDED' })
      }
      onInput({
        agent: { session: { id: spec.childId } },
        message: { source: { kind: 'agent-message', senderSessionId: 'author' } }
      })
      const value = visibleOnly(JSON.parse(spec.prompt[0].text))
      if (mode === 'cancel') signal.abort()
      return {
        childId: spec.childId,
        async dispose() {
          disposed++
        },
        result:
          mode === 'provider-error'
            ? Promise.reject(Error('private provider detail'))
            : Promise.resolve({
                stopReason: mode === 'max-tokens' ? mode : 'completed',
                output: [{ type: 'text', text: value }],
                structured: mode === 'no-structured' ? undefined : JSON.parse(value)
              })
      }
    }
    const first = await edit([sceneAt(1), advanceTo(1)])
    await assert.rejects(
      write(first.draft),
      mode === 'disabled' ? /DEPTH_EXCEEDED/ : mode === 'provider-error' ? /子会话运行失败/ : undefined
    )
    assert.equal(disposed, mode === 'cancel' ? 1 : 0)
    assert.equal(view(first).project.passages.length, 0)
    assert.equal(db.taskState(book, first.draft.split('@')[0]).step, 1)
  }
})

test('a changed outcome requires a fresh child even when visible prose is identical', async (t) => {
  const first = sceneAt(1)
  first.attempt.sets = { 闸门: '开启' }
  const { edit, write, requests, view } = fixture(t, { settings: isolatedMain })
  let r = await edit([{ op: 'domain.set', key: '闸门', values: ['开启', '关闭'] }, first, advanceTo(1)])
  r = await write(r.draft)
  const event = view(r).project.actions.find((a) => a.id === first.attempt.id)
  r = await edit([{ op: 'event.put', item: { ...event, sets: { 闸门: '关闭' } } }], r.draft)
  assert.ok(r.validation.follow.repair)
  assert.doesNotMatch(
    JSON.stringify([r.validation.production, r.production.units, r.next]),
    /work\.(plan|write)/
  )
  r = await write(r.draft)
  assert.equal(requests.length, 2)
  assert.doesNotMatch(JSON.stringify(requests), /闸门/)
  assert.equal(view(r).project.passages.length, 2)
  assert.equal(r.status, 'validated', JSON.stringify(r.validation))
})

test('direct steering into a viewpoint child invalidates that result and repeated requests yield until resume', async (t) => {
  let control
  control = fixture(t, {
    settings: isolatedMain,
    auto: true,
    model: (_, n) => {
      if (n === 1)
        control.onInput({ agent: control.activations[0].child, message: { source: { kind: 'user' } } })
    }
  })
  const { edit, write, call, activations, stop, notices } = control
  const r = await edit([sceneAt(1), advanceTo(1)], undefined, firstGoal)
  await assert.rejects(write(r.draft), /额外输入/)
  await assert.rejects(write(r.draft), /勿在同一步/)
  await assert.rejects(write(r.draft.replace('@', '@0')), /引用无效/)
  assert.equal(activations.length, 1)
  for (const op of ['world_read', 'world_submit']) {
    const receipt = await call(op, { draft: r.draft })
    assert.match(receipt.next, /听到敲击.*额外输入/)
    assert.equal(receipt.validation.follow.plan, undefined)
    assert.equal(receipt.request, null)
  }
  stop()
  assert.equal(notices.length, 0)
  const paused = await edit([], r.draft, { hold: '待作者同意恢复。' })
  const resumed = await edit([], paused.draft, { resume: true })
  assert.equal((await write(resumed.draft)).status, 'validated')
  assert.equal(activations.length, 2)
})

test('accepted manuscript stays author-only on source changes, with no automatic reminder or replacement', async (t) => {
  const { edit, write, db, book, stop, notices, call, view, requests } = fixture(t, {
    settings: isolatedMain,
    auto: true,
    ops: [sceneAt(1), advanceTo(1), ...adapt(1)]
  })
  const first = await edit([sceneAt(2), advanceTo(2)], undefined, {
    milestones: ['发现刻痕'],
    reached: [checkpoint(1, 2)]
  })
  const change = await edit([updateFacet(view, first)], first.draft)
  const f = change.validation.follow
  assert.ok(f.blocked)
  assert.match(change.next, /已采纳/)
  assert.doesNotMatch(change.next, /work\.write|writeView/)
  await assert.rejects(write(change.draft), /没有可交给/)
  assert.equal(requests.length, 0)
  const blocked = await call('world_submit', { draft: change.draft })
  assert.equal(blocked.status, 'blocked')
  stop()
  assert.equal(notices.length, 0)
  const report = review(db, book, change.draft.split('@')[0], change.step, true)
  assert.ok(report.confirmation)
  assert.deepEqual(view(change).project.passages, db.head(book).project.passages)
})

test('a multi-tick scene gets time-labelled incoming mail and excludes late or concurrent unrelated reports', async (t) => {
  const first = sceneAt(1)
  first.attempt.messages = [
    { to: 'lan', via: '口信', delay: 2, memory: { note: '晚船临时停航' } },
    { to: 'lan', via: '短信', delay: 3, memory: { note: '未来改签时间' } }
  ]
  const next = sceneAt(2)
  const { attempt } = next
  delete next.attempt
  next.sources = ['event:ev-2', 'event:last']
  next.history.steps[0].source = next.sources[0]
  next.history.steps[1].source = next.sources[1]
  next.history.steps[1].facets.push({ viewer: 'lan', via: 'hearing', text: '窗外响起汽笛。', id: 'listen' })
  const ops = [
    first,
    {
      op: 'event.put',
      item: { ...attempt, messages: [{ to: 'lan', via: '纸条', memory: { note: '同场幕后密报' } }] }
    },
    { op: 'event.put', item: { id: 'last', actor: 'zhou', at: 3 } },
    next,
    advanceTo(4)
  ]
  const { edit, write, db, session, book } = fixture(t, { settings: isolatedMain })
  let r = await edit(ops)
  r = await write(r.draft)
  const job = prepareView(db, session, book, r.draft.split('@')[0], r.step)
  const { continuity } = JSON.parse(job.input)
  const mail = continuity.find((entry) => entry.report?.memory?.note === '晚船临时停航')
  assert.equal(mail.availableFrom, 3)
  assert.doesNotMatch(job.input + JSON.stringify(job.lookup({})), /未来改签|同场幕后/)
})

test('an isolated unit cannot be deleted or unbound to bypass its proof during recovery', async (t) => {
  const { edit, write, view } = fixture(t, { settings: isolatedMain })
  let r = await edit([sceneAt(1), advanceTo(1)])
  r = await write(r.draft)
  const unit = view(r).project.works[0].units[0].id
  for (const mode of ['result', 'unbind'])
    await assert.rejects(
      edit(
        [
          { op: 'work.remove', unit, mode },
          { op: 'work.remove', unit, mode: 'plan' }
        ],
        r.draft
      ),
      /独立视角/
    )
})

test('relationship memory keeps names only for self and granted people, and pairs anonymous reports consistently', async (t) => {
  const one = sceneAt(1)
  one.attempt.messages = [
    {
      to: 'lan',
      via: '目击',
      memory: {
        note: '有人悄悄移走了灯。',
        trust: { person: 'pei', delta: -12 },
        attitude: { person: 'pei', aspects: { 立场: '可疑' } }
      },
      fragment: { title: '灯火', detail: '窗前只剩一人。', track: '正文', relation: ['lan', 'pei', '同伴'] }
    },
    { to: 'lan', via: '书信', memory: { note: '记得送信的人。', trust: { person: 'zhou', delta: 24 } } },
    ...Array.from({ length: 16 }, (_, i) => ({ to: 'lan', via: '便条', memory: { note: '旧城' + i } }))
  ]
  const { edit, write, requests, view, db, book, session } = fixture(t, {
    settings: { ...single, views: [{ ...lan, references: [{ ref: 'character:zhou', from: 0 }] }] }
  })
  let r = await edit([one, sceneAt(2), advanceTo(2)])
  r = await write(r.draft)
  const job = prepareView(db, session, book, r.draft.split('@')[0], r.step)
  const { continuity } = JSON.parse(job.input)
  assert.deepEqual(
    continuity.filter((row) => row.trust).map((row) => row.trust),
    [
      { person: '未具名对象1', score: -12 },
      { person: '周叔', score: 24 }
    ]
  )
  const lookup = job.lookup({ kind: 'memory', query: '未具名对象1' })
  assert.equal(lookup.results.length, 3)
  assert.deepEqual(lookup.results[2].report.fragment.relation, ['林岚', '未具名对象1', '同伴'])
  assert.equal(lookup.results[2].report.memory.trust.person, '未具名对象1')
  assert.equal(lookup.results[2].report.memory.attitude.person, '未具名对象1')
  assert.deepEqual(job.lookup({ query: 'pei' }).results, [])
  await write(r.draft)
  assert.doesNotMatch(JSON.stringify([requests, lookup]), /裴宁|"pei"|"zhou"/)
  assert.equal(view(r).events[0].messages[0].memory.trust.person, 'pei')
})

test('newly disclosed perception on an earlier scene is rewritten in place before later prose', async (t) => {
  const { edit, write, requests, view } = fixture(t, { settings: isolatedMain })
  let r = await edit([sceneAt(1), sceneAt(2), advanceTo(2)])
  r = await write(r.draft)
  const old = view(r).project.works[0].units[0]
  r = await edit([updateFacet(view, r, 'lan', '掌心沾了一层灰。')], r.draft)
  assert.equal(r.validation.follow.remaining, 1)
  assert.equal(r.validation.follow.repair.unit, old.id)
  r = await write(r.draft)
  assert.equal(requests.length, 2)
  const unit = view(r).project.works[0].units[0]
  assert.equal(unit.id, old.id)
  assert.equal(unit.picks.length, 2)
  assert.deepEqual(JSON.parse(requests[1].messages[0].content[0].text).visible, [
    '她敲了两下，窗里只回了一声。',
    '掌心沾了一层灰。'
  ])
  assert.equal((await write(r.draft)).status, 'validated')
  assert.match(JSON.stringify(requests[2].messages), /掌心沾了一层灰/)
})

test('a draft cannot remove its last independent unit by moving the scene out of scope', async (t) => {
  const { edit, write, view } = fixture(t, {
    settings: { ...single, views: [{ ...lan, includeSide: false }] }
  })
  let r = await edit([sceneAt(1), advanceTo(1)])
  r = await write(r.draft)
  const unit = view(r).project.works[0].units[0].id
  const { attempt, ...shift } = sceneAt(1)
  await assert.rejects(
    edit(
      [
        { op: 'work.remove', unit, mode: 'result' },
        { op: 'work.remove', unit, mode: 'plan' },
        { ...shift, sources: ['event:ev-1'], threads: ['hidden'] }
      ],
      r.draft
    ),
    /不能删除或解绑/
  )
})

test('ordered scene pages have their own budget, keeping ordinary memory lookups available', async (t) => {
  const first = sceneAt(1)
  for (let i = 0; i < 51; i++)
    first.history.steps.push({
      id: 'stroke-' + i,
      kind: 'action',
      actor: 'lan',
      text: '窗外的值班员没动。',
      facets: [
        {
          id: 'wood',
          viewer: 'lan',
          via: 'touch',
          text: '指尖移动到第' + i + '处。' + '木边很粗糙。'.repeat(160)
        }
      ]
    })
  let pages = 0,
    last
  const { edit, write, requests } = fixture(t, {
    settings: isolatedMain,
    model: (req) => {
      const prev = req.messages.at(-1)
      if (prev.role === 'user') return { arguments: '{"kind":"scene"}' }
      const page = JSON.parse(prev.content[0].text)
      if (page.results[0]?.kind === 'scene') {
        pages++
        last = page.results.at(-1)
        if (page.nextOffset) return { arguments: JSON.stringify({ kind: 'scene', offset: page.nextOffset }) }
        return { arguments: '{"kind":"memory"}' }
      }
      return JSON.stringify({
        paragraphs: ['指尖移动到第50处。'],
        uses: [{ pick: last.pick, row: 1, quote: '指尖移动到第50处。' }]
      })
    }
  })
  const r = await edit([first, advanceTo(1)])
  assert.equal((await write(r.draft)).status, 'validated')
  assert.ok(pages > 6 && pages <= 12)
  assert.equal(last.pick, 51)
  assert.doesNotMatch(JSON.stringify(requests), /窗外的值班员/)
})

test('legacy source recovery checks the writing step, not a later snapshot with a silently expired field', async (t) => {
  const { edit, write, view, db, book, requests } = fixture(t, {
    entities,
    settings: { ...single, views: [{ ...lan, references: [references[0]] }] }
  })
  let r = await edit([sceneAt(1), advanceTo(1)])
  r = await write(r.draft)
  const task = r.draft.split('@')[0]
  db.db
    .prepare(
      "UPDATE creative_tasks SET payload=json_remove(payload,'$.viewWrites[0].scope','$.viewWrites[0].child','$.viewWrites[0].action') WHERE task=? AND step=?"
    )
    .run(task, r.step)
  assert.match(JSON.stringify(requests[0]), /红色票根/)
  r = await edit(
    [{ op: 'entity.patch', ref: 'location:gate', profile: { 进入条件: '未授权的新密令' } }],
    r.draft
  )
  assert.equal(r.validation.follow.reviews, undefined)
  r = await edit([updateFacet(view, r)], r.draft)
  assert.ok(r.validation.follow.repair)
  r = await write(r.draft)
  assert.equal(requests.length, 2)
  assert.doesNotMatch(JSON.stringify(requests[1]), /红色票根|未授权的新密令/)
  assert.equal(r.status, 'validated')
})

test('large-script tool forms recover unambiguous splits, thread names and exact step versions atomically', async (t) => {
  const { edit, call, view, db, book } = fixture(t)
  const { op, choice, attempt, ...rest } = sceneAt(1)
  rest.history.tid = rest.id
  const first = await edit([
    { ...rest, threads: ['正文', '信件去向'] },
    { op, choice, attempt },
    advanceTo(1)
  ])
  const b = view(first).project.beats[0]
  assert.deepEqual(b.threads, ['正文', 'hidden'])
  assert.equal(b.history.tid, undefined)
  await assert.rejects(
    edit(
      [
        { op: 'relation.put', id: 'wrong', membership: true, from: 'faction:a', to: 'character:lan' },
        { ...rest, op, choice, place: 'gate', history: { ...rest.history, tid: 'other' } }
      ],
      first.draft
    ),
    /changes\[0\].*隶属.*changes\[1\].*tid.*location:.*attempt.*sources.*未保存/
  )
  const read = await call('world_read', { script: true, beat: b.id, draft: first.draft, limit: 1 })
  assert.equal(read.rows.length, 1)
  assert.equal(read.nextOffset, 1)
  assert.equal(read.version, b.version)
  const [step] = b.history.steps
  const updated = { ...step, text: '她在玻璃上敲了两下。' }
  const second = await edit([{ op: 'beat.step', id: b.id, version: b.version, step: updated }], first.draft)
  const v = view(second).project.beats[0].version
  assert.notEqual(v, b.version)
  const replace = { ...updated, text: '她敲了两下玻璃，屏住呼吸。' }
  const correction = { op: 'beat.step', id: step.id, version: v, step: step.id, kind: step.kind, replace }
  await assert.rejects(edit([{ ...correction, version: b.version }], second.draft), /节点 ID/)
  await assert.rejects(edit([{ ...correction, kind: 'dialogue' }], second.draft), /kind/)
  const third = await edit([correction], second.draft)
  assert.equal(view(third).project.beats[0].history.steps[0].text, replace.text)
  const draft = third.draft
  const malformed = sceneAt(2)
  malformed.history.steps[1].verbatim = true
  await assert.rejects(
    edit([{ ...malformed, advance: 2, check: {} }], draft),
    /steps\[1\].*verbatim.*facets.*advance.*checks/
  )
  const { attempt: omitted, ...noSource } = sceneAt(2)
  await assert.rejects(edit([noSource], draft), /attempt.*sources/)
  await assert.rejects(edit([{ ...sceneAt(2), threads: ['不存在的线'] }], draft), /threads.*信件去向=hidden/)
  await assert.rejects(edit([{ op: 'check' }], draft), /checks/)
  await assert.rejects(edit([{ op: 'entity.put', kind: 'relation', at: 2 }], draft), /relation.put.*event/)
  await assert.rejects(edit([{ op: 'relation.put', item: { id: 'r', at: 2 } }], draft), /at.*event/)
  assert.equal(db.taskState(book, draft.split('@')[0]).step, 3)
  assert.equal(db.head(book).through, 0)
})

test('scene aliases include new declared threads but never pick among ambiguous names or steps', async (t) => {
  const { edit, db, book, view } = fixture(t)
  const thread = { op: 'entity.put', kind: 'thread', id: 'second', name: '另一条路', aliases: ['并线'] }
  const b = sceneAt(1)
  const c = sceneAt(2)
  await assert.rejects(
    edit([{ ...thread, name: '信件去向' }, { ...b, threads: ['信件去向'] }, advanceTo(1)]),
    /无法唯一定位/
  )
  assert.equal(db.tasks(book).length, 0)
  const { op, ...implicit } = c
  const first = await edit([thread, { ...b, threads: ['并线'] }, implicit, advanceTo(2)])
  const [beat, other] = view(first).project.beats
  assert.deepEqual(beat.threads, ['second'])
  assert.equal(other.version, beat.version)
  const step = beat.history.steps[0]
  await assert.rejects(
    edit(
      [{ op: 'beat.step', id: step.id, step: step.id, version: beat.version, replace: step }],
      first.draft
    ),
    /节点 ID/
  )
  await assert.rejects(
    edit(
      [{ op: 'entity.put', id: 'law', kind: 'lore', name: '例', profile: { 基础条目: ['a', 'b'] } }],
      first.draft
    ),
    /基础条目.*数组/
  )
})

test('a side note in an automatic draft leads to one concrete same-source repair before preflight', async (t) => {
  const { edit, call, view, db, book } = fixture(t, {
    auto: true,
    settings: { ...single, complete: true, follow: false }
  })
  const side = parallelAt(1)
  const r = await edit(
    [sceneAt(1), { ...side, history: { format: 1, kind: 'note', text: '记编号' } }, advanceTo(1)],
    undefined,
    { milestones: targets.slice(0, 1), reached: [checkpoint(1, 1)] }
  )
  assert.equal(r.status, 'blocked')
  assert.equal(r.preflight, undefined)
  assert.match(r.next, /second-1.*sources.*scene/)
  await assert.rejects(
    call('world_read', { draft: r.draft, preflight: true }),
    /blocked.*second-1.*sources.*不要再造/
  )
  const blocked = await call('world_submit', { draft: r.draft })
  assert.equal(blocked.status, 'blocked')
  assert.equal(blocked.request, null)
  const { attempt, ...full } = side
  const fixed = await edit([{ ...full, sources: ['event:' + attempt.id] }], r.draft)
  assert.equal(fixed.status, 'validated', JSON.stringify(fixed.validation))
  assert.equal(view(fixed).events.length, 2)
  const sent = await call('world_submit', await checked(call, fixed.draft))
  assert.equal(sent.status, 'pending')
  assert.equal(db.head(book).through, 0)
})

test('a sixth lookup reports exhaustion, surplus reads do not run, and delivery stays open', async (t) => {
  const pages = []
  const { edit, write, db, book, view, session } = fixture(t, {
    settings: isolatedMain,
    model: (req, n) => {
      if (n > 1) pages.push(JSON.parse(req.messages.at(-1).content[0].text))
      if (n <= 8) return { arguments: JSON.stringify({ kind: 'scene', query: '敲' }) }
    }
  })
  const r = await edit([sceneAt(1), advanceTo(1)])
  assert.equal(r.validation.follow.dispatch, 'writeView')
  const done = await write(r.draft)
  assert.equal(done.status, 'validated')
  assert.equal(done.validation.follow.dispatch, 'complete')
  assert.equal(done.validation.follow.plan, undefined)
  assert.deepEqual(
    pages.map((p) => p.remaining),
    [5, 4, 3, 2, 1, 0, 0, 0]
  )
  assert.equal(pages[0].results[0].pick, 0)
  assert.equal(pages[6].results.length, 0)
  assert.match(pages[6].next, /structured_output/)
  assert.equal(db.trace(book).filter((row) => row.source === '视角查证设定').length, 6)
  assert.ok(view(done).project.passages.length)
  const p = dispatch(db, {
    session,
    action: {
      op: 'draftPreview',
      book,
      base: 1,
      section: 'manuscript',
      task: done.draft.split('@')[0],
      step: 2
    }
  })
  assert.equal(p.draft.item.research.hits, 6)
  assert.equal(p.draft.item.research.searches, 6)
  assert.deepEqual(p.draft.item.research.byKind, { scene: { searches: 6, hits: 6 } })
  const task = done.draft.split('@')[0]
  assert.equal(review(db, book, task).research, undefined)
  assert.deepEqual(review(db, book, task, 2, true).research[0].info, p.draft.item.research)
})

test('recommendations stay opt-in, self and named scene fields differ from explicitly known rules', async (t) => {
  const people = cast.map((e) =>
    e.id === 'lan'
      ? { ...e, profile: { 性别: '女', 身份: '领航员', 性情: '先默数三声', 隐衷: '压住旧船票' } }
      : e.id === 'zhou'
        ? { ...e, profile: { 性别: '男', 身份: '值班员', 公开形象: '系着白领巾', 隐衷: '带走旧船票' } }
        : e
  )
  people.push({
    kind: 'lore',
    id: 'law',
    name: '渡规',
    profile: { 范围: '码头', 内容: '钟响三声才开门', 未公开: '抽屉暗格' }
  })
  people.push({
    kind: 'object',
    id: 'case',
    name: '旧箱子',
    profile: { 类别: '行李', 用途: '固定挡板', 外观: '铜角箱' }
  })
  const refs = suggestedReferences(people, lan, 1)
  assert.ok(refs.every((g) => g.related && g.from === 2))
  assert.deepEqual(
    refs.filter((g) => g.ref === 'character:zhou').map((g) => g.field),
    ['公开形象']
  )
  assert.ok(refs.some((g) => g.ref === 'character:lan' && g.field === '性情'))
  assert.ok(!refs.some((g) => g.ref === 'lore:law' || g.field === '隐衷'))
  assert.deepEqual(suggestedReferences(people, { ...lan, references: refs }, 1), [])
  assert.deepEqual(
    knowledgeOptions(people)
      .filter((x) => x.ref === 'lore:law')
      .map((x) => x.field),
    ['范围', '内容']
  )
  const ops = [...scenes(1, 3), advanceTo(3)]
  const second = ops[1].history.steps[0]
  second.facets[0].text = '旧箱子上有一道新划痕，旁边的人动了一下。'
  second.links = [{ ref: 'character:zhou', role: '匿名人' }]
  ops[2].history.steps[0].facets[0].text = '周叔到了。'
  const baseline = fixture(t, { entities: people, settings: isolatedMain })
  const bare = await baseline.edit([sceneAt(1), advanceTo(1)])
  function job(f, r) {
    return prepareView(f.db, f.session, f.book, r.draft.split('@')[0], r.step)
  }
  assert.equal(JSON.parse(job(baseline, bare).input).referenceIndex.settingFields, 0)
  const f = fixture(t, {
    entities: people,
    settings: {
      ...single,
      views: [{ ...lan, references: [...refs, { ref: 'lore:law', field: '内容', from: 2 }] }]
    }
  })
  let r = await f.edit(ops)
  const one = job(f, r)
  assert.equal(JSON.parse(one.input).referenceIndex.settingFields, 0)
  r = await f.write(r.draft)
  const two = job(f, r)
  const context = two.input + JSON.stringify(two.lookup({ kind: 'setting' }))
  assert.match(context, /先默数三声/)
  assert.match(context, /钟响三声才开门/)
  assert.match(context, /铜角箱/)
  assert.doesNotMatch(context, /匿名人|周叔|白领巾|旧船票|抽屉暗格|固定挡板/)
  const partial = two.lookup({ kind: 'setting', query: '铜角箱 缺口' })
  assert.equal(partial.results.length, 1)
  assert.ok(partial.match)
  r = await f.write(r.draft)
  const three = job(f, r)
  assert.match(three.input, /系着白领巾/)
  assert.doesNotMatch(three.input, /旧船票|暗格|铜角箱/)
  const update = await f.edit(
    [{ op: 'entity.patch', ref: 'character:zhou', profile: { 公开形象: '已改名搬走' } }],
    r.draft
  )
  const expired = job(f, update)
  assert.doesNotMatch(
    expired.input + JSON.stringify(expired.lookup({ kind: 'setting' })),
    /已改名搬走|白领巾/
  )
})

test('manuscript lookup indexes eligible earlier paragraphs beyond the two excerpts, in reading order within a scene', async (t) => {
  const first = adapt(1)
  const fact = '青石上还留着旧船号'
  first[1].paragraphs.push('灯'.repeat(1299) + '𠮷' + fact)
  const ops = [...scenes(1, 5), advanceTo(5), ...first, ...adapt(2), ...adapt(3), ...adapt(5)]
  const f = fixture(t, { ops, settings: isolatedMain })
  const r = await f.edit([], undefined, { catchUp: true })
  const job = prepareView(f.db, f.session, f.book, r.draft.split('@')[0], r.step)
  const input = JSON.parse(job.input)
  assert.equal(input.earlier.length, 2)
  assert.ok(!job.input.includes(fact))
  assert.ok(input.referenceIndex.manuscript >= 8)
  const evidence = job.lookup({ kind: 'manuscript', query: fact })
  assert.equal(evidence.results[0].at, 1)
  assert.equal(evidence.results[0].part, 2)
  assert.equal(evidence.results[0].paragraph, 3)
  assert.ok(job.lookup({ kind: 'manuscript', query: '𠮷' }).results[0].text.endsWith('𠮷'))
  assert.deepEqual(job.lookup({ kind: 'manuscript', query: '折痕' }), { results: [] })
  assert.deepEqual(job.lookup({ kind: 'manuscript', query: '信封' }), { results: [] })
  const menu = await f.call('world_read', { draft: r.draft, mode: 'author', scene: { work: 'main' } })
  assert.equal(menu.total, 4)
  assert.ok(menu.units.every((u) => u.written))
  assert.doesNotMatch(JSON.stringify(menu), /青石上|她低头/)
  await assert.rejects(f.call('world_read', { draft: r.draft, scene: { work: 'main' }, actor: 'zhou' }))
})
function preview(f, r, section = 'script', args = {}, session = f.session) {
  return dispatch(f.db, {
    session,
    action: {
      op: 'draftPreview',
      book: f.book,
      base: 1,
      section,
      task: r.draft.split('@')[0],
      step: r.step,
      ...args
    }
  }).draft
}
test('script preview preserves chronology, returns only edited cards and resolves new names without profiles', async (t) => {
  const f = fixture(t, { ops: [sceneAt(1), sceneAt(2), sceneAt(3), advanceTo(3)] })
  const { attempt, ...update } = sceneAt(2)
  const { attempt: unused, ...b } = parallelAt(2)
  const operations = [
    {
      op: 'entity.put',
      item: { kind: 'character', id: 'new', name: '柜台学徒', profile: { 身份: '藏信者' } }
    },
    { ...update, title: '旧信封', sources: ['event:ev-2'] },
    { ...b, sources: ['event:ev-2'], history: { ...b.history, present: ['zhou', 'new'] } },
    { op: 'remove', type: 'beat', id: 'main-3' }
  ]
  const saved = await f.edit(operations)
  assert.ok(saved.draft, JSON.stringify(saved).slice(0, 250))
  const result = preview(f, saved)
  assert.equal(result.total, 3)
  assert.deepEqual(result.names, [{ kind: 'character', id: 'new', name: '柜台学徒' }])
  assert.equal(result.scenes[0], 'main-1')
  assert.deepEqual(
    result.scenes.slice(1).map((r) => [r.beat.title, r.at]),
    [
      ['旧信封', 2],
      ['誊下信封编号', 2]
    ]
  )
  assert.doesNotMatch(JSON.stringify(result), /藏信者|敲了两下|借故找零/)
  const original = f.db.head(f.book).project.beats
  assert.deepEqual(
    original.map((b) => b.title),
    ['听到敲击', '找到缺口', '借故找零']
  )
})
test('retiming a source moves its scene in the live reader without mutating canon', async (t) => {
  const f = fixture(t, { ops: [sceneAt(1), sceneAt(2), sceneAt(3), advanceTo(3)] })
  const action = f.db.head(f.book).project.actions.find((a) => a.id === 'ev-1')
  const saved = await f.edit([{ op: 'event.put', item: { ...action, at: 3 } }])
  const { scenes, total } = preview(f, saved)
  assert.equal(total, 1)
  assert.equal(preview(f, saved, 'timeline').counts.script, total)
  assert.deepEqual(
    scenes.map((row) => (typeof row === 'string' ? row : row.beat.id)),
    ['main-2', 'main-1', 'main-3']
  )
  assert.equal(scenes[1].at, 3)
  assert.equal(f.db.head(f.book).project.actions.find((a) => a.id === 'ev-1').at, 1)
})
test('a large live script pages between intact scenes and follows the same-tick act order', async (t) => {
  const f = fixture(t, { ops: [sceneAt(1), advanceTo(1)] })
  const { attempt, ...b } = sceneAt(2)
  const input = Array.from({ length: 9 }, (_, n) => ({
    ...b,
    id: 'added-' + n,
    sources: ['event:ev-1'],
    history: {
      ...b.history,
      order: 10 - n,
      steps: Array.from({ length: 7 }, (_, i) => ({
        id: 'step-' + i,
        kind: 'action',
        actor: 'lan',
        text: '添'.repeat(1100) + n
      }))
    }
  }))
  const r = await f.edit(input)
  assert.ok(r.draft, JSON.stringify(r).slice(0, 250))
  const first = preview(f, r)
  assert.ok(first.next && first.next < 10)
  assert.equal(first.scenes[0], 'main-1')
  const rest = preview(f, r, 'script', { offset: first.next })
  assert.equal(rest.next, undefined)
  const cards = first.scenes.slice(1).concat(rest.scenes)
  assert.deepEqual(
    cards.map((c) => c.beat.id),
    input.map((b) => b.id).reverse()
  )
  assert.ok(
    cards.every((c) => c.beat.history.steps.length === 7 && c.beat.history.steps[6].text.length === 1101)
  )
})
test('author preview follows immutable saves, with a strict live session, base, volume and proposal boundary', async (t) => {
  const f = fixture(t, { settings: multiple })
  const { db, book, edit, session, write, call } = f
  db.bind('observer', book)
  const state = (s) => dispatch(db, { session: s, action: { op: 'state' } })
  const start = state(session)
  assert.equal(start.liveDraft, undefined)
  const one = await edit([sceneAt(1), advanceTo(1)])
  assert.equal(one.status, 'blocked')
  assert.notEqual(start.stamp, state(session).stamp)
  assert.equal(state(session).liveDraft.step, 1)
  assert.equal(state('observer').liveDraft, undefined)
  assert.equal(preview(f, one, 'script', {}, 'observer'), null)
  assert.throws(() => preview(f, one, 'script', { base: 0 }), /版本/)
  assert.throws(() => preview(f, one, 'script', { project: true }))
  const script = preview(f, one)
  assert.equal(script.total, 1)
  assert.equal(script.scenes.length, 1)
  const scene = script.scenes[0]
  assert.equal(scene.beat.id, 'main-1')
  assert.equal(scene.at, 1)
  assert.equal(scene.info.state, '结构齐备')
  const [action, reply] = scene.beat.history.steps
  assert.match(action.text, /敲了两下/)
  assert.equal(action.facets[0].viewer, 'lan')
  assert.equal(action.facets[0].via, 'sight')
  assert.equal(reply.facets[0].viewer, 'zhou')
  assert.equal(reply.facets[0].via, 'touch')
  assert.match(reply.facets[1].text, /旁白专属/)
  assert.doesNotMatch(JSON.stringify(script), /"project"|"operations"|"instructions"|"profile"|"payload"/)
  const timeline = preview(f, one, 'timeline')
  assert.deepEqual(timeline.counts, { script: 1, manuscript: 0, timeline: 1, settings: 0 })
  assert.match(timeline.item.text, /原信/)
  const two = await write(one.draft)
  assert.equal(preview(f, one), null)
  const citations = preview(f, two).scenes[0].uses
  assert.ok(citations.some((u) => u.w.id === 'main' && u.step === 'observe' && u.e.link.quote))
  assert.doesNotMatch(JSON.stringify(citations), /"blocks"|"units"|"instructions"|"profile"|"picks"/)
  const primary = preview(f, two, 'manuscript')
  assert.match(primary.item.text, /敲了两下/)
  assert.equal(primary.item.research.searches, 0)
  assert.equal(primary.item.research.settings, 0)
  const three = await write(two.draft)
  const all = preview(f, three, 'manuscript')
  assert.deepEqual(
    all.volumes.map((v) => v.count),
    [1, 1]
  )
  assert.match(all.item.text, /膝盖/)
  const pinned = preview(f, three, 'manuscript', { key: primary.item.key })
  assert.equal(pinned.item.text, primary.item.text)
  assert.equal(preview(f, three, 'manuscript', { work: 'main' }).total, 1)
  assert.doesNotMatch(JSON.stringify(pinned), /child|proof|selection|scope|activeViews|膝盖/)
  const sent = await call('world_submit', await checked(call, three.draft))
  assert.equal(sent.status, 'pending')
  assert.equal(state(session).liveDraft.proposal, sent.request)
  assert.equal(preview(f, three, 'manuscript').total, 2)
  assert.equal(db.head(book).project.passages.length, 0)
  db.decide(sent.request, false)
  assert.equal(preview(f, three), null)
  assert.equal(state(session).liveDraft, undefined)
  const next = await edit([sceneAt(1), advanceTo(1)])
  const newStep = await write((await write(next.draft)).draft)
  const pending = await call('world_submit', await checked(call, newStep.draft))
  db.decide(pending.request, true)
  assert.throws(() => preview(f, newStep), /版本/)
  assert.equal(state(session).liveDraft, undefined)
  assert.equal(db.head(book).through, 1)
})
test('preview lets the author compare changed fields and page through long prose without splitting Unicode', async (t) => {
  const f = fixture(t, { ops: [sceneAt(1), advanceTo(1), ...adapt(1)] })
  const p = f.db.head(f.book).project.passages.at(-1)
  const long = '潮'.repeat(5999) + '𠮷' + '尾声'
  const r = await f.edit([
    { op: 'entity.patch', ref: 'character:pei', profile: { 身份: '画家' } },
    { op: 'passage.write', id: p.id, event: p.event, text: long }
  ])
  const settings = preview(f, r, 'settings')
  assert.match(settings.item.text, /画家/)
  assert.match(preview(f, r, 'settings', { key: settings.item.key, prior: true }).item.text, /旅客/)
  const page = preview(f, r, 'manuscript')
  assert.equal(page.total, 1)
  assert.ok(page.item.next)
  const tail = preview(f, r, 'manuscript', { key: page.item.key, offset: page.item.next })
  assert.ok((page.item.text + tail.item.text).endsWith(long))
  assert.match(preview(f, r, 'manuscript', { key: page.item.key, prior: true }).item.text, /她低头站了/)
  assert.equal(f.db.head(f.book).project.passages.at(-1).text, p.text)
})
