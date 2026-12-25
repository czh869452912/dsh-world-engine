import { checked } from './preflight-fixture.mjs'
import { scriptedScene } from '../scripts/fixture-scene.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { applyBatch } from '../dist/application/operations.js'
import { blank, evaluate } from '../dist/project/schema.js'
import { bookFields, profileFor, kinds, templates } from '../dist/project/dossier.js'
import { settingChanges } from '../dist/project/settingChanges.js'
import { graph } from '../dist/knowledge/graph.js'
import { query } from '../dist/knowledge/query.js'
import { scopedRead } from '../dist/knowledge/scope.js'
import { dispatch } from '../dist/dsh/remote.js'
import { Library } from '../dist/project/store.js'
import { binding } from '../dist/dsh/binding.js'
import { registerCompact } from '../dist/dsh/compact.js'
import { campus } from '../dist/sample/campus.js'
import { pact } from '../dist/sample/pact.js'
import { tide } from '../dist/sample/tide.js'
import { mind } from '../dist/engine/index.js'
import { attachments, mediaLimit, mediaMime } from '../dist/project/media.js'

const person = {
  kind: 'character',
  id: 'h',
  name: '岚',
  profile: { 性别: '不适用', 身份: '潮汐计算机', 代际: 0, 退役: false }
}
const edit = (p, ...ops) => applyBatch(p, ops, 'draft')
const put = (item) => ({ op: 'entity.put', item })
const patch = (profile) => ({ op: 'entity.patch', ref: 'character:h', profile })

test('every kind has a stable core, and old profiles stay sparse until edited', () => {
  const old = { ...blank('剧团'), entities: kinds.map((kind) => ({ kind, name: '灯', id: 'h' })) }
  const snapshot = evaluate(old)
  assert.deepEqual(snapshot.project.entities, old.entities)
  const result = edit(old, ...old.entities.map(put))
  for (const { kind, profile } of result.project.entities) {
    assert.deepEqual(Object.keys(profile), templates[kind].core)
    assert.ok(Object.values(profile).every((v) => v === '待定'))
    assert.throws(() => edit(old, put({ kind, name: '新', id: 'q', profile: {} })), /必填/)
  }
  assert.deepEqual(profileFor('character'), { 性别: '待定', 身份: '待定' })
  assert.deepEqual(result.events, snapshot.events)
  assert.equal(result.through, 0)
  assert.equal(old.entities[0].profile, undefined)
})

test('profile edits preserve aliases, scalar types, false and zero, and reject malformed input', () => {
  const p = edit(blank('灯'), put({ ...person, aliases: ['阿岚'], summary: '无人灯塔' })).project
  for (const profile of [
    { 性别: '' },
    { 性别: false },
    { 性别: null },
    { 身份: ' ' },
    { ' 姓名': '空' },
    { 称号: '字'.repeat(801) },
    { 技能: { 名称: '计算' } },
    JSON.parse('{"__proto__":"a"}'),
    Object.fromEntries(Array.from({ length: 31 }, (_, i) => ['k' + i, i]))
  ])
    assert.throws(() => edit(p, patch(profile)))
  assert.throws(() => edit(p, put({ ...person, name: ' ' })))
  const next = edit(p, patch({ 身份: '天气计算机', 频段: '长波', 退役: null }))
  const [e] = next.project.entities
  assert.equal(e.profile.代际, 0)
  assert.equal(e.profile.退役, undefined)
  assert.equal(e.profile.性别, '不适用')
  assert.equal(e.summary, '无人灯塔')
  assert.deepEqual(e.aliases, ['阿岚'])
  assert.equal(query(next, { query: '长波' }).results[0].ref, 'character:h')
  assert.equal(graph(next).nodes.get('character:h').data.profile.身份, '天气计算机')
  assert.equal(settingChanges(p, next.project)[0].fields.length, 3)
  const sparse = edit(next.project, put({ name: '改名', id: 'h', kind: 'character' }))
  assert.deepEqual(sparse.project.entities[0].profile, e.profile)
  assert.equal(p.entities[0].profile.退役, false)
})

test('shared keys come from this book and kind, without copying anyone’s field values', () => {
  const entries = [
    person,
    {
      kind: 'character',
      profile: { 性别: '待定', 身份: '值班员', 曾用名: '私密名字', 退役: false, 代际: '第五' }
    },
    { kind: 'lore', profile: { 范围: '全境', 内容: '天黑', 例外: '岚' } }
  ]
  assert.deepEqual(bookFields('character', entries), [
    { key: '代际', type: 'mixed', count: 2 },
    { key: '退役', type: 'boolean', count: 2 },
    { key: '曾用名', type: 'string', count: 1 }
  ])
  assert.equal(bookFields('object', entries).length, 0)
})

