# 开发世界引擎插件

一个领域插件可以同时提供命令、验收、推演、查询、作者摘要和面板。先看[行程插件](../../src/plugins/geography.ts)与[端到端用例](../../tests/geography.test.mjs)。只补充信息展示时，直接实现 `panels` 即可。

## 运行边界

```mermaid
flowchart TD
  Host[DSH Web / Cordis] --> Service[worldProject]
  Studio[独立工作台 / Cordis] --> Service
  Chat[会话工具和系统提示] --> Service
  Web[作者工作台 Remote] --> Service
  Service --> Registry[当前实例的 Registry]
  Registry --> Author[查询图谱 / 作者摘要 / 面板]
  Registry --> Draft[草稿命令与验收]
  Draft --> Compile[按工程锁定的版本编译行动]
  Compile --> Kernel[纯内核 advance / forecast / readWork]
  Kernel --> Proposal[提案]
  Proposal --> Decision[作者采纳时重放]
  Decision --> DB[(SQLite 正史)]
```

图中两个启动入口各自拥有服务实例。官方 Web 在 `world-service` 挂载一次，预设和 Remote 通过 Cordis 注入同一服务。会话独立绑定书和选段。独立 HTTP 工作台由 `openWorld(file)` 启动自己的 Cordis 根，浏览器侧用随构建发布的内置规则。离线引擎入口 `@czh869452912/dsh-world-engine/engine` 保持纯函数。DSH 管理模型、会话、上下文压缩、工具执行、取消和轨迹。

| 内置插件 | 主要贡献 |
| --- | --- |
| perspectives | 定向感受、私人意图和认知差异 |
| routines | 周期日程、人物班次、环境变化和生产验收 |
| simulation | 行动、事实、时间推进、因果边和世界线 |
| characters | 实体、记忆、目标、规则和人物面板 |
| narrative | 手稿、章节、伏笔、锚点和回收验收 |
| assets | 素材版本、引用关系和素材清单 |
| tasks | 最近任务摘要、任务面板入口 |
| workbench | 动态、图谱、审阅、记录、上下文检查 |
| agency | 个人与组织偏好、底线、认知触发的目标与计划 |
| diplomacy | 唯一资源、报价、加价、交割与联盟，见[雾港同盟](agency.md) |
| opportunities | 自主行动转折、来源跳转和正文关联 |
| society | 势力成员、职责、消息传播、核对与信任变化 |
| storylines | 动机节点、跨线影响、阶段进度和验收，见[渡船会样例](society.md) |
| geography | 初始位置、行程、出发与到达、人物所知和行程面板 |

项目格式校验、事务、任务步骤、作者审批和事件裁决是公共基础设施。用 `world_read({"capabilities":[]})` 查询当前注册的插件、操作、验收和节点类型。停用插件会撤销其注册的能力，旧工程数据和通用工具仍然存在。停用开关不承担权限隔离。

## 添加一个插件

通过公开子路径挂载可信 TypeScript 模块。下面的插件增加章节统计和一个作者面板。

```ts
import { domainPlugin, openWorld, type Domain } from '@czh869452912/dsh-world-engine/services'

const chapters: Domain = {
  id: 'chapter-stats',
  context({ view }) {
    const names = new Set(view.project.passages.map(p => p.chapter).filter(Boolean))
    return [{ priority: 20, text: '已命名章节 ' + names.size + '。' }]
  },
  panels: [{
    id: 'chapter-stats',
    title: '篇幅',
    order: 65,
    rows: view => view.project.passages.map(p => ({
      title: p.chapter || p.id,
      detail: Array.from(p.text).length + ' 字符',
      event: p.event
    }))
  }]
}

const app = await openWorld(':memory:')
try {
  const fiber = await app.ctx.plugin(domainPlugin(chapters))
  console.log(app.db.registry.describe())
  await fiber.dispose()
} finally {
  await app.close()
}
```

在已有宿主里使用 `ctx.plugin(domainPlugin(chapters))`。若要作为默认能力随包发布，在 `src/plugins/index.ts` 的 `builtin` 清单中加入该模块。可将 `disabledDomains: [assets]` 放入 `cordis.patch.yml` 的 `world-service.config`，重启宿主后停用素材插件。独立启动可传 `openWorld(file, selectDomains(['assets']))`。项目中已锁定的推演插件应保留。

