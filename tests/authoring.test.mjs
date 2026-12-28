import { checked } from './preflight-fixture.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Library } from '../dist/project/store.js'
import { binding } from '../dist/dsh/binding.js'
import { dispatch } from '../dist/dsh/remote.js'
import { registerCompact } from '../dist/dsh/compact.js'
import { sessionContext, historyExample } from '../dist/dsh/authoring.js'
import { applyBatch } from '../dist/application/operations.js'
import { blank } from '../dist/project/schema.js'
import { storyTracks, threadLedger } from '../dist/project/threads.js'
import { storylines } from '../dist/plugins/storylines.js'

function fixture(t, project) {
  const db = new Library(':memory:')
  t.after(() => db.close())
  const tools = new Map()
  registerCompact(
    { tools: { register: (tool) => tools.set(tool.name, tool) } },
    db,
    (exec) => binding(db, exec.agent.session.id),
    true
  )
  if (project) db.createBound('author', project)
  const book = () => db.bound('author')
  const invoke = async (name, args = {}, callId = name) =>
    JSON.parse(await tools.get(name).execute(args, { name, agent: { session: { id: 'author' } }, callId }))
  const run = (action, session = 'author') => dispatch(db, { session, action: { book: book(), ...action } })
  const read = (args) => invoke('world_read', args)
  const edit = (changes, args) => invoke('world_edit', { ...args, changes })
  const submit = async (draft, call) => {
    const r = await read({ draft })
    return invoke('world_submit', r.preflight ? await checked(invoke, draft) : { draft }, call)
  }
  const accept = (request, call) => run({ op: 'decide', approve: true, request, call })
  return { db, book, run, read, edit, submit, accept, tools }
}

const person = { op: 'entity.put', kind: 'character', id: 'lin', name: '林岚', profile: { 身份: '引水员' } }
const patch = { op: 'entity.patch', ref: 'character:lin', profile: { 身份: '船长' } }
const beat = {
  op: 'beat.put',
  id: 'gate',
  title: '通关',
  threads: ['正文'],
  story: '林岚签下一张无法兑现的欠条。',
  intent: '赶上最后一班船',
  choice: '签下欠条换取船票',
  stakes: '失去回程资格',
  attempt: { id: 'pass', actor: 'lin', at: 1 }
}
const plan = {
  op: 'work.plan',
  unit: 'ferry',
  beats: ['gate'],
  show: ['她在窗口签名'],
  goal: '表现犹豫',
  stop: '收起船票'
}
const write = { op: 'work.write', unit: 'ferry', paragraphs: ['她落了笔。'] }

test('agent accepts command lookups, short records and draft paging without guessing a patch target', async (t) => {
  const { read, edit, db, book } = fixture(t)
  const list = await read({ capabilities: [] })
  assert.ok(list.find((d) => d.id === 'script').active)
  assert.ok(!list.flatMap((d) => d.commands).some((op) => ['chapter.append', 'thread.step'].includes(op)))
  const ops = await read({ capabilities: ['entity.put', 'entity.patch', 'relation.put', 'rule.put'] })
  assert.equal(ops.flatMap((d) => d.operations).length, 4)
  assert.match(JSON.stringify(await read({ capabilities: ['chapter.append'] })), /beat.put/)
  await assert.rejects(
    edit([person, { op: 'entity.patch', item: { op: 'entity.patch', name: '林岚' } }]),
    /ref.*world_query/
  )
  assert.equal(book(), undefined)
  const first = await edit(
    [
      person,
      { op: 'entity.put', item: { kind: 'location', id: 'pier', name: '渡口', profile: { 方位: '城南' } } },
      { op: 'relation.put', id: 'base', from: 'character:lin', to: 'location:pier', label: '驻守' }
    ],
    { objective: '记录渡口' }
  )
  assert.equal(first.status, 'validated')
  assert.ok(first.changes.incomplete.find((r) => r.ref === 'character:lin').fields.includes('性别'))
  const saved = await read({ draft: first.draft })
  assert.deepEqual(saved.changes.entities, ['character:lin', 'location:pier'])
  assert.equal((await read({ draft: first.draft, limit: 1, offset: 0 })).results.length, 1)
  await assert.rejects(edit([person], { draft: first.draft }), /entity.patch/)
  await assert.rejects(edit([patch], { draft: first.draft, checks: [] }), /验收条件不可更换/)
  const second = await edit([{ op: 'entity.patch', item: patch }], {
    draft: first.draft,
    objective: '只改身份'
  })
  assert.equal(second.objective, first.objective)
  assert.equal(second.step, 2)
  assert.equal(db.head(book()), null)
})