test('incomplete dossier filtering happens before pagination and includes unregistered actors', () => {
  const view = evaluate({
    ...blank('群像'),
    entities: Array.from({ length: 46 }, (_, i) => ({
      ...person,
      id: String(i),
      profile: i % 2 ? person.profile : undefined
    })),
    horizon: 1,
    actions: [{ id: 'first', at: 1, actor: '影子' }]
  })
  const options = { type: 'character', limit: 20 }
  const every = query(view, options, undefined, true, 'all')
  assert.equal(every.total, 47)
  assert.equal(every.incomplete, 24)
  const first = query(view, options, undefined, true, 'incomplete')
  const second = query(view, { ...options, offset: first.nextOffset }, undefined, true, 'incomplete')
  assert.equal(second.total, 24)
  assert.equal(second.nextOffset, null)
  const refs = [...first.results, ...second.results].map((r) => r.ref)
  assert.equal(new Set(refs).size, 24)
  assert.ok(refs.includes('character:影子'))
  assert.ok(!refs.includes('character:1'))
})

function fixture(t) {
  const db = new Library(':memory:')
  t.after(() => db.close())
  const tools = new Map()
  registerCompact(
    { tools: { register: (x) => tools.set(x.name, x) } },
    db,
    (e) => binding(db, e.agent.session.id),
    true
  )
  const invoke = async (name, args = {}) =>
    JSON.parse(await tools.get(name).execute(args, { name, agent: { session: { id: 'a' } }, callId: name }))
  const run = (action, session = 'a') =>
    dispatch(db, { session, action: { book: db.bound(session), ...action } })
  return { db, run, invoke, tools }
}

test('new author samples use their own fields without changing outcomes, prose or character knowledge', (t) => {
  for (const [sample, build] of Object.entries({ campus, pact, tide })) {
    const { db, run } = fixture(t)
    const title = '异题材样本'
    const { head } = run({ op: 'create', name: title, sample })
    const source = evaluate(build(title, db.registry), db.registry)
    const expected = JSON.parse(JSON.stringify(source))
    assert.deepEqual(head.events, expected.events)
    assert.deepEqual(head.project.passages, expected.project.passages)
    const index = graph(head)
    for (const sheet of head.project.entities) {
      const ref = sheet.kind + ':' + sheet.id
      assert.deepEqual(index.nodes.get(ref).data.profile, sheet.profile, ref)
      if (sheet.kind === 'character') assert.deepEqual(mind(head, sheet.id), mind(expected, sheet.id))
    }
    assert.ok(head.project.entities.length >= 3)
  }
})

