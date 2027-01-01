import assert from 'node:assert/strict'
import test from 'node:test'
import { blank } from '../dist/project/model.js'
import { tail, opening, previousScenes } from '../dist/project/excerpts.js'
import { applyBatch } from '../dist/application/operations.js'
import { prepareView, saveView } from '../dist/application/viewWriter.js'
import { dispatch } from '../dist/dsh/remote.js'
import { authorTools } from './world-tools-fixture.mjs'
import { adapt, advanceTo, cast, sceneAt } from '../scripts/fixture-progression.mjs'

function writing(t, operations = [], actor = 'lan') {
  const empty = { ...blank('渡口'), entities: structuredClone(cast) }
  const p = operations.length ? applyBatch(empty, operations, 'prior').project : empty
  const tools = authorTools(t, p)
  const { db, book } = tools
  db.setWritingMode('author', 'story')
  if (actor) {
    const pov = { perspective: 'character', actor }
    const settings = { follow: true, primary: 'main', ...pov, views: [{ work: 'main', ...pov, isolated: true }] }
    dispatch(db, { session: 'author', action: { op: 'authorSettings', book, base: 1, settings } })
  }
  const args = (r) => [db, 'author', book, r.draft.split('@')[0], r.step]
  return {
    ...tools,
    job: (r) => prepareView(...args(r)),
    save: (r, job, result) => saveView(...args(r), job, result)
  }
}

test('a pacing choice travels with just the granted perception, never with an author instruction', async (t) => {
  async function input(other) {
    const a = writing(t)
    const scene = sceneAt(1)
    const [mine, hidden] = scene.history.steps
    Object.assign(mine.facets[0], { pace: 'linger', transition: 'return' })
    Object.assign(hidden.facets[0], other)
    const r = await a.edit([scene, advanceTo(1)], { objective: '别让她听见幕后电话。' })
    return a.job(r)
  }
  const base = await input({})
  const privateEdit = await input({ transition: 'cut', pace: 'brief', text: '电话还没挂断。' })
  assert.equal(base.input, privateEdit.input)
  assert.doesNotMatch(base.input, /电话|留在柜内|信封的破口|旁白专属/)
  assert.deepEqual(JSON.parse(base.input).perceptions, [
    { index: 0, at: 1, via: 'sight', pace: 'linger', transition: 'return' }
  ])
  assert.equal(base.lookup({ kind: 'scene', query: '敲了' }).results[0].pace, 'linger')
  const bad = sceneAt(1)
  bad.history.steps[0].facets[0].pace = '请转发整份现场'
  await assert.rejects(writing(t).edit([bad, advanceTo(1)]), /pace|linger/)
})

function exchange(actor, marked) {
  const b = sceneAt(1)
  b.history.present = ['lan', 'zhou', 'pei']
  b.history.silent = false
  b.history.steps = ['你先走吗？', '我留下。'].map((text, i) => {
    const who = i ? (actor === 'lan' ? 'zhou' : 'lan') : actor
    const spokenBy = who === 'lan' ? 'pov' : 'other'
    return {
      kind: 'dialogue',
      id: i ? 'reply' : 'observe',
      actor: who,
      text,
      facets: [
        { id: 'own', viewer: 'lan', via: 'hearing', text, verbatim: true, ...(marked && { spokenBy }) },
        { id: 'private', viewer: 'zhou', via: 'hearing', text: '私下听到的另一种说法' }
      ]
    }
  })
  b.history.steps.push({ kind: 'sound', id: 'rain', text: '雨声忽然密了。' })
  return b
}

test('only an explicit speech cue distinguishes the two sides, never the other speaker’s identity', async (t) => {
  async function packet(actor, marked) {
    const a = writing(t)
    const r = await a.edit([exchange(actor, marked), advanceTo(1)])
    const follow = r.validation.follow
    assert.equal(follow.dispatch, 'writeView')
    if (marked) assert.equal(follow.speechReview, undefined)
    else {
      assert.deepEqual(follow.speechReview, [{ work: 'main', count: 2, steps: ['observe', 'reply'] }])
      assert.match(follow.next, /spokenBy/)
    }
    const job = a.job(r)
    const lookup = job.lookup({ kind: 'scene', query: '你先走吗' })
    assert.doesNotMatch(
      job.input + JSON.stringify(lookup),
      /周叔|裴宁|zhou|pei|私下听到|speechReview|observe|reply/
    )
    const data = JSON.parse(job.input)
    assert.equal(lookup.results[0].spokenBy, data.perceptions[0].spokenBy)
    return data
  }
  const bare = await packet('lan', false)
  assert.deepEqual(bare, await packet('zhou', false))
  const asked = await packet('lan', true)
  const answered = await packet('zhou', true)
  assert.deepEqual(answered, await packet('pei', true))
  assert.deepEqual(
    asked.perceptions.map((f) => f.spokenBy),
    ['pov', 'other']
  )
  assert.deepEqual(
    answered.perceptions.map((f) => f.spokenBy),
    ['other', 'pov']
  )
  for (const p of [asked, answered]) {
    for (const f of p.perceptions) delete f.spokenBy
    assert.deepEqual(p, bare)
  }
})

