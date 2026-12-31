import assert from 'node:assert/strict'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { get } from 'node:http'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'
import { bundle as pkg, cli, node, path } from './dsh.mjs'
import { project } from './fixture-scale.mjs'
import { Library } from '../dist/project/store.js'
import { bindInputs, compactCalls, findAction, manuscript, pixel } from '../tests/go-fixture.mjs'
import { rehearsal } from '../tests/continuity-fixture.mjs'

const file = (p) => pathToFileURL(p).href
const go = process.env.DSH_GO_ROOT
if (!go) throw Error('请用 DSH_GO_ROOT 指定 DSH Go 源码目录（含 runtime/bridge 和 sdk/plugin-kit）')
const bridge = file(resolve(go, 'runtime/bridge/dsh-go-bridge/lib/index.js'))
const bundle = process.env.DSH_GO_BRIDGE
const { checkView } = await import(file(resolve(go, 'sdk/plugin-kit/lib/view-check.js')))
const { mergeApply } = await import(file(resolve(go, 'runtime/bridge/dsh-go-bridge/lib/native/util.js')))
const caps =
  'v=1&app=2.3.3&locale=zh-CN&surfaces=composer.strip,panels,composer.tools,composer.commands,composer.mentions,message.fences,composer.docks,canvases&features=canvas,open-params,files&components=stack,row,text,metric,callout,list,actions,form,textField,segmented,chips,collapsible'
const home = mkdtempSync(join(tmpdir(), 'world-go-'))
const env = { ...process.env, PATH: path, DSH_HOME: home, DSH_WORLD_DB: join(home, 'fixture.db') }
delete env.DSH_WORLD_VIEWER
delete env.DSH_WORLD_GIT_HOME
const mirror = join(home, 'sync.git')
env.DSH_WORLD_GIT_REMOTES = JSON.stringify({ test: mirror })
const ids = join(home, 'sessions.json')
const bootstrap = join(home, 'sessions.mjs')
const waitFor = async (fn) => {
  for (let i = 0; i < 180; i++) {
    const value = fn()
    if (value) return value
    await delay(75)
  }
  throw Error('DSH Go fixture timed out')
}