test('card returns and unlocks exactly its own step, resubmits the same draft and leaves mode reminders stable', async (t) => {
  const { read, edit, submit, accept, run, db, book } = fixture(t)
  const context = () => sessionContext(db, 'author')
  const before = context()
  assert.match(before, /当前创作倾向「通用」/)
  const first = await edit([person])
  assert.equal(context(), before)
  const { request } = await submit(first.draft, 'card1')
  const card = run({ op: 'card', call: 'card1' })
  assert.equal(context(), before)
  const { task, step } = card.revision
  const revise = { task, step }
  const action = { op: 'decide', request, call: 'card1', approve: false, revise, note: '升为船长' }
  await assert.rejects(edit([patch], { draft: first.draft }), /退回并修订/)
  assert.throws(() => run({ ...action, call: 'another' }), /送审记录/)
  assert.throws(() => run({ ...action, revise: { task, step: step + 1 } }), /状态或基线/)
  assert.throws(() => run({ ...action, approve: true }), /状态或基线/)
  assert.equal(db.read(request).status, 'pending')
  assert.equal(run(action).status, 'rejected')
  assert.throws(() => run(action), /状态或基线/)
  assert.equal(context(), before)
  const returned = await read({ draft: first.draft, line: book(), base: 0 })
  assert.equal(returned.feedback, '升为船长')
  assert.match(returned.next, /已解锁/)
  const second = await edit([patch], { draft: first.draft })
  assert.equal(second.draft, task + '@2')
  assert.equal(run({ op: 'card', call: 'card1' }).revision, undefined)
  const resubmitted = await submit(second.draft, 'card2')
  assert.notEqual(resubmitted.request, request)
  assert.equal(context(), before)
  assert.equal(accept(resubmitted.request, 'card2').status, 'accepted')
  assert.equal(db.head(book()).project.entities[0].profile.身份, '船长')
  assert.equal(db.read(request).project.entities[0].profile.身份, '引水员')
  assert.equal(context(), before)
  dispatch(db, { session: 'author', action: { op: 'writingMode', mode: 'story' } })
  assert.match(context(), /当前创作倾向「故事推进」/)
  assert.notEqual(before, context())
})

test('a locked deadline blocks submission until the same draft is repaired and only the author adopts it', async (t) => {
  const handover = { id: 'hand', actor: '青禾', at: 20, sets: { 持有: '听证官' } }
  const deadline = {
    id: 'receipt',
    title: '封港前交付原件',
    strength: 'locked',
    condition: { kind: 'event', event: 'hand', before: 20 }
  }
  const { db, book, read, edit, submit, accept } = fixture(t, {
    ...blank('听证'),
    horizon: 18,
    domains: { 持有: ['听证官', '青禾'] },
    actions: [handover],
    storyAnchors: [deadline]
  })
  const blocked = await edit([{ op: 'advance', to: 20 }], { objective: '封港前交付原件' })
  assert.equal(blocked.status, 'blocked')
  const [issue] = blocked.validation.anchors
  assert.equal(issue.id, deadline.id)
  assert.equal(issue.state, 'violated')
  assert.equal(issue.blocked, true)
  assert.equal(issue.end, 19)
  const refused = await submit(blocked.draft, 'late')
  assert.equal(refused.status, 'blocked')
  assert.equal(refused.request, null)

  const fixed = await edit([{ op: 'event.put', item: { ...handover, at: issue.end } }], {
    draft: blocked.draft
  })
  assert.equal(fixed.status, 'validated')
  assert.equal((await read({ draft: blocked.draft })).latestDraft, fixed.draft)
  await assert.rejects(submit(blocked.draft, 'superseded'), /最新任务步骤/)
  const [proof] = fixed.validation.anchors
  assert.equal(proof.state, 'met')
  assert.equal(proof.evidence, handover.id)
  assert.equal(proof.when, 19)
  const pending = await submit(fixed.draft, 'on-time')
  assert.equal(pending.status, 'pending')
  assert.equal(db.head(book()).through, 18)
  assert.equal(db.head(book()).project.actions[0].at, 20)
  accept(pending.request, 'on-time')
  const head = db.head(book())
  assert.equal(head.events.find((event) => event.id === handover.id).at, 19)
  assert.equal(head.project.storyAnchors[0].condition.before, 20)
})

