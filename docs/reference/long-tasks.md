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

### 约定写入范围

在 Web 书架或创作任务中点「设置委托范围」。先选权限，创作要求、材料、停笔条件和建议轮数可以留空。保存只记录委托。「引用到对话」会把可编辑的文字放进输入框，发送由作者决定。

| 权限 | Agent 能做什么 |
| --- | --- |
| 只查阅与试演 | 查阅、对照和试演。不能保存草稿或送审 |
| 只留草稿 | 还可以写入草稿。送审留给作者 |
| 允许送审 | 通过程序校验、完成必要复核后可提交待审稿。只有作者能采纳 |

权限绑定本机会话和书。在空书架保存的委托随本会话首次绑定的书生效。新稿记住创建时的委托，后续写入取会话和稿件限制中较严的一项。可在「管理草稿」调整本稿权限。取消会话委托不会取消稿件限制。未设置时保留原有工具用法，Agent 应按作者意图决定是否送审，不能推断作者已许可。材料、停止条件、建议轮数传给 Agent，文件权限、持续任务和实际轮次上限由 DSH 管理。

同书其他会话可查阅私稿。要接手，在原稿最新步点「复制为我的稿件」。副本保留当前内容、来源与验收条件，默认只留草稿，独立维护进度。已暂停或涉及独立视角、跟随写作等授权的稿件需先在原会话处理。工程包不会携带本机委托、当前稿选择、暂停开关或作者复核意见。由他人导出的私稿仍须显式复制。本书手工共享稿和独立写手交回的稿件仍可由作者处理。会话归属用于区分工作进度，并不提供独立账户隔离。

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

- `resume:true` 按本会话和当前世界查找。活跃目标下，同一基线有多份匹配稿且未选定时，返回 `selection:"required"` 和 `candidates`。比较各稿的目标、`fromDraft`、`stage`、`planned` 及各自的 `read`，请作者在「任务 → 管理草稿」中设为当前稿。选定后为 `selection:"author"`，上下文压缩和重开书库都保留选择。没有宿主目标时，`goalState:"none"`，最近任务仅供参考。
- `tasks:true` 可分页检索任务号、目标和状态，按 `nextRead` 继续。指定 `task` 查该任务最新步骤。Web「任务」列出书内其他稿件，也可以回看旧步。「审阅」的数字只统计待审提案。
- 作者在已激活的 DSH 目标下开稿或首次补记检查点时，本机目录记录目标标识、目标文字的摘要值与修订号。`context` 为 `matched` 时命中了目标。`changed` 表示目标文字已变，即便中途又存了一步，仍会提示重核。仅调整轮次上限不改变目标文字。`unbound` 表示未关联，`other` 表示另一目标，不能据此直接续接。当前目标查不到对应稿时，按提示核对其他任务。
- 任务首次关联的目标随稿保存。切换宿主目标后，编辑、补记检查点、重试和迁移基线都保留原关联。作者要沿用已有材料去完成另一个目标时，在新目标下用 `fromDraft` 从指定步骤另起一稿。切回原目标仍可找回原稿。
- 回执的 `automaticHold` 说明不能自动续接的原因。宿主暂停、已完成或当前轮次过期时，自动轮只能查阅。每次写入和送审重新核对 DSH 发起本轮时的目标、版本与轮号，多稿时还要核对作者选择。没有关联的旧稿应由作者在对话中明确要求处理。建议先启用目标再开稿。
- 作者主动发起对话时仍能按现有委托手工修订。工具通过宿主提供的轮次来源区分两种操作，模型不能靠填写字段解除限制。`acceptance.readOnly` 和 `submission` 表示本次操作权限。作者在「管理草稿」暂停写入后，必须由作者在这里恢复，基线变化时可先恢复再迁移。稿内推进暂停另用 `world_edit({draft,resume:true,changes:[]})`，仅在作者要求继续时使用。宿主暂停需要在宿主恢复。
- `stale` 表示基线推进。核对 `head` 与 `world_query({since:旧基线})`，用 `world_edit({draft,base:head,rebase:true,changes:[]})` 三方迁移为新稿。冲突时用返回的键逐项传 `choices:{[key]:"local"}` 取当前正史，或 `"incoming"` 取旧稿的修改。原稿保留，重新检查权限、完整性、跟随范围与交付条件。独立视角的授权不能直接迁到另一个会话。
- 目标很长时按实际成果分段保存，检查点记录接下来要读的章节、证据位置和未决问题。`done` 和 `open` 各最多 24 项，`refs` 最多 32 项。全量作品与证据留在世界对象中。反复遇到同一阻塞且没有新材料时，记下原因并暂停。

### 从之前的一步再写一版

Web 的「任务」打开本会话的稿件，选中某一步，点「引用第 N 步另起一稿」沿用条件，或点「只引用材料」先讨论独立调查。两种操作都只在输入框放入引用，补充新要求后再发送。也可直接调用工具，例如从留下第一份口供的步骤另查一个证人。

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

