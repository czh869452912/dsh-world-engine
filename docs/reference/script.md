# 剧本、编排与作品

世界剧本记录作者视角的历史。剧本中的意图、经过和判断要与推演结果一起读，已发生的事件、尚未到来的安排和等待条件分开记录。小说手稿、影视剧本、漫画与分镜都引用已编排的节点，作品的叙述顺序和披露进度各自独立。

「创作 → 剧本与作品」先给出世界剧本。选一条故事线、一个节点或一种作品后，可直接阅读和引用。对话卡片可采纳、退回或退回并修订。

剧情节点说明因果，场次计划限定本场写什么。需要给演员或分镜师的稿件时，请交付[影视剧本与文字分镜](film.md)。

要写连续动作、原话、无声场面，或让不同作品从同一个动作取用不同材料，参照[现场正文与取信示例](history.md)。新剧情以场为单位。旧节点仍按原文读取。

## 先写清谁改变了什么

故事线档案保留「核心问题」和「阶段」。每个 `beat.put` 记录一项选择，既可用于正文，也可用于尚未向读者展示的场外行动。

| 字段 | 写法 |
| --- | --- |
| `id`、`threads` | 稳定的节点编号，所属登记线 ID 数组。明线包含 `"正文"`，关联暗线或其他登记线时可写 `["正文","seal","watch"]`。仅场外情节只填登记线 ID。同一节点最多涉及 8 条线 |
| `story` | 兼容旧书的剧情文字，最多 4000 字。旧节点可沿用 `choice`。角色认知和作品简报不会自动继承这里的内容 |
| `history` | 新剧情默认用 scene 保存场头、起止状态、有序步骤、可选片段和结果依据。大纲或背景用 note。摘要自动取自现场，无需再写 `story` |
| `intent`、`choice`、`stakes` | 想做什么，在什么压力下采取什么行动，还有谁要面对怎样的选择或代价 |
| `attempt` 或 `sources` | 给一个新的行动定义，或引用已有行动与实际结果，如 `["event:check"]`。两者只选其一。节点中只保存引用 |
| `title`、`place`、`cast` | 按需补标题、已登记地点、参与或受影响的实体及角色。行动者从行动取，额外角色用 `{ref,role}`。无行动者的外力事件写 `trigger` 和受影响的 `cast` |
| `turn` | 叙事转折可写 `{before,evidence,after}`，例如原先同意担保、当场退回签字页、以后拒绝再签。它会显示为作者判断。需要改变推演时，另用行动、关系或消息建模 |
| `scene` | 在同批创建作品编排，默认主手稿，场次 ID 与剧本节点相同。幕后节点可以省略 |

一次尝试可能成功、失败、过期、等待条件或尚未开始。板上的变化来自实际生效的值。重复赋同值、单独标记同刻、`origin`、仅写 `after` 以及纯文字提及都不足以证明后续选择改变。消息分开发出、送达、形成信念和被行动使用。收到消息可以保持怀疑。

### 前文与写法