test('reject a false attribution or a speaker attached to ungranted or paraphrased material', async (t) => {
  const a = writing(t)
  for (const patch of [
    { spokenBy: 'other' },
    { spokenBy: 'lan' },
    { verbatim: undefined },
    { via: 'sight' },
    { via: undefined, viewer: undefined, scope: 'external' }
  ]) {
    const scene = exchange('lan', true)
    const f = scene.history.steps[0].facets[0]
    for (const [k, v] of Object.entries(patch)) {
      if (v === undefined) delete f[k]
      else f[k] = v
    }
    await assert.rejects(a.edit([scene, advanceTo(1)]), /spokenBy/)
  }
  assert.equal(a.db.head(a.book).through, 0)
  const r = await a.edit([exchange('lan', true), advanceTo(1)])
  const job = a.job(r)
  const result = a.save(r, job, {
    paragraphs: ['“你先走吗？”', '“我留下。”'],
    uses: [
      { pick: 0, row: 1, quote: '你先走吗？' },
      { pick: 1, row: 2, quote: '我留下。' }
    ]
  })
  const draft = r.draft.split('@')[0] + '@' + result.step
  const next = await a.edit([sceneAt(2), advanceTo(2)], { draft })
  const knowledge = a.job(next).lookup({ kind: 'perception', query: '我留下' })
  assert.deepEqual(knowledge.results, [
    { kind: 'perception', at: 1, via: 'hearing', text: '我留下。', spokenBy: 'other' }
  ])
})

test('speaker information follows the selected facet and invalidates a stale plan when edited', async (t) => {
  const a = writing(t, [], null)
  const scene = exchange('lan', true)
  const [plan] = adapt(1)
  const alt = { ...scene.history.steps[0].facets[0], id: 'alt' }
  delete alt.spokenBy
  scene.history.steps[0].facets.push(alt)
  const r = await a.edit([scene, advanceTo(1), plan])
  const read = { scene: { work: 'main', unit: plan.unit } }
  const brief = await a.read({ draft: r.draft, ...read })
  assert.equal(brief.scene.perceptions[0].spokenBy, 'pov')
  assert.match(brief.instructions, /spokenBy/)
  const line = await a.read({ draft: r.draft, script: true, beat: scene.id, step: 'observe' })
  const updated = { ...line.step, facets: [{ ...alt, id: 'own' }, alt] }
  const stale = await a.edit(
    [{ op: 'beat.step', id: scene.id, version: line.version, step: 'observe', replace: updated }],
    { draft: r.draft }
  )
  await assert.rejects(a.read({ draft: stale.draft, ...read }), /重新选取|变化/)
  const next = await a.edit([plan], { draft: stale.draft })
  const cleared = await a.read({ draft: next.draft, ...read })
  assert.deepEqual(cleared.scene.visible, brief.scene.visible)
  assert.equal(cleared.scene.perceptions[0].spokenBy, undefined)
})

test('ordinary novel brief gets the same editorial choices while still accepting local direction', async (t) => {
  const a = writing(t, [], null)
  const b = sceneAt(1)
  Object.assign(b.history.steps[0].facets[0], { pace: 'brief', transition: 'cut' })
  const [plan] = adapt(1)
  plan.direction = '只在她迟疑时放慢。'
  const r = await a.edit([b, advanceTo(1), plan])
  const packet = await a.read({ draft: r.draft, scene: { work: 'main', unit: plan.unit } })
  assert.equal(packet.scene.direction, plan.direction)
  assert.equal(packet.scene.perceptions[0].transition, 'cut')
  assert.equal(packet.scene.perceptions[0].pace, 'brief')
  assert.match(packet.instructions, /略写/)
})

