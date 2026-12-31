# 交接 · 续写文风、场景接续与场外行动

2026-12-31 · [议题 #8](https://github.com/czh869452912/dsh-world-engine/issues/8) · [合并请求 #9](https://github.com/czh869452912/dsh-world-engine/pull/9) · 分支 `codex/storytelling-8`，目标 `main`

**接手先看**　代码、作者入口、固定输入回归和本地试读材料已经提交。当前实现截至 [8498867](https://github.com/czh869452912/dsh-world-engine/commit/8498867c24dedaac917a6e72427ab74dec435c09)。本次交接保留 PR 待审，未合并、未发版。议题还留有一项需要真实模型多章写作和独立读者评估。请在同一议题追加结果。

## 可以直接复现的场面

读者看到林岚去柜台取信。裴宁在幕后一通电话就能让她取不到信。林岚可以察觉周叔没有把手松开，却不会因为这次试演知道是谁来过电话。

1. 已有普通目标和规则时，推进剧情会照旧裁决，无需追加模型调用。角色只有文字动机时，先用 `world_read({offstage:true})` 找出缺的行动条件。已发生的事用 `sources` 引用，避免演两遍。
2. 需要角色临场决定时，先采纳含 `offer` 的即时规则，再在「创作设置」打开「允许场外人物独立选择回应」。选择「故事推进」或「自动推进」，另开新稿。具体操作见[柜台留件例子](../reference/offstage.md#需要人物自己拿主意时)。
3. 「审阅 → 任务」展开「场外行动」，看留件是否成功、主戏取件是否受阻。`offstage.main` 优先给最近三项，`moreMain` 表示未展开的数量。用 `world_read({draft,offstage:true})` 沿 `nextRead` 查全段及较早行动的影响。等待、尝试失败、未回应分开记录。
4. 写剧本接 `scriptEnding` 的末两步与收场。小说只向相应视角传递获准片段上的 `pace` 和 `transition`。核对接缝用 `world_read({draft,scene:{work:"main",unit:"本场ID",continuity:true},manuscript:true})`。作者可以同时连读两边，独立写手只能使用符合知情范围的前文。[写作与连读说明](../overview/native.md#给本场留出节奏)

## 变更与入口

从 [c3750c4](https://github.com/czh869452912/dsh-world-engine/tree/c3750c43bb34e99b5af535203720122ee3693fb3) 开始。以下提交可以逐步对照。

| 提交 | 变更 |
| --- | --- |
| [0fa6362](https://github.com/czh869452912/dsh-world-engine/commit/0fa6362) | 调研、原创例稿与离线测量基线 |
| [196168b](https://github.com/czh869452912/dsh-world-engine/commit/196168b) | 分开设定、剧本、手稿与修订的写作要求，按可见片段传递节奏和转场 |
| [39e5e5f](https://github.com/czh869452912/dsh-world-engine/commit/39e5e5f) | 按实际末句续写，连读相邻原稿，区分读者顺序与同一人物上次经历 |
| [432c275](https://github.com/czh869452912/dsh-world-engine/commit/432c275) | 自动检查完整推进区间，按证据回溯场外影响 |
| [f12988a](https://github.com/czh869452912/dsh-world-engine/commit/f12988a) | 授权后把未决选择交给独立角色，应用层复核并保存一次行动 |
| [472d7e0](https://github.com/czh869452912/dsh-world-engine/commit/472d7e0) | 六组各六轮的固定输入对照和本地匿名试读页 |
| [8498867](https://github.com/czh869452912/dsh-world-engine/commit/8498867) | 显示最近三项影响，补齐分页证据，在任务页展示选择与成败 |

| 需要核查的问题 | 源码与测试 |
| --- | --- |
| 表达选择、材料过滤、接到哪里 | [写手提示](../../src/dsh/viewpoint.ts)、[原文与场记](../../src/application/continuity.ts)、[截取边界](../../src/project/excerpts.ts)、[接续测试](../../tests/storytelling.test.mjs) |
| 同刻送达、失效、日程、交汇与分页 | [区间扫描](../../src/application/offstage.ts)、[影响测试](../../tests/offstage.test.mjs) |
| 委派、等待、取消与恢复 | [宿主权限](../../src/dsh/offstage.ts)、[候选筛选](../../src/application/roleChoices.ts)、[稿步复核](../../src/application/roleEdit.ts)、[消息与规则依据](../../src/project/reply.ts)、[宿主边界测试](../../tests/role-edit.test.mjs) |
| 角色误信、同刻竞争与六轮对照 | [选择测试](../../tests/role-choices.test.mjs)、[多轮测量](../../scripts/measure-continuation.mjs)、[浏览器用例](../../scripts/check-offstage.mjs) |

## 已执行的验证

使用 Node.js 24.22.3。在插件仓库根目录执行以下命令。浏览器验证需要 Chrome，宿主流程使用官方 TypeScript DSH Web 0.3.0-rc.1 和临时书库。若未在开发目录安装宿主，用环境变量 `DSH_CLI` 指向官方包的 `lib/bin.js`。

```sh
npm ci
npm run verify
node scripts/measure-storytelling.mjs
npm run test:offstage
npm run test:story-reader
npm run test:native
```

- 最后一次 `npm run verify` 通过 794 项测试。完整原生套件在场外任务页收尾前通过。收尾后另跑 `test:offstage`，验证开启、子会话工具隔离、取件失败、作者展开任务详情、采纳与撤权。试读页宽窄屏、导入、保留标记、揭晓和导出通过。
- 离线测量连续两次输出一致。六组各有五个交接点。规则组零次额外委派，独立选择留件组一次，两组均在 T2 留件、T3 阻止取件。撤掉第十三封关键口信后不触发，角色选择等待时也能取件。灯按日程亮灭，守灯人没有收到口令，全程沉默。[逐组对照](roadmap.md#源码验收--续写与场外行动)
- 这些测试使用固定工具输入或本机固定模型回复。它们能检验送达、调用、引文、权限、稿步与重放。它们不能判断人物口吻是否自然，也没有证明自由模型能自行写好六场。

配套的跨章回归另外通过 11 项，包含四章阅读、八章交接、34 章重建、32 回隐藏回目对照和三种官方 Web 输入方式。复验使用本地测试材料。

## 继续工作时的边界

- 默认的检查只读，涵盖从当前正史到稿尾的区间。额外委派只处理本步实际新增的时间段。已配置的行动与目标优先。讨论、整理、补稿、只读试演、普通模式和宿主闲置不自动调用场外角色。
- 授权限定当前会话、世界线和已开启的新任务。每步最多两次委派，每稿累计最多六次。每个角色仅收到一封已送达的消息、部分本人认知和获准文字，可选一个尝试、等待或请作者判断。它只能使用 `structured_output`。费用取决于宿主与模型，委派次数不能替代费用上限。
- 仅支持有 `sets` 的即时回应。每次被采用的选择用一个单时刻目标保存，受现有全书 100 个目标和每步 50 项操作的上限约束。超出预算会留下待核对提示。长篇使用前要关注历史目标占用。没有通用的自由支线生成器，纯文字中的暗示和情感断裂仍要靠作者连读。
- 不在引擎重放或数据库事务内等待模型。旧稿重读不得再派发，导入工程不得带回授权。改动消息或获准选项后，旧尝试可能需要暂停或移除再核对。送审和采纳保持原有分离。

## 下一步从文学效果开始

1. 先读[原调研](storytelling-research.md)和[试写方案](storytelling-trials.md#先试一次匿名连读)。保存[匿名试读页](storytelling-reader.html)到本机打开，下载样例 JSON。六组内置例稿只用于熟悉流程。导入真实试稿之前把版本换成中性代号，映射表交另一人保管。
2. 在有授权的模型与预算下，固定素材、模型版本、采样设置和篇幅。比较基线、单改写法、单改接续和合用四组。至少覆盖原场续接、换线回来和主动跳时。另跑连续六轮只发「继续写」，记录作者干预、漏写反应、场外实际影响和调用量。
3. 请读者先标出具体句段，再揭晓版本。分别报告口吻、连读断点、读者偏好、改稿耗时与不应披露的信息。允许平局或两版都不喜欢。出现泄密、错线或重放分歧时先修复。不要按形容词数量或角色出场配额验收。
4. 在 [#8](https://github.com/czh869452912/dsh-world-engine/issues/8) 更新测试版本、材料类型、样本数量、结果和未解决问题。公开仓库只留可公开的例子或匿名统计，原稿、私有评语、账户和宿主配置留在本机。