test('revision target survives the recent task limit, and a stale card cannot unlock a different version', async (t) => {
  const { db, book, edit, submit, run, accept } = fixture(t, blank('渡口'))
  const first = await edit([person])
  const pending = await submit(first.draft, 'first')
  for (let i = 0; i < 21; i++) await edit([{ ...person, id: 'crew' + i }])
  const card = run({ op: 'card', call: 'first' })
  assert.equal(card.revision.task + '@1', first.draft)
  db.bind('other', book())
  assert.equal(run({ op: 'card', call: 'first' }, 'other').unavailable, true)
  const action = {
    op: 'decide',
    request: pending.request,
    call: 'first',
    approve: false,
    revise: { task: card.revision.task, step: 1 }
  }
  assert.throws(() => run(action, 'other'), /送审记录/)
  const other = await submit((await edit([person])).draft, 'new')
  accept(other.request, 'new')
  assert.equal(run({ op: 'card', call: 'first' }).revision, undefined)
  assert.throws(() => run(action), /状态或基线/)
  assert.throws(() => accept(pending.request, 'first'))
  assert.equal(db.head(book()).request, other.request)
})

test('explicit story events, prose and adaptations cannot bypass their script in the default DSH author tools', async (t) => {
  const { db, book, edit, run } = fixture(t)
  for (const op of [
    { op: 'chapter.append', id: 'c', at: 1, paragraphs: ['天亮了。'] },
    { op: 'passage.write', id: 'c', text: '天亮了。' },
    { op: 'thread.step', id: 'x', thread: '雾', at: 1, title: '跟踪', detail: '藏在雾中。' },
    {
      op: 'event.put',
      item: { id: 'x', at: 1, actor: 'lin', fragment: { track: '正文', title: '过关', detail: '船开了。' } }
    },
    write,
    plan
  ])
    await assert.rejects(edit([person, op]), /剧本|beat.put|编排|beat:gate/)
  assert.equal(book(), undefined)
  db.createBound('author', blank('渡口'))
  const old = applyBatch(
    db.head(book()).project,
    [{ op: 'chapter.append', id: 'c', at: 1, paragraphs: ['天亮了。'] }],
    'x'
  )
  assert.throws(
    () => run({ op: 'propose', request: 'manual', base: 1, project: old.project, label: '手动起笔' }),
    /剧本场次/
  )
})