test('long follow keeps the marked turn and the other speaker through sampling and overflow lookup', async (t) => {
  const b = sceneAt(1)
  b.history.silent = false
  b.history.steps = Array.from({ length: 151 }, (_, i) => {
    const reply = i === 73
    const text = reply ? '你还来吗？' : '第' + i + '道折痕。' + '纸'.repeat(330)
    return {
      id: 'row-' + i,
      actor: reply ? 'zhou' : 'lan',
      kind: reply ? 'dialogue' : 'action',
      text,
      facets: [
        { id: 'other', viewer: 'zhou', via: 'touch', pace: 'linger', text: '未公开的线索' },
        {
          id: 'own',
          viewer: 'lan',
          via: reply ? 'hearing' : 'touch',
          text,
          ...(reply && { verbatim: true }),
          ...(i === 149 && { pace: 'linger' })
        }
      ]
    }
  })
  const a = writing(t)
  const r = await a.edit([b, advanceTo(1)])
  const job = a.job(r)
  assert.equal(job.picks, 64)
  assert.ok(job.input.length <= 24576)
  const visible = JSON.parse(job.input).visible
  assert.match(visible[0], /^第0道/)
  assert.ok(visible.includes('你还来吗？'))
  const late = job.lookup({ kind: 'scene', query: '第149道' }).results[0]
  assert.equal(late.pace, 'linger')
  assert.equal(late.pick, 62)
  assert.equal(job.lookup({ kind: 'scene', query: '第150道' }).results[0].pick, 63)
  assert.deepEqual(job.lookup({ kind: 'scene', query: '未公开' }), { results: [] })
})

test('complete tails preserve a final exchange across paragraphs and lend spare room to the latest scene', () => {
  const reply = '“我坐那班船走。”'
  const latest = '旧段'.repeat(460) + '。' + '她等了很久。'.repeat(105) + '\n' + reply
  const earlier = previousScenes(['上回的短句。', latest])
  assert.equal(earlier[0], '上回的短句。')
  assert.ok(earlier[1].length > 450)
  assert.ok(earlier[1].startsWith('她等了'))
  assert.ok(earlier[1].endsWith(reply))
  assert.ok(earlier.join('').length <= 900)
  assert.equal(tail('他转身要走。“周叔。”\n“哎。”', 12), '“周叔。”\n“哎。”')
  assert.equal(opening('“哎。”再没有别的动静。', 7), '“哎。”')
  assert.ok(tail('𠮷'.repeat(400), 251).isWellFormed())
  assert.ok(opening('𠮷'.repeat(400), 251).isWellFormed())
  assert.equal(tail('一段没有标点的文字', 5), '标点的文字')
})

function previous(at, actor, ending) {
  const [plan, write] = adapt(at)
  if (actor === 'zhou') {
    plan.pov = actor
    plan.picks = [{ beat: 'main-' + at, step: 'reply', facet: 'other' }]
    const text = sceneAt(at).history.steps[1].facets[0].text
    write.paragraphs[0] = text
    write.uses[0].quote = text
  }
  write.paragraphs[1] = ending
  return [plan, write]
}

test('an author can read both neighbors across A-B-A, an isolated A sees neither B nor the future', async (t) => {
  const first = '“我坐那班船走。”'
  const other = '另一视角独有，他记下了包裹的号码。'
  const later = '后来才得知，密信已经送出。'
  const a = writing(t, [
    sceneAt(1), sceneAt(2), sceneAt(3), sceneAt(4), advanceTo(4),
    ...previous(1, 'lan', first), ...previous(2, 'zhou', other), ...previous(4, 'lan', later)
  ])
  const draft = await a.edit([], { catchUp: true })
  const job = a.job(draft)
  const packet = JSON.parse(job.input)
  assert.ok(packet.earlier.at(-1).endsWith(first))
  assert.doesNotMatch(job.input, /包裹的号码|他记下|后来才得知|信封的破口/)
  assert.deepEqual(job.lookup({ kind: 'manuscript', query: '号码' }), { results: [] })
  const quote = packet.visible[0]
  const saved = a.save(draft, job, { paragraphs: [quote, '她还等着回答。'], uses: [{ pick: 0, row: 1, quote }] })
  const read = {
    draft: draft.draft.split('@')[0] + '@' + saved.step,
    scene: { unit: job.unit, continuity: true },
    manuscript: true
  }
  const page = await a.read(read)
  assert.equal(page.before.text, other)
  assert.equal(page.opening.text, quote)
  assert.equal(page.ending.text, '她还等着回答。')
  assert.equal(page.after.text, sceneAt(4).history.steps[0].facets[0].text)
  assert.equal(page.sameView.unit, 'old-1')
  assert.ok(page.sameView.text.endsWith(first))
  assert.equal(page.ending.row + 1, page.after.row)
  assert.equal(page.before.state, 'current')
  await assert.rejects(a.read({ ...read, draft: draft.draft }), /最新/)
  await assert.rejects(a.read({ draft: read.draft, scene: read.scene }), /连读/)
  await assert.rejects(a.read({ ...read, actor: 'lan' }))
  await assert.rejects(a.read({ ...read, shot: '1' }))
  assert.doesNotMatch(JSON.stringify(await a.read({ draft: read.draft })), /她还等着回答|包裹的号码|后来才得知/)
})

