# 长任务、检查点与可重复验收

写一部长篇时，作者可以只定世界设定、终局、不可改动的历史、交付物和停笔条件。工作顺序由 Agent 选择。一个可测试的目标是“推进到海灯再次点亮，完成这一卷所有已安排的主稿场次。守塔人须在点灯前收到回信。先交待审稿，不采纳”。如需跨轮继续，另行明确授权宿主持续工作，约定轮次或预算、暂停条件和需要作者决定的事项。

## 哪一层记住什么

| 位置 | 保存的内容 | 中断后怎么恢复 |
| --- | --- | --- |
| DSH 目标 | 当前目标文字、版本、轮次上限、阶段和激活状态 | 用 `get_goal` 核对。`create_goal`、`update_goal` 与后续轮次服从宿主授权、预算和取消 |
| 书库任务 | 稳定任务号、世界线、起始正式版、固定的 `objective` 与 `checks`、每步候选内容 | `world_read({resume:true})` 取进度、目标摘要值、当前基线、回执、退回意见和缺项 |
| 检查点 | `stage`、`next`、`done`、`open`、`refs` | 用最新 `draft` 接续，`world_edit` 中只传变化的字段。数组整体替换 |
| 提案与版本 | 作者决定、差异、引用状态、已采纳版本 | `world_read({draft})` 看状态，`world_query({since:旧版本})` 查变化。[私有 Git](world-git.md)另存选定的工作版本 |

`自动推进` 仍在本轮收尾时检查推进目标和手稿缺口。跨轮驱动交给已启用的宿主目标服务。插件不会自行开启进程、恢复授权、强行续费或代作者采纳。对话压缩只影响模型上下文。书库中的大稿按书分块压缩和去重，每个步骤可独立读取，恢复时校验数据块。未完成保存的文字仍依赖宿主。

### 一份可恢复的任务

```js
world_edit({
  objective:"完成海灯一卷的主稿。T40 前守塔人已经收到开闸消息",
  key:"harbour-volume-1",
  checkpoint:{stage:"查证",next:"核对寄信人与回信到达时间",open:["风暴有没有延误回信？"]},
  checks:[
    {kind:"history.assert",expected:{id:"heard",title:"守塔人已知闸开",
      condition:{kind:"belief",actor:"keeper",key:"gate",equals:"open",at:39}}},
    {kind:"work.delivery",work:"main",stage:"complete"}
  ],
  changes:[]
})
```

第一次可以只设置检查点与目标。使用作品中真实的人物、属性、作品和单元 ID。`key` 可供同一会话、同一世界内重试首步，另开新任务需换一个键或省略。收到 `blocked` 先看 `validation`，已保存的内容可以沿用。结构无效、权限不符或过期的写入不会生成部分结果。

```js
world_edit({draft,changes:[],checkpoint:{
  stage:"第二幕",next:"查回信为什么晚了一更",
  refs:["event:letter","character:keeper"],done:["第一幕初稿"],open:["待补收信场次"]
}})
world_read({resume:true})
world_read({tasks:true,query:"海灯",offset:0,limit:10})
world_read({task})
```

- `resume:true` 只看当前会话和当前世界。优先找已跟踪的未采纳任务。需要在几份稿间切换时，按 `tasks:true` 检索任务号、目标和状态，指定 `task` 精确恢复。Web「审阅 → 任务」还可检索书内其他稿件、翻页和跳至早期步骤。
- 作者在活跃的 DSH 目标下保存检查点时，本机目录记录目标标识、目标文字的摘要值与修订号。`context` 为 `matched` 时命中了目标。`changed` 表示目标文字已变，即便中途又存了一步，仍会提示重核。仅调整轮次上限不改变目标文字。`unbound` 表示未关联，`other` 表示另一目标，不能据此直接续接。当前目标查不到对应稿时，按提示核对其他任务。暂停或未激活的目标只读进度，等待作者指示。
- `world_read({resume:true})` 读取记录。作者明确要求恢复已暂停的推进稿时，用 `world_edit({draft,resume:true,changes:[]})` 解除稿内暂停。宿主暂停需要在宿主恢复。修改目标文字不会重写旧稿验收条件。相同目标标识下有多个不同要求时，优先恢复与当前目标文字匹配的任务。
- `stale` 表示基线推进。核对 `head` 与 `world_query({since:旧基线})`，用 `world_edit({draft,base:head,rebase:true,changes:[]})` 三方迁移为新稿。冲突时用返回的键逐项传 `choices:{[key]:"local"}` 取当前正史，或 `"incoming"` 取旧稿的修改。原稿保留，重新检查权限、完整性、跟随范围与交付条件。独立视角的授权不能直接迁到另一个会话。
- 目标很长时按实际成果分段保存，检查点记录接下来要读的章节、证据位置和未决问题。`done` 和 `open` 各最多 24 项，`refs` 最多 32 项。全量作品与证据留在世界对象中。反复遇到同一阻塞且没有新材料时，记下原因并暂停。