- 每个 Cordis 根维护自己的注册表。通过 `ctx.effect` 登记和卸载。重复插件 ID、命令、删除类型、验收名或面板 ID 会被拒绝。各插件按 ID 排序。
- `commands` 用 `operation(schema, help, apply)` 定义，`checks` 用 `condition(schema, help, test)` 定义。使用 Zod 3，操作的 `op`、验收的 `kind` 分别使用与键同名的字面量。通过 `removals` 向通用 `remove` 命令登记类型。只在草稿副本上编辑，验收返回结果及证据。
- 扩展数据会引用实体或生成图谱节点时，实现只读的 `entityLinks(project, link)`，对每个结构化来源调用 `link(kind, id, source, field)`，例如 `link('character', j.actor, 'journey:' + j.id, 'actor')`。包括未生效的安排，避免只遍历当前图谱。删除预览、整批删除检查和 `absent` 验收共用这些引用。只把可编辑的来源编号和字段名交给回调，不传正文、消息内容或密钥。
- `nodes` 声明节点类型，`graph(view, at, writer)` 写入节点和有向边。先收集全部节点，再关联存在的端点。使用稳定的 `type:id`，尊重历史查询时刻，区分计划和实际发生的事件。该图仅供作者查询。
- `context` 贡献可选摘要。系统提示保留绑定版号、故事时间、选段提醒。按优先级降序放入完整片段，去重，默认上限 600 个 Unicode 码点，包含换行。只传受控计数和状态，勿将书稿或任务自由文本插进系统提示。DSH 负责模型 token 预算。作者可用 侧栏更多菜单中的「上下文」检查本次组装，实际请求以宿主轨迹为准。角色配置走 `observe`，不加载作者摘要。
- `panels` 用 placement 将内容放入资料库 catalog、提醒 attention、时间线 timeline 或诊断 diagnostics，默认归入资料库，不扩展一级导航。文本行，可携带事件 ID 跳到世界线。行内容由 React 文本渲染。摘要和面板异常局部降级。内置富交互页面由客户端按稳定 ID 渲染。独立工作台有自己的页面布局。
- 插件是同进程可信代码。外部包自动发现、任意前端代码加载、权限沙箱和跨版本迁移未提供。新增插件应覆盖卸载、重复注册、旧书、视角、失败重放与端到端验收。

## 扩展推演

只有 `project.extensions[插件ID] = { version, data }` 明确指定的编译器参与推演。插件应校验自己的 JSON 数据，并从输入副本生成带 `插件ID:` 前缀的行动。禁用时间、随机数、网络、模型和数据库依赖。生成的行动与原行动合计最多 5000 条，复用内核的前提、资源冲突、消息、时限和因果处理。编译结果不写回原始行动列表。

从 Alpha 7 起，`simulation.compile(data, project)` 的第二个参数收窄为 `SimulationInput`。每个编译器接收独立副本，只含 `world`、`branch`、`horizon`、`domains`、`actions`、`goals`、`rules`、`extensions`、`entities` 和 `relations`。正文、剧本、作品、披露和试样均不作为推演输入。原先从 `project.passages` 或 `project.works` 等字段读取信息的扩展须改为显式世界数据或作者批准的扩展配置。若编译出现 `TypeError`，错误会列出插件 ID、锁定版本和 `SimulationInput` 提示。可从 `@czh869452912/dsh-world-engine/services` 导入这个类型。升级前请用已保存副本核对重放结果和版本兼容性。

无扩展的旧工程按原有规则运行。缺少锁定版本时仍可读已保存的正史，重新推演和采纳会失败。禁止直接删掉或更换已有版本锁。采纳时比较事件、等待项、推演时刻和叙事审查结果。版本号依赖开发者遵守语义约定，未保存插件源码快照。

在空白书里可向 Agent 提出下面的任务，用 `world_edit` 保存。

```json
{
  "base": 1,
  "objective": "沈澄从港口出发，抵达灯塔",
  "changes": [
    { "op": "position.put", "actor": "沈澄", "location": "港口" },
    { "op": "journey.put", "item": { "id": "trip", "actor": "沈澄", "from": "港口", "to": "灯塔", "depart": 2, "duration": 3 } },
    { "op": "advance", "to": 3 }
  ],
  "checks": [{ "kind": "arrived", "id": "trip" }]
}
```

T3 验收返回在途。保持原任务和基线，下一步提交 上次的 `draft`，将 `changes` 设置为 `[{"op":"advance","to":5}]`。抵达后送审，作者采纳才能在「资料库 → 行程」看到正史变化。出发地错误会导致出发失败，后续抵达无法成功。同一人两次行程至少相隔一个时刻，内核在每个时刻开始时统一判断前提。当前耗时由作者提供。

## 按作品启用展示与查询

领域可以声明 `appliesTo(view, at)`。注册表在组装面板、上下文和知识图时依据当前作品或草稿选择相应领域。没有声明时沿用既有行为。这个判断应当无副作用，并能处理旧版没有扩展数据的情况。执行命令、校验和历史重放继续使用已安装的注册表，已有项目的扩展版本约束不变。这里按需运行领域逻辑，插件模块仍由 Cordis 在启动时注册。

资料库的类型列表来自当前图中实际存在的节点，独立于查询关键词和分页。Agent 使用 `world_read` 的 `capabilities: []` 发现领域，通过 `active` 区分当前作品正在使用的能力。可直接按名称查阅尚未使用的领域或在草稿中引入其操作。作品无需选择固定题材。

[跨题材回归](../../tests/genres.test.mjs)覆盖校园喜剧、修仙、悬疑和奇幻。完整的 Web 样例操作见[文化祭](../overview/native.md)。
