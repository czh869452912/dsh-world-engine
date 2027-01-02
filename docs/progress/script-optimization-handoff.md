# 换机开发交接 · 剧本与作品

**后续进展**　从本次交接继续的测量、改动与复验见[长篇工作台与跨版本证据](workspace-loading.md)。下文保留交接时的基线，真实模型、独立盲读、迁移和发布仍需另行安排。

更新于 2026-12-24。当前开发分支为 `codex/script-and-works`。本轮功能提交为 [`acabce5`](https://github.com/czh869452912/dsh-world-engine/commit/acabce591fff349206b32744516df18ae2ad3959)，前一版为 `73e7235`。后续交接文档提交也应保留。包版本仍为 `0.1.0-alpha.6`，本轮改动尚未发版，换机请检出源码。

**当前停点**　剧本审查 R1–R9 的本轮工程改动已落地。最后修复了跨两次采纳的漏检。手改原段会暂停该段披露，若原文中的旧引文依旧存在，下一次更改或删除来源时仍会提示核对。对应回归为 `tests/production-flow.test.mjs` 中的 `a suspended citation`。没有待连接的会话或必须从旧机复制的数据库。建议从下文的长篇首载优化开始。

## 在另一台电脑上恢复

只开发本插件时可以直接取得产品仓库。

```bash
git clone --branch codex/script-and-works https://github.com/czh869452912/dsh-world-engine.git
cd dsh-world-engine
git merge-base --is-ancestor acabce591fff349206b32744516df18ae2ad3959 HEAD
git log -2 --oneline
```

如果由上层仓库管理，先检出其 `codex/script-and-works` 分支，再在上层根目录执行下面的命令。两种方式任选一种即可。

```bash
git submodule update --init --recursive -- dsh-world-engine
git submodule status -- dsh-world-engine
cd dsh-world-engine
git merge-base --is-ancestor acabce591fff349206b32744516df18ae2ad3959 HEAD
git switch -c dev/script-followup
```

`merge-base` 成功时退出码为 0。子模块通常检出为分离 HEAD，开发前可按示例从锁定提交新建自己的分支。不要用 `git submodule update --remote` 恢复这一版，配置的默认分支可能不同。后续同步仍先提交、推送插件，再在上层用 `git diff --submodule=log` 核对并更新指针。

建议使用 Node.js 24.22.3、npm 和 Chrome。先读产品根目录的 `AGENTS.md`、[README](../../README.md)、[架构](../reference/architecture.md)、[路线图](roadmap.md)和[本轮验收](script-optimization.md)。所有命令均在产品根目录执行。

```bash
node --version
npm ci
npm run verify
npm run setup:dsh
npm run test:history
npm run test:production
```

- 交接时 `verify` 有 356 项通过。单测定位可在构建后执行 `node --test --test-name-pattern="a suspended citation" tests/production-flow.test.mjs`。
- `setup:dsh` 把官方 TypeScript DSH 0.3.0-rc.1 安装到本项目的 `.world/dsh-lab`。测试其他受支持版本时，将 `DSH_CLI` 指向对应官方安装的 `lib/bin.js`。Chrome 测试使用临时配置、样例和固定回复。若要保留剧本截图，先建一个本机目录，再设置 `WORLD_QA_DIR`。
- `npm run dsh` 启动本机开发版。手工试用可从[取信样例](../reference/history.md)开始。请核对 `DSH_WORLD_DB` 是否指向预期的测试书库。开发配置、密钥、对话、`.world`、`node_modules` 和构建产物均不作为换机依赖。不要把私人材料放入这个公开仓库。
- 交付前再跑 `npm run test:native` 和 `npm run test:studio`。规模测试为 `npm run test:scale`，本机速度和体积基线见[长篇样本](script-optimization.md#长篇样本)。未实测的真实模型成功率和独立盲读应单独记录。

## 调试时从哪里进入

| 问题 | 先看这些文件 | 需要保持的约定 |
| --- | --- | --- |
| 新任务、续写、送审和采纳 | `src/application/tasks.ts`、`src/project/productionReview.ts`、`src/project/store.ts` | 保留起稿基线和原验收要求。工具只保存、送审，最终由作者决定，采纳须重放校验 |
| 现场、取材和后场依赖 | `src/project/historyReview.ts`、`material.ts`、`works.ts`、`src/plugins/works.ts` | `located` 表示原句仍可定位，`active` 还要求证据当前有效且已正式披露。索引依赖稳定的片段身份、编排与段落版本 |
| 读者进度、撤销和补建 | `src/project/publication.ts`、`unitRemoval.ts`、`bindings.ts`、`src/knowledge/scope.ts` | 主手稿数正式段落，其他作品数正式场次。先取已读前缀再按时刻过滤。解绑保留原段与编排，移除成稿会撤去对应正文 |
| Agent 与独立写稿 | `src/dsh/readRequest.ts`、`readPage.ts`、`compact.ts`、`writer.ts`、`src/application/quoteSuggestions.ts` | 先按权限过滤再分页。候选引文依赖本场可见序号，作者另存一步才写入草稿。只提供给写稿者核准过的简报 |
| 审阅和返回 | `src/project/productionChanges.ts`、`src/client/ProductionDiff.jsx`、`ProductionAgenda.jsx`、`Production.jsx`、`History.jsx` | 原句跳转保留作品、场、页版本或镜号。摘要可压缩，失效总数仍须完整。恢复导航时检查版本与目标是否仍存在 |
| 刷新与扩展 | `src/dsh/remote.ts`、`src/client/main.jsx`、`src/project/schema.ts`、`src/services/registry.ts` | `knownHead` 只在同书同采纳版本下复用。推演编译器输入已收窄为 `SimulationInput`，旧扩展若依赖正文须[适配](../reference/plugins.md#扩展推演) |

[场次命令与读者契约](../reference/script.md)、[Agent 参数表](../reference/agent.md)、[影视交付](../reference/film.md)是当前接口依据。[初始设计交接](world-script-handoff.md)保留原始目标，其中“待实现”的描述需对照本轮验收记录。

## 下一轮工作建议

1. **先测首次载入，再拆分读取。** 运行 `npm run test:scale -- 500 2000 5000`。5,000 节点下人物首页为 1,643 个 JSON 字符，同版改稿刷新为 4,906 个，首次完整状态仍有 7,121,729 个。当前脚本测序列化体积和部分操作耗时，没有测浏览器首屏耗时。先分开记录服务端查询、序列化、宿主传输和首屏绘制，再判断能否使工作台先读目录、按需取正文与事件。保留旧客户端完整响应，覆盖新采纳、切书、切线、未保存稿和返回历史版本。
2. **继续验证跨版本证据。** 用 `scripts/fixture-history.mjs` 构造手改、重排、解绑、重新绑定、退回再审的连续操作。区分留在原位的原句、移到别处的原句与同义改写。现有检查依赖明确引用，不能自动识别未标记暗示。对不确定的情况优先给作者可定位的差异与复核入口。把回归写入 `tests/production-flow.test.mjs`，界面路径放在 `scripts/check-history-journeys.mjs`。
3. **评估是否扩大完整现场试点。** 按[盲读和对照方案](world-script-handoff.md)隔离作者全貌与限知材料。用相同模型、任务和预算比较简略节点与完整现场，记录送审成功率、返工轮数、取材错误、工具返回量与作者核对耗时。外部调用、真实书稿迁移和新版本发布均需另行安排。

### 可复制给接手 Agent

> 先确认当前提交包含 `acabce5`，阅读本交接和 `docs/progress/script-optimization.md`，执行 `npm ci` 与 `npm run verify`。从 5,000 节点的首次加载开始，先复测并定位耗时，把方案和验收条件写到产品内。保持作者采纳、限知投影、旧书重放及同版刷新契约。界面改动用官方 DSH Web 的隔离书库验证，不要改生成的 dist。