### 从之前的一步再写一版

Web 的「审阅 → 任务」打开本会话的稿件，选中某一步，点击「引用第 N 步另起一稿」。操作只在输入框放入引用，补充新要求后再发送。也可直接调用工具，例如从留下第一份口供的步骤另查一个证人。

```js
world_edit({
  fromDraft: earlierDraft,
  key:"station-second-witness",
  objective:"调查另一个证人，保留原有证词",
  checks:[{kind:"coverage",refs:["claim:witness"]}],
  checkpoint:{next:"核对证人当时在哪里"},
  changes:[{op:"claim.put",id:"witness",text:"站长可能也听见了钟声",status:"hypothesis"}]
})
```

- `fromDraft` 是本会话当前基线上某一步的完整引用（含 `@步骤号`），可选早期步骤。和 `draft` 二选一。允许 `changes:[]`。保存为另一项任务，原稿仍可修改，后续用新返回的 `draft`。`derivedFrom` 可查来源、原目标和继承的条件数。
- 已有条件保留，`checks` 只追加，合计上限 20 条。省略 `objective` 沿用原目标和进度笔记。目标改写时重新记录进度，旧稿的已完成清单不会自动带入。原有推进与视角约束仍须遵守。需要撤换原条件时请单独建立任务，保留旧稿作对照。
- 基线变化时，先核对差异并迁移最新稿。暂停的步骤、其他会话或已变更的跟随授权不能直接沿用。完整工程包会带走两份稿件并核验来源。仅用 Git 携带所选在写稿时只保留该步和验收条件，旧稿不随之转移。

### 按页复核

清单很长时，编辑回执用 `count` 和 `read` 参数代替整份清单。用 `world_read({draft,check:0,offset:0,limit:20})` 按 `validation.results` 从 0 开始的序号查看原条件。`coverage`、`claim.evidence`、`source.quotes` 支持沿 `nextOffset` 逐页复验。`scope:"page"` 只说明该页的结果，整稿仍以最新步骤的 `validation` 为准。旧步骤依据自己的候选版本检查，外部文件按当前本机内容核对。

## 哪些结果能拦住采纳

新建任务时 `checks` 最多 20 条，跟随各步修订。作者明确要求所有后续版本也遵守时，用 `gate.put` 登记为长期规则，每本至多 32 条。两者都只能引用本机已经登记的检查器。候选工程无法提供可执行脚本。世界规则和独立检查的范围见[设计原则](design-principles.md)。

| 检查 | 能证明的范围 |
| --- | --- |
| `coverage` 加 `refs` | 指定清单已登记。`event:` 必须成功，`passage:` 必须有非空正文。不能证明章节划分或内容质量 |
| `history.assert` 加 `expected` | 固定事件、事实或人物信念条件。仅 `met` 通过。事件的 `before` 不含边界，`before:20` 的最后可用时刻是 T19 |
| `claim.evidence` 加 `ids`、`require` | `quote` 要求每条陈述有至少一个逐字吻合当前书内正文版本的支持引文。`test` 检查该陈述当前的断言，`both` 两者都要。固定不可改变的条件请另设 `history.assert` |
| `source.quotes` 加 `source`、`version`、`ids` | 作者可选启用。逐字核对指定外部原著的支持和反证，见下节 |
| `history.delivery` 加 `beats` | 指定剧情节点有可核对的完整现场，简记与阶段稿不能代替 |
| `work.delivery` 加 `work`，可选 `units` 等 | 按作品编排核对正式产物、引用与模块要求。整作可另固定 `count`，已知必交单元可显式列 `units`，避免漏排。见[影视交付](film.md) |

