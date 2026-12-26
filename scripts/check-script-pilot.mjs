// Fixture replay, not a model benchmark. Both routes get the same visible
// prose, task and limits. Author review and restricted writing stay separate.
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Library } from '../dist/project/store.js'
import { blank } from '../dist/project/schema.js'
import { applyBatch } from '../dist/application/operations.js'
import { registerCompact } from '../dist/dsh/compact.js'
import { registerWriter } from '../dist/dsh/writer.js'
import { dispatch } from '../dist/dsh/remote.js'
import { handover, historyOps, novelPlan, novelWrite, people } from './fixture-history.mjs'

const budget = { calls: 12, inputBytes: 16384, outputBytes: 49152 }
const hidden = /白纸|名单|膝盖|右膝|抽屉|柜内|替信|原信|调包|换入|隐瞒|持有\/|event:|handover/
const visible = novelPlan.picks.map(
  (p) => handover.history.steps.find((s) => s.id === p.step).facets.find((f) => f.id === p.facet).text
)
const bytes = (value) => Buffer.byteLength(JSON.stringify(value))
const paragraphs = novelWrite.paragraphs
const target = { work: 'main', unit: 'window' }

function fixture(task, full) {
  const book = blank('渡口')
  const plan = full ? novelPlan : { ...novelPlan, picks: undefined, show: visible }
  const write = full ? novelWrite : { ...novelWrite, uses: undefined }
  const ops = structuredClone(historyOps)
  if (!full)
    for (const op of ops) {
      if (op.history) op.history = { format: 1, kind: 'note', text: op.choice }
    }
  const build = (list) => applyBatch(book, list, 'start').project
  if (task === '起稿') return { book, setup: [...ops, plan], write }
  if (task === '补建') {
    const old = ops.map((op) => (op.attempt ? { op: 'event.put', item: op.attempt } : op))
    const beats = ops
      .filter((op) => op.attempt)
      .map(({ attempt, ...beat }) => ({
        ...beat,
        sources: ['event:' + attempt.id]
      }))
    const pages = paragraphs.map((text, i) => ({
      op: 'passage.write',
      event: 'handover',
      chapter: '第一章',
      text,
      id: 'window-' + (i + 1)
    }))
    return {
      book: build([...old, ...pages]),
      setup: [...beats, plan, { op: 'work.bind', unit: 'window', event: 'handover' }],
      write: { op: 'work.write', unit: 'window', uses: write.uses ?? [], disclosed: [0] }
    }
  }
  const prior = { ...write, paragraphs: ['窗里咚的一声。蓝线挂住了。', ...paragraphs.slice(1)] }
  return { book: build([...ops, plan, prior]), write }
}

const tools = () => {
  const table = new Map()
  return { table, context: { tools: { register: (tool) => table.set(tool.name, tool) } } }
}

