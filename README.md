<h1 align="center">DSH World Engine</h1>

<p align="center">为 <a href="https://github.com/deepseek-ai/deepseek-harness">DeepSeek Harness</a> 开发的社区小说创作插件。你写主角，AI 推演场外的人物与事件，由你决定哪些变化写进正史。</p>

<p align="center">
  <a href="#快速开始"><strong>快速开始</strong></a>　·　
  <a href="https://github.com/czh869452912/dsh-world-engine/releases/tag/v0.1.0-alpha.10">下载 Alpha 10</a>　·　
  <a href="https://github.com/czh869452912/dsh-world-engine/releases/download/v0.1.0-alpha.10/dsh-world-engine-atlas-0.1.0-alpha.10.html">试用离线图谱</a>　·　
  <a href="docs/overview/workbench.md">工作台导览</a>　·　
  <a href="docs/overview/dsh-go.md">DSH Go 指南</a>　·　
  <a href="docs/overview/native.md">创作指南</a>　·　
  <a href="docs/overview/guide.md">开发文档</a>
</p>

<p align="center">
  <a href="https://raw.githubusercontent.com/czh869452912/dsh-world-engine/main/artwork/film/West-Light-Vision-1080p.mp4"><img src="docs/overview/images/west-light-film.jpg" width="100%" alt="世界引擎产品愿景片《西灯塔》。书页上升起一座港城，塔灯照亮三条故事线。打开 90 秒横版 MP4"></a>
</p>

<p align="center">
  <strong>《西灯塔》</strong>　<a href="https://raw.githubusercontent.com/czh869452912/dsh-world-engine/main/artwork/film/West-Light-Vision-1080p.mp4">90 秒横版 · 42.6 MB</a>　·　
  <a href="https://raw.githubusercontent.com/czh869452912/dsh-world-engine/main/artwork/film/West-Light-Vertical.mp4">20 秒竖版 · 7.4 MB</a>　·　
  <a href="https://github.com/czh869452912/dsh-world-engine/blob/main/artwork/film/vision-review.jpg">看分镜</a>　·　
  <a href="https://github.com/czh869452912/dsh-world-engine/tree/main/artwork">字幕与 Blender 工程</a>
</p>

**如果封港令早到一分钟，第二章要怎么改？** 傍晚六点，沈澄点亮塔灯。与此同时，陆七带着她父亲的信离开码头，罗岚下令封港。命令晚到一分钟，信随船出海。如果船被拦下，信就藏在灯塔里。

**同一封信，三种时间。** 在船已离港的故事线里，沈澄七分钟后才听说船开了。直到第二章，读者才看见信的内容。引擎分别记录事件发生、人物得知和正文披露的时刻，作者可以回看每个人当时知道什么。

