# 自动推进无法送审 · 换机交接

2026-12-25 · 分支 `codex/script-and-works` · [排查基线 c374d19](https://github.com/czh869452912/dsh-world-engine/commit/c374d198cec46ef79012f00f83323aa7aaaf388e) · Windows、Node 24.22.3、官方 TypeScript DSH 0.3.0-rc.1。以下为修复前的诊断记录。

**后续实现**　[多视角跟随与验收](perspectives.md)记录了来源复核、原位修订和 DSH 子会话。当前分支可直接运行 `node --test --test-name-pattern="second POV|changed perception|changed outcome" tests/progression.test.mjs`（先构建）。下方临时用例保留为旧行为说明，当前版无需追加。

**已复现的触发顺序**　独立视角 A 写完首场 → 给同一剧本场次补视角 B 的感知，整场升版 → B 写完。A 的引文仍有效，跟随队列显示已完成，但 A 的成稿仍指向旧版剧本。交付检查要求复核，工具又把主智能体引向被隔离规则禁止的 `work.write`。改走 `writeView` 时队列已空。这个循环足以阻断送审。

## 现场证据

只读对照同一任务的 DSH 工具回执与草稿快照。下表的步骤是已保存的草稿版本，失败调用不会增加步骤。

| 步骤 | 观察 |
| --- | --- |
| 5 → 6 | A 首场原本 `ready=true`。4 个 `beat.step` 修改两步的感知并新增两步。A 选用的 12 条材料、成稿单元和正文逐项未变，`result.sources` 从匹配变为不匹配。首次出现「剧本来源版本已变化，请核对原稿或改写。」 |
| 7 | B 完成同场，`validation.follow.remaining=0`，`production.remaining=1`。随后仍可推进剧情。 |
| 18 | 首次送审同时缺目标、跟随和来源复核。 |
| 21 | 4/4 个目标、5 场剧本、两视角共 5+1 场成稿。仅剩 A 首场来源问题。两次送审均返回 `blocked`、`request=null`。 |
| 22 | 最后保存了 `hold`。本次草稿仍在原机，没有产生待审核单。仅解除暂停仍会遇到来源检查。 |

三个连续回合共 81 次主智能体工具调用，32 次标记 `isError`，其中包括 1 次中止、6 次因尚未 `validated` 而被拒的预检，以及 9 次独立写稿的正文或引文校验报错。3 次 `world_submit` 均为业务拦截，未计入这 32 次。正文或引文错误合并了多种原因，不能据此认定具体字段。下方用合法输出也能复现阻塞。末次送审后仅观察到一次 `world-progress` 提醒，未见宿主无限重启回合。

## 从哪里排查

1. [跟随覆盖](../../src/application/follow.ts#L60)按[引文有效性](../../src/project/historyReview.ts#L56)计数。[交付检查](../../src/project/productionReview.ts#L126)还比较整场版本。此处应同时保留“已写”和“需要复核”两种信息。
2. [工具回执](../../src/dsh/compact.ts#L193)在跟随清空后给出通用 `work.write` 指引。[独立写稿保护](../../src/application/tasks.ts#L306)会拒绝主智能体替换成稿或手动编排。[子智能体调度](../../src/application/viewWriter.ts#L54)只接受有下一场计划的请求，暂停时也会拒绝。
3. [作者复核](../../src/project/productionReview.ts#L195)要求已采纳基线中存在同一份原稿。本轮新写的 A 没有这个前身，无法生成 `confirmation`。不能假定作者界面有可点的确认按钮。[预检和送审](../../src/application/tasks.ts#L803)应继续保留校验。

## 换机复现

总仓库切到 `codex/script-and-works` 后执行以下命令。也可直接检出插件同名分支，从 `npm ci` 开始。复现使用[公开样例](../../scripts/fixture-progression.mjs)、内存库和模拟模型，无需 API 密钥或原机数据。

```sh
git pull --ff-only
git submodule update --init --recursive -- dsh-world-engine
cd dsh-world-engine
npm ci
npm run build
```

临时将下段追加到 [tests/progression.test.mjs](../../tests/progression.test.mjs)，运行 `node --test --test-name-pattern="isolated follow after" tests/progression.test.mjs`。**通过表示复现旧故障**。已在基线上验证。

```js
test('isolated follow after a second POV facet', async (t) => {
  const { edit, write, view, call, db, book } = fixture(t, { auto: true, settings: multiple })
  let r = await edit([sceneAt(1), advanceTo(1)], undefined, {
    milestones: [targets[0]], reached: [checkpoint(1, 1)]
  })
  r = await write(r.draft)
  const b = view(r).project.beats[0]
  const s = b.history.steps[1]
  const extra = { id: 'more', viewer: 'zhou', via: 'touch', text: '木头硌着膝盖。' }
  r = await edit([{
    op: 'beat.step', id: b.id, version: b.version, step: s.id,
    replace: { ...s, facets: [...s.facets, extra] }
  }], r.draft)
  r = await write(r.draft)
  assert.equal(r.validation.journey.complete, true)
  assert.equal(r.validation.follow.remaining, 0)
  assert.equal(r.production.remaining, 1)
  assert.match(r.validation.production[0].reason, /剧本来源版本已变化/)
  assert.match(r.next, /work\.write/)
  assert.equal(review(db, book, r.draft.split('@')[0], r.step, true).confirmation, undefined)
  await assert.rejects(edit([{
    op: 'work.write', unit: r.production.next.unit, paragraphs: ['重写首场。']
  }], r.draft), /独立视角/)
  await assert.rejects(write(r.draft), /没有可交给/)
  await assert.rejects(call('world_read', { draft: r.draft, preflight: true }), /validation/)
  const sent = await call('world_submit', { draft: r.draft })
  assert.equal(sent.status, 'blocked')
  assert.equal(sent.request, null)
})
```

**已验证的对照**　将第一次 `write` 移到 `beat.step` 之后，连续写两次。保留目标完成和缺场为零的断言，后续改查 `r.status === 'validated'`，再执行 `await call('world_submit', await checked(call, r.draft))`，结果为 `pending`。

## 基线排查时的建议

- 先把上面的复现改成恢复路径回归。区分取材和实际后果均未变、可见材料确实改变两种情况。前者评估为本稿新增明确的复核入口，后者让原独立视角针对原单元修订。同步核对来源、依据与 `viewWrites` 证明，保留隔离和作者审批，不直接放宽版本检查。
- 让 `next` 只推荐当前有权限执行的操作。同一步反复遇到相同阻塞且无合法操作时，明确暂停并报告卷、场、原因，避免继续试写、删场、绑定或预检。
- 验收时覆盖两种写稿顺序、真实取材变化、暂停后恢复。确认不重写无关视角、不重复追加正文，复核后只生成一张 `pending` 审核单，作者采纳前正史不变。最后运行 `npm run verify`。