test('draft, step replay and approval project different baselines and honor visibility', async (t) => {
  const { db, run, invoke, tools } = fixture(t)
  assert.match(tools.get('world_edit').description, /性别/)
  assert.match((await invoke('world_read')).next, /性别/)
  await assert.rejects(
    invoke('world_edit', { changes: [put({ ...person, profile: { 性别: 2, 身份: '测试' } })] }),
    /性别/
  )
  assert.equal(db.bound('a'), undefined)
  const initial = await invoke('world_edit', {
    changes: [
      put(person),
      put({ kind: 'faction', name: '试验站', id: 'h' }),
      { op: 'relation.put', item: { from: 'character:h', to: 'faction:h', label: '代管', id: 'r' } }
    ]
  })
  assert.deepEqual(initial.changes.incomplete, [{ ref: 'faction:h', fields: ['性质', '目标'] }])
  const { request } = await invoke('world_submit', { draft: initial.draft })
  run({ op: 'decide', request, approve: true })
  const book = db.bound('a')
  db.bind('b', book)
  assert.equal((await invoke('world_read')).entities[0].profile.性别, '不适用')
  assert.deepEqual((await invoke('world_read')).profileFields, [
    { kind: 'character', fields: { 代际: 'number', 退役: 'boolean' } }
  ])
  assert.deepEqual(
    run({ op: 'catalog', base: 1, dossiers: true, incomplete: true }).results.map((n) => n.ref),
    ['faction:h']
  )
  const first = await invoke('world_edit', { changes: [patch({ 身份: '领航机', 密级: '隐秘档案' })] })
  const trace = () => run({ op: 'movement', base: 1 }).draft
  assert.equal(trace().movement.nodes.find((e) => e.change).detail, undefined)
  assert.equal(trace().movement.context.length, 1)
  assert.equal(run({ op: 'movement', base: 1 }, 'b').draft, null)
  const second = await invoke('world_edit', {
    draft: first.draft,
    changes: [
      { op: 'remove', type: 'relation', id: 'r' },
      ...scriptedScene({ id: 'c', at: 1, chapter: '零点', actor: 'h', paragraphs: ['天亮了。'] }),
      { op: 'entity.put', kind: 'thread', id: 'nightwatch', name: '夜巡' },
      {
        op: 'beat.put',
        id: 'patrol',
        history: { format: 1, kind: 'note', text: '查询海况。' },
        threads: ['nightwatch'],
        title: '查询',
        intent: '安排夜巡',
        choice: '查询海况。',
        stakes: '可能搁浅',
        attempt: {
          id: 'night',
          actor: 'h',
          at: 1,
          fragment: {
            track: 'nightwatch',
            origin: 'scene-c',
            offstage: true,
            title: '查询',
            detail: '查询海况。'
          }
        }
      }
    ]
  })
  const { task, movement } = trace()
  assert.equal('movement' in second, false)
  assert.equal('passageChanges' in second, false)
  assert.equal(movement.links.filter((link) => link.change === '移除').length, 1)
  assert.equal(movement.moments.find((v) => v.id === 'night').after.scene, '零点')
  assert.equal(movement.moments.length, 2)
  const replay = (step) => run({ op: 'task', task, step }).movement
  assert.equal(replay(1).nodes.find((n) => n.ref === 'character:h').fields.length, 2)
  assert.equal(replay(2).nodes.find((n) => n.ref === 'character:h').fields, undefined)
  const submitted = await invoke('world_submit', await checked(invoke, second.draft))
  assert.deepEqual(replay(2).moments, movement.moments)
  const get = { op: 'read', request: submitted.request }
  assert.deepEqual(run(get).movement, movement)
  assert.deepEqual(run({ op: 'card', call: 'world_submit' }).movement, movement)
  assert.equal(db.head(book).request, request)
  run({ op: 'decide', request: submitted.request, approve: true })
  assert.equal(run({ op: 'movement', base: 2 }).draft, null)
  assert.throws(trace, /版本/)
  assert.deepEqual(run(get).movement, movement)
  for (const mode of ['reader', 'character']) {
    const slice = scopedRead(db, book, { request: submitted.request, mode, at: 1, cut: 1, actor: 'h' })
    assert.doesNotMatch(JSON.stringify(slice), /隐秘档案|领航机|查询海况/)
  }
})

test('versioned attachments use explicit references for all six kinds, including legacy person links', () => {
  const base = blank('舞台')
  base.entities = kinds.map((kind) => ({ kind, name: '塔', id: 'h' }))
  for (const kind of [...kinds, 'person']) {
    const ref = (kind === 'person' ? 'character' : kind) + ':h'
    const item = {
      mediaId: 'tower',
      name: '塔',
      target: '草图',
      credit: '稿件',
      uri: 'https://invalid.test',
      kind: 'image',
      links: [{ kind, id: 'h' }]
    }
    const v = edit(base, { op: 'asset.put', item })
    assert.equal(attachments(v.project.assets, ref).length, 1)
    assert.ok(
      graph(v)
        .links.get(ref)
        .some((edge) => edge.from === 'asset:tower@1')
    )
    const drop = { op: 'remove', type: 'entity', id: ref }
    assert.throws(() => edit(v.project, drop), /asset:tower@1/)
    const copy = edit(v.project, drop, { op: 'asset.unlink', id: 'tower@1', ref })
    assert.equal(copy.project.assets[0].links.length, 0)
  }
})

const pixel =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFgAI/ScL2WQAAAABJRU5ErkJggg=='

