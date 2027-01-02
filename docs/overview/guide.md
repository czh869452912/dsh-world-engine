# DSH World Engine 文档索引

[回到项目首页](../../README.md)

- [作品解析、时间线、推测与反证](../reference/reconstruction.md)
- [长任务、检查点、引文与交付条件](../reference/long-tasks.md)
- [工作分支、版本回退、跨机同步与审阅](../reference/world-git.md)
- [世界工作台导览、关系沙盘与功能索引](workbench.md)
- [在 DSH Go 里选书、创作、阅读与审稿](dsh-go.md)
- [导入和导出整个世界，换机后继续写作](native.md#导入和导出工程)
- [创作设置、多视角手稿和独立写稿](native.md#创作设置与复核)
- [世界剧本的场次写法、关联与连读](script-reading.md)
- [长篇目录、跨版本引文复核与取信试点对照](../progress/workspace-loading.md)
- [六类实体档案、素材导入、草稿回放与图形审阅](dossiers.md)
- [设定期关系图、跟随 Agent、暗线补叙与历史修正](relationships.md)
- [故事锚点、世界线分岔、历史回看与平行交汇](../reference/worldlines.md)
- [开发交接、验证基线与下一阶段验收](../progress/handoff.md)
- [人物时间占用、行程、资源消耗与并发冲突](../reference/occupation.md)
- [雾港同盟、人物选择、资源交割与暗线](../reference/agency.md)
- [渡船会样例、势力、消息传播和多线推进](../reference/society.md)
- [借衣、代偿、拒借与两岸灯号，含可直接试演的完整输入](../reference/social-evolution.md)
- [Cordis 领域插件开发、能力注册和行程示例](../reference/plugins.md)
- [Agent 探索、局部编辑、任务验收与恢复](../reference/agent.md)
- [工作台用法、存储与 DSH 绑定](studio.md)
- [委托、证据与多稿恢复实测](../progress/author-agent-review.md)
- [工作台交互审查与窄栏对比](../progress/interaction-review.md)
- [关系图布局评测](../progress/relationship-layout.md)
- [工作台交互调研与浏览器实测](../progress/studio-research.md)
- [工作台设计提案、信息展示与验收](../progress/studio-design.md)

- [产品体验与样例](experience.md)
- [长期设计原则、确定性门禁与评审清单](../reference/design-principles.md)
- [长期创作的工作分支与审查（Git 方案提案）](../progress/long-task-review.md)
- [历代设计评审、开源调研与六个反例](../progress/engine-review.md)
- [世界引擎内核设计提案](../reference/engine-kernel.md)
- [场外行动、下一次变化与修订影响](../reference/offstage.md)
- [M1 内核用法与约束](../reference/kernel-api.md)
- [世界模型与宿主边界](../reference/architecture.md)
- [里程碑与验收](../progress/roadmap.md)

## 本地验证

内核使用 Node.js 22.21.0 和 npm 10.9.4 验证。官方 DSH 0.3.0-rc.1 Web 宿主使用 Node.js 24.22.3 验证。下载源码后执行下列命令。

```sh
npm ci
npm run verify
npm run demo
```

用浏览器打开生成的 `dist/atlas.html`。选择第三天的作者视角，比较封港、归还快艇、通告延迟和离开灯塔的影响。演示的行动候选和文案预先定义，成败与可见性由内核计算。最后一条命令比较港口和剧团的推演结果。

历史对照可运行 `node scripts/assess-engine.mjs`。它刻意使用 M0 旧样例复现六个问题。M1 对应断言见 [kernel.test.mjs](../../tests/kernel.test.mjs)。

`src/engine` 保存纯领域逻辑，`src/dsh` 负责官方插件，`src/project` 管理项目存储和版本，`src/client` 提供原生 Web 面板，`src/studio` 是工作台，`src/atlas` 是离线样例。浏览器验收运行 `npm run test:studio` 与 `npm run test:native`。

`src/dsh/go` 为 DSH Go 生成原生页面、对话入口和画布数据。`go-atlas` 是画布源码，构建时与工作台共用的模块一起打包到 `dist/go-atlas`。按 [Go 开发验证](dsh-go.md#开发验证)准备桥接后，运行 `npm run test:go`。单独验证离线画布可运行 `npm run test:go:atlas`。
