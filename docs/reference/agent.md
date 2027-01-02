# 世界创作工具

世界插件向作者预设提供五个世界工具。官方 DSH 另提供原文读取、文件查找和目标管理。使用哪几个、按什么顺序、何时继续调查由模型结合作者意图决定。讨论可以完全不调用工具。引擎保护版本、权限和正史审批。

反向拆解原作、组合查询和回溯修订见[作品解析](reconstruction.md)。长篇连续写作、终局锚点、逐字引文检查与恢复见[长任务与验收](long-tasks.md)。书库版本、工作分支与跨机协作见[私有 Git](world-git.md)。

新故事和续写优先参照[剧本、编排与作品](script.md)。设计剧情、编排故事和写剧本默认用 `beat.put` 记录作者视角的世界历史，`advance` 推演到指定时刻，按草稿回执复核后送审。作者要求作品或开启手稿自动跟随时，再做场次编排和 `work.write`。要求影视剧本或分镜时按[影视交付](film.md)给出正式稿，首步声明 `work.delivery`。

作者可用 `world_read({script:true,threads:true})` 同读剧本和故事线首页。可带 `line`、`base`、`draft` 核对同一版本。两个目录分别按 `nextRead` 和 `nextThreads` 翻页。精读、搜索或按线筛选时请单独查询。

新场可从 `world_read({capabilities:["beat.put"]})` 的 `inputs[0].short` 开始。完整示例见 `world_read({capabilities:["script"]})` 的 `historyExample`。精读用 `world_read({script:true,beat,step})`，局部修订用 `beat.patch` 或 `beat.step`。盘点旧稿用 `script:true` 配 `coverage` 或 `event`。选材和原句证据分别用 `work.plan.picks` 与 `work.write.uses`。[新场简写和取信示例](history.md)给出从空书开始的参数、错位修复与复核方式。

| 入口 | 常见参数 | 返回 |
| --- | --- | --- |
| `world_read` | 空参数、`line`、`base`、`focus`、`sketch`、`manuscript`、`shot`、`scene`、`script`、`thread`、`threads`、`selected`、`actor`、`passage`、`refs`、`related`、`unlinked`、`removal`、`removals`、`since`、`draft`、`preflight`、`revision`、`resume`、`tasks`、`task`、`check` 或 `capabilities` | 当前场景与最近五个任务、作品简报、线索、选段、角色投影、对象、当前联系、独立档案、删除影响、版本增量、审核状态或能力说明 |
| `world_query` | `query`、`type`、`types`、`refs`、`state`、`from`、`to`、`depth`、`at`、`draft`、`revision`、`since`、`fields`、`include`、`where`、`sort`、`order`、`actor` 或 `batch` | 每页最多 20 条，过大的 `limit` 按 20 返回。用 `offset=nextOffset` 继续 |
| `world_simulate` | `until`、`draft`、`rewind`、`assumptions` 或 `paths` | 下一次变化，或将假设与原方案推演至同一时刻并比较 |
| `world_edit` | `changes`，可选 `base`、`draft`、`checkpoint`，首次可带 `objective`、`checks`、`key`，新会话起稿可带 `title`。另起一稿可用 `fromDraft` 代替 `draft`，旧稿可选 `rebase`，撤销某版用 `revert` | 草稿引用、验收证据及变化摘要 |
| `world_submit` | `draft`，需复核时加 `preflight` 和要求的 `offstage`、`relations`、`effects` | 待审回执或阻塞原因。只有作者能采纳 |

## 按需查看工具

首轮只展示常用参数。完整字段仍在各工具的顶层，原有调用和回执中的 `nextRead` 可以直接执行。按工具名查询完整定义，按操作或检查名获取相应示例，允许同次查询。

```js
world_read({capabilities:["world_read","world_query"]}) // 版本、投影、关系与检索
world_read({capabilities:["world_edit","entity.put","coverage"]}) // 分稿、检查点、建档与验收
```

工具条目的 `parameters.properties` 包含嵌套参数和字段说明。只想检索时先用 `world_query`。需要已知对象的原档、人物所知、当前关系或剧本时用 `world_read`。传错参数名会返回 `unknown_parameter` 和查询定义的 `read`，操作不会执行。

拆解长篇时，可在 `source.quotes` 中一次锁定版本。该条件已明确覆盖的陈述和来源，后续只需重复位置、原句和来源。详见[原著与引文版本](long-tasks.md)。

按操作名读到的 `required` 是完整形式始终必填的字段。互斥或有条件的选择见同条说明，例如 `beat.step` 还要选 `changes`、`replace` 或 `remove` 之一。使用新场简写时看 `short.required` 和 `short.guide`。只查局部操作会省去整组创作流程。需要完整取信示例或媒介总表时查 `script`。

例如把 `coverage` 的清单误写成空数组时，末行给出 `path:"checks.0.refs"` 和 `read:{capabilities:["coverage"]}`，可直接调用 `world_read` 查对应格式。新场简写混用动作与对白时，错误位置也会区分 `changes`、`assumptions` 和 `paths.1.changes`。

## 从回执决定下一步

- 先看 `world_read()` 的 `mandate` 和 `drafts`。长任务用 `world_read({resume:true})` 查 `goalState`、`selection` 与 `acceptance`。出现 `readOnly`、`paused`、`selection:"required"` 时先核对，不自动改稿。检查点只记录计划和进度，不能替代作者授权。详见[恢复与交付](long-tasks.md)。
- `world_read({capabilities:[]})` 也列尚未激活领域的检查名。按操作或检查名精读，例如 `world_read({capabilities:["claim.put","coverage"]})`。每个领域的 `inputs` 列操作、必填和可选字段及示例，`checkInputs` 和 `checkExamples` 给出验收条件。按领域名读取用于了解全貌。用 `capabilities:["remove"]` 查通用删除。例子只说明格式，执行还要满足引用、时间和当前稿件的约束。读取 `source.quotes` 时按作者登记的 `resources` 固定版本，并填入实际原句与位置。
- `acceptsItem:true` 的操作可把记录字段直接与 `op` 并列，或保留旧的 `{op,item:{…}}`，不要混用。草稿、`assumptions`、各条 `paths[].changes` 都能使用这两种写法。例如 `{op:"event.put",id:"ring",at:2}`。指定已有编号的整条写入仍会替换原记录，局部修改优先用对应的 `patch`。
- 组合不兼容的读法会给出 `incompatible_read` 与拆分后的 `read`。批量查询失败按 `invalid_query` 的 `index`、`path` 定位子查询，再参考 `example` 修正。写入校验失败时，错误末行的 JSON 记录原始字段路径、`saved`、`retry` 及建议读取。收到 `check_latest` 先读回最新步，避免重复创建。
- `validated` 只报告程序能判断的部分。`acceptance.coverage` 说明是否有登记条件，`pendingReview` 记录仍需复核的陈述数，`open` 来自进度笔记。查验条件用结果中的 `read` 与 `nextRead`。提交前还要核对作者目标、剩余分歧、必要的剧情复核和 `acceptance.submission`。送审后只报告待审状态，采纳结果以作者操作为准。

## 对话倾向与指令优先级