```js
world_edit({draft,changes:[{op:"gate.put",id:"opening",title:"保留第一章的开闸事件",
  check:{kind:"coverage",refs:["event:open"]}}]})
```

锁定锚点遇到明确的 `violated` 会阻塞。`unknown` 表示证据不足，`pending` 表示未到检查时刻，`dormant` 表示触发条件未发生。交稿必须证明某事时，用 `history.assert`。只把终局放在远期锚点里，人物仍然按当时所知行动。若阶段稿要先单独采纳，给终稿任务设置终局验收，避免把尚未发生的结局设成每个中间版本都必须达成的规则。

保存、试演和送审都能看到条件结果。`validation.receipt` 记录检查规则版本、候选内容与检查条件的摘要值。审阅时可展开具体缺项，采纳前再用实际候选内容复验。环境中缺少检查器时保持未验证，不能用 `done`、`confirmed` 或口头结论代替。修改或移除已采纳的长期规则或锁定锚点要由作者另外确认。修改文学判断、验收条件或已有正史需明确说明影响。

## 按原著文件逐字核验

一般使用 `@` 和宿主只读工具就能[记录外部出处](reconstruction.md)。普通外部出处在陈述中标为 `external`。要把逐字核对列为交付条件，作者在启动 Web 宿主前自愿配置本机映射。此示例在 PowerShell 中运行，替换为作者自己的 UTF-8 文件。

```powershell
$env:DSH_WORLD_SOURCES = @{ 河哨 = (Resolve-Path -LiteralPath 'D:\书稿\河哨.txt').Path } | ConvertTo-Json -Compress
npm run dsh
```

只允许 1–16 个逻辑名到绝对路径的映射，单个文件最多 32 MiB。不要把私有映射提交到源码仓库。这个映射为本机作者配置提供针对这些文件的核验权限。`DSH_WORLD_FILES=0` 或人物配置会关闭此适配器。

1. 用 `world_read({capabilities:["source.quotes"]})` 取 `resources` 里的标识、版本和行数。检查器只打开作者预先指定的文件。它不会按照模型给出的路径或仓库内容打开文件。
2. 引文例如 `{source:"河哨",version,locator:"L2-L4",quote:"北闸重开"}`。行号从 1 开始，包括首尾两行。版本取原文件字节的 `sha256:…`，换行格式改变也会变更版本。引文查找统一换行。
3. 首步设置 `checks:[{kind:"source.quotes",source:"河哨",version,ids:["river","denial"]}]`。每条指定陈述至少有一项该来源的支持或反证，同一来源的这些引文必须全部吻合。更换版本、移除文件、改错行号、删光此来源均不能通过。其他来源可单独设检查。采纳前更改文件会触发复验失败。
4. 版本和文字匹配只能证明引文存在。记录说谎者的原话也可以逐字吻合。正文解读、证言可信度与文学质量仍由作者判断。

也可单独运行离线脚本。在源码目录先 `npm run build`，然后执行以下命令。脚本接收 `world.json`、`draft.json` 或只含 `claims` 的 JSON。输入 `-` 时读标准输入，后接一组或多组显式的标识与文件路径。

```sh
node scripts/check-source.mjs --version river.txt
node scripts/check-source.mjs world.json 河哨 river.txt
```

脚本检查全部外部引文。退出码 0 表示至少一项且全部吻合，1 表示有缺项、未通过或无外部引文，2 表示文件或输入格式错误。脚本不会写回工程或授予采纳权。切换设备后按本机路径重新登记原著。请保留相同原始文件字节。