编辑、读稿、恢复、Web 任务和审阅共用清单摘要。超过 20 项时，按 `count` 和 `read` 取原条件。例如 `world_read({draft,check:0,offset:0,limit:20})`，提案用 `world_read({request,check:0})`。序号从 `validation.results` 的 0 开始。沿 `nextRead` 翻页复验 `coverage`、`claim.evidence`、`source.quotes`。`scope:"page"` 只说明该页的结果。旧步骤和提案按各自固定的内容检查，外部文件按当前本机内容核对。

长清单的错误摘要会截短。逐页复验时，只要检查器能读取原著，每个未通过的陈述编号在所在页至少有一条明细。同一陈述可能有多处错引，`source.quotes` 的 `missing` 按缺失或不符的处数统计。要查其余引文，按 `claim:编号` 精读支持和反证，修订后复验。

`acceptance` 区分登记的程序条件、通过数、笔记中的未决项和待复核陈述。无登记条件时 `coverage:"unregistered"`，即使结构通过也没有程序验收依据。有登记条件为 `registered-only`，只能说明已经检查的部分。解读和文学判断留给作者。`submission` 为 `unavailable` 时不要送审，`confirm-intent` 时先核实作者意图，`authorized` 仍须满足内容和复核要求。

目录中的 `assessment` 区分保存记录、当前核验和无法核验。替换、移除或恢复已登记原著后，可直接重新核验原稿。已送审的提案仍为待审，来源失效会阻止采纳。聊天卡、任务和审阅均能查看核验结果，最终采纳前会再次核对。

## 哪些结果能拦住采纳

新建任务时 `checks` 最多 20 条，跟随各步修订。作者明确要求所有后续版本也遵守时，用 `gate.put` 登记为长期规则，每本至多 32 条。两者都只能引用本机已经登记的检查器。候选工程无法提供可执行脚本。世界规则和独立检查的范围见[设计原则](design-principles.md)。

| 检查 | 能证明的范围 |
| --- | --- |
| `coverage` 加 `refs` | 指定清单已登记。`event:` 必须成功，`passage:` 必须有非空正文。不能证明章节划分或内容质量 |
| `passage` 加 `id` 或 `unit` | 指定主手稿的一段或一个作品单元，给出 `contains`、`excludes` 中的一项或两项。至少一段须保留指定原文，所有段都不得出现要排除的字句。逐段区分大小写，不跨段拼接。目标缺失不能通过 |
| `passage` 加 `work:"main"` | 主手稿读者版，略过阶段稿。可给 `after` 限定只查晚于该世界时刻的段落。禁止项还查这些段落的章名，保留项只认正文。空范围不能通过 |
| `chapters` 加 `count` | 读者版主手稿的确切章数。可给 `after`，只数首段在该时刻之后的章。沿用旧章名续在旧章后不算新章。相邻同名段算一章，隔章再用同名另算 |
| `history.assert` 加 `expected` | 固定事件、事实或人物信念条件。仅 `met` 通过。事件的 `before` 不含边界，`before:20` 的最后可用时刻是 T19 |
| `claim.evidence` 加 `ids`、`require` | `quote` 要求每条陈述有至少一个逐字吻合当前书内正文版本的支持引文。`test` 检查该陈述当前的断言，`both` 两者都要。固定不可改变的条件请另设 `history.assert` |
| `source.quotes` 加 `source`、`version`、`ids` | 作者可选启用。逐字核对指定外部原著的支持和反证，见下节 |
| `history.delivery` 加 `beats` | 指定剧情节点有可核对的完整现场，简记与阶段稿不能代替 |
| `work.delivery` 加 `work`，可选 `units` 等 | 按作品编排核对正式产物、引用与模块要求。整作可另固定 `count`，已知必交单元可显式列 `units`，避免漏排。见[影视交付](film.md) |

交付事实和正文措辞可分开登记。假设人物已决定保密，播报中必须保留地点、不能出现一个已知真名，可以在首步的 `checks` 加入下列一项。

```js
{ kind: "passage", unit: "broadcast", contains: "南街", excludes: "林冬" }
```

单元按主手稿当前绑定的段落复核，包含后续追加和修订。未交付标记为 `missing-target`，未保留指定字句为 `missing-text`。命中排除项为 `excluded-text`，`evidence` 给出第一处对应的 `passage:` 引用。`id` 和 `unit` 只查正文。这些检查都不读剧本或其他手稿，不能识别同义改写、化名、隐喻或推断泄密。未公开内容应避免写进共享条件，规则和可达版本均对仓库读者可见。