test('only local author proposals import media, scoped by book and exact revision', async (t) => {
  const { db, run, invoke } = fixture(t)
  const initial = await invoke('world_edit', { changes: [put(person)] })
  const { request: source } = await invoke('world_submit', { draft: initial.draft })
  const { book } = run({ op: 'decide', request: source, approve: true })
  const data = pixel
  const media = {
    op: 'importMedia',
    source,
    ref: 'character:h',
    name: '校样',
    credit: '本人',
    target: '立绘',
    mime: 'image/png',
    data
  }
  for (const invalid of [
    { ref: 'character:missing' },
    { data: 'abcd' },
    { mime: 'image/svg+xml' },
    {
      mime: 'video/webm',
      data: Buffer.from('\x1a\x45\xdf\xa3webm' + '\x00'.repeat(102), 'latin1').toString('base64')
    },
    { data: Buffer.from('\x89PNG\r\n\x1a\n', 'latin1').toString('base64') },
    { data: data + '==' },
    { mime: 'audio/wav' },
    { source: 'stale' },
    { mediaId: 'remote' },
    { data: Buffer.alloc(mediaLimit + 1, 0).toString('base64') }
  ])
    assert.throws(() => run({ ...media, ...invalid }))
  assert.equal(db.head(book).project.assets.length, 0)
  const { request } = run(media)
  const item = run({ op: 'read', request })
  const entry = item.project.assets[0]
  assert.match(entry.uri, /^world-media:[a-f0-9]{64}$/)
  assert.equal(item.movement.links[0].layer, '素材')
  assert.equal(item.movement.links[0].from, media.ref)
  assert.equal(JSON.stringify(item).includes(data), false)
  const preview = { op: 'previewMedia', request, asset: entry.mediaId + '@1' }
  assert.deepEqual(run(preview), { data, mime: media.mime })
  assert.throws(() => run({ ...preview, request: source }))
  assert.throws(() => run({ ...preview, asset: 'file:///abc' }))
  run({ op: 'decide', request, approve: true })
  assert.throws(() => run(media), /正史/)
  const second = run({ ...media, mediaId: entry.mediaId, source: request })
  run({ op: 'decide', request: second.request, approve: false })
  assert.equal(db.head(book).project.assets.length, 1)
  assert.equal(db.read(second.request).project.assets[1].revision, 2)
  assert.equal(run({ ...preview, request: second.request, asset: entry.mediaId + '@2' }).data, data)
  const separate = run({ op: 'create', name: '别书', sample: false }, 'b')
  assert.throws(() => run(preview, 'b'), /书稿/)
  const copied = db.propose(separate.book, 1, '同一个地址', item.project)
  assert.throws(() => run({ ...preview, request: copied.request }, 'b'), /本地素材/)
  assert.equal(JSON.stringify(run({ op: 'state' })).includes(data), false)
})

test('a failed file write rolls back its proposal and a reopened fork shares the original bytes', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-dossier-'))
  const file = join(dir, 'book.db')
  let db = new Library(file)
  const audit = new DatabaseSync(file)
  t.after(() => {
    db.close()
    audit.close()
    rmSync(dir, { recursive: true, force: true })
  })
  db.createBound('a', { ...blank('灯塔'), entities: [person] })
  const run = (action) => dispatch(db, { session: 'a', action: { book: db.bound('a'), ...action } })
  const source = db.head(db.bound('a')).request
  const image = {
    op: 'importMedia',
    source,
    ref: 'character:h',
    name: '灯光',
    target: '亮度',
    credit: '校样',
    mime: 'image/png',
    data: pixel
  }
  audit.exec(`CREATE TRIGGER no_space BEFORE INSERT ON world_media
              BEGIN SELECT RAISE(ABORT, 'no space'); END;`)
  assert.throws(() => run(image), /no space/)
  assert.equal(db.list().length, 1)
  audit.exec('DROP TRIGGER no_space')
  const { request } = run(image)
  run({ op: 'decide', request, approve: true })
  const recipe = { kind: 'fork', source: request, name: '夜航' }
  const { token } = run({ op: 'linePlan', recipe })
  const fork = run({ op: 'linePlan', recipe, token }).lines[1].book
  run({ op: 'lineSwitch', target: fork })
  db.close()
  db = new Library(file)
  const head = db.head(fork)
  const mediaId = head.project.assets[0].mediaId
  assert.equal(run({ op: 'previewMedia', request: head.request, asset: mediaId + '@1' }).data, pixel)
  const second = run({ ...image, source: head.request, mediaId })
  run({ op: 'decide', request: second.request, approve: true })
  assert.equal(db.head(fork).project.assets.length, 2)
  assert.equal(db.read(request).project.assets.length, 1)
  assert.equal(audit.prepare('SELECT COUNT(*) AS n FROM world_media').get().n, 1)
})

test('file types use constrained OS aliases, never an arbitrary script or data URI', () => {
  assert.equal(mediaMime({ name: 'a.WAV', type: 'audio/x-wav' }), 'audio/wav')
  assert.equal(mediaMime({ name: 'a.WebM', type: '' }), 'video/webm')
  assert.equal(mediaMime({ name: 'a.jpg', type: 'application/octet-stream' }), 'image/jpeg')
  assert.equal(mediaMime({ name: 'x.png', type: 'image/svg+xml' }), undefined)
  assert.equal(mediaMime({ name: 'x.__proto__', type: '' }), undefined)
  const script = 'data:text/html,untrusted'
  const before = blank('引用')
  const after = {
    ...before,
    assets: [{ name: '旧图', kind: 'image', target: '形象', credit: '作者', uri: script }]
  }
  assert.doesNotMatch(JSON.stringify(settingChanges(before, after)), /data:|untrusted/)
  const other = { ...after, assets: [{ ...after.assets[0], uri: 'file:///private.png' }] }
  assert.match(settingChanges(after, other)[0].detail, /已更换引用/)
})
