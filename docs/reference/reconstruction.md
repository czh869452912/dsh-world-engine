# 作品解析、历史校订与长任务

本页适用于 Alpha 10。作者可以直接在官方 DSH Web 的「世界创作」中切换到「作品解析」，将有权使用的原文放在宿主工作区，用 `@` 引用它。先用副本测试，旧版插件无法读取新格式的大稿和部分新字段。正式使用前停止写入，完整备份书库及工程素材。

> 请读 @河哨.txt。按章节整理世界规则的变化、实际发生的事、各人的消息来源、明线、疑似暗线和伏笔。给互斥的说法各留出处。用最后一章的日志反查前两章。证据不足时保留多种解释。每处理完一组章节保存进度，完成后给我一份待审稿。

这是一种可选倾向。也可以在「通用」中只问一句“第三章之前谁知道闸开了”，或仅要求保存一条陈述。原文阅读、查找、章节划分、对话压缩、模型轮次和停止由宿主与 Agent 负责。世界工具处理结构化材料、试演和审查。工具不会自动导入原书，也不会从一句话自动确认一段暗线。

## 把三种问题分开

| 想知道什么 | 存在何处 | 如何核对 |
| --- | --- | --- |
| 世界有哪些对象、规则和关系 | `entity.put`、`relation.put`、`domain.set`、规则与目标 | 查人物别名、地点、组织、物件、`lore` 和 `thread`。时变关系要给出发生依据 |
| 此时发生了什么，谁已经知道 | `event.put`、`beat.put`、消息的 `to`、`delay` 和 `believes` | 查成功事件、`fact`、人物 `belief` 与观察。`needs` 看客观状态，`expects` 看已送达的主观消息 |
| 谁提出了什么解释，证据够吗 | `claim.put`、`claim.patch`、`supports`、`counters`、`test` | 将证词、推测、反证与同一场戏关联。查重放结果、互斥解释、引文版本和待复核项 |