test('script history precedes works, including simultaneous threads, planned actions and isolated character views', async (t) => {
  const { db, book, edit, read, submit, accept, run } = fixture(t)
  const { story, ...node } = beat
  const first = await edit(
    [
      person,
      { op: 'entity.put', kind: 'thread', id: 'ink', name: '暗印' },
      { op: 'entity.put', kind: 'thread', id: 'watch', name: '夜巡' },
      {
        ...beat,
        id: 'later',
        threads: ['ink', 'watch'],
        title: '查验',
        attempt: { id: 'inspect', at: 3, actor: 'lin' }
      },
      {
        ...node,
        threads: ['正文', 'ink', 'watch'],
        history: {
          format: 1,
          kind: 'scene',
          act: 'ferry',
          heading: '内景 · 候船厅 · 夜',
          present: ['lin'],
          silent: true,
          start: '欠条上空着一行。',
          steps: [
            {
              id: 'write',
              kind: 'action',
              actor: 'lin',
              text: '林岚在欠条上签名。',
              facets: [{ id: 'pen', viewer: 'lin', via: 'sight', text: '她在窗口签名' }]
            },
            { id: 'tear', kind: 'sound', text: '纸张撕开。' }
          ],
          end: '她手里只剩票根。'
        }
      },
      {
        ...node,
        id: 'signal',
        history: { format: 1, kind: 'note', text: '巡逻队敲门。' },
        title: '暗号',
        threads: ['watch'],
        attempt: { id: 'knock', at: 2, actor: 'lin' }
      },
      { op: 'advance', to: 2 }
    ],
    { objective: '写剧本' }
  )
  assert.equal(first.status, 'validated')
  const { draft } = first
  const timeline = await read({ script: true, draft })
  assert.deepEqual(
    timeline.beats.map((r) => r.ref),
    ['beat:gate', 'beat:signal', 'beat:later']
  )
  assert.equal(timeline.beats.at(-1).state, '待决')
  assert.equal((await read({ script: true, thread: '正文', draft })).total, 1)
  const { threads } = await read({ threads: true, draft })
  assert.equal(threads.filter((r) => r.beats.includes('beat:gate')).length, 3)
  for (const row of threads) assert.equal((await read({ ...row.script, draft })).total, row.totalBeats)
  await assert.rejects(read({ script: true, draft, actor: 'lin' }), /作者/)
  await assert.rejects(read({ script: true, mode: 'reader', draft }), /作者/)
  assert.doesNotMatch(JSON.stringify(await read({ actor: 'lin', draft })), /无法兑现|失去回程/)
  const pending = await submit(draft, 'history')
  assert.equal(run({ op: 'card', call: 'history' }).production.totalBeats, 3)
  accept(pending.request, 'history')
  const history = db.head(book())
  assert.equal(history.project.passages.length, 0)
  assert.equal(history.project.works?.length ?? 0, 0)
  assert.equal(threadLedger(history).planned, 1)
  assert.equal(storylines.panels[0].rows(history).length, 3)
  const lanes = storyTracks(history)
  assert.deepEqual(lanes.lanes(history.events[0]), ['正文', 'ink', 'watch'])
  assert.equal(lanes.hidden(history.events[0]), false)
  assert.equal(lanes.hidden(history.events[1]), true)
  const scene = await edit([{ ...plan, pov: 'lin', picks: [{ beat: 'gate', step: 'write', facet: 'pen' }] }])
  assert.doesNotMatch(
    JSON.stringify(await read({ scene: { unit: 'ferry' }, draft: scene.draft })),
    /无法兑现|失去回程/
  )
  const novel = await edit([write], { draft: scene.draft })
  const result = await submit(novel.draft, 'novel')
  accept(result.request, 'novel')
  const published = db.head(book())
  assert.deepEqual(published.events, history.events)
  assert.deepEqual(published.project.beats, history.project.beats)
  assert.deepEqual(published.project.works[0].units[0].beats, ['gate'])
  assert.equal((await read({ script: true, thread: 'ink' })).beats[0].works[0].unit, 'ferry')
  const additional = await edit([{ ...write, append: true, chapter: '第二章', paragraphs: ['船开了。'] }], {
    checks: [{ kind: 'passage', contains: '船开了' }]
  })
  assert.equal(additional.status, 'validated')
  const next = await submit(additional.draft, 'next')
  accept(next.request, 'next')
  const pages = db.head(book()).project.passages
  assert.deepEqual(pages[0], published.project.passages[0])
  assert.equal(pages[1].event, 'pass')
  assert.equal(pages[1].chapter, '第二章')
})