let host, socket, db
try {
  execFileSync('git', ['init', '--bare', '--initial-branch=main', mirror], { windowsHide: true })
  // Exercise a stock SSH host with the bridge installed as a bundle,
  // or the path-mounted bridge used by Go's bundled runtime.
  if (bundle) {
    assert.ok(existsSync(bundle), 'DSH_GO_BRIDGE must point to a local bridge bundle')
    execFileSync(node, [cli, 'plugin', '--profile', 'web', 'add', resolve(bundle)], {
      env,
      stdio: 'pipe',
      windowsHide: true,
      timeout: 120000
    })
    console.log('PASS installed a separate DSH Go bridge in an isolated Web profile')
  }
  execFileSync(
    node,
    [
      cli,
      'plugin',
      '--profile',
      'web',
      'add',
      process.env.DSH_TEST_PLUGIN || 'link:' + process.cwd().replaceAll('\\', '/')
    ],
    { env, stdio: 'pipe', windowsHide: true, timeout: 120000 }
  )
  // Only the test host mounts this fixture. The actual plugin has no
  // test bypass and receives real session IDs assigned by DSH.
  writeFileSync(
    bootstrap,
    [
      "import { writeFileSync } from 'node:fs'",
      "import { randomUUID } from 'node:crypto'",
      "export const inject = ['sessionController', 'worldProject']",
      'export function apply(ctx) {',
      '  setTimeout(async () => {',
      '    const sessions = []',
      '    try {',
      "      for (const agentPreset of ['world', 'world', undefined, 'world', 'world', 'world', 'world'])",
      '        sessions.push(await ctx.sessionController.create({ cwd: ' +
        JSON.stringify(home) +
        ', agentPreset, sessionId: randomUUID() }))',
      '    } catch (e) { sessions.push({error: String(e)}) }',
      '    writeFileSync(' + JSON.stringify(ids) + ', JSON.stringify(sessions))',
      '  }, 1500)',
      '}'
    ].join('\n')
  )
  writeFileSync(
    join(home, 'profiles/web/cordis.patch.yml'),
    [
      '- insert:',
      ...(bundle ? [] : ['    - id: dsh-go-bridge', '      name: ' + JSON.stringify(bridge)]),
      '    - id: world-go-fixture',
      '      name: ' + JSON.stringify(file(bootstrap)),
      ''
    ].join('\n')
  )
  host = spawn(node, [cli, 'web', '--no-open', '--host', '127.0.0.1', '--port', '0'], {
    env,
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe']
  })
  const url = await new Promise((ok, fail) => {
    const timer = setTimeout(() => fail(Error('DSH startup timeout')), 60000)
    let output = ''
    const chunk = (data) => {
      output = (output + data).slice(-8192)
      const url = output.match(/http:\/\/127\.0\.0\.1:\d+\/\?token=[^\s]+(?=\s)/)?.[0]
      if (url) {
        clearTimeout(timer)
        ok(new URL(url))
      }
    }
    host.stdout.on('data', chunk)
    host.stderr.on('data', chunk)
    host.once('exit', (code) => {
      clearTimeout(timer)
      fail(Error('DSH exit ' + code))
    })
  })
  const login = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(30000) }).catch(() => {
    throw Error('DSH host login failed')
  })
  const cookie = login.headers
    .getSetCookie()
    .find((v) => v.startsWith('dsh-auth-'))
    ?.split(';')[0]
  assert.ok(cookie, 'Missing DSH login cookie')
  const api = async (route, body) => {
    const res = await fetch(url.origin + '/dsh-go/v1/' + route, {
      method: body ? 'POST' : 'GET',
      headers: { cookie, 'content-type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(25000)
    }).catch(() => {
      throw Error('DSH Go request failed for ' + route.split('?')[0])
    })
    assert.ok(res.ok, route.split('?')[0] + ' HTTP ' + res.status)
    return res.json()
  }
  const plugin = (await api('contributions?' + caps)).plugins.find((x) => x.pkg === pkg)
  assert.equal(plugin?.state, 'ok')
  assert.deepEqual(plugin.issues, [])
  for (const surface of [
    'composer.strip',
    'composer.tools',
    'composer.commands',
    'composer.mentions',
    'panels',
    'composer.docks',
    'message.fences',
    'canvases'
  ])
    assert.equal(plugin.contributes[surface]?.[0]?.ready, true, surface + ' not ready')
  await waitFor(() => existsSync(ids))
  const sessions = JSON.parse(readFileSync(ids, 'utf8'))
  assert.equal(sessions.find((x) => x.error)?.error, undefined)
  const [a, b, ordinary, unbound, subscriber, reader, rehearsalSession] = sessions.map((x) => x.sessionId)
  assert.equal(new Set(sessions.map((x) => x.sessionId)).size, 7)
  const check = (view, data, budget = 'panel') => {
    const parsed = checkView(view, { budget, data })
    // The SDK reports the host's automatic dark-mode contrast adjustment
    // for its own semantic colours as a note on every styled surface.
    assert.deepEqual(
      parsed.issues.filter((x) => x.kind !== 'note' || !x.message.includes('对比度')),
      []
    )
    return view
  }
  const view = async (sessionId, id = 'world') => {
    const x = await api('views/' + pkg + '/' + id + '?' + caps + '&sessionId=' + sessionId)
    if (id === 'world-dock') assert.ok(Buffer.byteLength(JSON.stringify(x.view)) < 12288)
    return bindInputs(check(x.view, x.data), x.data)
  }
  const invoke = async (sessionId, event, id = 'world', surface = 'panel') => {
    await delay(275) // Honour Go's per-plugin limit of four taps per second.
    const result = await api('invoke', {
      v: 1,
      pkg,
      id,
      surface,
      ...event,
      userGesture: event.action !== 'navigate',
      locale: 'zh-CN',
      scope: { sessionId, backend: 'dsh' }
    })
    assert.deepEqual(
      result.issues,
      [],
      surface + '/' + id + ' returned bridge issues: ' + JSON.stringify(result.issues)
    )
    return result.effects
  }
  const tap = async (session, label, values) =>
    invoke(session, findAction(await view(session), label, values))
  assert.match(JSON.stringify(await view(ordinary)), /主会话/)
  assert.match(JSON.stringify(await view(a)), /新建/)
  assert.match(JSON.stringify(await view(b)), /新建/)
  for (const id of ['atlas', 'desk']) {
    const files = await api('canvas/' + pkg + '/world-' + id + '/_manifest')
    assert.deepEqual(files.files.map((f) => f.path).sort(), [id + '.css', id + '.js', 'index.html'])
    // The archive may contain different line endings from this machine's
    // checkout. Compare against the exact files loaded by the test host.
    const installed = join(home, 'profiles/web/node_modules', pkg, 'dist/go-' + id)
    // Unlike fetch(), Go's bounded binary download preserves Content-Encoding
    // bytes. Its loopback cache replays only the MIME type to the WebView.
    for (const item of files.files) {
      const route =
        '/dsh-go/v1/canvas/' +
        pkg.split('/').map(encodeURIComponent).join('/') +
        '/world-' +
        id +
        '/' +
        item.path
      const raw = await new Promise((ok, fail) =>
        get(
          url.origin + route,
          {
            headers: { cookie, 'accept-encoding': 'gzip' },
            signal: AbortSignal.timeout(15000)
          },
          ok
        ).on('error', fail)
      )
      assert.equal(raw.statusCode, 200)
      assert.equal(raw.headers['content-encoding'], undefined, item.path + ' must reach WebView as-is')
      assert.match(raw.headers['cache-control'], /no-transform/)
      const bytes = []
      for await (const part of raw) bytes.push(part)
      const payload = Buffer.concat(bytes)
      assert.equal(payload.length, item.bytes)
      assert.ok(
        payload.equals(readFileSync(join(installed, item.path))),
        item.path + ' differs from the installed bytes'
      )
    }
  }
  console.log('PASS Go binary cache receives byte-identical uncompressed desk and atlas files')
  console.log('PASS official DSH sessions, preset guard and native surfaces')
  socket = new WebSocket(url.origin.replace('http:', 'ws:') + '/dsh-go/v1/stream', { headers: { cookie } })
  const received = []
  const streams = new Map()
  socket.addEventListener('message', (e) => {
    const msg = JSON.parse(e.data)
    if (msg.t === 'patch') {
      const prior = streams.get(msg.sub)
      assert.equal(prior?.rev, msg.base)
      msg.data = mergeApply(prior.data, msg.merge)
    }
    if (msg.t === 'data' || msg.t === 'patch') streams.set(msg.sub, msg)
    received.push(msg)
  })
  await waitFor(() => socket.readyState === 1)
  const send = (message) => socket.send(JSON.stringify(message))
  send({ t: 'hello', v: [1], locale: 'zh-CN', features: ['open-params', 'canvas', 'files'] })
  const welcome = await waitFor(() => received.find((m) => m.t === 'welcome'))
  const pick = async (id, label, name, mediaType, body, kind = 'pickFile') => {
    const [choice] = await invoke(id, { ...findAction(await view(id), label), stream: welcome.conn })
    assert.equal(choice?.type, kind)
    assert.ok(choice.request)
    assert.equal(choice.maxBytes, 8388608)
    const base = 'files/' + choice.request + '/'
    const query = '?stream=' + welcome.conn
    const res = await fetch(
      url.origin + '/dsh-go/v1/' + base + 'upload' + query + '&' + new URLSearchParams({ name, mediaType }),
      {
        method: 'POST',
        headers: { cookie, 'content-type': 'application/octet-stream' },
        body,
        signal: AbortSignal.timeout(25000)
      }
    )
    assert.equal(res.ok, true, 'Go picker upload HTTP ' + res.status)
    await delay(275)
    await api(base + 'complete' + query, { status: 'selected' })
  }
  const starter = await api('views/' + pkg + '/world-dock?' + caps)
  const start = findAction(check(starter.view, starter.data), '新建世界创作会话')
  const launch = () => invoke(undefined, { ...start, stream: welcome.conn }, 'world-dock', 'composer.docks')
  const opened = (await launch())[0]
  assert.equal(opened.page, 'session')
  assert.ok(opened.params.sessionId)
  findAction(await view(opened.params.sessionId), '已有作品')
  assert.equal((await launch())[0].type, 'toast')
  console.log('PASS empty chat → new world session → book selection without a model')
  send({ t: 'sub', sub: 'status', pkg, id: 'world-status', scope: { sessionId: a } })
  await waitFor(() => received.some((m) => m.sub === 'status' && m.data?.text?.includes('选择作品')))
  db = new Library(env.DSH_WORLD_DB)
  const one = await manuscript(db, a, '渡船')
  const two = await manuscript(db, b, '站台')
  await waitFor(() => received.some((m) => m.sub === 'status' && JSON.stringify(m).includes('待审 1')))
  assert.equal(db.head(db.bound(a)), null)
  const dock = await view(a, 'world-dock')
  assert.equal(
    (await invoke(a, findAction(dock, '查看待审'), 'world-dock', 'composer.docks'))[0].page,
    'panel:world'
  )
  const fence = async (content) => {
    const result = await api('fence/render', {
      v: 1,
      pkg,
      id: 'world-receipt',
      scope: { sessionId: a, messageId: 'message-1', backend: 'dsh' },
      language: 'world-review',
      content,
      locale: 'zh-CN'
    })
    assert.deepEqual(result.issues, [])
    return check(result.view)
  }
  assert.doesNotMatch(JSON.stringify(await fence(two.request)), /查看审阅/)
  const link = findAction(await fence(one.request), '查看审阅')
  const jump = () => invoke(a, link, 'world-receipt', 'message.fences')
  assert.equal((await jump())[0].page, 'panel:world')
  findAction(await view(a), '林岚')
  console.log('PASS live strip, dock, native review, message fence and receipt isolation')
  await tap(a, '采纳本稿')
  const approve = findAction(await view(a), '确认采纳')
  assert.match((await invoke(b, approve))[0].text, /更新/)
  assert.match((await invoke(a, approve))[0].text, /已采纳/)
  assert.match((await invoke(a, approve))[0].text, /更新/)
  assert.equal((await jump())[0].type, 'toast')
  assert.equal(db.head(db.bound(a)).base, 0)
  await waitFor(() => received.some((m) => m.sub === 'status' && JSON.stringify(m).includes('v1')))
  await tap(b, '记录领航员的身份')
  await tap(b, '退回并修订')
  const effects = await tap(b, '退回并修订', { note: '请核对身份' })
  assert.equal(effects[0].type, 'insert')
  assert.ok(effects[0].text.includes(two.draft))
  assert.equal(db.head(db.bound(b)), null)
  assert.equal(db.feedback(two.request), '请核对身份')
  console.log('PASS accept, replay guard, reject, persisted feedback and unsent revision')
  await tap(a, '档案关系')
  await tap(a, '林岚')
  await tap(a, '修改档案')
  const profile = await view(a)
  assert.match(JSON.stringify(findAction(profile, '提交待审稿').value.values), /林岚/)
  await invoke(a, findAction(profile, '提交待审稿', { summary: '熟悉进港航线。' }))
  assert.equal(db.head(db.bound(a)).project.entities[0].summary, undefined)
  assert.match(JSON.stringify(await view(a)), /采纳本稿/)
  assert.equal(db.submissions(db.bound(a), a).length, 1)
  assert.equal(db.bound(ordinary), undefined)
  console.log('PASS native dossier form → pending proposal without a canon write')
  await tap(a, '创作台')
  const homeView = await view(a)
  assert.ok(homeView.children.some((node) => node.type === 'chips'))
  const expand = findAction(homeView, '渡船')
  const full = await invoke(a, { ...expand, stream: welcome.conn })
  assert.equal(full[0].page, 'canvas:world-desk')
  send({ t: 'sub', sub: 'desk', pkg, id: 'world-desk', scope: { sessionId: a } })
  const deskFrame = (kind) =>
    waitFor(() => {
      const frame = streams.get('desk')?.data
      return frame?.kind === kind && frame
    })
  const deskHome = await deskFrame('home')
  assert.equal(deskHome.pending, 1)
  const activate = (frame, payload) =>
    invoke(
      a,
      { action: 'activate', value: { frame: frame.ticket, ...payload }, stream: welcome.conn },
      'world-desk',
      'canvas'
    )
  assert.deepEqual(await activate(deskHome, { tab: 'review' }), [])
  const reviewDesk = await deskFrame('review')
  const readOnly = findAction(reviewDesk.view, '采纳本稿')
  assert.equal((await activate(reviewDesk, readOnly.value))[0].page, 'panel:world-detail')
  assert.ok(findAction(await view(a, 'world-detail'), '确认采纳'))
  assert.equal((await view(a)).title, homeView.title)
  assert.equal(db.currentRevision(db.bound(a)), 1)
  assert.equal((await activate(deskHome, { tab: 'home' }))[0].type, 'toast')
  assert.deepEqual(await activate(reviewDesk, { tab: 'home' }), [])
  const backAtDesk = await deskFrame('home')
  assert.deepEqual(await activate(backAtDesk, findAction(backAtDesk.view, '关系图谱').value), [])
  const graph = await waitFor(() => streams.get('desk')?.data?.map && streams.get('desk').data)
  const index = graph.map.nodes.findIndex((n) => n.name === '林岚')
  assert.ok(index >= 0)
  const nodeInfo = await invoke(
    a,
    { action: 'explore', value: { op: 'open', ticket: graph.map.ticket, index }, stream: welcome.conn },
    'world-desk',
    'canvas'
  )
  assert.equal(nodeInfo[0].page, 'panel:world-detail')
  const modal = await view(a, 'world-detail')
  assert.ok(findAction(modal, '打开档案'))
  assert.ok(findAction(modal, '在图谱中定位'))
  assert.deepEqual(await activate(graph, { tab: 'desk' }), [])
  assert.equal((await deskFrame('home')).pending, 1)
  assert.equal((await view(a)).title, homeView.title)
  send({ t: 'unsub', sub: 'desk' })
  console.log('PASS Go desk opens a pending item and delegates confirmation to the native panel')
  await tap(a, '世界线')
  await tap(a, db.head(db.bound(a)).project.branch)
  await tap(a, 'v1　' + db.head(db.bound(a)).label)
  await tap(a, '试演两种走向')
  await tap(a, '对照试演结果', { a: '入港', b: '留在海上' })
  await tap(a, '预览走向甲', { first: '港口' })
  const createLine = findAction(await view(a), '确认创建世界线')
  assert.equal(db.lines(db.bound(a)).length, 1)
  await invoke(a, createLine)
  assert.equal(db.lines(db.bound(a))[1].name, '港口')
  assert.equal(db.head(db.bound(a)).base, 0)
  console.log('PASS native trial and explicit branch confirmation')
  await tap(a, '创作台')
  await tap(a, '世界图谱')
  const mapButton = findAction(await view(a), '打开交互图谱')
  const showAtlas = await invoke(a, { ...mapButton, stream: welcome.conn })
  assert.equal(showAtlas[0].page, 'canvas:world-atlas')
  send({ t: 'sub', sub: 'behind', pkg, id: 'world', scope: { sessionId: a, backend: 'dsh' } })
  await waitFor(() => streams.has('behind'))
  send({ t: 'sub', sub: 'map', pkg, id: 'world-atlas', scope: { sessionId: a } })
  const model = await waitFor(() => received.find((m) => m.sub === 'map' && m.data?.nodes?.length)?.data)
  assert.equal(model.nodes[0].name, '林岚')
  const effectsBefore = await invoke(
    a,
    { action: 'explore', value: { op: 'layer', layer: 'all', ticket: model.ticket }, stream: welcome.conn },
    'world-atlas',
    'canvas'
  )
  assert.deepEqual(effectsBefore, [])
  const all = await waitFor(() => received.find((m) => m.sub === 'map' && m.data?.layer === 'all')?.data)
  const beforeOpen = received.length
  const openNode = await invoke(
    a,
    {
      action: 'explore',
      value: { op: 'open', ticket: all.ticket, index: all.nodes.findIndex((n) => n.name === '林岚') },
      stream: welcome.conn
    },
    'world-atlas',
    'canvas'
  )
  assert.equal(openNode[0].page, 'panel:world')
  await waitFor(() => received.slice(beforeOpen).some((m) => m.t === 'stale' && m.sub === 'behind'))
  const dossier = findAction(await view(a), '打开档案')
  assert.notEqual(dossier.action, mapButton.action)
  await invoke(a, dossier)
  findAction(await view(a), '修改档案')
  await tap(a, '创作台')
  await tap(a, '审阅稿件')
  await tap(a, db.submissions(db.bound(a), a)[0].label)
  await tap(a, '待审稿图谱')
  const locate = findAction(await view(a), '在图谱中定位')
  assert.notEqual(locate.action, mapButton.action)
  const positioned = await invoke(a, { ...locate, stream: welcome.conn })
  assert.match(JSON.stringify(positioned), /图谱已定位/)
  const proposalMap = await waitFor(
    () => received.find((m) => m.sub === 'map' && m.data?.source === 'picked')?.data
  )
  assert.match(proposalMap.nodes[0].detail, /熟悉进港航线/)
  assert.equal(proposalMap.nodes[0].mark, '变更')
  assert.equal(proposalMap.comparison.base, 1)
  const mapAction = (op, ticket) =>
    invoke(a, { action: 'explore', value: { op, ticket }, stream: welcome.conn }, 'world-atlas', 'canvas')
  assert.deepEqual(await mapAction('changes', proposalMap.ticket), [])
  const changedMap = await waitFor(
    () => received.find((m) => m.sub === 'map' && m.data?.comparison?.only)?.data
  )
  assert.equal(changedMap.total, 1)
  assert.equal((await mapAction('compare', changedMap.ticket))[0].page, 'panel:world')
  assert.match(JSON.stringify(await view(a)), /资料变更/)
  await invoke(
    a,
    { action: 'explore', value: { op: 'open', ticket: changedMap.ticket, index: 0 }, stream: welcome.conn },
    'world-atlas',
    'canvas'
  )
  const previewMap = JSON.stringify(await view(a))
  assert.match(previewMap, /只读/)
  assert.doesNotMatch(previewMap, /打开档案|引用到对话/)
  console.log('PASS offline atlas resources, subscribed map and native node drill-down')
  await tap(a, '创作台')
  await tap(a, '导出迁移')
  await tap(a, '导出完整工程')
  await tap(a, '确认保存到会话目录')
  const saved = await view(a)
  const filename = JSON.stringify(saved).match(/world-v1-[a-f0-9-]+\.dshworld/)?.[0]
  assert.ok(filename, 'No workspace file was created')
  const archive = readFileSync(join(home, 'world-exports', filename))
  const [folder] = await invoke(a, { ...findAction(saved, '打开导出目录'), stream: welcome.conn })
  assert.equal(folder.page, 'files')
  assert.equal(folder.params.path, 'world-exports')
  await tap(unbound, '导入工程')
  await pick(unbound, '从设备选择', filename, 'application/octet-stream', archive)
  assert.equal(db.bound(unbound), undefined)
  await tap(unbound, '确认导入副本', { title: '渡船副本' })
  assert.notEqual(db.bound(unbound), db.bound(a))
  assert.equal(db.lines(db.bound(unbound)).length, 2)
  console.log('PASS confirmed workspace export, native file picker and independent import')
  const transferred = async (id, expected) => {
    for (let attempt = 0; attempt < 50; attempt++) {
      await delay(350)
      const tree = await view(id)
      if (tree.title === '正在同步') continue
      assert.match(JSON.stringify(tree), expected)
      return
    }
    throw Error('Native Git transfer did not finish')
  }
  await tap(a, '创作台')
  await tap(a, '导出迁移')
  await tap(a, '同步工程')
  await tap(a, '核对工程仓库', { url: 'dsh://test' })
  await tap(a, '确认推送完整工程')
  await transferred(a, /已推送完整工程/)
  assert.match(JSON.stringify(await tap(a, '复制订阅链接')), /dsh:\/\/test/)
  await tap(subscriber, '订阅工程')
  await tap(subscriber, '预览订阅', { url: 'dsh://test' })
  await transferred(subscriber, /订阅并打开副本/)
  assert.equal(db.bound(subscriber), undefined)
  await tap(subscriber, '订阅并打开副本', { title: '同步副本' })
  assert.notEqual(db.bound(subscriber), db.bound(a))
  assert.equal(db.lines(db.bound(subscriber)).length, 2)
  await tap(subscriber, '导出迁移')
  await tap(subscriber, '同步工程')
  await tap(subscriber, '检查更新')
  await transferred(subscriber, /远端没有新版本/)
  await tap(subscriber, '推送完整工程')
  await tap(subscriber, '确认推送完整工程')
  await transferred(subscriber, /内容未变化/)
  const copyBook = db.bound(subscriber)
  const [receivedDraft] = db.submissions(copyBook, subscriber)
  assert.equal(receivedDraft.call, null)
  await tap(subscriber, '创作台')
  await tap(subscriber, '审阅稿件')
  await tap(subscriber, receivedDraft.label)
  await tap(subscriber, '采纳本稿')
  await tap(subscriber, '确认采纳')
  assert.equal(db.head(copyBook).project.entities[0].summary, '熟悉进港航线。')
  assert.equal(db.submissions(db.bound(a), a).length, 1)
  console.log('PASS native Git subscription, unchanged push and imported review isolated from the original')

  await tap(a, '创作台')
  await tap(a, '导出迁移')
  await tap(a, '工作分支')
  await tap(a, '建立本地版本库')
  await tap(a, '核对分支仓库', { url: 'dsh://test' })
  await tap(a, '确认推送分支')
  await transferred(a, /已与远端分支一致/)
  const branchStatus = (id) => db.versions.status(id, db.bound(id), db.head(db.bound(id)).request)
  const branchLink = branchStatus(a).subscription
  assert.ok(JSON.stringify(await tap(a, '复制订阅链接')).includes(branchLink))
  await tap(a, '断开分支关联')
  const before = db.versions.catalog()
  await tap(reader, '订阅工程')
  await tap(reader, '预览订阅', { url: branchLink })
  await transferred(reader, /工作分支预览/)
  await tap(reader, '返回')
  assert.equal(db.bound(reader), undefined)
  assert.deepEqual(db.versions.catalog(), before)
  assert.equal(branchStatus(a).remote, undefined)
  await tap(reader, '预览订阅', { url: branchLink })
  await transferred(reader, /工作分支预览/)
  await tap(reader, '打开工作副本', { branch: '试读' })
  const copyBranch = branchStatus(reader)
  assert.equal(copyBranch.branch, '试读')
  assert.equal(copyBranch.remote, undefined)
  assert.equal(branchStatus(a).remote, undefined)
  console.log('PASS native branch preview, cancel and independent rename leave existing copies disconnected')
  await tap(unbound, '档案关系')
  await tap(unbound, '林岚')
  await tap(unbound, '档案素材')
  await pick(unbound, '从相册选择', 'lin.png', 'image/png', pixel, 'pickImage')
  await tap(unbound, '提交素材待审', { name: '立绘', target: '人物配图', credit: '本人绘制' })
  await tap(unbound, '查看书稿素材')
  await tap(unbound, '立绘')
  assert.match(JSON.stringify(await view(unbound)), /本人绘制/)
  await tap(unbound, '预览图片')
  const image = (await view(unbound)).children.find((c) => c.type === 'image')
  assert.match(image?.src, /^data:image\/webp;base64,/)
  assert.ok(!image.src.includes(pixel.toString('base64')))
  await tap(unbound, '返回')
  assert.doesNotMatch(JSON.stringify(await view(unbound)), /data:image/)
  assert.equal(db.head(db.bound(unbound)).project.assets.length, 0)
  console.log('PASS native image picker and author-only media review')
  await tap(unbound, '创作台')
  await tap(unbound, '创作设置')
  await tap(unbound, '添加跟随视角')
  await tap(unbound, '跟随原手稿')
  await tap(unbound, '选择视角')
  await tap(unbound, '人物限知')
  await tap(unbound, '林岚')
  await tap(unbound, '写稿方式')
  await tap(unbound, '可查设定')
  await tap(unbound, '随场推荐')
  await tap(unbound, '林岚 · 身份')
  await tap(unbound, '加入可查设定', { from: '0' })
  await tap(unbound, '预览并保存')
  assert.equal(db.authorSettings(unbound, db.bound(unbound)).follow, false)
  await tap(unbound, '确认保存设置')
  assert.equal(db.authorSettings(unbound, db.bound(unbound)).views[0].references[0].field, '身份')
  await tap(unbound, '继续创作')
  await tap(unbound, '续写范围')
  await tap(unbound, '写 3 场')
  await tap(unbound, '自然分章')
  const continuation = await tap(unbound, '填入续写要求', { direction: '写到港口' })
  assert.equal(continuation[0].type, 'insert')
  assert.match(continuation[0].text, /writeView:true/)
  assert.match(continuation[0].text, /写到港口/)
  console.log('PASS viewpoint grant preview, isolated writing and continuation')
  {
    const { call } = compactCalls(db, rehearsalSession)
    const draft = await call('world_edit', {
      title: '排演',
      objective: '复核交剑',
      changes: [{ op: 'entity.put', kind: 'character', name: '林岚' }, ...rehearsal()]
    })
    assert.equal(draft.consequences.pending, 22)
    const saved = await call('world_edit', {
      draft: draft.draft,
      changes: [],
      checkpoint: { reviewed: [{ id: draft.consequences.samples[0].id, reason: '首招使用道具剑。' }] }
    })
    assert.equal(saved.consequences.pending, 21)
    const openReview = (label) => tap(rehearsalSession, label)
    await openReview('创作记录')
    await openReview('复核交剑')
    await openReview('校验与送审')
    await openReview('查看待核对项')
    await openReview('下一页')
    assert.match(JSON.stringify(await view(rehearsalSession)), /第10招/)
    await openReview('返回')
    if (!JSON.stringify(await view(rehearsalSession)).includes('查看已判断理由')) await openReview('返回')
    await openReview('查看已判断理由')
    await openReview('小周 · 伤者')
    const detail = JSON.stringify(await view(rehearsalSession))
    assert.match(detail, /首招使用道具剑/)
    assert.match(detail, /本事件已改变.*持有\/佩剑/)
    assert.equal(db.head(db.bound(rehearsalSession)), null)
    console.log('PASS pending consequences, second page and review reasons without accepting the draft')
  }
  const long = opened.params.sessionId
  db.createBound(long, project(1000).project)
  const snapshot = db.head(db.bound(long))
  const size = db.snapshotBytes(snapshot.request)
  await tap(long, '索引')
  await tap(long, '查找功能', { query: '分镜' })
  assert.match(JSON.stringify(await view(long)), /新建作品/)
  await tap(long, '创作台')
  const suggest = async (sessionId, query) => {
    const response = await api('mentions/query', {
      v: 1,
      query,
      prefix: 'world',
      scope: { sessionId, backend: 'dsh' },
      locale: 'zh-CN'
    })
    assert.ok(!response.timedOut)
    return response.items.filter((x) => x.pkg === pkg)
  }
  assert.deepEqual(await suggest(ordinary, '林'), [])
  const [match] = await suggest(long, '第1000盏灯')
  assert.equal(match.label, '第1000盏灯')
  assert.ok(match.insertText.includes('"beat:b1000"'))
  assert.equal((await invoke(long, {}, 'world-command-read', 'composer.commands'))[0].page, 'panel:world')
  console.log('PASS native slash command and versioned mentions on a 1k scene book')
  await tap(long, '世界剧本')
  const directory = await view(long)
  const directoryBytes = Buffer.byteLength(JSON.stringify(directory))
  assert.doesNotMatch(JSON.stringify(directory), /第1000盏灯|第999盏灯/)
  await invoke(long, findAction(directory, '读最新一节'))
  const last = await view(long)
  const textBytes = Buffer.byteLength(JSON.stringify(last))
  assert.match(JSON.stringify(last), /第1000盏灯/)
  assert.ok(size > 1000000 && directoryBytes < 12000 && textBytes < 12000)
  console.log('PASS 1000 scenes, bytes', { snapshot: size, directory: directoryBytes, latest: textBytes })
  await tap(long, '节点与改编')
  await tap(long, '主手稿 · 第 1000 场')
  await tap(long, '写稿材料与授权')
  const brief = JSON.stringify(await view(long))
  assert.match(brief, /螃蟹/)
  assert.doesNotMatch(brief, /林岚伸手按亮/)
  await tap(long, '允许独立写稿者取材')
  await tap(long, '撤销本场授权')
  await tap(long, '返回')
  await tap(long, '制作试样')
  await tap(long, '第 1 处')
  await tap(long, '保留本地试样', { simulation: '静默长镜头' })
  assert.equal(db.sampleCounts(db.bound(long))[0].unit, 'u1000')
  await tap(long, 'v1 · 第 1 处')
  assert.match(JSON.stringify(await view(long)), /静默长镜头/)
  console.log('PASS production, writer grant and local sample replay')
  await tap(long, '创作台')
  await tap(long, '阅读作品')
  await tap(long, '手稿正文')
  await tap(long, '查找正文')
  await tap(long, '查找段落', { query: '第987盏灯' })
  await tap(long, '第 987 段 · 第99章')
  await tap(long, '修改段落')
  const change = await view(long)
  const unchanged = findAction(change, '提交正文待审')
  assert.match(JSON.stringify(unchanged.value.values), /第987盏灯/)
  await invoke(long, findAction(change, '提交正文待审', { text: '第987盏灯亮了。北风吹来。' }))
  findAction(await view(long), '采纳本稿')
  assert.doesNotMatch(db.head(db.bound(long)).project.passages[986].text, /北风吹来/)
  console.log('PASS full-length manuscript search, prefilled edit and pending-only review')
  await tap(long, '逐项对照')
  await tap(long, '正文')
  await tap(long, '第 987 段 · 第99章')
  await tap(long, '正文内容')
  const exact = JSON.stringify(await view(long))
  assert.match(exact, /正文 › 第 987 段 · 第99章 › 正文内容/)
  assert.match(exact, /沙子被照得雪白.*北风吹来/)
  for (let i = 0; i < 4; i++) await tap(long, '返回')
  console.log('PASS native field comparison, paragraph position and return to the same review')
  await tap(long, '剧情演进')
  const events = await view(long)
  assert.ok(Buffer.byteLength(JSON.stringify(events)) < 12000)
  await invoke(long, findAction(events, '第987盏灯'))
  await tap(long, '本稿第 987 段')
  const comparison = JSON.stringify(await view(long))
  assert.match(comparison, /沙子被照得雪白/)
  assert.match(comparison, /北风吹来/)
  console.log('PASS changed scene and exact before/after passage in a 1000-scene proposal')
  send({ t: 'sub', sub: 'replay', pkg, id: 'world-atlas', scope: { sessionId: long } })
  const frameAt = (at) => waitFor(() => received.find((m) => m.sub === 'replay' && m.data?.at === at)?.data)
  const end = await frameAt(1000)
  const playback = (op, ticket) =>
    invoke(long, { action: 'explore', value: { op, ticket }, stream: welcome.conn }, 'world-atlas', 'canvas')
  assert.deepEqual(await playback('play', end.ticket), [])
  for (const at of [0, 1, 2]) {
    const tick = await frameAt(at)
    assert.equal(tick.playing, true)
    assert.ok(Buffer.byteLength(JSON.stringify(tick)) < 32768)
  }
  assert.deepEqual(await playback('pause', (await frameAt(2)).ticket), [])
  await delay(1250)
  assert.ok(!received.some((m) => m.sub === 'replay' && m.data?.at === 3))
  console.log('PASS one play gesture streams successive story ticks and pauses on the 1000-scene book')
} finally {
  db?.close()
  socket?.close()
  if (host && host.exitCode === null) {
    const end = once(host, 'exit')
    host.kill()
    await end
  }
  rmSync(home, { recursive: true, force: true, maxRetries: 3, retryDelay: 250 })
}