续写前先取上一场实际收尾 `scriptEnding`，连读成稿时用 `world_read({draft,scene:{work:"main",unit:"本场ID",continuity:true},manuscript:true})`。读者刚看到的段落和人物上次出场时经历的内容可能相隔数章。作者可同时看，独立写手只收到本视角满足条件的前文。具体字段见[接续与连读](../overview/native.md#接着已写出的句子往下写)。

在 `history.steps[].facets[]` 的可感知片段上可标记 `pace` 与 `transition`，例如 `{"id":"voice","viewer":"lan","via":"hearing","text":"哎。","verbatim":true,"pace":"linger","transition":"continue"}`。片段获选后，写手从 `perceptions` 取得提示。示例、声线与表达边界见[给本场留出节奏](../overview/native.md#给本场留出节奏)。

### 只设计剧情

用 `world_read({script:true})` 按节点最后一个来源的时刻读剧本，用 `thread` 指定登记线 ID 或「正文」，还可加 `query`、`offset` 和 `draft`。`world_read({threads:true})` 返回行内的节点引用和筛选参数。要核对全文，使用 `world_read({refs:["beat:pass"]})`。

以下是 `world_edit` 的参数。关闭手稿自动跟随且只设计剧情时，对这一步的 `draft` 完成[剧情复核](agent.md#送审前复核剧情)即可送审，无需 `scene`、`work.plan` 或 `work.write`。

```json
{
  "objective": "编排渡口的剧情",
  "changes": [
    {"op":"entity.put","item":{"kind":"character","id":"lin","name":"林岚","profile":{"性别":"女","身份":"旅客"}}},
    {"op":"entity.put","item":{"kind":"character","id":"clerk","name":"检票员","profile":{"性别":"待定","身份":"检票员"}}},
    {"op":"entity.put","item":{"kind":"object","id":"pass","name":"通行证","profile":{"类别":"证件","用途":"登船"}}},
    {"op":"entity.put","item":{"kind":"location","id":"pier","name":"渡口栈桥","profile":{"类型":"渡口","方位":"码头","特征":"栅栏旁有检票窗"}}},
    {"op":"domain.set","key":"持有/pass","values":["lin","clerk"]},
    {
      "op":"beat.put", "id":"pass", "title":"最后一班船", "threads":["正文"],
      "history":{
        "format":1,"kind":"scene","act":"boarding","heading":"外景 · 渡口栈桥 · 傍晚",
        "present":["lin","clerk"],"start":"林岚攥着通行证，检票员的一只手搭在栅栏上。","silent":false,
        "steps":[
          {"id":"horn","kind":"sound","text":"汽笛响了第二遍。"},
          {"id":"ask","kind":"dialogue","actor":"clerk","text":"押在这儿，回来怎么办？","links":[{"ref":"character:lin","role":"问话对象"}]},
          {"id":"give","kind":"action","actor":"lin","text":"林岚把通行证按进检票员手里。","links":[{"ref":"object:pass","role":"交出"}],"changes":[{"key":"持有/pass","to":"clerk"}]},
          {"id":"reply","kind":"dialogue","actor":"lin","text":"先让我上船。"},
          {"id":"lift","kind":"action","actor":"clerk","text":"检票员抬起栅栏，撕给她一张单程票。"}
        ],
        "end":"林岚跨过栅栏，通行证留在检票员手里。"
      },
      "intent":"赶在封港前离开", "choice":"交出通行证", "stakes":"回程将无法过关",
      "place":"location:pier",
      "attempt":{"id":"board","at":1,"actor":"lin","sets":{"持有/pass":"clerk"}}
    },
    {"op":"advance","to":1}
  ]
}
```

### 关联已有手稿

先看 `world_read({script:true})` 的 `coverage`。用 `coverage:"unbound"` 查未关联原稿，`"missing"` 查缺节点的事件，`"summaries"` 查待展开节点，`"deferred"` 查暂缓、存疑或归档理由。它们都和 `script:true` 搭配。用 `event` 按原事件 ID 分页读原文。节点上有同名故事线不能代替来源关联。原文和编排未改时，重跑已确认的绑定不会替换段落版本。

`world_read({script:true})` 中的 `unbound` 列出未关联的旧场景，总数和前六个事件按手稿顺序返回。核对原文和同期行动后，为缺失的节点填 `sources:["event:原事件ID"]`，按原文顺序编排主手稿。给旧场次执行 `{"op":"work.bind","unit":"ferry","event":"scene-ferry"}`。关联要求该事件已成功发生，确实是本场的来源锚点，且对应 1–100 个连续、未被占用的原段落。原有逐段披露须单独复核。若新场次插入已有作品中，用 `work.plan` 的 `before` 指定位置。

绑定不改原文、段号、版本、引文、事件与时刻。仅在作者提出补建要求时送审。场外线索只需绑定到剧本，未来作品可另行选取视角。需要继续写同一主手稿场次时，`work.write` 可传 `append:true` 和新增段落，省略该标志则按完整场次写稿。

未关联原稿清单按事件、原文位置和编排顺序核对。缺节点时可暂缓并保存理由。已有节点但未编排、候选冲突和可关联会分别标出。仅在唯一匹配时可直接从清单送审关联。每次采纳后按新版本重算，其他事件保持原样。

### 撤销场次

先用 `world_read({scene:{work:"main",unit:"ferry"},removal:"unbind"})` 核对影响。工作台在「调整或撤销本场」显示同一组条件。确认后用 `world_edit` 保存相应操作，再送审。以下操作都限定到一部作品的一场，保留世界事件、旧版本和本地试样。

| `work.remove` 的 `mode` | 效果 |
| --- | --- |
| `plan` | 取消未写的编排。已有成稿时先处理成稿 |
| `unbind` | 保留主手稿段落、段号、版本和编排，解除关联与本场披露。阶段稿、特殊结果或会提前披露的场次不可解绑。重新绑定后需重新确认披露 |
| `result` | 保留编排，移除本场成稿。主手稿同时移除所关联的正文。若伏笔或素材仍引用这些段落，先处理引用 |

有后场依赖本场披露时，先调整后场。示例 `{op:"work.remove",work:"main",unit:"ferry",mode:"unbind"}`。直接删除整部作品是另一项操作，主手稿受保护。

### 一份可以从空书执行的示例

在「世界创作」新会话中，可直接说「先安排取印和验印的剧情。只让沈澄看到红旗。按白描写正文，另编一版漫画，一起送审。」下面展示对应的工具参数。引号中的 `DRAFT_1`、`DRAFT_2` 要换成上一步原样返回的 `draft`。只讨论时无需建稿。

第一步调用 `world_edit`。这份示例把建立初始持有状态放在 T1，取印在 T2，验印在 T3，塔上 T4 看清旗讯。

```json
{
  "title": "末班渡船",
  "objective": "判断取印能否阻止签放，按沈澄视角写作",
  "checks": [
    { "kind": "thread.change", "thread": "permit", "after": 1, "key": "持有/seal", "used": true }
  ],
  "changes": [
    { "op": "entity.put", "item": { "kind": "character", "id": "lu", "name": "陆七", "profile": { "性别": "男", "身份": "学徒" } } },
    { "op": "entity.put", "item": { "kind": "character", "id": "lan", "name": "罗岚", "profile": { "性别": "女", "身份": "签放员" } } },
    { "op": "entity.put", "item": { "kind": "character", "id": "shen", "name": "沈澄", "profile": { "性别": "女", "身份": "守塔人" } } },
    { "op": "entity.put", "item": { "kind": "object", "id": "seal", "name": "关印", "profile": { "类别": "印章", "用途": "签放" } } },
    { "op": "entity.put", "item": { "kind": "thread", "id": "permit", "name": "拦船线", "profile": { "核心问题": "陆七能拦下去作证的妹妹吗？", "阶段": "签放前" } } },
    { "op": "domain.set", "key": "持有/seal", "values": ["lan","lu"] },
    { "op": "event.put", "item": { "id": "store", "at": 1, "sets": { "持有/seal": "lan" } } },
    {
      "op": "beat.put", "id": "take", "title": "暗中取印", "threads": ["permit"],
      "intent": "拦下要乘末班船作证的妹妹。",
      "choice": "陆七不愿让妹妹发现自己在跟踪她，等师父离开才从匣中取印。",
      "stakes": "若罗岚因此受查，他肯把印交回来吗？",
      "cast": [{ "ref": "object:seal", "role": "争夺物" }],
      "history": {
        "format":1, "kind":"scene", "act":"permit", "heading":"内景 · 签放室 · 傍晚",
        "present":["lu"], "start":"匣盖虚掩。", "silent":true,
        "steps":[
          {"id":"open","kind":"action","actor":"lu","text":"陆七用袖子托住匣盖。"},
          {"id":"lift","kind":"action","actor":"lu","text":"他抓起关印，塞进口袋。","links":[{"ref":"object:seal","role":"取走"}],"changes":[{"key":"持有/seal","from":"lan","to":"lu"}]}
        ],
        "end":"匣子空了，关印在陆七口袋里。"
      },
      "attempt": { "id": "lift", "at": 2, "actor": "lu", "needs": { "持有/seal": "lan" }, "sets": { "持有/seal": "lu" } }
    },
    {
      "op": "beat.put", "id": "flag", "title": "开匣验印", "threads": ["正文"],
      "intent": "赶在起雾前签放。",
      "choice": "罗岚按例开匣，若找不到印就升红旗。",
      "stakes": "沈澄会冒失去差事的风险改灯号吗？",
      "attempt": {
        "id": "check", "at": 3, "actor": "lan", "needs": { "持有/seal": "lan" },
        "onFailure": { "messages": [{ "to": "shen", "via": "雾隙", "delay": 1, "memory": { "note": "红旗升起。" } }] }
      },
      "scene": {
        "at": 4, "pov": "shen", "reports": [{ "source": "event:check", "index": 0 }],
        "show": ["她摸到腰间的塔钥匙，按下灯闸。"], "goal": "让人感到她在冒险。", "stop": "第三次按闸。"
      }
    },
    { "op": "work.profile", "style": { "guide": "白描，短句。", "voices": [{ "actor": "shen", "voice": "习惯数灯号。" }] } },
    { "op": "work.profile", "work": "ink", "title": "渡口连环画", "module": "comic" },
    { "op": "work.plan", "work": "ink", "unit": "panel", "beats": ["flag"], "pov": "shen", "at": 4, "show": ["雾隙里露出红旗。"], "goal": "交代塔与栈桥的距离。", "stop": "雾合拢。" },
    { "op": "advance", "to": 4 }
  ]
}
```

先核对 `production.beats` 和 `evolution`。本例 `lift` 成功，持有人由罗岚换为陆七。`check` 因此失败，真实生效的是 `onFailure` 的旗讯。把 `lift.sets` 删掉或重复设为 `lan`，签放会成功，原来的报告和验收就无法成立。

第二步仍用 `world_edit`，沿用最新草稿。首场的可见材料通常已在 `production.next.brief` 内，缺少时读 `world_read({draft,scene:{unit:"flag"}})`。另一部作品按 `world_read({draft,scene:{work:"ink",unit:"panel"}})` 取材料。已有编排时可直接进入这一步。

```json
{
  "draft": "DRAFT_1",
  "changes": [
    { "op": "work.write", "unit": "flag", "paragraphs": ["雾开了一线。红旗。", "沈澄摸到腰间的塔钥匙，扳了两下灯闸。第三下，她按住了。"], "disclosed": [0] },
    { "op": "work.write", "work": "ink", "unit": "panel", "output": [{ "image": "从塔窗望出去，栈桥只剩一抹红。" }, { "image": "雾重新合拢。" }] }
  ]
}
```

最后用 `world_read({draft:"DRAFT_2",preflight:true})` [复核最新稿](agent.md#送审前复核剧情)，把返回的 `preflightReport.preflight` 替换到下例。陆七取走关印，旗讯也已送达，尚未发生人物之间的关系更新。按 `required` 补充理由，调用 `world_submit` 一次送审。

```json
{ "draft": "DRAFT_2", "preflight": "REVIEW_CODE", "relations": "罗岚刚发现关印不在匣中，尚不知道谁拿走了印。" }
```

## 手稿自动跟随

绑定世界后在[创作设置](../overview/native.md#添加和切换视角)点「＋ 视角」。初始没有视角。原单视角设置按一张卡显示。每张卡对应一份小说作品，可暂停、移除和重新关联。`primary` 标记主稿，切换时原手稿 `main` 的段落仍在原处，其他小说的场次也保持原有编号。设定按会话和世界线保存，创建任务时固定。旧任务沿用原范围。

- 推进剧情前用 `world_read()` 查 `script.manuscriptFollow`、`primary`、`volumes` 和 `missingScenes`。默认从已发生的最早缺场补起。选择「仅跟随」时以第一次保存该范围的世界时刻为界，之后切换主稿或重新保存不移动起点。已发生的完整现场按时序处理。简记、阶段场、未来计划不会变成成稿任务。
- 每卷分别检查。人物视角要求本人在场和匹配 `viewer` 的 `facets`。外部观察、讲述者分别使用 `scope:"external"`、`scope:"narrator"`。全局视角 `view:"global"` 可选任意感知片段，也可给它专用的 `scope:"global"`。可按卷选取支线。世界真实发生、视角看到和读者已知分别记录。
- `validation.follow.volumes` 给各卷的 `work`、视角、总数、尚缺数和旧场数。外层汇总 `total`、`remaining` 和 `backlog`，并给出下一份待写稿的 `work`、`beat` 和首批 `missing`。按最早缺场优先，同刻先处理主稿。仅已编排、阶段稿或失效引文都不算完成。`checkPerceptions` 指出本人动作或对白中尚未标注本人感知的步数。写任一卷之前，先核对同场各视角，补足确有依据的见闻。人物无意识、没听清等情形无须强加感知。
- 主对话写稿时按需要先用 `profile` 建作品，按 `plan` 编排。保留 `before` 位置，补写旧场时插到相应后文之前。如有 `order` 建议先校正插入位置。查 `world_read({draft,scene:{work,unit}})`，以 `work.write` 写正文并用 `uses` 关联实际采用的片段和原句。可合并相邻场，但每场须有有效依据。有对应原文时只补对照，不改原文。旧手稿尚无任何关联时先核对[原稿关联](#关联已有手稿)。
- 只补手稿可用 `world_edit({line,base,objective:"补齐各卷缺场",catchUp:true,changes:[]})`。之后沿用最新 `draft`。允许给原步骤增加所选视角的感知。保留事件、时刻、步骤内容、既有片段及已写段落和次序。无缺场时不另建空任务。

### 补写如何定位

- `validation.follow.scene` 记录接下来要写的场名和现场时刻。`plan.at` 取剧本来源的最晚事件时刻，合并相邻场时也取最晚值。旧编排缺少 `at` 时仍可按原事件定位。`unit` 是稳定标识，不能从其后缀推断场序。单独补写不能修改已经写成的场次时刻、视角、段落归属或世界事件，也不能重复写入已有有效取材的场次。
- `uses.row` 从 1 起算，只在本场有效。`world_read({script:true,beat,step})` 的引文另给 `position` 作为本版原手稿的全书段号，`page` 标识对应的段落。补写回执的 `changes.paragraphTimes` 按场列出场名、T 和全书段落范围。同刻的不同场次各占一行。已有回忆编排的现场与叙述时刻分别显示。
- 新稿仅插入段落且完整保留基线时，`changes.insertion` 提供 `retained`、`inserted`、`appended` 和 `gaps`，`anchors` 最多列出四处接点。`from` 至 `to` 为新插入的段落，`was` 和 `now` 是紧接其后的原文在两版中的段号。只有改动实际抵达手稿末段时才返回 `writing.ending`。审阅图按段落身份计算新增、改写和删除，世界事件单独比较。

### 独立视角子智能体

独立写手第一次交稿要提供 `paragraphs` 和 `uses`，或单独交回 `needs`。若段号、逐字引文或重复引用的诊断明确提示「暂留正文」，同一次委派可以只重交 `{"uses":[...]}`，列齐需要保留的全部引文。也可以重交完整正文和引文。暂存仅供本次纠错，不进书库，不延长三次交稿上限。越权取材、另一次委派、取消或过期都不能借此取回正文。

在卡片内单独启用。`validation.follow.dispatch` 为 `writeView` 时，主对话仅发送 `world_edit({draft,writeView:true,changes:[]})`。原手稿 `main` 另起新章时可在 `writeView` 同级给 `chapter`，章名在保存时使用，不传给子智能体。每次完成一个现场，主对话回执只给编排摘要和剩余数量。信息不足时先核对可感知内容，不能直接代写或用其他作品填数。未写正文的既有单场编排可复用已选定的片段。涉及跨场、转述或阶段稿的旧编排，先在原作品中核对。

`timeReview` 在人物稿取材缺少常见中文时间词时提醒核对。`context` 指向场头、初态或收场，`steps` 最多列出六个步骤标识。即使该步骤有感知，转写时也可能丢掉时间。已换说法或人物无从得知时可以略过。此提示不推算故事日期，也不向子智能体提供原句。

人物稿写作前先读完整现场，逐步核对本人感知、对方原话、回应动作和可见的转场线索。`dialogueReview` 中 `other` 和 `selected` 分别表示对方的对白步数及已选入的步数。现场有双方对白且对方一句都没有选入时，`needsReview` 为真。当前卷独立写稿会给出 `dispatch: "checkDialogue"` 并隐藏直接执行的编排。用 `beat.step` 给原步骤补充确实可感知的片段，保留原步骤与现有感知。若确实全程听不到，传 `world_edit({draft,writeView:true,changes:[],unheard:"隔音窗始终关着，她只看见对方的嘴唇在动。"})`。理由仅保存在作者侧任务中，不传给子智能体。既有编排的取材已固定，需要调整时请先单独核对原编排。

双方的逐字问答都已选入，仍可能读不出是谁说的。`validation.follow.speechReview` 只给作者看，按卷列出未标发话方的步骤总数和前六个步骤 ID。查看[发话方标记](history.md#分清哪句话是自己说的)后，若上下文已足够，或本就打算让读者存疑，可以直接继续。此项不会改变委派许可，也不要求 `unheard`。

每次需要写正文时，插件通过 DSH 的 `spawn` 新建一个 `world-viewpoint` 子会话，沿用当前模型。子会话不继承主对话、其他卷或作者创作目标。开场卡片提供本场取材、同卷同视角至多两段前文节选、已采纳的共享文风和该视角声线。`continuity` 优先带入本人和本场涉及的已授权设定、相关记忆及近期感知。全局视角另有完整现场。前情用于衔接，不能把消息传闻当成已发生的动作。

子会话可用 `world_lookup({query,kind,offset})` 补充查证，用 `structured_output` 交回正文与引用或单独交回 `needs`。查询范围在搜索前按会话授权、视角和历史时刻过滤，不能指定其他世界、草稿、人物或时刻。独立打开「视角写稿（仅供委派）」预设或重开旧子会话不会取得书库访问权。`spawn`、子智能体服务或预设不可用时请检查 DSH 配置，插件不会转交主对话代写。

| `kind` | 可返回的内容 |
| --- | --- |
| `setting` | 允许共享的档案名称和所选字段。校验内容版本和生效时段。全局视角另可查本场时刻的世界事实 |
| `memory` | 开场信念、关系、信任和本人已收到的消息。开场前发出、场中送达的消息标明 `availableFrom`。可能与事实不同 |
| `perception` | 开场之前已经发生且该人物或叙述范围可以感知的片段。全局视角可查先前现场经过 |
| `manuscript` | 同卷同视角，时序和位置均早于本场且有有效取材与正文版本的段落。按场从近到远，按段落和片段编号顺读 |
| `scene` | 按关键词检索本场获准片段。无关键词时有长场余页则顺序返回余页，否则可重读已给片段。用原 `pick` 编号引用。全局视角还可查余下的动作 |
| `all` | 以上各项，默认值。空查询按页浏览 |

独立写稿完成且无待核对项时回执标记 `dispatch: "complete"`，不再调用 `writeView`。作者可在[草稿预览](../overview/native.md#跟着草稿看变更)区分主动查证与开场已有的材料。

`referenceIndex` 提示各类材料数量。多词没有联合命中时，先在本视角获准集合中查任一关键词，回执标明部分匹配。每场最多 6 次普通查证，另有 12 次从 0 沿 `nextOffset` 连续翻阅长场的机会。工具返回剩余次数。额度用尽后拒绝额外读取，并允许交稿或交回 `needs`。连续超额超过四次则终止该次委派。未展示也未调阅的编号不能引用。交稿时先核对段号、取材编号、原句和逐字对白，子会话可以在本次委派内改正，最多尝试交稿 3 次。应用在保存前再次检查会话、世界线、草稿步骤和授权，整场原子保存到草稿。子智能体不能推进世界、改变编排、授权、送审或采纳。调用失败、授权撤销、依据不足或原句不匹配时保留上一步。多份稿会增加模型调用和等待时间。此功能与下文手动核准单场简报的独立会话分别授权。

### 已写但来源发生变化

`remaining` 统计没有有效成稿引用的场次，`reviews` 统计独立卷已有正文而来源待核对的单元。两者可同时存在。按最新回执的 `next` 操作。

1. `repair` 标明原卷、原单元与剧本场。使用同一个 `world_edit({draft,writeView:true,changes:[]})`。本稿新写的正文在写入证明、实际取材、投影和事件后果均相符时保留原句与段落版本，只更新来源依据。视角材料或实际后果变化时，由新建的同视角子会话在原位置重新成稿。旧稿和失效片段不作为改写提示。
2. 遇到已采纳原稿、越出原授权或无法自动修复的编排时，停下并说明卷、场和原因。原稿符合条件时由作者复核，否则需先修订依据。不要删除场次、手动重绑或反复送审。需保存暂停点时使用 `world_edit({draft,hold:"具体原因",changes:[]})`。作者要求继续后，在原会话用 `world_edit({draft,resume:true,changes:[]})`，取新步骤的回执。
3. 只有 `validated` 才能进入所需的剧情预检并送审。作者采纳后正史才改变。任务面板会区分保留原文和重新成稿。

## 作者读什么，写稿者读什么

- `world_read()` 提供核心问题、阶段、最近变化、已到达的消息、未决选择和引用。`omitted` 表示有省略。`world_read({threads:true,query:"拦船"})` 可以直接按名称、阶段或问题搜索。`world_read({refs:["beat:take"]})` 可读依据，`world_query({type:"beat"})` 可找节点。草稿查询加 `draft`。
- `evolution.changedThreads` 统计有可验证变化的登记线，`usedThreads` 统计发生后续使用的线，`recordedOnly` 统计仅有活动记录的线。`events[].usedBy` 给出实际的后继，`successfulThreads` 仅表示成功记录数。旧书保留 `progressed`、`advanced` 的旧计数，判断推进时使用前三项。同一行动可影响两条线，按行动计只发生一次。
- `thread.change` 是首步可选验收，可限定 `thread`、严格晚于 `after`、具体 `key` 和 `used:true`。不同线或不同属性的变化不能代替。未要求转折的场次可安静等待。变化的重要性、台词分寸和文风仍由作者判断。
- `work.plan` 给编排指定 `work`、`unit`、`beats`、`goal`、`stop` 和取材范围。现场选 `picks` 或 `reports`，`show` 仅补充写法要求。可选 `pov` 为已登记人物 ID，`at` 默认为最后一个来源时刻，`entry` 交代入场状态，`direction` 调节本场。编排可跨多个剧本节点。同一节点可拆场、换视角。`work.order` 将 `unit` 移到 `before` 之前，省略目标时移到末尾。留意伏笔位置与时间线。
- `reports` 中每项给出所属节点的事件引用与该事件实际消息的下标，从 0 起。服务检查收件人和送达时刻。`disclosed` 则是本场简报 `reports` 数组里实际写出来的消息下标。默认空。主手稿须读完整场，其他作品按成稿场次数回看。单独改动原段后，该场消息披露和被改段的片段引文暂停，未改段的有效引文继续使用。在[工作台](../overview/native.md#剧本与作品)核对勾选，也可用 `{op:"work.write",unit:"flag",disclosed:[0]}` 单独确认，用 `disclosed:[]` 撤回标记。未绑定剧本的旧段落仍按 `reveals` 回看。
- 读者回看用 `world_read({request,mode:"reader",at:4,cut:1,scene:{work:"ink"}})`。人物回看改为 `mode:"character"` 并传 `actor`。主稿 `main` 可省略 `scene`。`cut` 按指定作品的发表顺序截取，再按时刻过滤。新稿中的隐秘意图、未披露报告、图边和风格档案不进入读者结果。

主手稿的读者截点按排除阶段稿后的段序计算，其他作品按已转正的场序计算。作者视角可核对阶段稿。若故事时间早于讲述时刻，已读范围内也可能缺少某段前文。工作台可点「按作品顺序连读」恢复到版本末时刻，保留当前阅读进度。

`append:true`、`replaceShot`、单独更新引文或消息都保留原阶段。完整写入可用 `draft:true` 标为阶段稿。正式交付需要核对整场、重写并送审。两处主手稿导出都包含已采纳的阶段稿，文件名和正文中会标注阶段状态。

作者简报和单场写稿简报各自上限为 12,288 个 JSON 字符。草稿回执的 `production` 部分上限为 6,144 个字符，优先给下一场的编号。简报在 2,300 字符以内时随回执给出。`production.omitted` 列出省略的剧本、作品、场次数。可用 `world_query` 找编号，再给 `world_read` 传 `refs` 和 `fields` 取指定字段。整场过长时缩短提示或拆场。

## 文风与改编

`work.profile` 保存作品级设置。默认 `work:"main"`、`module:"novel"`。`style` 含 `guide`，可有 `examples`、`avoid`、`voices:[{actor,voice}]`。简报最多带两段示例和当前人物的声线。`styleFrom` 可复制本书另一部作品的文风。设置 `style:null` 恢复默认。更改风格只影响新写出的稿件。示例、目标、方向和可见材料均由作者授权，填写时请去掉可能暴露暗线的名字或反面提示。

| 模块 | `work.write` 的输入 | 产物 |
| --- | --- | --- |
| `novel` | `paragraphs` 字符串数组，主手稿可传 `chapter` | 主手稿直接使用原段落，其他小说独立保存 |
| `comic` | `output:[{image,dialogue?}]` | 按格排列的画面说明与对白 |
| `screenplay` | `output:{scene,setting,place,time,cast,silent,lines,end}` | 场头、出场、按顺序排列的动作、对白与声音、收尾 |
| `storyboard` | `output:[{id,framing,camera,blocking,shot,seconds,sound,cut,dialogue?,poses?,covers?}]` | 有稳定镜号、调度、时长和切点的文字分镜，可附关键姿势 |

每个产物记录所依据的节点、编排、实际结果、模块和文风版本。上游依据发生变化时保留原稿并列入 `validation.production`，用 `work.write` 核对后重新提交。仅改主手稿中的一段可用 `passage.write` 指定已有段号。正文引用仍按段落版本校验。旧书无需迁移，可在主对话请 Agent 用已有事件补写剧情节点。旧版分镜仍沿用原格式，制作新版分镜时请新建作品。主手稿中的旧段落不会自动归入新编排。

### 增加作品模块

作品自己的文风可直接在面板里设置。如果想在多本书里复用一套写法、检查习惯或输出格式，可以编写一个模块。下面是一份可装到同一 Cordis 宿主的小说模块，依赖本包的 `/services` 入口和 Zod 3。

```ts
import { domainPlugin, type WorkModule } from '@czh869452912/dsh-world-engine/services'
import { z } from 'zod'

const harbor: WorkModule = {
  id: 'harbor-voice',
  version: '1',
  prose: true,
  help: '用 paragraphs 返回自然段数组。',
  prepare(scene) {
    const voice = scene.style?.voice ?? '叙述者贴近当下的感官。'
    return [scene.style?.guide ?? '先写可听见的动静，再写人物的选择。', voice, '收在具体动作上。'].join(' ')
  },
  output: z.array(z.string().trim().min(1)).min(1).transform(rows => rows.map(text => ({ text }))),
  review(_scene, rows) {
    return rows.some(row => row.text.includes('显然')) ? ['核对「显然」是否替人物下了判断。'] : []
  },
  export: rows => rows.map(row => row.text).join('\n\n')
}

export default domainPlugin({ id: 'harbor-voice', workModules: [harbor] })
```

在已加载世界服务的宿主上用 `await ctx.plugin(harborPlugin)` 加载上面的默认导出。`world_read({capabilities:["script"]})` 会列出可用模块。初建主手稿时，先于第一次编排调用 `{op:"work.profile",module:"harbor-voice"}`。已有主稿可另建 `{op:"work.profile",work:"alt",title:"听潮版",module:"harbor-voice"}`。单独配置的写稿宿主也要安装对应模块。

`id` 和 `version` 锁定模块。自定义小说模块标记 `prose:true`。`prepare` 收到可见材料的副本，`output` 将输入验证并转成通用块 `{text,caption?,seconds?}[]`。`review` 可返回提示，`export` 把已保存内容转成文本。主手稿的 Markdown 导出保留全书原有的分章结构。源码仓库提供[内置模块](../../src/plugins/works.ts)与[广播剧测试](../../tests/script-works.test.mjs)。

仅注册受信任代码。模块与模拟规则分开加载，卸载后仍可重放、读旧稿和导出保存的文本。模块缺失或版本不符时暂停新写入。宿主负责请求模型。漫画和视频目前输出制作脚本，未接制图或视频渲染服务。

### 独立写稿会话

从 Alpha 7 起，作者需要先在「创作 → 剧本与作品」或「审阅 → 任务」核准[本场完整预览](history.md#作者授权和离线试样)。此变更同样适用于旧场次。仅配置宿主不会自动放行。授权可撤销，版本或步骤改变后须重新核对。

日常作者会话可分阶段工作。作者之前见过的秘密仍可能留在聊天或压缩摘要里。需要隔离时由宿主在干净的专用 DSH 上下文中固定插件配置，传入 `database`、`book` 与 `writer:{session,request,work,unit,draft?}`。`request` 必须是该书最新采纳版本，`draft` 可指定 `{task,step}`。书名、编号和路径由可信配置提供。

该模式只注册无参 `world_read` 和保存草稿的 `world_edit`。后者接收 `paragraphs` 或 `output`，可附[引文建议](history.md#作者授权和离线试样) `quotes`，不接受原始世界引用、`uses` 或 `disclosed`。保存返回 `saved:true`，不开放查询、换视角、更改目标、送审或采纳。已有作者绑定的会话、旧步骤、越权参数和过期基线都会被拒绝。宿主要确保专用上下文没有作者历史、原始工具轨迹、文件读取或其他越权工具。服务无法从任意自由文本自动判定剧透，仍需作者检查可见材料和成稿。

[工具总览](agent.md) · [设计与取印对照实验](../progress/script-and-works.md)