async function trial(task, full) {
  const db = new Library(':memory:')
  const { book: initial, setup, write } = fixture(task, full)
  const stats = { task, mode: full ? '现场' : '简记', calls: 0, inputBytes: 0, outputBytes: 0, blocked: 0 }
  try {
    db.createBound('author', initial)
    const book = db.bound('author')
    // A prose-only revision keeps its already accepted scene. The explicit
    // author requirement applies to tasks producing a new scene.
    if (full && setup) db.requireScene('author', book, 1, true)
    const original = db.head(book)
    const author = tools()
    registerCompact(author.context, db, () => book, true)
    const call = async (name, args) => {
      stats.inputBytes += bytes(args)
      const raw = await author.table.get(name).execute(JSON.parse(JSON.stringify(args)), {
        name,
        agent: { session: { id: 'author' } },
        callId: String(++stats.calls)
      })
      stats.outputBytes += Buffer.byteLength(raw)
      const result = JSON.parse(raw)
      if (result.status === 'blocked') stats.blocked++
      return result
    }
    const start = performance.now()
    const { base } = await call('world_read', {})
    const startTask = { base, objective: '渡口取信 · ' + task }
    const draft = setup && (await call('world_edit', { ...startTask, changes: setup })).draft
    const brief = await call('world_read', { draft, scene: target })
    assert.deepEqual(brief.scene.visible, visible)
    assert.doesNotMatch(JSON.stringify(brief), hidden)
    const revised = await call('world_edit', { ...(draft ? { draft } : startTask), changes: [write] })
    assert.equal(revised.status, 'validated', JSON.stringify(revised.validation))
    assert.equal(!!revised.requireScene, full && !!setup)
    const audit =
      revised.preflight &&
      (await call('world_read', { draft: revised.draft, preflight: true })).preflightReport
    const submitted = await call('world_submit', {
      draft: revised.draft,
      ...(audit && {
        preflight: audit.preflight,
        offstage: '值守人尚未把消息传出寄存处。',
        relations: '取件人与值守人仍然隔窗办事。',
        effects: '信件留在原处，没有交付给取件人。'
      })
    })
    assert.equal(submitted.status, 'pending')
    stats.submitted = 1
    stats.toolMs = Math.round(performance.now() - start)
    assert.equal(db.head(book).request, original.request)
    const accepted = db.decide(submitted.request, true)
    assert.equal(
      accepted.project.beats.every((b) => b.history?.kind === 'scene'),
      full
    )
    assert.deepEqual(
      accepted.project.passages.map((p) => p.text),
      paragraphs
    )
    if (task === '补建') assert.deepEqual(accepted.project.passages, original.project.passages)
    if (task !== '起稿') assert.deepEqual(accepted.events, original.events)
    const pin = { ...target, request: accepted.request }
    const writer = tools()
    registerWriter(writer.context, db, book, { ...pin, session: 'writer' })
    const read = () => writer.table.get('world_read').execute({}, { agent: { session: { id: 'writer' } } })
    const run = (action) => dispatch(db, { session: 'author', action: { book, ...action } })
    await assert.rejects(read())
    const { token } = run({ op: 'previewWriting', target: pin })
    run({ op: 'approveWriting', target: pin, token, allow: true })
    const text = await read()
    assert.doesNotMatch(text, hidden)
    const { scene } = JSON.parse(text)
    assert.deepEqual(scene.visible, visible)
    assert.deepEqual(scene.reports, brief.scene.reports)
    assert.equal(scene.perceptions?.length ?? 0, full ? visible.length : 0)
    stats.writerBytes = Buffer.byteLength(text)
    run({ op: 'approveWriting', target: pin, token, allow: false })
    await assert.rejects(read())
    for (const [key, limit] of Object.entries(budget)) assert.ok(stats[key] <= limit, key)
    return { stats, scene, beats: accepted.project.beats, events: accepted.events }
  } finally {
    db.close()
  }
}

function packets({ beats, scene }) {
  const root = mkdtempSync(join(tmpdir(), 'world-reading-'))
  const name = (id) => people.find((p) => p.id === id)?.name ?? id
  const author = ['# 渡口取信', '请根据以下两场复述动作、道具和声音的先后，圈出无法排演或需要补写之处。']
  for (const { history } of beats) {
    author.push('## ' + history.heading, history.start)
    for (const step of history.steps) {
      author.push(step.kind === 'dialogue' ? name(step.actor) + '说“' + step.text + '”' : step.text)
    }
    author.push(history.end)
  }
  // Assemble the second packet exclusively from the approved writer view.
  const senses = { hearing: '听觉', sight: '视觉', touch: '触觉' }
  const limited = [
    '用' + scene.pov + '第一人称写取信这一幕。只用下列材料，标出需要补充的信息。',
    scene.goal,
    ...scene.perceptions.map((p) =>
      [senses[p.via], p.verbatim && '逐字对白', scene.visible[p.index]].filter(Boolean).join('　')
    ),
    ...scene.reports.map((r) => '另知　' + r.note),
    scene.stop
  ]
  assert.match(author.join(''), /白纸/)
  assert.doesNotMatch(limited.join(''), hidden)
  writeFileSync(join(root, 'author.md'), author.join('\n\n') + '\n')
  writeFileSync(join(root, 'writer.txt'), limited.join('\n') + '\n')
  console.log('Local reading packets', root)
}

console.log(JSON.stringify({ replay: 'fixture-history', budget }))
for (const task of ['起稿', '补建', '修订']) {
  const short = await trial(task, false)
  const full = await trial(task, true)
  assert.deepEqual(short.events, full.events)
  assert.deepEqual(short.scene.visible, full.scene.visible)
  assert.deepEqual(short.scene.reports, full.scene.reports)
  for (const { stats } of [short, full]) console.log(JSON.stringify(stats))
  if (task === '起稿' && process.argv.includes('--packets')) packets(full)
}
