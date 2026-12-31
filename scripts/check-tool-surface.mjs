// Capture the official host's actual function definitions and exercise
// advanced fields absent from the initial projection. No remote model.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { webFixture, fixtureReply } from './dsh-web-fixture.mjs'
import { rehearsal } from '../tests/continuity-fixture.mjs'

const fixture = webFixture()
const done = '工具验证结束。'
let step = 0,
  problem,
  metrics,
  original,
  derived,
  relation,
  continuity
function decide(tools, messages) {
  const previous = () => JSON.parse(messages.findLast((m) => m.role === 'tool').content)
  switch (++step) {
    case 1: {
      const world = tools.filter((f) => f.name.startsWith('world_'))
      assert.equal(world.length, 5)
      metrics = {
        characters: world.reduce(
          (n, { name, description, parameters }) =>
            n + JSON.stringify({ name, description, parameters }).length,
          0
        ),
        fields: world.reduce((n, f) => n + Object.keys(f.parameters.properties).length, 0),
        byTool: Object.fromEntries(
          world.map(({ name, parameters }) => [
            name,
            { visible: Object.keys(parameters.properties).length, required: parameters.required ?? [] }
          ])
        )
      }
      assert.ok(metrics.characters <= 5400)
      assert.equal(world.find((f) => f.name === 'world_edit').parameters.properties.fromDraft, undefined)
      return ['world_read', { capabilities: [...Object.keys(metrics.byTool), 'entity.put'] }]
    }
    case 2: {
      const guides = previous()
      metrics.available = 0
      for (const [name, entry] of Object.entries(metrics.byTool)) {
        const { parameters } = guides.find((guide) => guide.id === name)
        entry.available = Object.keys(parameters.properties).length
        metrics.available += entry.available
        assert.deepEqual(entry.required, parameters.required ?? [])
        assert.ok(entry.available >= entry.visible)
      }
      assert.ok(metrics.fields < metrics.available)
      assert.equal(guides.find((g) => g.id === 'world_edit').parameters.properties.fromDraft.type, 'string')
      const domain = guides.find((g) => g.id === 'characters')
      return ['world_edit', { title: '桥', changes: [domain.inputs[0].example] }]
    }
    case 3: {
      const edited = previous()
      assert.equal(edited.status, 'validated')
      original = edited.draft
      return [
        'world_edit',
        {
          fromDraft: original,
          objective: '借阅',
          changes: [
            { op: 'entity.put', kind: 'object', name: '信' },
            { op: 'relation.put', from: 'character:林岚', to: 'object:信', label: '借阅' }
          ]
        }
      ]
    }
    case 4: {
      const edited = previous()
      assert.equal(edited.status, 'validated')
      derived = edited.draft
      assert.notEqual(derived, original)
      return [
        'world_read',
        {
          draft: derived,
          refs: ['character:林岚'],
          include: ['related', 'event', 'edit'],
          labels: ['借阅']
        }
      ]
    }
    case 5: {
      const joined = previous()
      assert.equal(joined.draft, derived)
      assert.equal(joined.results[0].data.name, '林岚')
      assert.equal(joined.results[0].edit.fields.title, 'name')
      assert.equal(joined.relations[0].to, 'object:信')
      assert.equal(joined.results[0].neighbors.total, 0)
      return ['world_read', { draft: original, unlinked: true }]
    }
    case 6:
      assert.equal(previous().entities[0].ref, 'character:林岚')
      return ['world_query', { draft: derived, type: 'relation', query: '借阅', include: ['edit'] }]
    case 7: {
      const { results, line, base, draft } = previous()
      assert.equal(draft, derived)
      assert.equal(results.length, 1)
      const { ref, edit } = results[0]
      relation = ref
      assert.equal(edit.mode, 'patch')
      assert.equal(edit.fields.title, 'changes.label')
      assert.equal(edit.target.op, 'relation.patch')
      assert.equal('relation:' + edit.target.id, ref)
      return ['world_edit', { line, base, draft, changes: [{ ...edit.target, changes: { title: '代管' } }] }]
    }
    case 8: {
      const { status, draft } = previous()
      assert.equal(status, 'validated')
      assert.notEqual(draft, derived)
      return ['world_read', { draft, refs: [relation], include: ['edit'] }]
    }
    case 9: {
      const [edited] = previous().results
      assert.equal(edited.title, '代管')
      assert.equal(edited.data.label, '代管')
      assert.equal(edited.data.from, 'character:林岚')
      assert.equal(edited.data.to, 'object:信')
      assert.equal(edited.data.title, undefined)
      return ['world_read', { draft: derived, refs: [relation], include: ['edit'] }]
    }
    case 10: {
      const [prior] = previous().results
      assert.equal(prior.title, '借阅')
      assert.equal(prior.edit.mode, 'readOnly')
      assert.equal(prior.edit.target, undefined)
      return ['world_read', { capabilities: ['state.bind'] }]
    }
    case 11: {
      const [guide] = previous()
      const bind = guide.inputs[0].example
      continuity = guide.continuity
      const scene = {
        op: 'beat.put',
        id: '授勋',
        title: '接剑',
        threads: ['正文'],
        intent: '参加授勋',
        choice: '接下佩剑',
        stakes: '誓言生效',
        attempt: { id: '授勋', at: 2, actor: '林岚' },
        history: {
          format: 1,
          kind: 'scene',
          act: '序',
          order: 1,
          heading: '日 · 大厅',
          present: ['林岚'],
          silent: true,
          start: '林岚上前一步。',
          steps: [
            {
              id: '接剑',
              kind: 'action',
              actor: '林岚',
              text: '林岚接剑，晋为一阶骑士。',
              links: [{ ref: bind.ref, role: '受勋者', keys: [bind.key] }]
            }
          ],
          end: '林岚佩剑退下。'
        }
      }
      return [
        'world_edit',
        {
          draft: original,
          changes: [
            bind,
            { op: 'event.put', id: '起点', at: 1, sets: { [bind.key]: bind.values[0] } },
            scene,
            { op: 'advance', to: 2 }
          ]
        }
      ]
    }
    case 12: {
      const report = previous()
      assert.equal(report.consequences.pending, 1)
      return ['world_read', report.consequences.read]
    }
    case 13: {
      const { draft, items } = previous()
      assert.equal(items[0].step, '接剑')
      assert.equal(items[0].before[0].value, '无位阶')
      return ['world_edit', { draft, changes: [continuity.change] }]
    }
    case 14: {
      const fixed = previous()
      assert.equal(fixed.status, 'validated', JSON.stringify(fixed.validation)?.slice(0, 1200))
      assert.equal(fixed.consequences.pending, 0)
      return ['world_read', { ...continuity.read, draft: fixed.draft }]
    }
    case 15: {
      const { results, draft } = previous()
      assert.equal(results[0].data.profile.骑士位阶, '无位阶')
      return ['world_read', { ...continuity.read, draft, at: 2 }]
    }
    case 16: {
      const { results, draft } = previous()
      assert.equal(results[0].data.profile.骑士位阶, '一阶')
      assert.equal(results[0].data.state[0].source, '授勋')
      return ['world_edit', { draft, changes: rehearsal() }]
    }
    case 17: {
      const { consequences, draft } = previous()
      assert.equal(consequences.pending, 22)
      const id = consequences.samples[0].id
      return [
        'world_edit',
        { draft, changes: [], checkpoint: { reviewed: [{ id, reason: '首招使用道具剑。' }] } }
      ]
    }
    case 18: {
      const { consequences } = previous()
      assert.equal(consequences.pending, 21)
      assert.equal(consequences.reviewed, 1)
      return ['world_read', consequences.reviewedRead]
    }
    case 19: {
      const { total, items } = previous()
      assert.equal(total, 1)
      assert.equal(items[0].reviewed, '首招使用道具剑。')
      return null
    }
    default:
      throw Error('unexpected call')
  }
}
const model = createServer(async (req, res) => {
  try {
    const chunks = []
    for await (const part of req) chunks.push(part)
    const { tools = [], messages } = JSON.parse(Buffer.concat(chunks).toString())
    const functions = tools.map((t) => t.function).filter(Boolean)
    if (!functions.some((f) => f.name === 'world_edit')) return fixtureReply(res, null, '桥')
    fixtureReply(res, problem ? null : decide(functions, messages), done)
  } catch (error) {
    problem ??= error
    fixtureReply(res, null, done)
  }
})
try {
  model.listen(0, '127.0.0.1')
  await once(model, 'listening')
  const { page, errors } = await fixture.start({
    link: process.env.DSH_TEST_PLUGIN,
    endpoint: 'http://127.0.0.1:' + model.address().port + '/v1'
  })
  await page.getByText('请选择模型', { exact: true }).first().click()
  await page.getByText('World Fixture', { exact: true }).last().click()
  const input = page.locator('[data-composer-input]:visible').first()
  await input.fill(
    '在测试库建人物，再另起一稿补上借阅关系。查出关系后将标题改为代管，核对新旧步骤。再回原稿记授勋，核对晋升前后的位阶，无需送审。'
  )
  await input.press('Enter')
  await page.getByText(done, { exact: true }).first().waitFor({ timeout: 30000 })
  if (problem) throw problem
  assert.equal(step, 19)
  await page.locator('.dwEntry [title="打开世界动态"]:visible').first().click()
  const panel = page.locator('.dwTerminal').last()
  await panel.getByText('审阅 0', { exact: true }).first().click()
  await panel.getByRole('button', { name: '任务', exact: true }).first().click()
  await panel.locator('.dwTaskRow').first().click()
  const summary = panel.locator('summary').filter({ hasText: '剧情后果 · 21 项待判断' })
  await summary.click()
  const list = summary.locator('..')
  const click = (name) => list.getByRole('button', { name, exact: true }).click()
  await click('查看全部待核对项')
  await list.getByText('1–20 / 21', { exact: true }).waitFor()
  await click('下一页')
  await list.getByText(/第22招/).waitFor()
  await click('上一页')
  await list.getByText(/第2招/).waitFor()
  await click('查看已判断理由')
  await list.getByText(/首招使用道具剑/).waitFor()
  await list.getByText(/本事件已改变.*持有\/佩剑/).waitFor()
  assert.ok(await list.evaluate((e) => e.scrollWidth <= e.clientWidth + 1))
  assert.deepEqual(errors, [])
  console.log(
    JSON.stringify({
      ...metrics,
      calls: step - 1,
      forkAndRead: true,
      relationTitle: true,
      stateContinuity: true,
      consequencePages: true
    })
  )
} finally {
  await fixture.close()
  model.close()
}