一条陈述可以挂到 `beat:开闸`、`event:open`、`character:岑`、`thread:河哨`、`fact:闸` 等已登记对象。明线、暗线、伏笔、误导、传闻可用 `tags` 自由标记。按剧情真正推进或回收时可再使用[故事线](agent.md#跨章埋设与回收)、伏笔和[世界剧本](script.md)。同一场戏允许有多个互斥解释。

`status` 接受 `observed`（原文）、`reported`（转述）、`hypothesis`（推测）、`confirmed`（已确认）、`refuted`（已否定）和默认的 `unknown`（未定）。这是对陈述的判断，Agent 将其改成已确认或已否定，仍会保留未处理的反证。即使作者采纳了一条已确认陈述，它也不会生成事件、改变属性或把消息送给人物。

### 从空白稿开始

以下是 `world_edit` 的一次输入。可以只发其中一个操作。需要引用的对象可在同一步补齐，结构错误不会留下半批数据。若当前会话已经选书，省略 `title`。返回的 `draft` 对应这一步的稿件。

```json
{
  "title": "河哨",
  "key": "river-chapters",
  "objective": "核对开闸时间与守闸人的证词",
  "checks": [{"kind":"coverage","refs":["event:open","claim:river","claim:denial"]}],
  "checkpoint": {"stage":"初读","done":["第一章"],"next":"读守闸人的口供","refs":["claim:river"]},
  "changes": [
    {"op":"entity.put","kind":"character","name":"守闸人"},
    {"op":"domain.set","key":"闸","values":["开","闭"]},
    {"op":"event.put","item":{"id":"close","at":1,"sets":{"闸":"闭"}}},
    {"op":"event.put","item":{"id":"open","at":2,"sets":{"闸":"开"}}},
    {"op":"advance","to":2},
    {"op":"claim.put","id":"river","text":"北闸二更开","status":"observed","tags":["明线"],"at":2,
     "about":["event:open"],"supports":[{"source":"河哨","version":"初版","locator":"第一章","quote":"北闸重开"}],
     "test":{"kind":"fact","key":"闸","equals":"开","at":2}}
  ]
}
```

第一步缺少 `claim:denial`。返回 `blocked` 时仍有草稿可以修订，`validation.results` 列出缺项。下面的 `draft` 填上一步实际返回的值，后文的变量也取自真实回执。

```js
world_edit({draft, changes: [
  {op:"claim.put", id:"denial", text:"守闸人说北闸从未开过", status:"reported",
   about:["character:守闸人"], tags:["伏笔"], counters:[{ref:"claim:river"}],
   test:{kind:"fact",key:"闸",at:2,equals:"闭"}}
], checkpoint:{next:"核第三章日志",open:["守闸人是否说谎？"]}})
```

清单可以通过，同时两条陈述仍需复核。`world_read({draft,refs:["claim:denial"]})` 在 `data.report` 给出 `result`、`alternatives`、`citations` 与 `review`。程序能比较同一时刻、同一事实或同一人物信念的不同取值。同义改写、叙述性反讽、谁在隐瞒、是否构成情节漏洞，需要结合语境判断。时间不确定时先省略 `at`。

Web 作者侧在「更多选项 → 陈述与证据」看已采纳内容。在「任务」选一步，或直接打开提案。先看未通过项和待复核数，点「查看陈述与原句」看关系图。可沿反证切换到另一条陈述，筛选或查找其他内容，展开核验记录看原条件。原文可读、引文逐字吻合和解读可信分别判断。

「引用这处分歧到对话」把当前版本、所选证词和查阅要求放入输入框。发送前可改写或取消。Agent 按引用中的 `read` 查 `world_read({draft,refs:["claim:denial","claim:heard"]})`，提案用 `request` 代替 `draft`。按返回的 `evidence` 顺序核对 `evidenceVersion` 和原句，版本变化时先报告。角色读取不会附带作者意见。

有意保留两种说法时，作者可在「保留分歧」中写下理由。意见只对本书本机的这份依据生效。关联陈述、引文版本或核验结果改变时会重新提示。可随时「重新复核」。处理分歧不会修改陈述、改变剧情或豁免失败条件。

复核沿陈述的显式引用追踪证据，包含互相引用的证人、正文、原著版本、伏笔与素材。引用事实时，有陈述时刻就只看截至该时刻的事实记录，未设时刻则看本次重放。互斥解释超过八条时，界面列出总数和前八条，全部相反解释都参与复核。更新前记录的意见若缺少这些依据信息，升级后可能需要作者重新确认。

## 组合查询和最小修改

```js
world_query({draft, types:["claim","event"], start:1, end:20, where:{tags:"暗线"},
             fields:["text","status"], sort:"time", order:"desc", limit:8})
world_query({draft, from:"event:open", type:"claim"})
world_query({draft, since:1, type:"claim", sort:"ref"})
world_query({draft, batch:[
  {type:"fact",at:1,fields:["value"]},
  {type:"fact",at:2,fields:["value"]},
  {actor:"岑",type:"belief",at:3},
  {actor:"岑",type:"belief",at:4}
]})
world_read({refs:["character:岑"],revision:2,edgeOffset:0})
```

- `base` 校验当前正史版本，`revision` 读本线历史版本，`draft` 读指定稿，`revision` 和 `draft` 二选一。`since` 与目标版本比较，结果的 `change` 为 `added`、`modified` 或 `removed`。尚未采纳首版时没有 `since:1` 可比。
- `at` 决定观察时刻。`start` 与 `end` 筛选节点时间。`where` 按字段相等筛选，数组判断是否包含给定值，支持 `"profile.身份"` 等字段。排序可选 `relevance`、`time`、`title`、`ref`。沿用同一版本与筛选条件传 `offset:nextOffset`，对象关系用 `edgeOffset:nextEdgeOffset`。
- `batch` 共用 `line`、`base`、`revision`、`draft` 与 `since`，最多六项，每项最多八条。各项独立做视角过滤、计数和分页。人物项只能沿本人可见的观察、信念、感知、信任与态度查询。`world_read({draft,actor:"岑",at:4,refs:["observation:1"]})` 的局部引用要来自相同时刻和人物的查询结果。作者对照多个视角后仍须保护角色知识边界。
- 实体可用 `kind` 和 `name` 起步，名称占用时显式指定不同 `id`。关系可用 `from`、`to`、`label` 起步。`entity.merge` 合并重复档案，`relation.patch` 改正关系端点。涉及历史行动者、未处理的依赖或有冲突的属性时先核对回执。同批改完仍有悬空引用就整批拒绝。[编辑与删除细节](agent.md#删除和纠错)列出手段。

## 回溯与反证

试演结果分别列出新增、已消解和随记录移除的待复核项。作者可对当前版本的普通路径选择「另存为候选稿」，先重放并比对结果，再按正常写稿规则保存。来自草稿的路径沿用原稿条件，候选稿默认只留草稿。已有正史和原稿保持不变。回溯试验仍供对照。若推进时刻与修改合计超过单次 50 项的上限，需缩短路径。

假设日志证明三更已经吹哨，哨声要一更才到，对岸的岑须在四更结束前得知开闸。当前已登记 `whistle`、`heard` 及人物岑，推演至 T5。分别比较原口供、提前一更、再假定吹哨人的身份。

```js
world_simulate({draft,rewind:2,until:5,shared:["heard"],paths:[
  {id:"照口供"},
  {id:"日志",changes:[{op:"event.patch",event:"whistle",at:3}]},
  {id:"身份猜测",changes:[{op:"event.patch",event:"whistle",at:3,actor:"守闸人"}]}
]})
```

`rewind:2` 保留到 T2 为止的既有结果。修改波及此前时段会被拒绝。`paths` 支持二至四个候选。`valid` 检查世界本身，`taskChecks` 分别显示当前任务的交付判定，`anchors` 和 `shared` 对照故事锚点。单方案可用 `assumptions:[...]` 看 `impact`、过期正文和受阻行动。试演不会保存稿件或移动正史。

两个候选都能满足收信时间，日志却没给吹哨人签名。可以把有依据的时间改到 T3，将身份留作 `hypothesis`。用 `event.patch` 局部替换，或用 `history.shift` 的 `events` 与 `by` 一起平移多个行动的 `at` 和 `until`。绝对锚点和回应依据留在原位，按 `historyChange` 重查后文。续写稿保护原历史，回溯改写用普通修订稿。

源码中的三章回归用例 `tests/reverse-novel.test.mjs` 从空白世界走到作者采纳，覆盖两条证词、场外推演、锚点修复与人物可见性。它预先给定了对原文的解释，验证工具与重放行为。

若要检查遗漏，可以先保存独立阅读记录，再从该步用 `fromDraft` 派生复核稿，追加另一份来源给出的覆盖清单。需要排除目录或回目时，在宿主中划定正文行段，用 `source.quotes` 的 `supportIn` 要求指定编号至少有一处本段支持。跨章补证可保留，同时把尚有疑问的推论标为 `unknown` 或 `hypothesis`。首读发现、补查覆盖和文学判断分开记录。

逐字检查的[格式与边界](long-tasks.md#按原著文件逐字核验)和[检查点与恢复](long-tasks.md)可按需要组合。关于跨设备接续与多人审阅，见[私有世界的版本与换机](world-git.md)。
