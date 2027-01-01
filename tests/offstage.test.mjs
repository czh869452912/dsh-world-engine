import assert from 'node:assert/strict'
import test from 'node:test'
import { blank } from '../dist/project/model.js'
import { authorTools } from './world-tools-fixture.mjs'
import { adapt, advanceTo, cast, sceneAt } from '../scripts/fixture-progression.mjs'

function station(extra = {}) {
  return {
    ...blank('渡口'),
    entities: structuredClone(cast),
    domains: { 窗口: ['开放', '留件'], 信件: ['柜内', '已交'], 票: ['有', '无'] },
    actions: [{ id: 'open', at: 0, sets: { 窗口: '开放', 信件: '柜内' } }],
    ...extra
  }
}

const goal = {
  id: 'hold',
  actor: 'pei',
  at: 1,
  until: 3,
  trigger: { via: '柜台传话' },
  target: { 窗口: '留件' }
}
const rule = {
  id: 'hold-letter',
  actor: 'pei',
  needs: {},
  sets: { 窗口: '留件' },
  fragment: { track: 'hidden', title: '柜台私事', detail: '担心他人冒领' }
}
function plot(delay = 1) {
  const first = sceneAt(1)
  first.attempt.messages = [{ to: 'pei', via: '柜台传话', delay, believes: { 票: '有' } }]
  const last = sceneAt(3)
  last.attempt.needs = { 窗口: '开放' }
  last.attempt.sets = { 信件: '已交' }
  return [first, last, advanceTo(3)]
}

test('offstage help points to a read without inspecting the book, advancing or dispatching', async (t) => {
  const a = authorTools(t, station({ goals: [goal], rules: [rule] }))
  const [help] = await a.read({ capabilities: ['offstage', 'history'] })
  assert.deepEqual(help.read, { offstage: true })
  assert.doesNotMatch(JSON.stringify(help), /柜台私事|担心他人|裴宁|pei|hold-letter/)
  const page = await a.read(help.read)
  assert.equal(page.to, 0)
  assert.equal(a.db.head(a.book).through, 0)
  assert.deepEqual((await a.read()).drafts, [])
  await assert.rejects(a.read({ refs: ['character:lan'], at: 1 }), /推演范围/)
  await assert.rejects(a.read({ related: ['character:lan'], include: ['event'] }), /需要指定 refs/)
})

test('a new limited chapter naming a visitor points back to the line, without granting an identity', async (t) => {
  const a = authorTools(t, station())
  a.db.setWritingMode('author', 'story')
  const [first, last, advance] = plot()
  const [plan, write] = adapt(3)
  write.paragraphs[1] = '林岚想，打电话的是裴宁。'
  const absent = await a.edit([first, last, advance, plan, write])
  assert.equal(absent.offstage.nameReview.row, 2)
  last.history.present = [...last.history.present, 'pei']
  write.paragraphs[1] = '裴宁提起箱子。'
  const r = await a.edit([first, last, advance, plan, write])
  assert.equal(r.status, 'validated')
  assert.equal(r.offstage.nameReview.unit, plan.unit)
  assert.equal(r.offstage.nameReview.row, 2)
  assert.doesNotMatch(JSON.stringify(r.offstage), /裴宁|pei|柜台传话|箱子/)
  const note = (await a.read(r.offstage.read)).rows.find((e) => e.kind === 'name')
  assert.deepEqual(note, { kind: 'name', state: 'review', actor: 'pei', unit: plan.unit, row: 2, at: 3 })
  const packet = await a.read({ draft: r.draft, scene: { unit: plan.unit } })
  assert.doesNotMatch(JSON.stringify(packet), /裴宁|pei|柜台传话|箱子|nameReview/)
  write.paragraphs[1] = '那女人提起箱子。'
  const fixed = await a.edit([write], { draft: r.draft })
  assert.equal(fixed.offstage.nameReview, undefined)
  assert.equal(
    (await a.read(fixed.offstage.read)).rows.some((e) => e.kind === 'name'),
    false
  )
  const sight = last.history.steps[0].facets[0]
  sight.text = '她看见裴宁提起箱子。'
  write.paragraphs[0] = write.uses[0].quote = sight.text
  const named = await a.edit([first, last, advance, plan, write])
  assert.equal(named.offstage.nameReview, undefined)
  write.paragraphs.unshift('裴宁站在门口。')
  write.uses[0].row = 2
  const late = await a.edit([first, last, advance, plan, write])
  assert.equal(late.offstage.nameReview.row, 1)
  assert.equal(a.db.head(a.book).through, 0)
})