**先写世界剧本。** 在「世界创作」中说「编排车站的明暗线，先只设计剧情」。新剧情默认写成场，保留场头、人物动作、原话、反应和收场。采纳后在「创作 → 剧本与作品」按时刻上下连读，在「探索 → 故事线」连续阅读单线或对照各线。详见[场次写法、关联与连读](docs/overview/script-reading.md)。需要小说时可说「把这一场写成小说，保留暗线」，也可在[创作设置](docs/overview/native.md#创作设置与复核)开启手稿自动跟随。推进后先复核场外行动、关系、实际变化与消息，再由你决定是否采纳。旧手稿可点「引用到对话补建剧本」，保留已写好的段落和原有事件。

**边写边读。**「剧本与作品」把草稿和正史按剧情顺序排在一起。右上角标有「草稿」的场次可直接展开动作和对白，核对人物感知。在「手稿」也能按卷看独立写作的正文和取材记录。[预览随保存步骤刷新](docs/overview/native.md#跟着草稿看变更)，采纳之前正史保持原样。

**让同一幕有不同读法。** 可以在「创作 → 剧本与作品」要求完整现场。展开一步，核对周叔做了什么、林岚听见什么、哪一段小说或哪一格漫画真正用到了它。可在「创作设置」点「＋ 视角」，给人物、讲述者、外部观察者或全局视角各留一份手稿。单选一份主稿，阅读和续写默认打开它。每个视角可单独开启[独立视角子智能体](docs/reference/script.md#独立视角子智能体)，由 DSH 按场启动子会话，按该视角在当时所知的范围查证和写稿。详见[取信示例与复核步骤](docs/reference/history.md)。

**把一场戏写成可排练的剧本。** 在主对话说明要求，在「创作 → 剧本与作品」阅读小说、影视剧本、漫画分格或文字分镜。选到某场或某镜，点「引用到对话」就能接着改。剧本可逐行核对动作与对白，分镜可按镜号核对机位、调度、声音、衔接和帧数。改编沿用同一份剧情依据，一次送审。详见[从空白书开始](docs/reference/script.md)和[影视交付与单镜修订](docs/reference/film.md)。

> 影片用虚构样例演示写作和审阅。让同一个世界延伸到多本小说、游戏与影像，是我们的[产品愿景](docs/overview/experience.md)。已实现的能力见[版本进度](docs/progress/roadmap.md)。

## Alpha 10 新增能力

**同一笔借衣的旧账，为什么班主肯再担保，管事却拒绝开箱？** 新伶只还了一件戏服，班主替他补齐另一件。后来新伶偿还了班主，管事却没看见。下一次借衣时，可以逐人核对他们见过什么、为什么改变主意。

- **[担保、追偿与地方惯例](docs/reference/social-evolution.md)**　在「探索 → 资料库」查谁替谁垫付、谁还欠多少。跟着人物去另一处地方，看他向谁学了规矩、什么时候拒绝照做，以及执行规矩花了多少代价。
- **[场外人物的选择](docs/reference/offstage.md#需要人物自己拿主意时)**　可在「创作设置」允许人物按当时收到的来信选择回应。每次推进后，作者都能回查尝试、实际结果和回复。这项功能默认关闭，开启后可能产生额外模型费用。
- **[剧情谱系](docs/reference/worldlines.md)**　点世界标题下的「世界线 ↗」，沿时间轴找出几条线第一次分开的地方。放大查看人物与事件，点开节点核对当时的关系或试演另一种走法。
- **[逐场审稿](docs/overview/dossiers.md#回看某一刻的档案)**　回看授勋前的位阶、交剑后的持有人和未处理的伤势。续写时还可以[对照同一视角的前文](docs/overview/native.md#给本场留出节奏)，核对对白有没有提前透露场外消息。

**升级前先停止写入，备份书库和本地 Git 版本库。** 两端使用同版插件，先用书库副本试写。旧版无法完整读取新格式的大稿和部分新字段。需要回退时，请同时恢复升级前的书库备份。

### 作品解析与跨设备续写

- **[解析已有作品](docs/reference/reconstruction.md)**　选择「作品解析」，用 `@` 引用原文。把原文、转述与幕后推测分别记录，对照不同时刻的人物所知，回到关键事件之前试演多种解释。
- **[连续创作与验收](docs/reference/long-tasks.md)**　用宿主目标跨轮工作，按检查点恢复稿件。指定终局条件、必交场次或外部引文，程序重查缺项，作者决定采纳。
- **[完整工程订阅](docs/reference/world-git.md#订阅完整工程)**　在 Web「更多选项 → 同步工程」或 [DSH Go「导出迁移 → 同步工程」](docs/overview/dsh-go.md#私有-git-同步)粘贴空私有 Git 仓库的 HTTPS 地址，推送后复制订阅链接。另一台设备在新会话点「订阅工程」，预览并打开全部世界线、历版稿件、草稿和素材。请先在两台宿主机配置 Git 登录。
- **[多工作区和私有 Git](docs/reference/world-git.md#订阅工作分支)**　在「更多选项 → 版本与分支」保存正式版、新建工作分支。可单独推送或订阅分支，在本地比较和审阅合并。

同步由作者手动发起。完整工程包含待审稿、退稿和素材，仓库读者可以查看历史，请与协作仓库分开。订阅时先预览，确认后才创建副本。未编辑的副本重复推送不会产生新版本。

作者预设可使用宿主只读文件工具，配置允许的读取范围可能超出对话中引用的文件。请在独立工作区处理原著。启动前设置 `DSH_WORLD_FILES=0` 可关闭此配置提供的文件读取与外部引文核验。详见[安全与隐私](SECURITY.md)。

## 快速开始

**手机创作**　[在 DSH Go 里创作](docs/overview/dsh-go.md)。在新聊天展开「世界创作」，进入创作会话后用 `/world` 打开创作台，输入 `@world:林` 引用人物。可在原生面板中读写剧本和手稿、核对关系变化、审稿、分岔和迁移工程。点[「关系图谱」](docs/overview/dsh-go.md#世界图谱)可查连线依据、展开势力框图，或沿世界线回看某一版某一刻的关系。Go 与 Web 使用同一个插件包，连接同一宿主和配置即可接着写。

![DSH Go 中的关系图谱、势力框图和夜间事件星图](docs/overview/images/go-atlas.png)

**手机连接方式**　已在 Android 模拟器用 DSH Go 2.3.3 经 SSH 连接官方 DSH 0.3.0-rc.2 验证。请先确认[宿主已安装 Go 桥接](docs/overview/dsh-go.md#电脑上的安装顺序)。DSH Remote 中转暂不提供这些原生入口，安卓本机导入、iOS 和鸿蒙仍需设备验证。

想先体验故事分岔，可以[下载离线图谱「潮汐来信」](https://github.com/czh869452912/dsh-world-engine/releases/download/v0.1.0-alpha.10/dsh-world-engine-atlas-0.1.0-alpha.10.html)，用浏览器打开。使用源码时也可以在完成 `npm ci` 后运行 `npm run studio`，访问[本地工作台](http://127.0.0.1:4317)。

**v0.1.0-alpha.10** 为预发行版。已在官方 TypeScript 版 DSH Web **0.3.0-rc.1、rc.2、rc.3** 上验证。首次体验建议从样例开始，升级前请停止写入并备份书库。已有书稿可按需补齐档案。

**在 Web 上创作**　先写[世界剧本](docs/overview/script-reading.md)，按目标推进剧情，给不同人物各写一份[视角手稿](docs/overview/native.md#添加和切换视角)。在对话里审阅草稿，点[关系图谱](docs/overview/relationships.md)的跨框箭头查看联系。换机时可[导出整个世界](docs/overview/native.md#导入和导出工程)，保留分支、历版手稿和待审稿。

<details>
<summary>从 Alpha 1 升级</summary>

为避免与社区同名包冲突，安装标识已改为 `@czh869452912/dsh-world-engine`。先停止写入并备份书库。仅当确认旧版 `dsh-world-engine` 来自本仓库的 Alpha 1 时，才从该配置卸载旧版，然后刷新索引并安装新版。不要同时启用本项目的新旧版本。Alpha 10 沿用原书库路径，新格式的大稿需要新版插件。使用 `npm run dsh` 的本地开发环境会在下次启动时迁移本目录的链接。

</details>

### 已有 DSH

[插件安装包](https://github.com/czh869452912/dsh-world-engine/releases/download/v0.1.0-alpha.10/dsh-world-engine-0.1.0-alpha.10.tgz) · [离线图谱](https://github.com/czh869452912/dsh-world-engine/releases/download/v0.1.0-alpha.10/dsh-world-engine-atlas-0.1.0-alpha.10.html) · [Alpha 10 美术包](https://github.com/czh869452912/dsh-world-engine/releases/download/v0.1.0-alpha.10/dsh-world-engine-artwork-0.1.0-alpha.10.zip) · [校验值](https://github.com/czh869452912/dsh-world-engine/releases/download/v0.1.0-alpha.10/SHA256SUMS)

在「插件 → 实验性插件」启用「自定义插件索引」，进入「发现 → 添加索引源」，粘贴下方地址。添加后关闭「索引源」弹窗，找到「世界引擎」，核对版本和仓库后确认安装。安装完成后点「立即启用」。

```text
https://raw.githubusercontent.com/czh869452912/dsh-world-engine/main/market/index.json
```

也可以用命令行安装[预编译包](https://github.com/czh869452912/dsh-world-engine/releases/tag/v0.1.0-alpha.10)。两种方式任选一种。若 Web 已运行，请在安装后重启该配置。

```sh
dsh plugin --profile web add https://github.com/czh869452912/dsh-world-engine/releases/download/v0.1.0-alpha.10/dsh-world-engine-0.1.0-alpha.10.tgz
dsh web
```

### 从源码启动独立环境

推荐 Node.js **24.22.3** 和 npm。以下命令会在项目内安装 DSH **0.3.0-rc.1** 并使用独立配置。

```sh
git clone https://github.com/czh869452912/dsh-world-engine.git
cd dsh-world-engine
npm ci
npm run setup:dsh
npm run dsh
```

### 试写第一幕

浏览器打开后，新建会话，在预设菜单中将「标准模式」切换为「世界创作」。打开「选择世界」，展开「手动创建世界或从样例开始」，填写世界名称，在「创作起点」选**港口样例**，点「从港口样例创建」。这一步无需模型，可以先打开「关系图谱」看看码头上都有谁。

在当前 DSH 配置中连接模型后，试着发出这条指令。

> 沈澄在灯塔修灯。让世界前进一个时刻，写一段她眼前的事，同时推演码头上没有出场的人做了什么。暂时别向读者揭晓密信。写好后，把正文和场外变化一起交给我审阅。

打开「世界动态 → 概览」查看本轮进展。可在对话卡片直接「采纳本稿」「仅退回」或「退回并修订」。后者解锁原草稿并引用到输入框，补充要求后由你发送。要看完整对照，点「查看详情 ↗」。**只有采纳才会写入正史。** 世界时间由推演操作驱动，闲置时保持不变。

### 把整个世界带到另一台电脑

在「世界动态」右上角点 **「••• → 导出工程 → 下载工程包」**，保存一个 `.dshworld` 文件。换机后新建「世界创作」会话，点 **「选择世界 → 导入工程」**。核对世界线、版本和草稿数量，点「导入并打开」。每次都会创建独立副本，同名世界也能并存。

一份工程包含这个世界的全部世界线、剧本与作品、历版手稿、已保存的草稿、审阅记录和本地素材。文件含幕后设定和退稿，请妥善保管。聊天、密钥与写稿授权留在原机。[导入范围与换机检查](docs/overview/native.md#导入和导出工程)

## 从全局到一个人

在「世界创作」输入框旁点「通用」，可切换到「设定优先」「故事推进」「自动推进」或「作品解析」。自动推进时可以说「从她发现信封破损开始，写到她找到办法确认寄信人，先别揭开身份」。Agent 按目标推进，检查场外人物的行动机会，逐项用剧本里的动作或对白核对进度，最后合稿送审。场数由剧情决定。说「只聊走向」仍可直接讨论。详见[对话中的创作倾向](docs/overview/native.md#对话中的创作倾向)。

关系图谱包括人物、势力、地点、物品、故事线和世界观。大图默认用「势力框图」，每个势力一个外框。◆ 标明隶属，下属机构可嵌入上级框。普通联系按类型分区，实际持有单列。点图例可原地高亮某类关系，再点一次恢复。密集的跨框联系用带数字的箭头汇总，点数字可搜索明细，点图表左上角的「显示全部联系」可展开所有原线。触控板双指滑动平移，捏合缩放。点线看沿革，点名字聚焦，点 ↗ 打开档案。

想追踪物品和规则，切到「类型框图」。也可切换「连线图」「分层总览」「势力交叉表」，分别查看自由布局、查找档案和核对多重归属。开启跟随模式后，Agent 每次保存草稿，图谱都会更新。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/overview/images/network-night.png">
  <img alt="势力框图，巡灯司嵌入白塔的势力框，35 个对象之间保留 74 对联系" src="docs/overview/images/network-day.png" width="100%">
</picture>

[浅色档案](docs/overview/images/network-day.png) · [深色观测](docs/overview/images/network-night.png) · [关系与暗线指南](docs/overview/relationships.md)

实线表示已记录的关系。没有实线的设定可以在「独立档案」中按类型、名称和线索查找。展开后可核对同句出现的原文，再决定是否连线。大图可在「连线图」点图例高亮一类联系，悬停追踪单条线。[读图与建立联系](docs/overview/relationships.md) · [布局评测](docs/progress/relationship-layout.md)

想查一名人物能动用的物品，在档案的「当前联系」选「物品」，可按用途或限制筛选。也可以对 Agent 说「查清主角随身携带的所有道具和适用规则，试演涨潮时哪些能用」。Agent 可以[批量查询与试演](docs/reference/agent.md#按场景查当前联系)，读到同一批物品的使用条件和相关世界观。

- **纠正误建人物**　可以直接说「删除误建的周临，保留周宁和正文，核对相关引用后送审。」Agent 会预览受影响的记录，移除档案及直接关系。涉及行动、消息或任职时，先核对再修正。[清理旧稿和关系](docs/overview/relationships.md#纠正误建人物和关系) · [工具调用示例](docs/reference/agent.md#删除和纠错)

- **关系与暗线**　[固定一个时刻看关系变化](docs/overview/images/network-compare.png) · [跟随草稿，检查暗线和未关联事件](docs/overview/images/thread-ledger.png)。在审阅中可以对照修订前后的关系图。

- **[实体档案与图形审阅](docs/overview/dossiers.md)**　从「概览 → 实体档案」按类型建档，补全旧书的基础字段，关联设定图、音频和视频。Agent 保存草稿后可查看关系网变化与同期剧情，点连线追到场景，采纳前可对照原档。[剧情演进示例](docs/overview/images/dossier-story-night.png)

| [人物档案与设定图](docs/overview/images/dossier-art-night.png) | [关系与档案变化](docs/overview/images/dossier-review-night.png) |
| --- | --- |
| ![人物卡与可扩展字段](docs/overview/images/dossier-art-night.png) | ![审阅关系网与档案对照](docs/overview/images/dossier-review-night.png) |

## 顺着一条消息追到原文

在「概览 → 三维星图」查看世界全景，用滚轮或双指缩放，展开章节、人物和地点。选事件点[世界线定位](docs/overview/native.md#从事件追到剧本)，沿[剧情谱系](docs/reference/worldlines.md#沿图探索)查找分歧、共同结果和跨线相遇。切到人物视角，检查当时已经收到的消息。选中一个节点，点「引用到对话」，就能回到对话继续写这一场戏。

![港口样例的三维星图，右侧展示选中事件的前因、影响和原文入口](docs/overview/images/world-sky.jpg)

## 让一个选择走向两种结局

点「世界线 ↗」查看剧情谱系。图中，小满在 T5 可以借橡皮试探，也可以直接要回纸条。两条线都在 T6 赴约。点「共同结果」能看到夏禾对那次谈话的记忆有何不同。

![文化祭的两条路线在 T6 达成相同的结果，在 T7 共用正文，直到 T8 才发生跨线相遇](docs/overview/images/story-plot.jpg)

| 回到过去 | 试演未来 |
| --- | --- |
| [![版本谱系、故事时刻和多条世界线](docs/overview/images/worldlines.png)](docs/overview/images/worldlines.png) | [![同一场邀约走向试探和直说两条路径](docs/overview/images/forecast.png)](docs/overview/images/forecast.png) |
| 选中一个旧版本，回看那一刻的关系。要补写一段同期暗线，可以关联到已有场景，再审阅后续影响。 | 给同一场邀约设计「试探」和「直说」两条路径。先看各自能抵达哪些故事锚点，再决定要保留哪条世界线。 |

[世界线、分岔与交汇](docs/reference/worldlines.md) · [角色行动与消息传播](docs/reference/society.md) · [担保、追偿和地方惯例](docs/reference/social-evolution.md) · [伏笔和审阅](docs/overview/native.md)

## 数据、边界与开发

- **书库在本地。** 直接安装的插件默认使用 `$DSH_HOME/world-engine/library.db`（通常为 `~/.dsh/world-engine/library.db`），源码启动默认使用 `.world/library.db`。可用 `DSH_WORLD_DB` 指定书库。先停止写入再备份，勿分享配置、会话与凭据。卸载可运行 `dsh plugin --profile web remove @czh869452912/dsh-world-engine`。
- **模型由你选择。** 发送给模型的正文和设定会交给配置的服务，可能产生费用。作者视图包含幕后信息，人物和读者视角只用于叙事核对。请使用可信的本机环境，详见[安全说明](SECURITY.md)。
- **参与开发。** 先读[长期设计原则与评审清单](docs/reference/design-principles.md)，再看[剧本与作品换机交接](docs/progress/script-optimization-handoff.md)。`npm run verify` 构建并运行自动化测试。安装 Chrome 和上面的官方 CLI 后，`npm run test:native` 用临时书库和固定模型跑浏览器流程。更多示例见[文档索引](docs/overview/guide.md)。
- **维护发行版。** [打包与索引更新](docs/reference/release.md)介绍如何从提交生成插件、美术工程和离线样例，验证各安装入口。

## 插件目录

本项目属于「工作流与自动化」（`workflow`），由 DSH Web 在当前用户权限下加载，读写本机会话绑定和书库。预编译版的安装来源为本项目的 GitHub Release 和固定提交，详见[快速开始](#快速开始)。

本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库，并在该站展示插件信息。

<p align="center"><img src="docs/overview/images/logo.svg" alt="World Engine 标识" width="48"></p>
<p align="center">独立社区项目 · <a href="LICENSE">MIT License</a></p>