「世界创作」输入框的[创作倾向](../overview/native.md#对话中的创作倾向)按会话保存，绑定世界前也可设置。只允许 `general`、`setting`、`story`、`auto`、`analysis` 五个值。宿主给创作 Agent 注入对应的短提示。倾向不写入作品、版本或角色记忆，不更换工具集，也不启动后台循环。作者本轮的明确要求优先，包括只讨论、修改设定、控制篇幅、暂不送审等。

模式提示只使用会话偏好、世界线及选择状态。创作、送审与审核过程中变化的版本、时刻、任务和作者意见由 `world_read()`、`world_read({draft})` 和操作回执提供。先核对工具返回的 `line`、`base` 和 `drafts`，避免沿用上轮基线。

每轮由同一个 Agent 负责查证、拟稿和送审。读到「修订草稿」引用时，先核对 `world_read({line,base,draft})`。状态为 `rejected` 时，按作者新要求与 `feedback` 修改同一稿，后续只传 `draft` 和 `changes`，使用最新步骤重新送审。待审版仍然锁定。若仍是 `pending`，作者可点「退回并修订」。

## 从新会话开始

未绑定作品时，`world_read()` 返回空的起点和下一步提示，`world_query` 可返回空结果。讨论、查询和读取能力说明不会建书。作者要求创作新故事时，第一次 `world_edit` 同时给出 `title` 和 `changes`，可按[末班渡船示例](script.md#一份可以从空书执行的示例)建档、写剧本和编排场次。首次编辑与会话绑定一起保存，非法操作会回滚。已有作品的会话请省略 `title`。

首稿以 `base: 0` 起步，通过校验和所需复核后调用 `world_submit` 送审。作者在对话卡片或侧栏采纳、退回或退回并修订。首次采纳前，书库里没有已发布版本，首稿与退回意见可从原会话找回。首次采纳建立 v1，此后可在其他会话绑定该作品。

### 从查询结果改标题

已知编号可直接修改。纠正两条误录的关系名时，把两项放在同一批。用最新的 `line`、`base`，修订已有草稿时再带上 `draft`。

```js
world_edit({line, base, changes:[
  {op:"relation.patch", id:"r1", changes:{title:"引航"}},
  {op:"relation.patch", id:"r2", changes:{title:"代管"}}
]})
```

关系 `relation:r1` 的编号是 `r1`。操作内的 `title`、`changes.title` 和 `changes.label` 等价，只填一种即可。引擎仍只存 `label`。修改保留两端、事件依据、显式隶属和解除标记。剧情中新发生的关系变化仍用新编号与事件登记。顶层 `world_edit.title` 仅供新会话首创故事使用。

旧关系若从人物或下级势力指向势力且未标 `membership`，图谱会按“成员”“隶属”等名称判断归属。改名前留意 `edit.note`，有明确依据时在同一项的 `changes` 中写明 `membership:true` 或 `false`。`relation.put`、`relation.patch` 和 `relation.batch` 的回执在 `changes.relations` 中列出本步仍存在的前 20 个去重引用，`changes.totalRelations` 给出总数。

需要核对编号、版本或字段时，在作者查询中加 `include:["edit"]`。不加时，结果不附修改提示。批量查询时放在相应的 `batch` 项内。

```js
world_query({type:"relation", query:"临时", include:["edit"]})
world_read({refs:["relation:r1","character:lin"], include:["edit"]})
```

查看 `results[].edit`。例如关系的 `target` 是 `{op:"relation.patch",id:"r1"}`，`fields.title` 是 `"changes.label"`。复制 `target` 并补要改的字段。需要完整格式时，用 `world_read({capabilities:["relation.patch"]})` 查示例和 `inputs[].aliases`。保存后用回执中的新 `draft` 读回。

| `edit.mode` | 怎么用 |
| --- | --- |
| `patch` | 局部改动。实体改 `name` 或 `title`，编号不变。已有行动片段用 `event.patch` 加 `event` 和 `title`。剧本节点用 `beat.patch` 和 `changes.title`，保留目标中的 `version`。作品用 `work.profile` 加 `work` 和 `title` |
| `replace` | 按操作要求核对完整定义后写入。段落标题是所在章节，`passage.write` 还需全文。素材按 `mediaId` 和 `revision` 指定版本。省略的字段、截断的摘要和推演报告都不能代替原始定义 |
| `derived` | 没有可直接修改的目标。按 `note` 查原行动、消息、规则或档案。推演结果和占位节点不会自动转成新记录 |
| `readOnly` | 历史时刻、版本对比、显式 `revision`、旧步骤、待审稿或受限委托等只供核对。恢复编辑前重新核对当前稿和授权 |

提示只附在本页直接命中的对象上。人物和读者投影不开放此功能。即使有 `target`，仍需通过写入权限、版本与验收检查。陈述的标题是前 80 个字符的节选，修改须核对全文后用 `claim.patch` 的 `changes.text`。写入和试演都会拒绝互相冲突的别名值，并指出原输入中的字段位置。

### 实体档案

先用 `world_query` 查类型、名称或别名，拿到完整引用。用 `world_read({"refs":["character:lin"]})` 查原档。若命中的是事件或消息派生的人物，沿用其编号补建。改名保留 `id`，同名的不同实体各用不同编号。

新增档案最少给 `kind`、`name`，省略 `id` 时采用名称，重名需另给编号，缺失的基础字段补为「待定」。别名放在 `aliases` 数组，一句话介绍写在 `summary`。有依据时按下表补全两个基础值。未知用「待定」，确实不适用用「不适用」。性别可以自由填写，不依姓名推断。

| 类型 | 基础字段 | 可选示例 |
| --- | --- | --- |
| `character` 人物 | 性别、身份 | 动机、年龄、说话方式、外貌 |
| `faction` 势力 | 性质、目标 | 活动范围、资源、组织结构 |
| `location` 地点 | 类型、方位 | 地标、进入条件、环境 |
| `object` 物品 | 类别、用途 | 材质、来历、使用限制 |
| `thread` 故事线 | 核心问题、阶段 | 起点、冲突、收束条件 |
| `lore` 世界观 | 范围、内容 | 代价、例外、依据 |

在 `world_edit` 的 `changes` 里新建档案。例如在剧本中用「场次」和「返场」记录角色的演出安排。

```json
[
  {
    "op": "entity.put",
    "item": {
      "kind": "character",
      "id": "lin",
      "name": "林岚",
      "aliases": ["南风"],
      "profile": { "性别": "女", "身份": "领航员", "场次": 3, "返场": false }
    }
  }
]
```

`entity.put` 按类型和编号整条替换。新档未提供的基础字段会补为「待定」，在 `changes.incomplete` 中列明。省略整个 `profile` 会沿用已有档案字段。替换已有档案时若提供了 `profile`，基础字段仍须齐全。局部改动用 `entity.patch`，`null` 只删除扩展字段。

默认作者工具支持浅层参数，例如 `{"op":"entity.put","kind":"location","id":"pier","name":"渡口","profile":{"方位":"城南"}}`。旧的 `item` 形式仍然有效。每次建议保存 4–8 条设定，逐步沿用最新的 `draft`，最后合并送审。参数 JSON 无法解析时，宿主会在进入插件前处理。可改用短批次，避免一次重发全部档案。

```json
[
  { "op": "entity.patch", "ref": "character:lin", "profile": { "籍贯": "海州", "返场": null } }
]
```

每份 `profile` 最多 32 项，含基础字段。扩展键为 1 至 40 字，不能重复使用名称、编号等保留键。值可用非空文字（最多 800 字）、有限数字或布尔值。作者摘要 `world_read()` 的 `profileFields` 在篇幅允许时列出本书各类常用的扩展键和类型。`mixed` 表示出现过多种类型，先核对原档。编辑回执 `changes.incomplete` 提示本步编辑后仍待定的字段，最多展示 8 份，`totalIncomplete` 为总数。

真实任职、关系、事件和消息须另用对应操作记录。素材用 `asset.put` 登记作者提供的引用，例如 `"links":[{"kind":"character","id":"lin"}]`，六类实体都可关联。旧链接 `person` 指向人物。精确解除一个版本的链接可用 `{"op":"asset.unlink","id":"portrait@2","ref":"character:lin"}`。本地文件由作者在[档案界面](../overview/dossiers.md)导入，不在工具参数中传文件内容或编造本地素材地址。

### 按时刻读档与核对后果

先用 `world_read({refs:["character:lin"],at:0})` 看已登记字段。读草稿时始终携带最新 `draft`。静态资料用 `entity.patch` 纠错，随剧情演进的单值字段只绑定一次。以下例子假设林岚已经建档，从 T0 续写，原作明确给出 T1 的位阶。

```json
[
  {"op":"state.bind","ref":"character:lin","field":"骑士位阶","key":"骑士/lin","values":["无位阶","一阶","二阶"],"ordered":true,"aliases":["阶位"]},
  {"op":"event.put","id":"登记起点","at":1,"sets":{"骑士/lin":"无位阶"}},
  {"op":"advance","to":1}
]
```

- 已有事实键时沿用原键并省略 `values`，勿重复写初值。没有依据时省略初始事件。无位阶是已知值，未知在 `data.state` 中标为 `unknown:true`。读取时 `data.profile` 只显示该时刻的值，`data.state` 给出 `field`、`key`、`from` 和 `source`。同刻按整批结果读取，要核对行动前的情况可查上一时刻。本人所知单独用 `actor`。
- `attribute` 是本书同类档案的属性编号，默认取 `field`。相同编号复用显式别名和有序值域。顺序不限制降阶，骑士和法师体系分别命名。持有沿用 `持有/物品ID`，位置沿用 `位置/人物ID`，兼任关系仍用关系操作。不要把多处伤势压成一个互斥值。
- `changes.fieldReview` 最多列出三组新写入的相近字段，优先核对是否为独立体系或时间不同。名称相近不会自动合并。旧档只处理指定对象。绑定时将同名字段及明确别名下的旧资料收存，检查回执 `changes.bindings` 和审阅差异。静态文字不会被推断成历史事实。纠正错绑用 `{"op":"state.unbind","ref":"character:lin","key":"骑士/lin"}`，恢复旧资料并保留事件。更换绑定、删除或合并对象前先核对影响。
- **新变化**写新场的 `attempt.sets`。**补漏记**才改原行动，例如 `{"op":"event.patch","event":"授勋","sets":{"骑士/lin":"一阶"}}`。顶层 `sets` 按键合并，失败效果用 `failureSets`。`changes.sets` 会替换整组。不要把晋升补到初始事件。受保护的续写不允许修改已有时段。有意重写历史时另建普通修订稿。失败行动可能产生有效后果，计划和尝试不能证明已发生。
- 步骤中用 `links:[{ref:"character:zhou",role:"伤者",keys:["右臂/zhou"]}]` 指明被作用者。可选的 `keys` 用于分开核对同一对象的多项后果，仅产生提示。要验证实际变化用 `changes:[{key:"右臂/zhou",from:"无伤",to:"轻伤"}]`。只需验证同刻状态用 `facts:[{key:"右臂/zhou",equals:"轻伤"}]`。另一事件造成的伤势只能满足后者。

**同一事件中的不同后果**

动态字段的 `from` 与 `source` 指向当前值开始生效的时刻和事件。T1 交剑、T2 再次写入相同持有人，档案和关系图仍从 T1 算起。查询 `fact:持有/佩剑` 的 `source` 可以追到最后一次写入的 T2。值改变后又恢复时，以恢复事件为新的起点。

未绑定的事实也可写入 `links.keys`。旧书中某步把小周与 `伤势/zhou` 关联后，可用 `world_read({draft,consequences:true,refs:["character:zhou"],event:"授勋"})` 查这一场的结果。把事件 ID 单独放在 `event`，`refs` 只填实体。结果行的 `linked:true` 表示关联来自指明这个键的步骤，`before` 内的同名标记表示按键查到的事前事实。此关联只在引用它的场次和来源事件中生效，撤销时按原场次查。核对不会给档案自动增加字段。

明确给出多个键时，每项判断分别跟踪本键的事前值、来源和实际变化。只改写前文的伤势，位置判断仍有效，即使两项都已绑定。改动相关场次的原文、事件身份或执行结果后，应按回执重新核对。未指定键的判断仍按整体证据复核。

| 步骤的 `links` | 如何核对 |
| --- | --- |
| 指定 `keys` | 每个键分别查本事件的实际变化。交接、移动还要核对该对象是否参与，以及明确指定的方向。道具已绑定持有人字段时，仍可在交接双方的链接中引用同一个 `持有/佩剑` |
| 省略 `keys`，`role` 等于该对象的动态字段或显式别名 | 核对对应事实。角色「伤者」在没有同名字段时核对「伤势」。本书另有命名或区分伤处时请给具体的键 |
| 省略 `keys`，标明交接、位移角色 | 「交接物」「原持有人」「新持有人」「持有人」核对持有变化，后者不限定方向。「移动者」「出发地」「目的地」核对位置变化。同场多件物品或多人移动时请注明对应的键 |
| 其他被作用者 | 若同一对象的多项属性只变了部分，保留一次提示供判断。按实际影响补充 `keys` 即可，无需改动所有属性。仅在场的人无需逐个填写说明 |

**查看与记录判断**

- 只有动作、没有明确关联的配角可能只是在旁观。回执用 `unlinkedActions` 单列这类线索，详情标为 `optional:true`，不计入 `pending`。读原句后若发现遗漏，可补充步骤关联与原行动后果。单纯在场不产生线索。用 `world_read({capabilities:["consequences"]})` 可查看参数示例。
- `world_edit` 回执的 `consequences.pending` 是待判断数，`dependencies` 按对象与前置状态变化分组。改写场地通行状态后，后续只用 `place` 指向该地的场次也会提示。单独给既有事实加显示绑定不会重开每一场。`samples[].recorded` 最多列出三个已改变的事实键。详情中 `before` 是事前状态，`staticNotes` 是旧档静态摘录，不能当作历史证据。
- 按 `consequences.read` 查全稿，或 `world_read({draft,consequences:true,refs:["character:zhou"]})`。可配 `beat`、`event`，照抄 `nextRead` 翻页。场次按事件来源筛选，空景也可查。同一事件由多场共用时，结果行用 `beats` 列出场次，指定 `beat` 时只显示该场。仅限作者，不与 `actor`、`preflight` 混用。即使无提示，仍要阅读原句核对未关联的后果。
- 确认是表演、旧伤等情况，可选用 `world_edit({draft,changes:[],checkpoint:{reviewed:[{id,reason:"血袋表演，没有实际受伤"}]}})`。`id` 取自提示，`reason` 最多 240 字。每次最多提交 100 项，分批用最新 `draft`，相同编号更新理由。第 101 项不会挤掉先前判断。`reviewed:[]` 清除本稿全部判断。
- 上下文压缩后用 `world_read({resume:true})` 找回稿号和待办。`consequences.reviewed` 给出仍有效的判断数，按 `reviewedRead` 或 `world_read({draft,consequences:true,reviewed:true})` 分页查看理由。证据变化、换稿或跨库后重新核对。说明不能使冲突的断言通过。送审仍遵循原有验收流程，作者采纳前正史保持不变。

### 按场景查当前联系

写剧情、改设定和试演时，可从 `world_read()` 的 `connections` 查看最多四个近期对象的各类邻居数和至多两个样例。尚无场景时优先取最近登记的初始关系。查名称、别名和历史路径用 `world_query`。

作者可一次读取档案、当前关系和关联事件。

```js
world_read({refs:["character:lin"], include:["related","event"], at:2})
```

- `results` 给出原档。`include` 中的 `related` 等同于把同一组实体引用传给 `related`。两组不同时直接传 `refs` 和 `related`。当前生效关系在顶层 `relations`，受 `kind`、`labels`、`limit` 等关系筛选约束。两部分共用 `at`、版本和 `fields`。`offset` 翻关系页。长档案按各自的 `nextOffset` 单独传 `refs` 和 `offset` 续读。
- `include` 还可以给图节点类型，如 `event`、`claim`。每条原档的 `neighbors` 按时刻倒序列出一跳可达的前四条记录，可含历史关联。按 `nextQuery` 调用 `world_query` 续查，保留相同世界线、版本或草稿。作者可用 `revision` 回看已采纳版本，或用 `draft` 查草稿。组合读取不开放给角色或读者投影。
- 同时查档案和关系时，`fields:["身份"]` 和 `fields:["profile.身份"]` 都能查双方的身份。档案 `data` 沿用传入的键名，关系对象仍在 `profile` 下按字段原名返回。不兼容的请求会尝试给出保留视角、时刻和版本的 `read`，无法保留时建议先核对参数说明。

直接读档案 `world_read({refs})` 或读段落 `world_read({passage})` 时，也会在 640 字符的预算内给出 `connections`，优先列数量，每个对象最多一个样例。段落按场景发生时刻取行动者的联系。指定档案字段、已含关系清单、后续分页、工作台选段、读者和角色投影不附带这份摘要。`results[].edges` 仍为可能包含旧记录的图索引。需要清单时用 `related` 一次查 1–8 个对象。以下例子假定人物、物品、地点与规则都已建档。

```js
// 同场人物和地点各自有哪些已确认联系
world_read({related:["character:lin","location:port"]})

// 一次查背包和每件物品的限制。继续沿物品查与它直接相连的规则和地点
world_read({
  related:["character:lin"], direction:"out", kind:"object",
  labels:["携带","装备","持有"], fields:["用途","使用限制","内容","例外"],
  followKinds:["lore","location"]
})

// 核对旧时刻，或查询草稿里的试演结果
world_read({related:["object:lamp"],at:2})
world_simulate({draft,until:8,assumptions,related:["character:lin"],kind:"object"})
```

- `direction` 取 `in`、`out` 或默认的 `both`。`kind` 筛选邻居的类型，`labels` 精确匹配关系名。若旧稿的称呼不统一，先省略 `labels`。`query` 在邻居的 ID、名称、别名、摘要、档案值和关系名中查找。可带 `base`、`draft`，用 `at` 查该版本内的生效时刻。档案属性来自所选版本。
- `entities` 是本页去重的相邻档案。`fields` 最多八个档案字段，省略时返回简介和常用字段。传空数组只保留基础标识。过长的文字字段约在 88 字符处截短并记录在 `shortened` 中，按需用 `world_read({refs:[...]})` 查原档。
- `relations` 按当前有向状态返回来源、时间和可追溯的编号。相同两端可有多种来源，图上只画一条线。直接查询的 `total` 数关系记录，不能当成物品件数。按 `entities[].ref` 区分道具。人物的 `focus[].position` 和物品的 `focus[].holder` 取推演事实，包括「在途」等无法画线的状态。
- `followKinds` 再沿全部命中的邻居展开一次。筛选条件只作用于第一层，第二层保留真实方向和 `hop:2`、`via`，不会虚构起点到规则的关系。`directTotal` 和 `followTotal` 分别统计两层记录。先列第一层，再列第二层。20 条携带记录加 20 条约束通常能装进一页，共用规则的档案只出现一次。
- 每页默认 32 条，展开第二层时默认 40 条。`limit` 可取 1–40，另有 12,288 个 UTF-16 代码单元的 JSON 上限。按 `nextOffset` 传下一页的 `offset`，直到它为 `null`。翻页时保持版本、时刻和筛选条件一致。
- 试演结果放在 `projection`，标记 `hypothetical:true`，不和 `paths` 共用。这里的作者视角不能代替角色认知。写人物的判断和行动前，可用 `world_read({actor:"lin",draft,at:2})` 单独核对他实际获知的消息。

### 找出缺少联系的档案

`world_read({unlinked:true,kind:"location"})` 返回当前没有实线的已登记地点。`withMentions` 数有待核实线索的档案，单个对象的 `mentions` 数未确认的邻居。用 `world_read({related:["location:port"],mentions:true})` 单独核对提及的 `source`、`excerpt` 和可能存在的 `passage`，后者可用 `world_read({passage})` 查原段。方向和含义须看原文，不能把同句出现当作归属、持有、位置或角色记忆。

保存后 `changes.unlinked` 可能提示本次涉及的未关联档案，最多附五个引用。核对时带同一 `draft`。无须给每份设定强加关系，此提示不会阻塞送审。

### 正式关系

每条变更都需要 `op`。`entity.put` 和 `relation.put` 可把字段直接放在 `op` 同级，也可以沿用下面的 `item` 写法。已有档案的局部修改用 `entity.patch` 加 `ref` 和改动字段。关系两端填写已登记的完整引用。新增关系可省略 `id`，后续使用回执里的编号。`relation.patch` 局部修改端点或字段，`entity.merge` 将重名档案并入指定对象，未处理的历史引用会阻止保存。

```json
[
  {"op":"relation.put","item":{"id":"r1","from":"character:lin","to":"faction:港务处","label":"译员","membership":true}},
  {"op":"relation.put","item":{"id":"r2","from":"character:lin","to":"faction:夜航队","label":"领航员","membership":true}},
  {"op":"relation.put","item":{"id":"r3","from":"character:lin","to":"object:罗盘","label":"持有"}}
]
```

只有人物或下属势力指向上级势力时才能标 `membership:true`。这只表示图谱上的归属。需要有生效期限的模拟任职时，使用相应的势力成员记录。不要把提及、敌对和交易标为隶属。

同一来源、同一关系、同一生效依据的多条记录，可在 `world_edit` 的 `changes` 中使用 `relation.batch`。以下三个步骤依次为登记、改写和解除。例中 `board` 与 `return` 是已成功发生且按时间先后排列的行动。

```json
[
  {"op":"relation.batch","id":"kit","from":"character:lin","to":["object:lamp","object:rope"],"label":"携带"},
  {"op":"relation.batch","id":"use","from":"character:lin","to":["object:lamp","object:rope"],"label":"装备","replaces":"携带","event":"board"},
  {"op":"relation.batch","id":"unload","from":"character:lin","to":["object:lamp","object:rope"],"label":"装备","ended":true,"event":"return"}
]
```

一次可传 1–40 个不同目标。批次 ID 至多 180 字符，生成 `kit#1`、`kit#2` 等可单独纠正的记录。改写和解除都用新 ID、成功事件及匹配当时状态的旧关系名。任一目标无效、编号冲突或旧关系不符时，整步都不会生效。`ended:true` 保留历史，误录则可单独删除对应的关系 ID。

需要引擎真正执行行程和资源转手时，用地理、库存或行动效果维护模拟状态。使用档案 ID 对应实际的 `位置/人物ID` 和 `持有/物品ID`，位置值是地点 ID，持有人是人物 ID 或 `faction:势力ID`。两端都登记后可自动连线。生效结果包括失败时实际施加的效果。计划、未实施的转交、传闻均不会移动物品。若手录的「持有」「位于」与模拟状态不符，`verify` 提供要核对的事实、值、时刻和事件。模拟时按实际状态判断，独立保留手录记录供作者处理。其他自由文本标签不会自动作等义推断。

### 世界观与模拟规则

自然规律、传统和禁忌可用 `{"op":"entity.put","item":{"kind":"lore","id":"逆潮","name":"逆潮","profile":{"范围":"潮汐港","内容":"每夜海水倒流七分钟。"}}}` 记录。在资料库选「世界观」或用 `world_query({"type":"lore"})` 查阅。人物只会从自身收到的消息中获得知识。未解线索可以先用 `thread` 记录，写入正文、有准确引文后再建立伏笔。

需要由引擎推演的状态先用 `domain.set` 列出所有允许值，再用事件的 `sets` 初始化。人物为了目标可以采用的行动用 `rule.put`。例如耗时两刻的行动受到灯灭打断，可写 `"duration":2,"interruptWhen":{"灯亮":false}`，前提是已经定义布尔属性「灯亮」。

### 删除和纠错

批量核对用 `world_read({removals:["object:lamp","object:rope"]})`，支持 1–40 个不同的完整引用。每个目标分别列出依赖数和关系数，两端都在清单里的关系只计入总数一次。历史记录、未生效的安排和依赖位置或持有事实的条件也需要检查。每页 16 条来源，用 `nextOffset` 翻页。预览不会执行删除。确认属于误录后，每份档案用一条 `remove`，可和引用修正放进同一步草稿。

1. 用 `world_query({"type":"character","query":"周临"})` 查完整引用。精确别名、名称和 ID 优先于文本提及。同名时核对简介和关联对象，不能凭排序猜测。纠正草稿时，查询、预览和编辑都带同一个 `draft`。
2. 用 `world_read({"removal":"character:extra"})` 查看删除影响。仅作者可读，可带 `base`、`draft`、`offset`。按 `nextOffset` 翻页。`registered` 表示有独立档案，`relations` 是随档案移除的正式关系数，`blockers` 是必须修正的引用处数。没有独立档案时，只处理生成节点的来源。
3. 将预览里的 `operation` 放进 `world_edit` 的 `changes`。多线作品另带最新 `line` 和 `base`。首次可把 `check` 放进 `checks`，以后修订会重复核验。下面的例子假定原场景错用了行动者且带有错误简写关系，已确认正确人物为 zhou。

```json
{
  "changes": [
    {"op":"event.patch","event":"scene-trip","actor":"zhou","relation":null},
    {"op":"remove","type":"entity","id":"character:extra"}
  ],
  "checks":[{"kind":"absent","ref":"character:extra"}]
}
```

实体删除用完整引用，支持 `character`、`location`、`object`、`faction`、`thread`、`lore`。按稳定 ID 匹配。检查包括未来行动、失败消息、记忆、规则、目标、锚点、素材关联和内置扩展定义。仍有引用时整批不保存，核对错误中的来源后重试。引用较多可以先分步修正，再删除实体。改动旧剧情请另建普通修订稿，续写稿保留原有历史保护。

| 需要纠正 | 操作 |
| --- | --- |
| 一条正式关系 | `{"op":"remove","type":"relation","id":"r1"}`。仅删指定记录，可能恢复此前状态。剧情中解除用新记录和 `ended:true`。未生效的作者记录可查 `type:"relation",state:"inactive"` |
| 场景角色、标题、简写关系或故事线 | `event.patch(event,at?,changes?,actor?,relation?,title?,track?)`。用 `null` 清除可省略的行动者或关系。只改已有片段标题用 `title`，不同时传整段 `changes.fragment`。调整时刻用 `at`，按字段修订用 `changes`，整条替换用 `event.put`，多条平移用 `history.shift` |
| 误挂主场景 | `thread.detach(event,origin)`，保留当前时刻、场外事件和因果依赖 |
| 一条消息 | `message.remove(event,index,to,via,onFailure?)`，按原行动的消息数组从 0 编号，多条从后往前删。若消息已有回应，先修正回应依据 |
| 任职或初始位置 | `member.remove(faction,actor)` 保留其他成员。只剩一人时用 `faction.put` 更正或 `remove` 的 `faction` 删除成员表。势力档案用 `entity` 和 `faction:ID`。初始位置用 `remove` 的 `position` 和人物 ID，先处理行程 |
| 素材和链接 | `asset.unlink(id,ref)` 仅解开指定链接。删除素材版本用 `remove` 的 `asset` 和 `mediaId@版本`，保留磁盘文件和其他版本 |
| 属性和旧伏笔 | `remove` 的 `domain` 用属性键。先处理依赖。旧伏笔用 `promise` 和查询返回的 `@序号`，移除后保留相邻条目的编号 |

`world_read({"capabilities":[]})` 在各领域的 `remove` 里列出可移除类型。`changes.removed` 汇总本稿相对正史移除的基础定义，`changes.stepRemoved` 可核对修订时从前一步撤掉的误建对象，各最多返回前 16 个引用。用 `world_read({draft,refs})` 确认，核对 `historyChange` 和作者审阅差异，再 `world_submit({draft})`。只在采纳后更新当前世界线。旧版仍可回看，不按名字或「作废」后缀批量清除文本。

### 世界时刻和未来安排

`beat.put` 的 `attempt` 可以安排未来行动。`advance` 决定推演到什么时刻。若场外行动也应发生在本章，可在同一批修改的末尾加入 `{"op":"advance","to":3}`。回执 `changes.to` 表示本稿已推演到的时刻，`changes.planned` 列出新增或改动且尚未到期的安排。只做预告时保留计划即可，审阅时会单独标出。作者采纳前正史保持不变。

已编排的作品由场次关联剧本来源。以下两段说明旧手稿的修复方法。

同一章跨越多个时刻时，先用 `event.put` 添加后续场景，也可复用已有行动。用 `{"op":"passage.link","ids":["c3-2","c3-3"],"event":"read-letter"}` 把段落关联到该事件。引文版本保留，事件未成功时对应段落会标为失效。手稿的阅读顺序与世界时间可以不同。若场景行动者在消息送达前的段落中出现了消息原句，引擎会提醒核对。仅匹配较长的明确引文，无法识别同义转述和所有视角冲突。

改写时可从 `changes.scenes` 核对正文关联的场景。与上次送审稿（首次送审则与基线）相比，正文变了、场景摘要沿用旧文时，`check` 指出第一处改写的段序。纯润色可以保留原摘要。若情节改变，用 `{"op":"scene.describe","event":"scene-c2","detail":"修订后的场景摘要"}` 同步。此操作保留时刻、消息、行动条件和正文引文，仍需作者采纳。

## 按需读取与创作

一次 `world_read` 只指定一种读法。`line` 用来核对当前会话绑定。读取当前正史或草稿时，`base` 校验当前版本，带 `draft` 还会核对草稿的起始版本。仅查历史任务状态可单传 `draft`。不能把 `draft` 与 `since`、`request` 混用。检查失败时先读空参和任务状态，别替换掉作者选择的视角。

| 目的 | 调用和续读范围 |
| --- | --- |
| 角色当时的见闻 | `world_read({actor:"lan",at:8,limit:10})`，或用 `passage` 代替 `at` 定位已采纳原段。可用人物 ID 或唯一全名，重名用 ID。时间倒序，同刻沿用现场顺序 |
| 只看作品内已披露的感知和消息 | `world_read({request,mode:"character",actor:"lan",cut:3,at:8})`。`facets` 是有效原句，`observations` 是已披露并送达的消息。其他作品加 `scene:{work:"ink"}` |
| 查读者正文或作者版本 | 同样指定 `request`、`cut` 和 `at`，分别用 `mode:"reader"` 或 `"author"`，省略 `actor`。作者可读阶段稿，读者截点排除阶段稿。主稿按段，其他作品按场 |
| 比较 | `world_read({request,compareTo})` 按前者到后者比较，`production` 列出节点、作品、场次和披露变化。`world_read({since:1})` 按相邻的已采纳版本给增量，先翻完 `nextOffset`，再按 `more` 从 `to` 继续 |
| 单场操作 | `world_read({scene:{unit:"window"}})` 读取获准写稿材料。原稿加 `manuscript:true`。撤销前在 `scene` 旁加 `removal:"unbind"` 等模式核对[场次影响](script.md#撤销场次) |

上表前四项可用 `limit` 控制单页条目数，默认和上限均为 20。返回 `nextOffset` 时沿用原参数并传 `offset:nextOffset`。只根据已过滤结果计算分页。人物查询、历史回看和两版本比较中的超长单条记录会拆入 `parts`。同一 `section`、`row` 的 `text` 按 `part` 从 0 起拼齐 `count` 片，再解析为 JSON。`omitted` 是本次结果之后尚未返回的条目数，缺少 `nextOffset` 表示已到末页。

- `world_read({"draft":"…@2","query":"第四章"})` 和同参数的 `world_query` 均可按作者视角检索草稿。带有视角或阅读进度的查询仍须完整指定版本、时刻、段数和视角。
- `world_read({"actor":"罗岚","passage":"p1"})` 返回该时刻的角色认知。作者会话历史仍可能包含幕后信息。
- `world_query({"from":"character:罗岚","type":"event","depth":2})` 查关联事件。精读用 `world_read({"refs":["event:order"]})`。
- `world_read({"capabilities":[]})` 列出领域。传 `["script"]` 查整个领域。需要核对当前草稿已启用哪些领域时只用 `{capabilities:[],draft}`。
- 指定剧本操作名，例如 `world_read({capabilities:["work.remove","beat.step"]})`，可在 `inputs` 查注册表中的必填字段、可选字段和参数示例。按操作说明选择互斥字段，把示例 ID 和版本换成当前书内的值。
- `world_read({limit:20,offset:0})` 和 `world_query` 都可分页查找。
- `world_simulate({"until":16})` 找到下一次变化。试演候选行动可传 `assumptions`，其中 `event.put` 的 expects 表示人物信念，needs 表示客观条件。用新 ID 追加，复用 ID 会替换已有定义。试演本身不落盘。作者可从卡片另存路径。多线项目用 `world_read()` 取当前 `line` 和 `base`，新建草稿时同时传入。见[切线、回看和对照](worldlines.md)。
- `world_edit({"changes":[{"op":"passage.write","id":"c2-1","text":"雾又厚了。"}]})` 改写已有段落。新增段请先用 `beat.put` 或 `work.plan` 指定编排，再用 `work.write`。
- 修订时原样回传上次响应的 draft 和本次 changes。服务校验步骤及基线，保留原始验收要求。通用校验包括项目结构、推演约束和正文依据，特殊要求可在首步声明。两套对照方案应建立两份草稿。
- 送审后按需用 `world_read({draft})` 读取决定。读草稿内的对象则同时带上 refs。作者在「审阅 → 任务」查看验收、在「审阅 → 提案」采纳或拒绝。

### 正文验收与试演修正

首次写稿可以把 `checks` 和 `changes` 一起交给 `world_edit`。已有场次 `gate` 时，`{"checks":[{"kind":"passage","id":"gate-1","contains":"铁索"}],"changes":[{"op":"work.write","unit":"gate","paragraphs":["铁索一响。"]}]}` 会把验收条件绑定到指定段落。修订只传 `draft` 和非空 `changes`。原目标与验收条件持续生效。

下一次变化试演的 `arrivals` 给出消息送达时相关人物的信念。最多展示八项送达，每项最多八个字段。人物在 T4 收到此前发出的消息，T4 的行动就能利用它。人物的对白、内心判断和客观事实可以不同。把人物故意说出的话写进正文或事件描述。只有当行动依赖某项信念时才填 `expects`。

草图请求携带已发出且将在试演区间送达的消息摘要，最多八条。候选中的 `blockers` 按路径列出至多八条行动冲突，含计划时刻、所需值、实际值和可用的消息依据。收到 `repair` 时先核对共同前置，可沿用同一个草图重新提交全部路径。画布会跟进最新一轮，未达到偏好目标的有效路径也可以保留。修订两轮是给模型的建议，宿主仍控制调用预算。

### 跨章埋设与回收

在 `world_edit` 的 `changes` 内先写段落，再引用原句。下例假设前面已有四段且已编排场次 `letter`。段序独立于世界时间。

```json
[
  {"op":"work.write","unit":"letter","chapter":"信角","paragraphs":["信角还系着一小截蓝绳结。"]},
  {"op":"promise.put","item":{"id":"knot","question":"谁系上了蓝绳结？","seed":{"passage":"letter-1","quote":"蓝绳结"},"evidence":[],"earliest":7,"due":8}}
]
```

无需其他证据用空数组，有待补的证据用 `null` 占位。写下揭晓原文后，例如第七段写了「绳结是陆七系的」，在同一批操作后面添加 `{"op":"promise.payoff","id":"knot","passage":"p7","quote":"绳结是陆七系的"}`。核对回执或首步指定 `{"kind":"promise","id":"knot","state":"已回收"}` 验收。

服务按原句核对段落并绑定当前版本，明确指定的旧版本不能自动替换。修改旧段后原证据可能进入待复核。先用 `world_read` 检查状态，再按 `refs:["promise:knot"]` 查证。重设伏笔时需完整保留仍有效的证据与回收信息。文字是否真正解释了谜题仍需作者审阅。

### 开放式续写

现有剧本可直接按 `world_read({scene:{unit:"场次ID"}})` 取写稿材料。若需先推进剧情，用 `beat.put` 的 `scene` 或独立的 `work.plan` 指定可见材料、本场目的与收束。草稿回执中如有 `production.next.brief` 可直接使用。改编或只改文风时保持世界时刻不变。默认 DSH 作者工具不接受 `chapter.append` 或新建 `thread.step`，显式关闭 script 的旧环境仍可使用。

默认 `world_read()` 是作者摘要。返回当前线、版本、世界时间、已读段数、近文和草稿，按内容补充事实来源、实际接收的信念、在途消息、相关实体、目标、伏笔和近期事件。摘要优先放未回收且即将到期的伏笔和可核对的铺垫。长段保留结尾，`omitted` 列出省略的记录数。可用 `world_read({passage})` 取原段，或用 `world_query` 找到引用再按 `refs` 精读。人物视角与指定选段单独投影。

用 `world_simulate({until:14,assumptions:[]})` 一次查到 T14，`timeline` 最多给出 20 条未来事件，`remainingEvents` 表示其余事件数。`arrivals` 包含本区间送达的消息和对应时刻的信念，即使当时没有新事件。省略 assumptions 则只寻找下一次变化。试演本身不会写入书库。

`world_read()` 的 `currentChapter` 包含末章标题、字数和段数。`work.write` 省略 `chapter` 就接在末章，没有正文则从第一章起笔。下面假设当前在 T8，已登记伏笔 knot 且第七段可以回收。多世界线的首次编辑同时传入刚读到的 `line` 和 `base`。

```json
{
  "objective": "续写来客一场",
  "changes": [
    {
      "op": "beat.put", "id": "c2", "title": "来客", "threads": ["正文"],
      "story": "陆七在塔下说明蓝绳结的来历。", "intent": "洗清嫌疑", "choice": "承认自己打结", "stakes": "暴露自己去过塔楼",
      "attempt": {"id":"visit","at":12,"actor":"陆七","messages":[{"to":"沈澄","via":"当面","memory":{"note":"陆七承认蓝绳结出自他手。"}}]},
      "scene": {"show":["塔下传来两声响动","陆七承认打结"],"goal":"揭晓绳结的来历","stop":"说完停笔"}
    },
    {"op": "advance", "to":12},
    {"op":"work.write","unit":"c2","paragraphs":["塔下响了两声。","陆七说：“蓝绳结是我打的。”"]},
    {"op": "promise.payoff", "id": "knot", "quote": "蓝绳结是我打的"}
  ]
}
```

- 每场支持 1 到 100 个非空段落。示例新段 ID 为 `c2-1`、`c2-2`，共用事件 `visit`。同一场追加用 `append:true`。只有时间推进和事件推演才改变世界状态。
- 若有意改写既有历史，请分开新建普通草稿，重新核对受影响的剧本、作品和既有伏笔。`passage.write` 只修改已有段落。
- 回收省略 passage 时，原句必须在同批写入的段落中唯一匹配。若只得到新线索，可以暂不回收。退回时可在原草稿中用 `{"op":"promise.defer","id":"knot"}` 撤销回收标记，再用 `passage.write` 按原段 ID 修改文字。该操作本身不会改正文。
- 新建省略 draft。保存后看回执中的 `writing`、`validation`、`next`，核对增改段数、结尾和伏笔引用。有 `preflight` 时先完成下文的剧情复核。审核中无需反复调用工具。用 `world_read({draft})` 查决定和意见，`latestDraft` 指向后续步骤，`world_read({draft,passage:"c2-2"})` 可取该稿原段。修订只需 draft 和 changes。

## 按目标推进

普通「故事推进」按现场自然分场。自动推进先把作者要求的变化与终点按先后写入 `world_edit` 顶层 `milestones`。作者只给了方向时，先确定可观察的阶段结果。可同批写剧情，或先保存目标。

```json
{"objective":"从取信异常写到约定暗号","milestones":["发现取信窗口的异样","试探值班员的反应","改变取件计划","留下下一次联络的记号"],"changes":[]}
```

1. 沿用最新 `draft`，按 `validation.journey.current` 发展局面。核对 `parallelCandidates` 给出的线、人物、消息、动机和行动机会。条件具备时主动建立 `thread` 和并行场次。实际已经发生的变化才可推进计数。
2. 用 `reached` 提交依据，可与 `beat.put`、`advance` 同批。`index` 从 1 计，`beat` 和 `step` 指向本轮已发生的完整现场和动作或对白，`change` 写本次实际改变。给 `parallel` 时指定截至此步已发生的另一场独立支线，同一场不能重复报进度。没有合适行动时用 `wait` 说明具体约束。两者必填其一。
3. `world_read({draft})` 返回 `validation.journey.records`。目标可以跨场，同一场的不同动作也可依次证明多个目标。改写被引用的动作或事件会重新打开受影响的进度，单独增加视角感知不会清除原有证据。遗漏目标、乱序、复用同一步、未决行动和阶段稿均不能通过。目标列表在首次保存后固定，改变终点时另起草稿。
4. 尚有未完成的目标或跟随时，继续同稿。按作者要求暂停或需决定重大分岔时用 `world_edit({draft,changes:[],hold:"等待作者决定是否揭露寄信人"})`，说明暂停点。作者确认继续后，沿用原会话和最新稿，以 `world_edit({draft,resume:true,changes:[]})` 恢复，再按新回执操作。完成目标和手稿要求后仍须复核再送审。

```json
{
  "draft":"DRAFT_2",
  "changes":[],
  "reached":[
    {"index":1,"beat":"window","step":"knock","change":"她听见柜内的敲击晚了一拍","wait":"值班员还守在柜台前，无法去后门传信"},
    {"index":2,"beat":"coins","step":"ask","change":"她主动借找零试探柜员","parallel":"hide-letter"}
  ]
}
```

示例 ID 须换成本稿中的真实引用。宿主在本轮即将结束时检查最新草稿，进度没有变化时只提醒一次。收到新指示、取消、切换创作倾向或基线变化时停止提醒。插件不会开新轮，也不能绕过模型或宿主的调用限制。验收程序可以核对动作和顺序，目标有没有忠实覆盖原要求、转折是否自然仍需作者判断。

只有明确指定手稿场数时才加 `checks:[{"kind":"scenes","after":8,"count":3}]`，其中 `after` 为起稿时的正史时刻。可用 `work` 指定手稿，创作会话默认取当前主稿。只计其后已经写出正文的场次，同场多个段落不重复计数。补写之前的场次不冲抵新场要求。场数是最低交付量，不取代推进目标。

## 送审前复核剧情

在启用剧本领域的 DSH 创作会话中，新任务推进世界时刻或在同一时刻新增已裁决的剧本事件后，已校验通过的最新草稿会在回执中给出 `preflight.ticket` 和待复核项。已请求送审却漏填复核项时，按 `reviewError` 修正。纯设定、只编排已发生的现场、改旧段落和预排尚未发生的行动通常不触发。独立写稿会话沿用原来的材料授权。

工具输入不完整时，先按 `changes[i]` 修正同一批操作，失败不会保存其中一部分。登记线名称只有在能唯一确定时才会转成 ID。精读剧本可传 `limit`，按 `nextOffset` 翻页。只知道作品编号时，`world_read({draft,scene:{work}})` 可以返回单元目录。

1. 先读 `validation`，沿用 `draft` 修订。遇到 `historyIssue` 先按顶层 `next` 处理。自动推进的场外线也需要完整现场。把简记补成现场时保留同一节点 ID 和原 `sources`，避免重复生成事件。环境、声音中夹入表演会定位到节点和步骤。若 `validation.follow` 中还有 `remaining` 或 `reviews`，按[手稿跟随](script.md#手稿自动跟随)在本稿继续。`validated` 表示内容校验通过。
2. 有 `preflight` 时，已有足够依据可直接用 `preflight.ticket`。如需核对详情，单独调用 `world_read({draft,preflight:true})`。只有最新且通过内容校验的步骤会返回 `preflightReport.preflight`。人物、读者和作品简报不可混读复核材料。
3. 对照回执或 `details` 中的事件、场外人物、目标、消息和可回收伏笔。通过 `world_read({draft,actor})` 核对知情和行动机会。对未动的线可查 `world_read({draft,threads:true})`。有遗漏就用 `world_edit` 续改，重新读取最新步骤复核。
4. `world_submit` 回传最新 `draft`、`preflight` 码和 `preflight.required` 或 `preflightReport.required` 指定的各项理由。缺码、旧码、缺项、空泛占位或重复理由会返回 `blocked` 和 `reviewError`，不会产生提案。每项应有独立的场内依据，去掉标点至少 6 个字符，全文至多 500 字。理由保存在审阅记录中。

| 字段 | 复核范围 | 怎样处理 |
| --- | --- | --- |
| `offstage` | 场外没有实际变化或送达，或有未动的登记线 | 核对相关人物是否有动机、知情和机会。交汇的明线场可推进故事线，但单独计算场外事件。没有机会可说明为什么要等 |
| `relations` | 没有关系、信任或态度变化，或本稿新改了未标生效事件的关系 | 初始关系可以不填事件。新变化用 `relation.put` 的新 ID，`event` 传本次成功事件的原始 ID。关系未变可说明人物仍受哪些约束 |
| `effects` | 有只记录经过的事件，或没有其他状态变化与消息送达 | 核对事件实际结果、物品去向、所知和送达时刻。角色说出口的承诺可保留为对白，必要时说明尚未履约 |

复核比较正史基线与本稿的实际推演，包含旧事件本轮才到达的消息。`details` 是有限摘要，`recordOnly` 等总数可能更大。系统能核验结构、证据和提交步骤，动机与理由的可信度由作者审阅。只有采纳后才进入正史。

## Agent 如何接续场外变化

旧稿若没有 `preflight` 且 `evolution.check` 为真，先核对候选线索。若有依据则补充场外进展，否则送审时用 `pause` 简述暂缓理由。已推进场外时不保存多余的暂缓理由。

作者视角的 `world_read({})` 和 `world_simulate` 可返回 `signals`。消息送达后，人物判断发生变化、同时收到不同说法或留下记忆，都可能成为线索。摘要按送达时间从近到远，每人看最新一条，最多提示三人。Agent 可结合原文、意图和其他情节决定跟进或留白。宿主空闲时不会启动模型。

用 `world_query({type:"signal", state:"open"})` 找更多线索，拿返回的 ref 读取详情或追查关系。

`open` 表示尚未发现关联行动，`acted` 表示人物已有成功行动参考过来源事件，`answered` 表示行动明确引用了这一条消息。状态由当前分支重放得出，不能据此判定人物心愿已经满足。人物投影只显示其所知，作者侧的行动理由不会自动传给其他人物。

以文化祭为例，在 T3 用 `world_simulate({until:6})` 预见 T4 的语音。先用 `advance` 把草稿推至 T4，再用 `world_read({draft, actor:"小满", at:4})` 核对。把线索的 `basis` 复制到 `response`，补上动机。下例与 `advance` 到 T5 一起提交。若作者还要求小说，另行编排作品。

```json
{
  "op":"beat.put", "id":"borrow-note", "threads":["正文"],
  "intent":"收回纸条", "choice":"假借橡皮", "stakes":"可能暴露误会",
  "attempt": {
    "id": "borrow", "actor": "小满", "at": 5,
    "after": ["pass"], "expects": {"邀约对象": "小满"},
    "response": {
      "source": "clarify", "via": "夏禾的语音", "delivered": 4, "index": 0,
      "reason": "她想拿回纸条，又不愿承认自己看错了。"
    },
    "fragment": {"title": "借橡皮", "track": "纸条", "detail": "小满借着拿橡皮，试着取回纸条。"}
  }
}
```

- `response` 可选。来源必须是此前发生的事件，收件人、渠道和送达时刻都要相符。来源事件内的消息序号 `index` 从 0 开始，多条同时匹配时必须指定。用 `after` 表达必要的情节前提。若语音提前，纸条没有转交，即使修正送达时间也不能沿用这次行动。
- 用最新的 `draft` 分别核对林澈在 T5 的人物视角、`signal` 的回应关系和正文。校验失败时根据 `validation.responses` 修订。作者要求送审时再调用 `world_submit`。采纳时重新推演已到期的回应。动机是否可信、对白有无泄露秘密，仍需结合正文判断。

## 旧接口兼容

在 `cordis.patch.yml` 的 `world-tools.config` 加入 `legacyTools: true` 并重新加载宿主可切换至原工具集。下面保留旧接口的参数示例，仅适用于该配置。


进入 [DSH 世界创作预设](../overview/native.md)，新建港口样例。试试这条指令。

> 查一下罗岚和港簿的关系，沿证据追溯。创建一个可以恢复的任务，推进到 T9，在夜汛这一章续写一段。必须写出铁索声，沈澄还没收到港簿的消息。试演并核对结果后送审。

在「轨迹」查看工具调用。在「世界动态 → 任务」检查验收条件和最近 20 个任务。在「审阅」可以采纳或拒绝，同时留下审核意见。接着让 Agent 读取上轮决定和最新版本。其他会话绑定同一本书后可以恢复该任务，书库重启后仍可读取。

## 建立上下文

下面的动态上下文和扩展工具仅用于显式启用 `legacyTools` 的旧环境。默认作者预设通过五个工具读取实时状态，详见本文开头。旧环境用 world_status 获取焦点、近期事件、任务和伏笔摘要，用 world_help 获取当前插件能力。

| 工具 | 调用示例 | 如何继续 |
| --- | --- | --- |
| world_search | `{"query":"陆七","type":"character"}` | 名称、别名、正文与结构字段匹配。使用返回的 ref 区分同名人物 |
| world_read | `{"refs":["event:parcel","character:陆七"],"base":1}` | 批量精读数据及邻边。可指定 fields。超过 2400 个字符的对象按 nextOffset 续读 |
| world_query | `{"filter":{"from":"character:沈澄","type":"promise","depth":3}}` | 查看关联伏笔及路径。按 from、to、edges、direction 约束遍历 |
| world_query | `{"filter":{"type":"character","at":3,"belief":{"key":"航道","state":"mistaken"}}}` | 区分未知 unknown、有记录 believed、误信 mistaken、信念与现实相符 correct |
| world_scene | `{"actor":"陆七"}` | 只看此人的经历、观察、信任和信念。按段落时刻截取可附 passage 和 base |
| world_next | `{"base":1,"until":16}` | 只读预见下一次变化，返回相对推进量 advance 与绝对时刻 at |

查询默认 8 项，最多 20 项。保留 base 和 nextOffset 分页。图遍历最多 6 层、2000 个节点，保留每个目标首条最短路径。truncated 表示达到遍历上限。事件的 cause 和 observation 边分别表示前因和收到的消息。可从事件以 direction=in 逆向查询。路径仅说明关联，能否执行由推演验证。

引用属于当前书。新增实体用 entity.put 写入稳定 id、kind、name、aliases 和 summary。关联字段使用原始 ID。已有书稿中以名字为键的人物继续使用原键。event:id 是已裁决的结果，action:id 是预设行动定义。当前作者视图可以查看预设行动及其尚未送达的消息。按过去时刻查看时省略行动定义、伏笔与素材，保留当时的事件和送达信息。实体登记、域规则和叙事文本属于作者资料。角色保密需要隔离身份和聊天历史。viewer 配置没有作者图谱、任务和编辑工具。

## 保存候选与验证

首轮使用 world_edit，task 是书内唯一任务名，step 是预期的上一步序号。多个命令按顺序执行，最后统一推演。下面的验收检查正文片段、T9 的事实和结构化消息。

```json
{
  "task": "夜汛-1",
  "base": 1,
  "step": 0,
  "objective": "推进到夜调港簿，保留悬念",
  "checks": [
    {"kind":"passage","id":"p9","contains":"铁索"},
    {"kind":"fact","at":9,"key":"港簿","equals":"调取"},
    {"kind":"undisclosed","actor":"沈澄","key":"港簿","through":9}
  ],
  "operations": [
    {"op":"advance","to":9},
    {"op":"passage.write","id":"p9","chapter":"夜汛","text":"海面一片漆黑。"}
  ]
}
```

这一步会返回 blocked，因为没有写到铁索。草稿被保存，正史不变。验收条件在首步固定。第二次调用 world_edit 只修订作品。

```json
{
  "task":"夜汛-1","base":1,"step":1,
  "operations":[{"op":"passage.write","id":"p9","chapter":"夜汛","text":"海面一片漆黑，远处的铁索忽然响了一声。"}]
}
```

- 结构或依赖错误使整批失败。正确但未达标的候选保留失败依据。相同输入重试最新一步不会重复追加。遇到并发更新先重读任务。
- world_read 和 world_query 可带 task 与 step 读取指定候选。world_validate 使用同样的参数返回各条件结果。事件条件支持 success、failed、expired，伏笔条件按 ID 和状态判断。undisclosed 仅检查显式 believes 字段的投递历史，不能检测正文暗示。
- world_submit 带 task 和最新 step。只有验证通过的候选能通过该入口送审。pending 时等待作者。工具不能代为采纳。world_diff 传回执中的 request 查看证据及差异。
- world_review 带 task 检查最新状态，也可带 step 读取旧步骤。rejected 后读取 feedback 再修订。accepted 后核对 committed 和当前 head。stale 时用 world_changes 传 since，逐版追到最新版本，另建任务。
- 简单正文和旧工程仍支持 world_draft、world_context、world_preview、world_propose，旧入口不执行任务自定义检查。作者审阅和正史版本校验对两种流程都生效。

## 存储与限制

SQLite 的 creative_tasks 逐步保存任务目标、条件、操作、完整候选快照和关联提案。review_notes 保存作者意见。Agent 只需传局部数据。大稿在同一本书内共享压缩块，回读时按内容摘要核对。搜索按请求构建内存图，以字段、引用和文本匹配，历史断言复用重放证据索引。正式版本可选择存入 Git 并审阅三方合并。语义排序和跨设备自动同步仍未实现。旧数据无 ID 的伏笔和素材使用版本内序号，不能把序号当作跨版本稳定引用。素材带版本号，例如 asset:seal@2。

## 验收

- npm run verify 覆盖同名人物、查询、回放证据、原子编辑、跨会话重启、拒绝重提和版本过期。
- npm run test:native 在隔离的官方 Web profile 用固定模型走两轮，检查图谱查询、失败后修订、采纳与拒绝、作者留言、轨迹和恢复。
- npm run test:agent:live 需要由环境提供 WORLD_MODEL_URL、WORLD_MODEL、WORLD_MODEL_KEY。使用支持工具和流式输出的 OpenAI 兼容接口，URL 指向 API 根路径，例如带 /v1 的地址。该命令通过 DSH 向所选服务发送测试提示与样例上下文，可能产生费用。测试检查轨迹、送审正文、采纳版本和下一轮恢复。请使用专门的测试环境。
- `npm run test:threads:live` 使用同一套环境配置，在独立的 DSH Web 资料目录中以虚构样书连续测试设定、第一章、开放式续写和回到第一章补叙。每轮均检查正史未被直写，模拟作者采纳后再继续。加上 `-- --long-threads` 可单独测试在 17 条暗线中查找摘要之外的一条，并把行动补回旧场景。这些测试会调用真实模型并产生费用，结果受模型输出影响。普通的 `npm run verify` 和 `npm run test:native` 不会运行此测试。
