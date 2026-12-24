import test from 'node:test'
import assert from 'node:assert/strict'
import { applyBatch, validate } from '../dist/application/operations.js'
import { blank, evaluate } from '../dist/project/schema.js'
import { candidate, editTask, submit } from '../dist/application/tasks.js'
import { outcome } from '../src/client/progress.js'
import { createSketch } from '../dist/application/sketch.js'
import { randomUUID } from 'node:crypto'
import { productionSummary, productionLimit } from '../dist/application/production.js'
import { assessDelivery } from '../dist/project/delivery.js'
import { Library } from '../dist/project/store.js'
import { scopedRead } from '../dist/knowledge/scope.js'
import { exportWork, writingBrief } from '../dist/project/works.js'
import { shotRanges } from '../dist/project/film.js'
import { dispatch } from '../dist/dsh/remote.js'
import { registerCompact } from '../dist/dsh/compact.js'
import { defaults } from '../dist/plugins/index.js'
import { productionFixture } from '../scripts/fixture-production.mjs'
import { filmPlan, filmChecks, filmWrites, screenplay, shots, shotFixture } from '../scripts/fixture-film.mjs'

const setup = productionFixture(() => ({}), 1, []).steps[1][1].changes
const original = applyBatch(blank('末班渡船'), setup, 'source')
const planned = applyBatch(original.project, filmPlan, 'plan')
const final = applyBatch(planned.project, filmWrites, 'write')
const work = (view, id = 'board') => view.project.works.find((w) => w.id === id)
const board = (output) => applyBatch(planned.project, [{ ...filmWrites[1], output }], 'rewrite')
const report = (rows) => assessDelivery(work(board(rows)), filmChecks[1])
const reasons = (r) => r.issues.map((v) => v.reason).join(' ')
function fixture(t, project = original.project) {
  const db = new Library(':memory:')
  t.after(() => db.close())
  db.createBound('author', project)
  const book = db.bound('author')
  const tools = new Map()
  registerCompact({ tools: { register: (tool) => tools.set(tool.name, tool) } }, db, () => book, true)
  const invoke = async (name, args = {}, id = 'author') =>
    tools.get(name).execute(args, { name, agent: { session: { id } }, callId: name })
  const call = async (name, args) => JSON.parse(await invoke(name, args))
  const edit = (ops, step = 0, checks) =>
    editTask(
      db,
      book,
      { task: 'take', base: 1, step, ...(!step && { objective: '旗讯', checks }), operations: ops },
      true,
      'author'
    )
  return { db, book, call, edit, invoke }
}