test('old prose is linked in place only after an explicit script and a matching reviewed binding', async (t) => {
  const project = applyBatch(
    blank('渡口'),
    [
      {
        op: 'chapter.append',
        id: 'old',
        chapter: '启程',
        at: 1,
        actor: 'lin',
        paragraphs: ['雨停了。', '她落了笔。']
      }
    ],
    'v1'
  ).project
  const { db, book, edit, read, submit, accept } = fixture(t, project)
  const legacy = db.head(book())
  const { unbound } = await read({ script: true })
  assert.deepEqual(unbound.scenes, [{ event: 'scene-old', first: 'old-1', count: 2 }])
  const { attempt, ...rest } = beat
  const source = { ...rest, sources: ['event:scene-old'] }
  const link = { op: 'work.bind', unit: 'ferry', event: 'scene-old' }
  await assert.rejects(edit([source, plan, { ...link, event: 'other' }]), /原手稿事件/)
  await assert.rejects(edit([source, plan, link, link]), /尚未写稿/)
  await assert.rejects(
    edit([source, plan, link, { ...plan, unit: 'twice' }, { ...link, unit: 'twice' }]),
    /已关联/
  )
  const saved = await edit([source, plan, link])
  const result = await submit(saved.draft, 'link')
  assert.equal(result.status, 'pending')
  assert.equal(db.head(book()).request, legacy.request)
  accept(result.request, 'link')
  const current = db.head(book())
  assert.deepEqual(current.project.passages, legacy.project.passages)
  assert.deepEqual(current.events, legacy.events)
  assert.equal((await read({ script: true })).unbound, undefined)
  assert.deepEqual(current.project.works[0].units[0].result.pages, ['old-1', 'old-2'])
})

test('explicit scene capability example is runnable, paged, revisable and approved as a single author draft', async (t) => {
  const { read, edit, accept, submit, book, db } = fixture(t, blank('来信'))
  const [{ historyExample: example, operations }] = await read({ capabilities: ['script'] })
  assert.match(operations.join(' '), /beat.step/)
  assert.match(operations.join(' '), /picks/)
  const records = [
    ['lan', '林岚'],
    ['zhou', '周叔'],
    ['gate', '渡口']
  ].map(([id, name]) => ({
    op: 'entity.put',
    kind: id === 'gate' ? 'location' : 'character',
    id,
    name
  }))
  const first = await edit([...records, example.beat, example.advance], {
    objective: '写完整现场',
    checks: [example.check]
  })
  assert.equal(first.status, 'validated')
  const source = { line: book(), base: 1, draft: first.draft, script: true }
  const page = await read({ ...source, beat: 'window' })
  assert.equal(page.rows.find((r) => r.intent).intent, example.beat.intent)
  assert.equal(page.summary.state, '结构齐备')
  const detail = await read({ ...source, beat: 'window', step: 'drawer' })
  assert.equal(detail.source, 'event:close')
  assert.equal(detail.uses.total, 0)
  const heard = await read({ draft: first.draft, actor: 'lan', at: 8 })
  assert.deepEqual(heard.facets, [{ at: 8, via: 'hearing', text: '窗里咚的一声。' }])
  assert.doesNotMatch(JSON.stringify(heard), /drawer|抽屉|膝盖|knee/)
  assert.equal((await read({ draft: first.draft, actor: 'lan', at: 7 })).facets, undefined)
  assert.equal((await read({ ...source, coverage: 'missing' })).total, 0)
  await assert.rejects(read({ ...source, step: 'drawer' }), /beat/)
  await assert.rejects(read({ ...source, actor: 'lan', beat: 'window' }), /作者/)
  const next = await edit(
    [
      {
        op: 'beat.step',
        id: 'window',
        version: detail.version,
        step: 'drawer',
        replace: { ...detail.step, text: '膝盖一顶，抽屉关上了。木头磕响。' }
      },
      example.adaptation
    ],
    { draft: first.draft }
  )
  const brief = await read({ scene: { unit: 'hear' }, draft: next.draft })
  assert.doesNotMatch(JSON.stringify(brief), /抽屉|膝盖|drawer/)
  const done = await edit([example.manuscript], { draft: next.draft })
  assert.equal(done.status, 'validated')
  const check = await read({ ...source, draft: done.draft, beat: 'window', step: 'drawer' })
  assert.equal(check.uses.rows[0].page, 'hear-1')
  assert.equal(db.head(book()).through, 0)
  const pending = await submit(done.draft, 'example-submit')
  accept(pending.request, 'example-submit')
  const head = db.head(book())
  assert.equal(head.project.works.length, 1)
  assert.deepEqual((await read({ actor: 'lan' })).facets, heard.facets)
  const original = await read({ line: book(), base: 2, script: true, event: 'close' })
  assert.equal(original.rows[0].text, example.manuscript.paragraphs[0])
  await assert.rejects(read({ line: book(), base: 1, script: true, beat: 'window' }), /正史已更新/)
})