test('a new name appearing only in a previously anonymous visitor’s action is worth a second look', async (t) => {
  const a = authorTools(t, station())
  a.db.setWritingMode('author', 'story')
  const [first, last, advance] = plot()
  const middle = sceneAt(2)
  const visit = (scene, text) => {
    scene.history.present = [...new Set([...scene.history.present, 'pei'])]
    const step = scene.history.steps[0]
    step.actor = 'pei'
    step.text = step.facets[0].text = text
    const [plan, write] = adapt(scene.history.order)
    write.paragraphs[0] = write.uses[0].quote = text
    return [plan, write]
  }
  const previous = visit(middle, '那人支起胳膊肘，探身朝里喊。')
  const current = visit(last, '裴宁把藤箱提起来。')
  const open = await a.edit([first, middle, advanceTo(2), ...previous])
  const r = await a.edit([last, advance, ...current], { draft: open.draft })
  assert.equal(r.status, 'validated')
  assert.equal(r.offstage.nameReview.count, 1)
  assert.doesNotMatch(JSON.stringify(r.offstage), /裴宁|pei|柜台传话|藤箱/)
  const row = (await a.read(r.offstage.read)).rows.find((e) => e.kind === 'name')
  assert.equal(row.unit, current[0].unit)
  assert.match(row.reason, /先前.*视觉/)
  const recognized = visit(middle, '她认出裴宁的侧脸。')
  const named = await a.edit([first, middle, last, advance, ...recognized, ...current])
  assert.equal(named.offstage.nameReview, undefined)
  const old = visit(middle, '那人支起胳膊肘。')
  last.history.steps[0].facets[0].via = 'hearing'
  const given = visit(last, '她听见那人自报姓名叫裴宁。')
  const heard = await a.edit([first, middle, last, advance, ...old, ...given])
  assert.equal(heard.offstage.nameReview, undefined)
  assert.equal(a.db.head(a.book).through, 0)
})

const note = '请拦一下取信的人。'
function echoFixture(t, delay) {
  const p = station()
  const send = (to, delay) => ({ to, via: '传话', delay, memory: { note }, believes: { 票: '有' } })
  p.actions.push({
    id: 'back',
    at: 1,
    fragment: { title: '转接', detail: '密封的口信', track: 'hidden' },
    messages: Array.from({ length: 13 }, (_, i) => send('客' + i, 1))
  })
  if (delay !== undefined)
    p.actions.push({
      id: 'forward',
      at: 1,
      fragment: { title: '补发', detail: '转达', track: '正文' },
      messages: [send('zhou', delay), send('lan', delay)]
    })
  const a = authorTools(t, p)
  a.db.setWritingMode('author', 'story')
  const scene = sceneAt(2)
  scene.history.silent = false
  scene.history.steps.push({
    id: 'echo',
    kind: 'dialogue',
    actor: 'zhou',
    text: note,
    facets: [{ id: 'voice', viewer: 'lan', via: 'hearing', text: note, verbatim: true }]
  })
  const [plan, write] = adapt(2)
  write.paragraphs[1] = '有人朝里面喊：「' + note.slice(0, -1) + '，他还没走远！」'
  return { a, scene, plan, write }
}

test('a third party echoing a private note is located in both dialogue and prose without copying the note', async (t) => {
  const { a, scene, plan, write } = echoFixture(t)
  const script = await a.edit([scene, advanceTo(2)])
  assert.equal(script.offstage.messageReview.count, 1)
  assert.equal(script.offstage.messageReview.step, 'echo')
  const r = await a.edit([plan, write], { draft: script.draft })
  assert.equal(r.status, 'validated')
  assert.match(r.next, /messageReview/)
  assert.equal(r.offstage.messageReview.count, 2)
  assert.equal(r.offstage.messageReview.row, 2)
  const { readLine, readManuscript } = r.offstage.messageReview
  const line = await a.read(readLine)
  assert.equal(line.step.text, note)
  assert.ok(line.version)
  const page = await a.read(readManuscript)
  assert.equal(page.blocks[0].text, write.paragraphs[1])
  assert.equal(page.blocks.length, 1)
  assert.doesNotMatch(JSON.stringify(r.offstage), /请拦一下|密封的口信|客12/)
  const rows = (await a.read({ ...r.offstage.read, limit: 50 })).rows.filter((e) => e.kind === 'message')
  assert.deepEqual(rows, [
    { kind: 'message', state: 'review', at: 2, beat: 'main-2', step: 'echo' },
    { kind: 'message', state: 'review', at: 2, unit: 'old-2', row: 2 }
  ])
  const packet = await a.read({ draft: r.draft, scene: { unit: plan.unit } })
  assert.doesNotMatch(JSON.stringify(packet), /请拦一下|messageReview|密封的口信/)
  write.paragraphs[1] = '周叔把信压进了柜底。'
  const revision = await a.edit([write], { draft: r.draft })
  assert.equal(revision.offstage.messageReview.count, 1)
  assert.equal(revision.offstage.messageReview.readManuscript, undefined)
  assert.equal(revision.offstage.messageReview.readLine.draft, revision.draft)
  assert.equal(revision.offstage.messageReview.step, 'echo')
  const repaired = await a.edit([sceneAt(2), advanceTo(2), plan, write])
  assert.equal(repaired.offstage.messageReview, undefined)
  assert.equal(a.db.head(a.book).through, 0)
})