test('film modules distinguish a private beat from a performable scene, keeping briefs and exports separate', () => {
  const brief = writingBrief(planned, defaults, 'board', 'signal')
  assert.equal(brief.scene.pov, '沈澄')
  assert.equal(brief.scene.spec.fps, 24)
  assert.equal(brief.scene.spec.seconds, 12)
  assert.equal(brief.scene.spec.cues.length, 4)
  assert.match(brief.format, /blocking/)
  assert.doesNotMatch(JSON.stringify(brief), /关印|罗岚|陆七|take|permit|拦船|failed/)
  assert.equal(validate(final, filmChecks).ok, true)
  assert.deepEqual(final.events, original.events)
  assert.deepEqual(final.project.passages, original.project.passages)
  const play = exportWork(final.project, defaults, 'play')
  assert.match(play, /S01.*内景.*灯塔值班室.*黄昏[^]*出场.*沈澄.*无对白[^]*金属一响[^]*收尾.*切黑/)
  const md = exportWork(final.project, defaults, 'board')
  assert.match(md, /^# 旗讯分镜[^]*4 镜 · 24 fps · 288 帧/)
  assert.match(md, /12 秒[^]*24 fps[^]*S01-010[^]*S01-020[^]*S01-030[^]*S01-040/)
  assert.match(md, /F216–287[^]*F228 长按开始[^]*F287 仍在按住/)
  assert.doesNotMatch(md + play, /关印|陆七|罗岚|permit|disclosed|signal|event:check|spec|阶段稿|covers/)
  assert.deepEqual(
    shotRanges(work(final).units[0].result.blocks, 24).map(({ from, to }) => [from, to]),
    [
      [0, 72],
      [72, 132],
      [132, 216],
      [216, 288]
    ]
  )
  const saved = JSON.parse(JSON.stringify(final))
  assert.deepEqual(JSON.parse(JSON.stringify(evaluate(saved.project))), saved)
})

test('one DSH draft creates both outputs, preserves the source and waits for one author decision', async (t) => {
  const { call, db, book } = fixture(t)
  const first = await call('world_edit', {
    base: 1,
    line: book,
    objective: '无对白剧本和 12 秒分镜',
    checks: filmChecks,
    changes: filmPlan
  })
  assert.equal(first.status, 'blocked')
  assert.equal(first.production.remaining, 2)
  assert.equal(outcome('world_edit', {}, first).marker.stage, '继续推进')
  assert.equal(outcome('world_submit', {}, first).state, 'error')
  assert.equal((await call('world_submit', { draft: first.draft })).status, 'blocked')
  const scene = { work: 'board', unit: 'signal' }
  const brief = await call('world_read', { scene, draft: first.draft })
  assert.equal(brief.scene.spec.seconds, 12)
  const next = await call('world_edit', { draft: first.draft, changes: filmWrites })
  assert.equal(next.status, 'validated')
  assert.equal(next.production.remaining, 0)
  assert.equal(next.production.works.find((w) => w.id === 'board').seconds, 12)
  assert.equal(next.production.works.find((w) => w.id === 'board').shots, 4)
  assert.equal(db.head(book).base, 0)
  const pending = await call('world_submit', { draft: next.draft })
  assert.equal(pending.status, 'pending')
  assert.equal(db.head(book).base, 0)
  db.decide(pending.request, true)
  const head = db.head(book)
  assert.equal(head.base, 1)
  assert.equal(head.through, 4)
  assert.deepEqual(head.project.beats, original.project.beats)
  assert.deepEqual(head.project.passages, original.project.passages)
  assert.ok(work(head, 'play') && work(head))
  const publicRead = scopedRead(db, book, {
    request: pending.request,
    at: 4,
    cut: 1,
    work: 'board',
    mode: 'reader',
    query: '掌根移'
  })
  assert.equal(publicRead.units[0].blocks[0].shot.id, 'S01-030')
  assert.doesNotMatch(JSON.stringify(publicRead), /covers|signal|spec|陆七|关印/)
})

test('a bare emotional summary, legacy one-second shot or 300-second silent placeholder cannot pass as finished film', (t) => {
  const { edit, db, book } = fixture(t)
  const short = edit([
    ...filmPlan.slice(2),
    { ...filmWrites[1], output: [{ shot: '她很紧张。', seconds: 1 }] }
  ])
  assert.equal(short.status, 'blocked')
  assert.equal(outcome('world_edit', {}, short).state, 'error')
  assert.equal(short.validation.results[0].check.kind, 'work.delivery')
  assert.equal(short.production.units[0].written, true)
  assert.equal(short.production.units[0].ready, false)
  assert.equal(short.production.remaining, 1)
  assert.equal(submit(db, book, 'take', 1).status, 'blocked')
  assert.match(JSON.stringify(short.validation), /要求 12 秒/)
  const long = edit([{ ...filmWrites[1], output: [{ shot: '略', seconds: 300 }] }], 1)
  assert.equal(long.status, 'blocked')
  assert.match(JSON.stringify(long.validation), /占位/)
  assert.equal(edit([filmWrites[1]], 2).status, 'validated')
  assert.equal(assessDelivery(work(candidate(db, book, 'take'))).complete, true)
  assert.match(reasons(report([{ ...shots[0], shot: '她很紧张。' }, ...shots.slice(1)])), /心理概括/)
})

test('delivery verifies shot IDs, required actions in order, sound, poses, frame alignment and duration', () => {
  const mutate = (patch) => reasons(report([{ ...shots[0], ...patch }, ...shots.slice(1)]))
  assert.match(mutate({ id: shots[1].id }), /镜号重复/)
  assert.match(mutate({ sound: '待定' }), /占位/)
  assert.match(mutate({ camera: '略' }), /占位/)
  assert.match(mutate({ covers: [] }), /未覆盖/)
  assert.match(mutate({ covers: [1, 0] }), /顺序/)
  assert.match(mutate({ covers: [10] }), /超出/)
  assert.match(mutate({ seconds: 3.01 }), /整帧/)
  assert.match(mutate({ seconds: 4 }), /13 秒，要求 12 秒/)
  assert.match(
    mutate({
      poses: [
        { frame: 0, pose: '起势' },
        { frame: 72, pose: '越界' }
      ]
    }),
    /越界/
  )
  assert.match(
    mutate({
      poses: [
        { frame: 0, pose: '起势' },
        { frame: 0, pose: '重复' }
      ]
    }),
    /递增/
  )
  assert.match(mutate({ poses: undefined }), /关键姿势/)
  assert.match(mutate({ dialogue: [{ speaker: '沈澄', line: '走。' }] }), /无对白/)
  for (const field of ['id', 'sound', 'camera', 'framing', 'blocking', 'cut'])
    assert.throws(() => mutate({ [field]: undefined }))
  assert.throws(() => mutate({ seconds: 0 }))
  assert.throws(() => mutate({ id: '镜1\n## 乱序' }))
})

test('a quiet, short action or an empty frame can pass, bare psychology and inconsistent dialogue cannot', () => {
  const first = { ...filmPlan[1], spec: undefined }
  const testScene = (output) =>
    assessDelivery(
      work(applyBatch(original.project, [filmPlan[0], first, { ...filmWrites[0], output }], 'play'), 'play')
    )
  const empty = { ...screenplay, cast: [], lines: [{ action: '灯灭。' }], end: '黑场。' }
  assert.equal(testScene(empty).complete, true)
  assert.match(reasons(testScene({ ...empty, lines: [{ action: '紧张。' }] })), /可表演/)
  assert.match(reasons(testScene({ ...empty, lines: [{ action: '她很紧张。' }] })), /可表演/)
  assert.match(reasons(testScene({ ...empty, lines: [{ action: '沈澄很紧张。她感到不安。' }] })), /可表演/)
  assert.equal(testScene({ ...empty, lines: [{ action: '起风了。灯灭。' }] }).complete, true)
  assert.match(reasons(testScene({ ...empty, lines: [{ action: '待补全' }] })), /占位/)
  assert.match(reasons(testScene({ ...empty, lines: [{ action: '略' }] })), /占位/)
  assert.match(reasons(testScene({ ...empty, silent: false })), /缺少台词/)
  const spoken = {
    ...empty,
    silent: false,
    lines: [{ action: '手指离开灯闸。' }, { speaker: '沈澄', cue: '压低声音', line: '别开船。' }]
  }
  assert.match(reasons(testScene(spoken)), /说话人/)
  assert.equal(testScene({ ...spoken, cast: ['沈澄'] }).complete, true)
  assert.match(reasons(testScene({ ...spoken, cast: ['沈澄'], silent: true })), /无对白/)
  assert.throws(() => testScene({ ...empty, setting: undefined }))
  assert.throws(() => testScene({ ...empty, end: ' ' }))
  assert.throws(
    () =>
      applyBatch(
        original.project,
        [
          {
            op: 'beat.put',
            id: 'test',
            intent: '略',
            choice: '略',
            stakes: '略',
            threads: ['正文'],
            sources: ['event:check']
          }
        ],
        'v'
      ),
    /占位/
  )
})

test('the whole work counts unchanged holes; explicit partial deliveries keep the missing scene in a draft export', (t) => {
  const extra = { ...filmPlan[3], unit: 'hidden-internal-pickup', spec: { fps: 24 }, goal: '私有的预备笔记' }
  const base = applyBatch(original.project, [...filmPlan.slice(2), extra], 'preface')
  const { edit, db, book } = fixture(t, base.project)
  const one = edit([filmWrites[1]])
  assert.equal(one.status, 'blocked')
  assert.equal(one.production.remaining, 1)
  assert.equal(one.production.changedRemaining, 0)
  assert.equal(one.production.next.unit, extra.unit)
  const saved = candidate(db, book, 'take')
  const partial = validate(saved, [{ ...filmChecks[1], units: ['signal'] }])
  assert.equal(partial.ok, true)
  assert.equal(validate(saved, [{ ...filmChecks[1], units: ['signal', 'missing'] }]).ok, false)
  const md = exportWork(saved.project, defaults, 'board')
  assert.match(md, /阶段稿[^]*1\/2 场已写[^]*第 2 场 · 待写/)
  assert.doesNotMatch(md, /私有的预备笔记|hidden-internal-pickup|signal/)
  const explicit = editTask(db, book, {
    base: 1,
    task: 'part',
    step: 0,
    objective: '仅第一场',
    checks: [{ ...filmChecks[1], units: ['signal'] }],
    operations: [filmWrites[1]]
  })
  assert.equal(explicit.status, 'validated')
  assert.throws(
    () =>
      editTask(db, book, {
        base: 1,
        task: 'part',
        step: 1,
        operations: [{ ...filmWrites[1], unit: extra.unit }]
      }),
    /范围/
  )
  assert.equal(submit(db, book, 'part', 1).status, 'pending')
})

test('an explicitly requested draft can be accepted while staying visibly unfinished after reload', (t) => {
  const { edit, db, book } = fixture(t)
  const operations = [
    ...filmPlan.slice(2),
    { ...filmWrites[1], output: [{ shot: '她很紧张。', seconds: 1 }] }
  ]
  const first = edit(operations, 0, [{ ...filmChecks[1], stage: 'draft' }])
  assert.equal(first.status, 'validated')
  assert.equal(first.production.remaining, 1)
  const request = submit(db, book, 'take', 1).request
  db.decide(request, true)
  const saved = db.head(book)
  assert.equal(work(saved).units[0].result.draft, true)
  assert.equal(validate(saved, [filmChecks[1]]).ok, false)
  assert.match(exportWork(saved.project, defaults, 'board'), /阶段稿[^]*要求 12 秒/)
  const complete = editTask(
    db,
    book,
    { task: 'deliver', base: 2, step: 0, objective: '交付', operations: [filmWrites[1]] },
    true
  )
  assert.equal(complete.status, 'validated')
  assert.equal(complete.production.remaining, 0)
  const cleanDraft = editTask(db, book, {
    base: 2,
    task: 'draft',
    step: 0,
    objective: '试写',
    operations: [filmWrites[1]],
    checks: [{ ...filmChecks[1], stage: 'draft' }]
  })
  assert.equal(cleanDraft.production.units[0].ready, false)
})

test('single-shot updates require a unique stable number and current basis and retain the unedited shots', async (t) => {
  const { call } = fixture(t, final.project)
  const scene = { work: 'board', unit: 'signal' }
  const before = work(final).units[0].result
  const brief = await call('world_read', { scene })
  assert.doesNotMatch(JSON.stringify(brief), /掌根移到|金属声断了/)
  const shot = 'S01-030'
  await assert.rejects(
    call('world_read', { line: 'other-book', base: 1, scene, manuscript: true, shot }),
    /其他世界线/
  )
  const inspect = await call('world_read', { scene, manuscript: true, shot })
  assert.deepEqual(inspect.blocks, [shots[2]])
  assert.deepEqual(inspect.beats, ['flag'])
  assert.equal(brief.beats, undefined)
  await assert.rejects(call('world_read', { scene, manuscript: true, mode: 'character', actor: 'shen' }))
  await assert.rejects(call('world_read', { scene, manuscript: true, shot: 'nope' }))
  const change = {
    ...filmWrites[1],
    replaceShot: shot,
    disclosed: undefined,
    output: [{ ...shots[2], covers: undefined, shot: '右手连按两下。' }]
  }
  const next = applyBatch(final.project, [change], 'revision')
  const after = work(next).units[0].result
  assert.notEqual(after.version, before.version)
  assert.deepEqual(after.disclosed, before.disclosed)
  assert.deepEqual(
    after.blocks.map((b) => b.covers),
    before.blocks.map((b) => b.covers)
  )
  assert.deepEqual(
    after.blocks.filter((_, i) => i !== 2),
    before.blocks.filter((_, i) => i !== 2)
  )
  assert.match(exportWork(next.project, defaults, 'board'), /右手连按两下/)
  assert.throws(() => applyBatch(final.project, [{ ...change, replaceShot: shots[0].id }], 'bad'), /同号/)
  assert.throws(() => applyBatch(final.project, [{ ...change, output: shots }], 'bad'), /同号/)
  assert.throws(
    () => applyBatch(final.project, [{ ...filmPlan[3], stop: '灯灭' }, change], 'bad'),
    /依据未变/
  )
  const stale = applyBatch(final.project, [{ ...filmPlan[3], stop: '灯灭' }], 'plan2')
  assert.equal(validate(stale, []).ok, false)
  const summary = productionSummary(final, stale, defaults)
  assert.equal(summary.remaining, 1)
  assert.equal(summary.units[0].ready, false)
  assert.ok(JSON.stringify(summary).length <= productionLimit)
})

test('v1 storyboard remains pinned, readable and editable while v2 is the only advertised default', async (t) => {
  const old = structuredClone(planned.project)
  const w = old.works.find((w) => w.id === 'board')
  w.moduleVersion = '1'
  delete w.units[0].spec
  const { edit, db, book, call } = fixture(t, old)
  assert.equal(defaults.workModule('storyboard').version, '2')
  assert.equal(defaults.workModule('storyboard', '1').version, '1')
  assert.equal(defaults.currentWorkModules.filter((m) => m.id === 'storyboard').length, 1)
  const next = edit([{ ...filmWrites[1], output: [{ shot: '灯亮。', seconds: 1, sound: '电流声。' }] }])
  assert.equal(next.status, 'validated')
  const archived = candidate(db, book, 'take')
  assert.match(exportWork(archived.project, defaults, 'board'), /旧版[^]*灯亮/)
  assert.equal(validate(archived, [filmChecks[1]]).ok, false)
  const capabilities = JSON.stringify(await call('world_read', { capabilities: ['script'] }))
  assert.match(capabilities, /screenplay/)
  assert.match(capabilities, /work.delivery/)
  assert.match(capabilities, /blocking/)
})

test('number collisions, placeholder metadata and illicit block types cannot create a complete work', () => {
  const another = applyBatch(
    final.project,
    [
      { ...filmPlan[1], unit: 'second' },
      { ...filmWrites[0], unit: 'second' }
    ],
    'copy'
  )
  const r = assessDelivery(work(another, 'play'))
  assert.equal(r.ready, 0)
  assert.match(reasons(r), /场号重复/)
  const adulterated = structuredClone(final.project)
  const row = adulterated.works.find((w) => w.id === 'play').units[0].result.blocks[2]
  row.part = { type: 'end' }
  assert.throws(() => evaluate(adulterated), /影视剧本/)
  const extra = structuredClone(final.project)
  extra.works.find((w) => w.id === 'board').units[0].result.blocks[0].part = { type: 'action' }
  assert.throws(() => evaluate(extra), /格式/)
  const noAdapter = structuredClone(final.project)
  noAdapter.works.find((w) => w.id === 'board').units[0].result.blocks[0].shot.poses[0].frame = -1
  assert.throws(() => evaluate(noAdapter))
})

test('a concrete delivery objective alone blocks a plot-only submission, binding the work on a later step', (t) => {
  const { db, book } = fixture(t)
  const beat = original.project.beats.find((b) => b.id === 'flag')
  const { version: _, ...item } = beat
  const first = editTask(
    db,
    book,
    {
      task: 'new-play',
      step: 0,
      base: 1,
      objective: '写一场可供演员排练的正式剧本。',
      operations: [{ op: 'beat.put', ...item }]
    },
    true
  )
  assert.equal(first.status, 'blocked')
  assert.match(first.validation.results[0].reason, /还缺影视剧本/)
  assert.equal(submit(db, book, 'new-play', 1).status, 'blocked')
  const next = editTask(
    db,
    book,
    { task: 'new-play', step: 1, base: 1, operations: [...filmPlan.slice(0, 2), filmWrites[0]] },
    true
  )
  assert.equal(next.status, 'validated')
  assert.equal(next.validation.results[0].check.work, 'play')
  assert.equal(submit(db, book, 'new-play', 2).status, 'pending')
})

test('a board-only check cannot mask the requested silent screenplay or the stated runtime', (t) => {
  const { db, book } = fixture(t)
  const edit = (step, operations) =>
    editTask(
      db,
      book,
      {
        task: 'both-media',
        step,
        base: 1,
        ...(!step && {
          objective: '请交付无对白剧本和 12 秒分镜。',
          checks: [{ kind: 'work.delivery', work: 'board' }]
        }),
        operations
      },
      true
    )
  const first = edit(0, [...filmPlan.slice(2), filmWrites[1]])
  assert.equal(first.status, 'blocked')
  assert.equal(first.validation.results[0].check.seconds, 12)
  assert.match(first.validation.results[1].reason, /还缺影视剧本/)
  assert.equal(submit(db, book, 'both-media', 1).status, 'blocked')
  const spoken = {
    ...screenplay,
    silent: false,
    lines: [...screenplay.lines, { speaker: '沈澄', line: '停！' }]
  }
  const second = edit(1, [
    filmPlan[0],
    { ...filmPlan[1], spec: { ...filmPlan[1].spec, speech: undefined } },
    { ...filmWrites[0], output: spoken }
  ])
  assert.equal(second.status, 'blocked')
  assert.match(second.validation.results[1].reason, /要求无对白/)
  const third = edit(2, [filmWrites[0]])
  assert.equal(third.status, 'validated')
  assert.equal(third.validation.results.length, 2)
})
test('a registry without the script domain does not invent unregistered film checks', async (t) => {
  const { Registry } = await import('../dist/services/registry.js')
  const db = new Library(':memory:', new Registry(defaults.domains.filter((d) => d.id !== 'script')))
  t.after(() => db.close())
  db.createBound('author', blank('演出'))
  const first = editTask(
    db,
    db.bound('author'),
    {
      task: 'narrative',
      step: 0,
      base: 1,
      objective: '写一场可供演员排练的正式剧本。',
      operations: [{ op: 'passage.write', id: 'start', chapter: '准备', text: '帷幕落下。' }]
    },
    true
  )
  assert.deepEqual(first.validation.results, [])
})

test('an unambiguous total in the objective catches a valid one-second shot even without spec or checks', (t) => {
  const { db, book } = fixture(t)
  const { poses: _, covers: __, ...shot } = shots[0]
  const write = { ...filmWrites[1], output: [{ ...shot, seconds: 1 }] }
  const first = editTask(
    db,
    book,
    {
      task: 'runtime',
      step: 0,
      base: 1,
      objective: '请交付一场可制作的完整12秒分镜。',
      operations: [filmPlan[2], { ...filmPlan[3], spec: undefined }, write]
    },
    true
  )
  assert.equal(first.status, 'blocked')
  assert.match(first.validation.results[0].reason, /1 秒，要求 12 秒/)
  assert.throws(
    () =>
      editTask(
        db,
        book,
        {
          task: 'runtime',
          step: 1,
          base: 1,
          checks: [{ kind: 'work.delivery', work: 'board', seconds: 1 }],
          operations: [write]
        },
        true
      ),
    /验收条件/
  )
  const second = editTask(
    db,
    book,
    { task: 'runtime', step: 1, base: 1, operations: [{ ...write, output: [{ ...shot, seconds: 12 }] }] },
    true
  )
  assert.equal(second.status, 'validated')
})

test('plot outlines and planning requests still submit, approximate durations do not become hard limits', async (t) => {
  const { db, book } = fixture(t)
  const { requestedFilm } = await import('../dist/application/filmDelivery.js')
  assert.deepEqual(requestedFilm('只写分镜大纲，暂不交稿。'), [])
  assert.deepEqual(requestedFilm('只改 12 秒分镜的第三镜，保留总时长。'), [])
  assert.deepEqual(requestedFilm('将 12 秒分镜改写为影视剧本。'), [
    { kind: 'work.delivery', module: 'screenplay' }
  ])
  assert.deepEqual(requestedFilm('根据原剧本制作 12 秒分镜。'), [
    { kind: 'work.delivery', module: 'storyboard', seconds: 12 }
  ])
  for (const text of ['约12秒', '8至12秒', '每镜12秒', '12秒以内', '前12秒', '第12秒'])
    assert.equal(requestedFilm('制作' + text + '分镜')[0]?.seconds, undefined)
  const plan = editTask(
    db,
    book,
    {
      task: 'design',
      step: 0,
      base: 1,
      objective: '仅编排 12 秒分镜，暂不写稿。',
      operations: filmPlan.slice(2)
    },
    true
  )
  assert.equal(plan.status, 'validated')
  assert.equal(plan.production.remaining, 1)
  assert.equal(submit(db, book, 'design', 1).status, 'pending')
})
test('a raw project cannot pass a short form as a new formal screenplay or board, even on import', (t) => {
  const { db, book } = fixture(t)
  const partial = board([{ shot: '她很紧张。', seconds: 1 }]).project
  assert.throws(() => db.propose(book, 1, '短分镜', partial), /要求 12 秒|缺少镜号/)
  assert.throws(() => db.propose('import', 0, '短分镜', partial), /要求 12 秒|缺少镜号/)
  assert.equal(
    db.list().some((x) => x.status === 'pending'),
    false
  )
  const draft = structuredClone(partial)
  draft.works.find((w) => w.id === 'board').units[0].result.draft = true
  const ticket = db.propose(book, 1, '分镜草稿', draft)
  db.decide(ticket.request, true)
  assert.match(exportWork(db.head(book).project, defaults, 'board'), /阶段稿/)
  const later = db.propose(book, 2, '后续定稿', final.project)
  assert.equal(later.status, 'pending')
})
test('graph and sketch references use the original time, version and session with no hidden selection state', async (t) => {
  const { call, db, book, invoke } = fixture(t)
  const current = db.head(book)
  const focus = { kind: 'event', key: 'check', time: current.through, viewer: '', base: 1 }
  await assert.rejects(call('world_read', { line: 'other-book', base: 1, focus }), /其他世界线/)
  const graph = await call('world_read', { line: book, base: 1, focus })
  assert.equal(graph.selection.ref, 'event:check')
  assert.equal(graph.horizon, current.through)
  await assert.rejects(call('world_read', { focus, refs: ['event:check'] }), /单独/)
  await assert.rejects(call('world_read', { focus: { ...focus, base: 2 } }), /更新/)
  await assert.rejects(call('world_read', { focus: { ...focus, viewer: 'shen' } }), /找不到/)
  const { task, plan } = createSketch(db, 'author', book, {
    source: current.request,
    intent: '',
    nodes: [
      {
        at: current.through + 1,
        title: '漆黑的窗',
        strength: 'guided',
        key: randomUUID()
      }
    ]
  })
  assert.equal(await invoke('world_read', { sketch: task }), plan.prompt)
  await assert.rejects(invoke('world_read', { sketch: task }, 'other'), /过期/)
  await assert.rejects(invoke('world_read', { sketch: task, mode: 'reader' }), /单独/)
  assert.equal(db.head(book).request, current.request)
})
test('a single sent camera reference can be reviewed and applied without changing other shots or events', async (t) => {
  const { call, db, book } = fixture(t, final.project)
  const before = db.head(book)
  const ref = { scene: { work: 'board', unit: 'signal' }, line: book, base: 1, shot: 'S01-030' }
  const seen = []
  const replay = () => shotFixture((i) => seen[i] ?? {}, ref)
  for (let i = 0; i < replay().steps.length; i++) {
    const [name, args] = replay().steps[i]
    seen.push(await call(name, args))
  }
  assert.equal(replay().ok, true)
  assert.equal(db.head(book).request, before.request)
  db.decide(db.list().find((x) => x.status === 'pending').request, true)
  const latest = db.head(book)
  const old = work(before).units[0].result.blocks
  const next = work(latest).units[0].result.blocks
  assert.deepEqual(latest.events, before.events)
  assert.deepEqual(latest.project.passages, before.project.passages)
  assert.deepEqual(work(latest, 'play'), work(before, 'play'))
  const expected = structuredClone(old)
  expected[2].shot.camera = '同侧低机位，贴着台面仰拍灯闸，固定不动。'
  assert.deepEqual(next, expected)
  const diff = await call('world_read', { request: before.request, compareTo: latest.request })
  const unit = diff.production.find((d) => d.kind === 'unit')
  assert.equal(unit.shot, 'S01-030')
  assert.match(unit.after, /机位.*同侧低机位/)
  assert.notEqual(unit.before, unit.after)
  await assert.rejects(
    call('world_read', { scene: ref.scene, base: ref.base, manuscript: true, shot: ref.shot }),
    /更新/
  )
})
test('the published film example follows the novel guide with both deliveries in a single proposal', async (t) => {
  const { readFile } = await import('node:fs/promises')
  const examples = async (name) =>
    [
      ...(await readFile(new URL('../docs/reference/' + name + '.md', import.meta.url), 'utf8')).matchAll(
        /\x60\x60\x60json\s*([\s\S]*?)\x60\x60\x60/g
      )
    ].map((m) => JSON.parse(m[1]))
  const [plan, written] = await examples('script')
  const bookState = applyBatch(blank('末班渡船'), plan.changes, 'main-story')
  const base = applyBatch(bookState.project, written.changes, 'main-text')
  const { db, book, call } = fixture(t, base.project)
  const blocks = await examples('film')
  assert.equal(blocks.length, 1)
  const start = await call('world_edit', { line: book, base: 1, objective: '旗讯', ...blocks[0] })
  assert.equal(start.production.remaining, 2)
  const report = await call('world_edit', { draft: start.draft, changes: filmWrites })
  assert.equal(report.status, 'validated')
  const ticket = await call('world_submit', { draft: report.draft })
  db.decide(ticket.request, true)
  const stable = db.head(book)
  assert.deepEqual(stable.project.passages, base.project.passages)
  assert.equal(stable.through, 4)
  assert.match(exportWork(stable.project, db.registry, 'board'), /4 镜 · 24 fps · 288 帧/)
})
test('author preview fetches only the chosen draft scene at the chosen step, even after repair', (t) => {
  const { db, book, edit } = fixture(t)
  const short = edit(
    [...filmPlan, { ...filmWrites[1], output: [{ shot: '紧张。', seconds: 1 }] }],
    0,
    filmChecks
  )
  assert.equal(short.status, 'blocked')
  assert.equal(short.filmScenes, undefined)
  const after = edit(filmWrites, 1)
  assert.equal(after.status, 'validated')
  const read = (step, extra = {}) =>
    dispatch(db, { session: 'author', action: { op: 'task', book, task: 'take', step, ...extra } })
  const item = { op: 'taskScene', work: 'board', unit: 'signal' }
  assert.deepEqual(
    read(1).filmScenes.map((x) => x.written),
    [false, true]
  )
  assert.deepEqual(
    read(2).filmScenes.map((x) => x.written),
    [true, true]
  )
  assert.equal(read(1, item).rows[0].text, '紧张。')
  const latest = read(2, item)
  assert.equal(latest.rows.length, 4)
  assert.equal(latest.fps, 24)
  assert.doesNotMatch(JSON.stringify(latest), /陆七|关印|罗岚|许可|goal|report|event:check/)
  assert.throws(() => read(1, { ...item, work: 'play' }), /还没有对应的影视稿/)
  assert.throws(() => read(2, { ...item, book: 'elsewhere' }), /绑定已更新/)
  assert.equal(db.head(book).base, 0)
})

test('replacing a shot in a staged storyboard never promotes the scene or discards the other shots', async (t) => {
  const p = applyBatch(planned.project, [{ ...filmWrites[1], draft: true }], 'draft').project
  const { call, db, book } = fixture(t, p)
  const first = { ...shots[0], shot: shots[0].shot + ' 灯的反光照到手背上。' }
  const change = { op: 'work.write', work: 'board', unit: 'signal', replaceShot: first.id, output: [first] }
  const r = await call('world_edit', { changes: [change], objective: '只修改第一个镜头' })
  assert.equal(r.status, 'validated')
  const ticket = await call('world_submit', { draft: r.draft })
  assert.equal(ticket.status, 'pending')
  db.decide(ticket.request, true)
  const saved = db.head(book)
  const result = work(saved).units[0].result
  assert.equal(result.draft, true)
  assert.equal(result.blocks.length, shots.length)
  assert.match(result.blocks[0].text, /手背/)
  assert.match(exportWork(saved.project, defaults, 'board'), /阶段稿/)
  assert.equal(validate(saved, [filmChecks[1]]).ok, false)
})