test('the full-scene guide runs from an unbound session through separate history and adaptation approvals', async (t) => {
  const { readFile } = await import('node:fs/promises')
  const doc = await readFile(new URL('../docs/reference/history.md', import.meta.url), 'utf8')
  const [first, [plan, write]] = [...doc.matchAll(/```json\s*([\s\S]*?)```/g)].map((m) => JSON.parse(m[1]))
  const { db, book, read, edit, submit, accept } = fixture(t)
  const initial = await edit(first.changes, {
    objective: first.objective,
    title: first.title,
    checks: first.checks
  })
  assert.equal(initial.status, 'validated')
  assert.equal(initial.requireScene, true)
  const pending = await submit(initial.draft, 'first-pending')
  accept(pending.request, 'first-pending')
  assert.equal(db.head(book()).project.works, undefined)
  const arranged = await edit([plan], { base: 1, objective: '把取信一幕写成限知小说' })
  const scene = await read({ scene: { unit: plan.unit }, draft: arranged.draft })
  assert.deepEqual(scene.scene.visible, ['窗里咚的一声。'])
  const result = await edit([write], { draft: arranged.draft })
  assert.equal(result.status, 'validated')
  const written = await submit(result.draft, 'second-pending')
  accept(written.request, 'second-pending')
  assert.equal(db.head(book()).project.passages[0].text, write.paragraphs[0])
})

test('new DSH story beats require an explicit form, including siblings of a resolved attempt', async (t) => {
  const { edit, book } = fixture(t)
  const advance = { op: 'advance', to: 1 }
  const { attempt, story, ...shared } = beat
  const plain = { ...shared, id: 'other', sources: ['event:pass'] }
  const other = { ...plain, story }
  const first = { ...shared, attempt, history: { format: 1, kind: 'note', text: story } }
  for (const changes of [
    [person, beat, advance],
    [person, first, other, advance],
    [person, { op: 'event.put', item: attempt }, other, advance],
    [person, first, plain, plan, advance]
  ]) {
    await assert.rejects(edit(changes), /historyExample/)
    assert.equal(book(), undefined)
  }
  const future = await edit([person, { op: 'event.put', item: attempt }, other])
  assert.equal(future.status, 'validated')
})

test('the published scene example can be adopted with only one thread, with a recorded offstage decision', async (t) => {
  const { edit, read, book, db, submit, accept } = fixture(t)
  const { beat, advance } = historyExample
  const draft = await edit([
    { op: 'entity.put', kind: 'character', id: 'lan', name: '林岚' },
    { op: 'entity.put', kind: 'character', id: 'zhou', name: '周叔' },
    { op: 'entity.put', kind: 'location', id: 'gate', name: '渡口寄存处' },
    beat,
    advance
  ])
  assert.equal(draft.status, 'validated')
  assert.match(draft.next, /无依据可保留单线/)
  const page = await read({ draft: draft.draft, script: true, thread: '正文' })
  assert.equal(page.total, 1)
  assert.match(page.beats[0].story, /末班船/)
  const pending = await submit(draft.draft, 'single')
  assert.equal(accept(pending.request, 'single').status, 'accepted')
  const head = db.head(book())
  assert.equal(head.project.beats.length, 1)
  assert.equal(head.project.beats[0].history.steps.length, 5)
  assert.deepEqual(head.project.beats[0].threads, ['正文'])
})