test('an independent delivery to the viewpoint and speaker counts only once it arrives', async (t) => {
  for (const delay of [1, 2]) {
    const { a, scene, plan, write } = echoFixture(t, delay)
    const r = await a.edit([scene, advanceTo(2), plan, write])
    assert.equal(r.offstage.messageReview?.count ?? 0, delay === 1 ? 0 : 2)
    assert.equal(a.db.head(a.book).through, 0)
  }
})

test('the author sees the actual collision in a regular continuation without asking for a side scene', async (t) => {
  const a = authorTools(t, station({ goals: [goal], rules: [rule] }))
  a.db.setWritingMode('author', 'story')
  const r = await a.edit(plot())
  assert.equal(r.offstage.autonomous, 1)
  assert.equal(r.offstage.affected, 1)
  assert.deepEqual(r.offstage.main, [{ at: 3, event: 'ev-3', status: 'failed' }])
  assert.doesNotMatch(JSON.stringify(r.offstage), /柜台私事|担心他人|pei|hold-letter/)
  const page = await a.read(r.offstage.read)
  assert.deepEqual(page, await a.read(r.offstage.read))
  const action = page.rows.find((row) => row.kind === 'action')
  assert.equal(action.at, 2)
  assert.equal(action.thread, 'hidden')
  assert.deepEqual(action.usedBy, ['ev-3'])
  assert.equal(page.rows.find((row) => row.kind === 'mail').state, 'answered')
  assert.equal(page.rows.find((row) => row.kind === 'thread').state, 'configured')
  assert.equal(a.db.currentRevision(a.book), 1)
  const revised = await a.edit([{ op: 'goal.put', item: { ...goal, paused: true } }], { draft: r.draft })
  assert.equal(revised.offstage.affected, 0)
  assert.equal(revised.offstage.open, 1)
  await assert.rejects(a.read(r.offstage.read), /最新/)
  assert.deepEqual((await a.read({ draft: revised.draft })).offstage, revised.offstage)
})

test('first belief, old delayed mail and boundary mail survive paging and summaries', async (t) => {
  const p = station()
  p.horizon = 1
  p.actions.push({
    id: 'post',
    at: 1,
    messages: Array.from({ length: 12 }, (_, i) => ({
      to: '客' + i,
      via: '转告',
      delay: i % 2,
      believes: { 票: '有' }
    }))
  })
  const a = authorTools(t, p)
  const step = await a.edit([advanceTo(2)])
  assert.equal(step.offstage.open, 12)
  let read = { draft: step.draft, offstage: true, limit: 3 }
  const rows = []
  while (read) {
    const page = await a.read(read)
    assert.ok(page.rows.length <= 3)
    rows.push(...page.rows)
    read = page.nextRead
  }
  const mail = rows.filter((r) => r.kind === 'mail')
  assert.equal(mail.length, 12)
  assert.ok(mail.every((r) => r.at === 2 && r.source === 'post'))
  assert.equal(new Set(mail.map((r) => r.index)).size, 12)
  assert.equal(mail.filter((r) => r.delivered === 1).length, 6)
  for (const mixed of [{ actor: 'pei' }, { request: 'invalid' }, { at: 2 }, { script: true }, { base: 99 }])
    await assert.rejects(a.read({ offstage: true, ...mixed }))
  await assert.rejects(a.read({ offstage: false }))
})