手动「故事推进」时，若本轮已经推动世界，`world_edit` 回执会给出 `turn.from`、`turn.to` 和 `turn.advanced`。例如同一轮把 T4 推到 T5，再写手稿、补引文，仍是从 4 到 5，推进了一个时刻。下一轮从当前稿尾重新算。这个提示仅在当前会话轮次有效，允许一轮多场。长期进度看 `changes` 和 `writing.newChapters`，都从任务的正史基线起算。

例如从 T8 接写六章，要求后文和新章题都不出现某个真名。先在首步的 `checks` 登记两项。未满六章可以继续写同一草稿，达到六章才满足下列交稿条件。

```json
[
  { "kind": "chapters", "after": 8, "count": 6 },
  { "kind": "passage", "work": "main", "after": 8, "excludes": "林冬" }
]
```

六场可以共用一章。需要另起一章时，在该章首个 `work.write` 指定不同的 `chapter`。已经写好、只需给这一场换章名时，用 `{op:"work.write",unit:"station",chapter:"第二章 候船"}`。它调整该单元的全部段落，后续单元各自保留原章名。原文、段落编号、引文和阶段状态不变。若要按全书口径检查，包括未绑定时间的旧段落，省略 `after`。

作者明确要求跨任务保持的约束可以存为长期规则。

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

同一任务的 `source.quotes` 为陈述和来源锁定唯一版本后，`claim.put` 和 `claim.patch` 中的支持和反证可省去重复的版本号。首步可直接用同批验收条件。修订、从稿件另起一稿和只读试演沿用所选步骤的条件。

```js
world_edit({
  checks: [{kind:"source.quotes",source:"河哨",version,ids:["river"]}],
  changes: [{op:"claim.put",id:"river",text:"记录称北闸已开",status:"reported",
    supports:[{source:"河哨",locator:"L2-L4",quote:"北闸重开"}]}]
})
```

保存前会展开成完整引文。未覆盖本编号、来源不同或有多个候选版本时请显式指定 `version`。显式版本始终保留。引擎不会从文件当前内容、别的任务或长期规则猜版本。原文已变时仍按锁定版本阻止通过。没有配置逐字核验的普通记录沿用完整写法。

如果某条陈述必须从指定范围找支持证据，直接把这一项写成对象。其余项仍可用字符串。

```js
{ kind: "source.quotes", source: "河哨", version,
  ids: ["denial", { id: "river", supportIn: "L12-L38" }] }
```

这要求 `river` 至少一处 `supports` 引用该版原著，且其定位行段完全落在第 12 到 38 行内。只给反证、引用别处的同一句话或笼统标整本书，都不能满足这项要求。允许同时引用范围之外的佐证和反证，所有该来源的引文照常逐字检查。单行可写 `L12`。按编号去重，同一检查不能重复指定编号。

缺少所需支持时，`issues` 给出 `missing-support-in-range` 和 `supportIn`。要求本身超出文件行数时为 `invalid-support-range`。范围由作者或 Agent 在宿主中根据原文确定。引擎不解析章目，范围内的一句原话仍需核对语义。若不预设材料范围，沿用字符串编号即可。

也可单独运行离线脚本。在源码目录先 `npm run build`，然后执行以下命令。脚本接收 `world.json`、`draft.json` 或只含 `claims` 的 JSON。输入 `-` 时读标准输入，后接一组或多组显式的标识与文件路径。

```sh
node scripts/check-source.mjs --version river.txt
node scripts/check-source.mjs world.json 河哨 river.txt
```

脚本检查全部外部引文。退出码 0 表示至少一项且全部吻合，1 表示有缺项、未通过或无外部引文，2 表示文件或输入格式错误。脚本不会写回工程或授予采纳权。切换设备后按本机路径重新登记原著。请保留相同原始文件字节。

### 同一原著修订后换机

导入预览会列出工程内逐字检查引用的原著标识和版本，最多显示前 64 项。工程包不携带本机文件路径或整本原著，随陈述保存的引文仍在包内。如同一标识有多版，保留旧文件并把版本映射放入本机配置。以下示例从旧文件计算版本，核对它与预览所列的 `sha256` 值一致后启动。

```powershell
$old = (Resolve-Path -LiteralPath 'D:\书稿\河哨初版.txt').Path
$version = (node scripts/check-source.mjs --version $old | ConvertFrom-Json).version
$env:DSH_WORLD_SOURCES = @{
  河哨 = @{
    current = (Resolve-Path -LiteralPath 'D:\书稿\河哨.txt').Path
    history = @{ $version = $old }
  }
} | ConvertTo-Json -Depth 4 -Compress
npm run dsh
```

只有导入完整工程包时会按版本查 `history`，未登记的版本使用 `current` 核验。导入会重新读取字节并检查引文，历史验收缺证或不通过时整次回滚。恢复后的稿件、送审和采纳仍使用 `current`，旧版文件不能让过期的待审稿通过。只用一版时沿用原来的单路径写法即可。