test('setting guidance separates affiliations and inventory, with optional feedback after a broad edit', async (t) => {
  const { tools, read, edit, submit } = fixture(t)
  const starter = await read()
  for (const guide of [starter.next, tools.get('world_edit').description]) {
    assert.match(guide, /membership:true/)
    assert.match(guide, /profile.*lore/)
    assert.match(guide, /目录/)
  }
  const inventory = Array.from({ length: 7 }, (_, i) => ({
    op: 'entity.put',
    kind: 'object',
    id: 'o' + i,
    name: '信号灯' + i
  }))
  const items = inventory.map((o) => 'object:' + o.id)
  const first = await edit([
    { op: 'entity.put', kind: 'faction', id: 'f', name: '巡航局' },
    { op: 'entity.put', kind: 'lore', id: 'l', name: '发光限制' },
    ...inventory,
    { op: 'relation.batch', id: 'checks', from: 'faction:f', to: items, label: '检验' }
  ])
  assert.match(first.relationReview, /faction:f.*7 件.*stock.put.*不影响送审/)
  assert.equal(first.status, 'validated')
  const next = await edit(
    items.map((id, i) => ({ op: 'relation.put', id: 'law' + i, from: id, to: 'lore:l', label: '例外' })),
    { draft: first.draft }
  )
  assert.match(next.relationReview, /lore:l.*7 件.*范围/)
  const last = await edit(
    [
      person,
      { op: 'relation.put', id: 'r', from: 'character:lin', to: 'faction:f', membership: true, label: '值守' }
    ],
    { draft: next.draft }
  )
  assert.equal(last.relationReview, undefined)
  assert.equal((await submit(last.draft)).status, 'pending')
})

test('a custody label is not an initial holding, and explicit stock is usable before the first scene', async (t) => {
  const { edit, read, submit, db, book } = fixture(t)
  const start = await edit([
    person,
    { op: 'entity.put', id: 'bell', kind: 'object', name: '铃' },
    { op: 'relation.put', id: 'holder', from: 'character:lin', to: 'object:bell', label: '保管' }
  ])
  assert.match(start.relationReview, /stock.put/)
  const resources = await read({ capabilities: [], draft: start.draft })
  assert.equal(resources.find((d) => d.id === 'diplomacy').active, false)
  const next = await edit([{ op: 'stock.put', item: { id: 'bell', owner: 'lin' } }], { draft: start.draft })
  assert.equal(next.relationReview, undefined)
  const last = await edit(
    [{ op: 'relation.put', id: 'holder', from: 'character:lin', to: 'object:bell', label: '代管' }],
    { draft: next.draft }
  )
  assert.equal(last.relationReview, undefined)
  const sent = await submit(last.draft)
  assert.equal(sent.status, 'pending')
  const entry = db.read(db.list().find((r) => r.book === book() && r.status === 'pending').request)
  assert.equal(entry.through, 0)
  assert.ok(entry.events.some((e) => e.at === 0 && e.sets['持有/bell'] === 'lin'))
})

test('relation corrections explain supported fields and the lookup batch size', async (t) => {
  const { edit, read } = fixture(t)
  const start = await edit([person, { op: 'entity.put', kind: 'faction', id: 'pier', name: '渡社' }])
  await assert.rejects(
    edit(
      [
        {
          op: 'relation.put',
          id: 'link',
          from: 'character:lin',
          to: 'faction:pier',
          label: '轮班',
          note: '值夜'
        }
      ],
      { draft: start.draft }
    ),
    (error) => {
      assert.match(error.message, /关系用.*membership.*note/)
      assert.doesNotMatch(error.message, /描述性规矩/)
      return true
    }
  )
  const rel = { from: 'character:lin', to: 'faction:pier', label: '轮班' }
  await assert.rejects(
    edit([{ op: 'relation.put', id: 'one', item: { ...rel, id: 'another' } }], { draft: start.draft }),
    /id.*item.id.*不一致/
  )
  const repaired = await edit([{ op: 'relation.put', id: 'one', item: { ...rel, id: 'one' } }], {
    draft: start.draft
  })
  assert.equal(repaired.status, 'validated')
  await assert.rejects(
    read({ draft: repaired.draft, related: Array.from({ length: 9 }, (_, i) => 'character:' + i) }),
    /related.*8.*分批/
  )
})