test('no new creative action on settings alone, and missing conditions are explicit in author inspection', async (t) => {
  const a = authorTools(t, station())
  const base = await a.read({ offstage: true })
  assert.ok(base.rows.some((r) => r.kind === 'thread' && r.state === 'outline'))
  assert.ok(base.rows.some((r) => r.actor === 'pei' && r.state === 'description'))
  const first = await a.edit([{ op: 'rule.put', item: rule }])
  assert.equal(first.offstage, undefined)
  const check = await a.read({ draft: first.draft, offstage: true })
  assert.ok(check.rows.some((r) => r.actor === 'pei' && r.state === 'missingGoal'))
  const b = authorTools(t, station({ goals: [goal] }))
  const r = await b.edit(plot())
  const page = await b.read(r.offstage.read)
  assert.ok(page.rows.some((g) => g.goal === 'hold' && g.state === 'missingRule'))
  assert.equal(r.offstage.autonomous, 0)
})

test('a full interval reports both closures even when the endpoint is open again', async (t) => {
  const a = authorTools(t, station())
  const routines = ['留件', '开放'].map((state, i) => ({
    op: 'routine.put',
    item: { id: state, at: 2 + 2 * i, every: 6, end: 10, sets: { 窗口: state } }
  }))
  const end = plot()[1]
  const r = await a.edit([...routines, end, advanceTo(10)])
  assert.equal(r.offstage.routines, 4)
  assert.equal(r.offstage.affected, 1)
  const page = await a.read(r.offstage.read)
  assert.deepEqual(
    page.rows.filter((e) => e.kind === 'routine').map((e) => e.at),
    [2, 4, 8, 10]
  )
  assert.equal(r.offstage.main[0].status, 'failed')
})

test('old decisions count only their new use, and zero-delay mail waits for another tick', async (t) => {
  const [first, last] = plot(0)
  const prior = station({ goals: [goal], rules: [rule] })
  const a = authorTools(t, prior)
  const initial = await a.edit([first, advanceTo(1)])
  assert.equal(initial.offstage.deliveries, 0)
  const firstPage = await a.read(initial.offstage.read)
  assert.equal(firstPage.rows.find((r) => r.kind === 'mail').state, 'nextRound')
  const second = await a.edit([advanceTo(2)], { draft: initial.draft })
  assert.equal(second.offstage.deliveries, 1)
  assert.equal(second.offstage.autonomous, 1)
  const draft = JSON.parse(a.db.task(a.book, ...second.draft.split('@')).payload)
  const b = authorTools(t, draft.project)
  const r = await b.edit([last, advanceTo(3)])
  assert.equal(r.offstage.deliveries, 1)
  assert.equal(r.offstage.open, 0)
  assert.equal(r.offstage.actions, 0)
  assert.equal(r.offstage.affected, 1)
  const page = await b.read(r.offstage.read)
  const priorUse = page.rows.find((x) => x.kind === 'impact')
  assert.deepEqual(
    page.rows.filter((x) => x.kind === 'mail').map((x) => x.state),
    ['feedback']
  )
  assert.equal(priorUse.at, 2)
  assert.deepEqual(priorUse.usedBy, ['ev-3'])
})

test('a paused goal, a future scene or a named outline alone does not make a rule self-starting', async (t) => {
  const a = authorTools(t, station({ goals: [{ ...goal, paused: true }], rules: [rule] }))
  const read = await a.read({ offstage: true })
  assert.equal(read.rows.find((r) => r.kind === 'goal').state, 'paused')
  assert.equal(read.rows.find((r) => r.kind === 'thread').state, 'outline')
  const p = station({ rules: [rule] })
  p.actions.push({ id: 'later', at: 4, actor: 'pei' })
  const b = authorTools(t, p)
  assert.ok((await b.read({ offstage: true })).rows.some((r) => r.state === 'missingGoal'))
})

test('the latest consequences stay visible and every use of a single earlier action can be paged', async (t) => {
  const p = station({ goals: [goal], rules: [rule] })
  for (let at = 3; at <= 14; at++) {
    p.actions.push({
      id: 'try-' + at,
      actor: 'lan',
      at,
      needs: { 窗口: '开放' },
      fragment: { title: '取件', detail: '出示票据', track: '正文' }
    })
  }
  const a = authorTools(t, p)
  const r = await a.edit([plot()[0], advanceTo(14)])
  assert.equal(r.offstage.actions, 1)
  assert.equal(r.offstage.affected, 12)
  assert.equal(r.offstage.moreMain, 9)
  assert.deepEqual(
    r.offstage.main.map((e) => e.at),
    [14, 13, 12]
  )
  let read = { ...r.offstage.read, limit: 2 }
  const all = []
  while (read) {
    const page = await a.read(read)
    all.push(...page.rows.flatMap((row) => row.usedBy ?? []))
    read = page.nextRead
  }
  assert.deepEqual(
    all,
    Array.from({ length: 12 }, (_, i) => 'try-' + (i + 3))
  )
})