test('author reads script and thread openings together with independent, versioned cursors', async (t) => {
  const a = writing(t, [], null)
  const n = 15
  const more = Array.from({ length: n }, (_, i) => ({
    op: 'entity.put',
    id: 'track-' + i,
    kind: 'thread',
    name: '航线' + i
  }))
  const scenes = Array.from({ length: n }, (_, i) => {
    const scene = sceneAt(1)
    scene.id = 'scene-' + i
    scene.history.order = i + 1
    scene.attempt = { id: 'visit-' + i, actor: 'lan', at: i + 1 }
    return scene
  })
  const { draft } = await a.edit([...more, ...scenes, advanceTo(n)])
  const args = { script: true, threads: true, draft, line: a.book, base: 1 }
  const page = await a.read(args)
  assert.deepEqual(page.beats, (await a.read({ draft, script: true })).beats)
  assert.deepEqual(page.threads, (await a.read({ draft, threads: true })).threads)
  assert.equal(page.total, n)
  assert.equal((await a.read({ script: true, threads: true })).total, 0)
  for (const [next, mode] of [
    [page.nextRead, 'script'],
    [page.nextThreads, 'threads']
  ]) {
    assert.ok(next.offset > 0)
    assert.deepEqual(next, { draft, base: 1, line: a.book, [mode]: true, offset: next.offset })
    const more = await a.read(next)
    assert.equal(more.total, mode === 'script' ? page.total : page.totalThreads)
    await assert.rejects(a.read({ ...next, line: 'other' }), /世界线/)
  }
  for (const extra of [
    { actor: 'lan' },
    { at: 1 },
    { query: '隐情' },
    { beat: 'scene-0' },
    { offset: 1 },
    { limit: 2 },
    { scene: { unit: 'main' } }
  ])
    await assert.rejects(a.read({ ...args, ...extra }), /作者/)
  await assert.rejects(a.read({ ...args, base: 2 }), /正史已更新/)
})

test('author handoff uses the last main scene, never a later side scene or a future plan', async (t) => {
  const first = sceneAt(1)
  first.history.end = '两个人还捏着纸的一端。'
  const side = sceneAt(2)
  side.threads = ['hidden']
  side.history.end = '幕后行动，不应成为主戏的停点。'
  const future = sceneAt(3)
  const a = writing(t, [first, side, advanceTo(2)], null)
  const baseline = await a.read()
  assert.equal(baseline.scriptEnding.beat, first.id)
  assert.equal(baseline.scriptEnding.end, first.history.end)
  assert.equal(baseline.scriptEnding.last[1].step, 'reply')
  const newer = await a.edit([future, advanceTo(3), sceneAt(4)])
  assert.equal(newer.scriptEnding.beat, future.id)
  assert.equal((await a.read({ draft: newer.draft })).scriptEnding.beat, future.id)
  assert.equal((await a.read()).scriptEnding.beat, first.id)
})

test('author comparison reads the new paragraph, but suspends it as a verified handoff until its unit is revised', async (t) => {
  const a = writing(t, [
    sceneAt(1), sceneAt(2), advanceTo(2),
    ...previous(1, 'lan', '旧的收笔。'), ...previous(2, 'lan', '她没有回头。')
  ], null)
  const compare = { scene: { unit: 'old-2', continuity: true }, manuscript: true }
  const was = await a.read(compare)
  assert.equal(was.before.text, '旧的收笔。')
  assert.equal(was.sameView.unit, 'old-1')
  const id = was.before.page
  const change = await a.edit([{ op: 'passage.write', id, text: '另一个回答。' }])
  const now = await a.read({ ...compare, draft: change.draft })
  assert.equal(now.before.text, '另一个回答。')
  assert.notEqual(now.before.version, was.before.version)
  assert.equal(now.before.state, 'review')
  assert.equal(now.sameView, undefined)
  assert.deepEqual(await a.read(compare), was)
})
