import assert from 'node:assert/strict'
import { editTask, submit } from '../dist/application/tasks.js'
import { dispatch } from '../dist/dsh/remote.js'
import { authorBrief } from '../dist/application/brief.js'

function longBook(db, head) {
  const { book } = head
  const session = db.trace(book)[0].session
  const names = [
    '运粮',
    '账本',
    '封港',
    '返航',
    '密信',
    '旧旗',
    '藏钥',
    '暗潮',
    '空仓',
    '渔汛',
    '调包',
    '引航',
    '追债',
    '雨夜',
    '暗礁',
    '失踪',
    '换印'
  ]
  const operations = [
    ...names.map((name, i) => ({
      op: 'entity.put',
      item: {
        kind: 'thread',
        id: 'line-' + (i + 11),
        name,
        summary: i === 16 ? '老师用铜章调换旧凭据。' : '港务调查尚无新消息。'
      }
    })),
    {
      op: 'entity.put',
      item: { kind: 'character', id: '季白', name: '季白', summary: '守灯人的老师，保管铜章。' }
    },
    { op: 'chapter.append', id: 'first', chapter: '一 · 点灯', at: 1, paragraphs: ['第一盏灯亮了。'] },
    { op: 'chapter.append', id: 'next', chapter: '二 · 靠岸', at: 2, paragraphs: ['渡船靠岸。'] }
  ]
  const result = editTask(
    db,
    book,
    { task: 'prepare', base: head.base + 1, step: 0, objective: '准备样书', operations },
    true,
    session
  )
  const { request } = submit(db, book, result.task, result.step)
  dispatch(db, { session, action: { op: 'decide', book, request, approve: true } })
  const original = db.head(book)
  assert.doesNotMatch(JSON.stringify(JSON.parse(authorBrief(db, original)).threads), /换印/)
  return original
}

export async function threadJournal({ page, click, wait, inspectBook }) {
  const input = page.locator('[data-composer-input]:visible').first()
  const done = page.getByText(/已完成，用时/)
  const run = async (step, prompt) => {
    const before = inspectBook((db, head) => head)
    const n = await done.count()
    const start = Date.now()
    await input.fill(prompt)
    await input.press('Enter')
    await done.nth(n).waitFor({ timeout: 240000 })
    const pending = inspectBook((db, head) => {
      assert.equal(head.request, before.request)
      const requests = db.list().filter((e) => e.book === head.book && e.status === 'pending')
      console.log(
        'turn',
        step,
        Math.round((Date.now() - start) / 1000),
        's',
        db.tasks(head.book).map((t) => t.status)
      )
      assert.equal(requests.length, 1, 'Expected one review')
      return db.read(requests[0].request)
    })
    const p = pending.project
    const linkedCount = pending.events.filter((e) => e.fragment?.origin).length
    console.log({
      through: pending.through,
      relations: p.relations?.length || 0,
      events: pending.events.length,
      linked: linkedCount,
      passages: p.passages.length
    })
    await wait('审阅 1')
    await click('审阅 1')
    const proposal = page
      .locator('.dwProposal')
      .filter({ hasText: '对比基线 v' + (before.base + 1) })
      .first()
    await proposal.waitFor()
    await click('采纳正文和世界')
    await wait('审阅 0')
    await click('概览')
    assert.equal(
      inspectBook((db, head) => head.request),
      pending.request
    )
    return pending
  }
  if (process.argv.includes('--long-threads')) {
    const original = inspectBook(longBook)
    const revised = await run(
      'many-threads',
      '在第一章点灯的同一刻，补记老师季白把一枚铜章藏进灯罩。已有一条叫「换印」的暗线，请找到它原有的编号，挂回第一章。不要改正文、其他线索或当前时间。送审。'
    )
    assert.equal(revised.through, original.through)
    assert.deepEqual(revised.project.passages, original.project.passages)
    assert.deepEqual(revised.project.entities, original.project.entities)
    const added = revised.events.filter((e) => !original.events.some((x) => x.id === e.id))
    assert.equal(added.length, 1)
    assert.equal(added[0].fragment.track, 'line-27')
    assert.equal(added[0].fragment.origin, 'scene-first')
    assert.equal(added[0].at, 1)
    console.log('long journal complete')
    return
  }
  const linked = (view) => {
    const scenes = new Map(
      view.project.passages.map((p) => [p.event, view.events.find((e) => e.id === p.event)?.at])
    )
    return view.events.filter(
      (e) => e.status === 'success' && scenes.get(e.fragment?.origin) === e.at && !scenes.has(e.id)
    )
  }
  const base = await run(
    'settings',
    '只搭设定，不写剧情和正文。雾港有守灯人苏池、她的老师季白、货运帮的信使林涧。季白是灯塔署署长，灯塔署和货运帮一直竞争。暗线有两条，分别叫「偷运灯芯」和「伪造航图」，各自由信使和老师推动。请把这些关系和线索整理好，交我审阅。'
  )
  const first = await run(
    'chapter',
    '试写第一章，150字左右。苏池点起雾灯却看到第二座灯塔。这一刻信使应当在码头动手，老师在办公室也有准备。只写苏池看见的内容，场外进展留在世界里。交给我审阅。'
  )
  const next = await run('continuation', '继续写下一章，100字左右。她听见有人敲门。')
  const revision = await run(
    'backfill',
    '补记到第一章点亮雾灯的同一刻，老师当时还把一枚备用印章压进航图夹层里。挂到伪造航图这条暗线上，不要改正文或推进当前时间，交给我审阅。'
  )
  assert.equal(base.events.length, 0)
  assert.ok(base.project.relations?.length >= 2)
  assert.equal(base.project.entities.filter((e) => e.kind === 'thread').length, 2)
  assert.equal(base.project.passages.length, 0)
  assert.ok(first.project.passages.length > 0 && next.through > first.through)
  assert.equal(
    new Set(linked(first).map((e) => e.fragment.track)).size,
    2,
    'Both threads must advance alongside the opening scene'
  )
  assert.ok(
    linked(next).some((e) => e.at > first.through),
    'Open continuation should consider offstage consequences'
  )
  assert.ok(
    linked(revision).some((e) => e.at <= first.through && !next.events.some((old) => old.id === e.id)),
    'Backfill must land on the first scene'
  )
  assert.equal(revision.through, next.through)
  assert.deepEqual(revision.project.passages, next.project.passages)
  console.log('four-turn journal complete')
}
