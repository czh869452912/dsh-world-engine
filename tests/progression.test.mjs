import test from 'node:test'
import assert from 'node:assert/strict'
import { Library } from '../dist/project/store.js'
import { blank } from '../dist/project/model.js'
import { applyBatch } from '../dist/application/operations.js'
import { candidate, review } from '../dist/application/tasks.js'
import { registerCompact } from '../dist/dsh/compact.js'
import { prepareView } from '../dist/application/viewWriter.js'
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
import { writingRequest } from '../src/client/continuation.js'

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
  const ctx = {
    tools: { register: (tool) => tools.set(tool.name, tool) },
    on: (key, fn) => (listeners[key] = fn),
    llm: {
      async prepareCall(config) {
        return {
          config,
          async *stream(req) {
            requests.push(req)
            const response = await model?.(req, requests.length)
            if (response && typeof response === 'object') {
              yield {
                type: 'block-end',
                index: 0,
                block: {
                  type: 'tool-call',
                  name: 'world_lookup',
                  id: 'q' + requests.length,
                  arguments: '{}',
                  ...response
                }
              }
              yield { type: 'finish', reason: { kind: 'tool-calls' } }
            } else {
              yield {
                type: 'text-delta',
                index: 0,
                text: response ?? visibleOnly(JSON.parse(req.messages[0].content[0].text))
              }
              yield { type: 'finish', reason: { kind: 'stop' } }
            }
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
    assert.equal(req.purpose, 'world-viewpoint')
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
    assert.ok(requests.length >= 1 && requests.length <= 7)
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
  const page = job.lookup({ kind: 'scene' })
  assert.ok(page.nextOffset)
  assert.ok(job.lookup({ kind: 'scene', offset: page.nextOffset }).results[0].pick > page.results.at(-1).pick)
  assert.deepEqual(job.lookup({ kind: 'scene', query: '膝盖' }).results, [])
  assert.deepEqual(job.lookup({ kind: 'scene', query: '木纹' }).results, [])
  assert.equal(job.lookup({ kind: 'scene', query: '第39处' }).results[0].pick, 40)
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
