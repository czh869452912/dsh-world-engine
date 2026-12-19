# 《西灯塔》产品愿景片制作交接

[90 秒横版](../../artwork/film/West-Light-Vision-1080p.mp4) · [20 秒竖版](../../artwork/film/West-Light-Vertical.mp4) · [横版封面](../../artwork/film/vision-cover.jpg) · [竖版海报](../../artwork/film/vertical-cover.jpg) · [65 秒原稿](../../artwork/film/West-Light-1080p.mp4)

![从摊开的书、三线同时推进和封港分岔，到同一世界里的小说、游戏和归航画面](../../artwork/film/vision-review.jpg)

**创意主线**　你写主角，AI 推演每条暗线。让书本承载整座港城，先说清楚工具和作者的关系，再让观众看到一句话如何改变场外的人。开头和片尾都保留 DSH World Engine 与 DeepSeek Harness 的关系。两版均无旁白，关掉声音也能跟上情节。

**演示边界**　以[目标体验](../overview/experience.md)和[世界线设计](worldline-design.md)为创作依据。工作台画面使用官方 TypeScript DSH Web 运行虚构书库，固定本地模型回复，只拍摄已送审的示例，光标另行合成。输入框、分屏采纳、分支结果和游戏界面按影片节奏演出。铜印跨作品复用、游戏与影像改编展示目标形态，画面标注“愿景演示”或“概念演示”。CG、分镜、配乐与混音由本工程制作。不要据此推算真实模型的耗时、成功率或当前插件的媒体生成能力。

### 建议配文

**《西灯塔》｜你写主角，AI 推演每条暗线**

沈澄点亮塔灯时，带着父亲密信的小船刚刚离港。封港令晚到了一分钟。如果它准时送达，第二章里，沈澄会在哪里找到那封信？

DSH World Engine 是为 DeepSeek Harness 制作的小说创作插件。作者沿着主角的视角写下去，AI 推演场外的人在做什么。事情何时发生、谁先知道、哪一章才让读者看见，都可以分开安排。故事走到岔路口，由作者选择哪一条写进正文。

我们想让同一个世界支撑更多作品。换一个主角，写成另一本书。换一双手，走一趟送信的路。再把信里的约定，拍成一次归航。

本片含愿景演示。当前功能与安装方式见 [GitHub 项目主页](https://github.com/czh869452912/dsh-world-engine)。

发布用的[横版配文](../../artwork/film/Publication/Landscape-90s/Post.zh-Hans.txt)附七个章节时间点。[竖版配文](../../artwork/film/Publication/Portrait-20s/Post.zh-Hans.txt)从封港令切入。[横版字幕](../../artwork/film/Publication/Landscape-90s/Subtitles/)和[竖版字幕](../../artwork/film/Publication/Portrait-20s/Subtitles/)各有简体中文、英文两份 SRT，按需选择。中文从作者视角讲述选择及后果，英文用短句介绍画面内容。两版均无对白。调整字体或更换平台后，先检查三联画和采纳按钮下方是否还有空白。

## 看片与复核

本机制作目录是 `artwork/build/film/Vision/`。打开 `Screening.html` 可在浏览器本地审片，低采样试映页为 `Preview.html`。点击镜头名称定位，键盘左右键逐帧，按住 Shift 调整一秒。顶部切换两个横版尽量对齐相同情节，竖版从头播放。下方可单听配乐、动作拟音、环境声，再切回成片。切换时浏览器需从所选帧加载对应的本地影片。独立的 MP4 可直接播放，审片页则需要保留相对目录。

换电脑看片时直接完整解压 `West-Light-Screening.zip`，打开包内的 `Screening.html`。它包含三个版本、九个带画面的单听音轨、混音对照、封面和分镜，审片不需要安装制作环境。制作环境准备好后，可运行 `& $py film/screening.py --pack` 重新打包。低采样版可加 `--draft`。

重点看三处。第一处从 27.5 秒的三联画到工作台，西灯塔、码头、港务处必须共用 18:00。第二处从 43.75 秒回拨到作者采纳，注意音乐脉冲有没有突然消失。第三处从 62.5 秒的铜印进入两本书和游戏，观察缺口、藏信地点和分支选择是否一致。

| 本地路径，相对 `artwork/build/film/Vision/` | 内容 |
| --- | --- |
| `Release/West-Light-Vision-4K.mp4` 和 `West-Light-Vision-1080p.mp4` | 横版，3840 × 2160 和 1920 × 1080，2,160 帧，90 秒 |
| `Release/West-Light-Vertical.mp4` | 竖版，1080 × 1920，480 帧，20 秒 |
| `Web/` | 适合直接提交 Git 的 1080p 横竖版和 README 头图 |
| `Masters/` | 从底片合成的两套无损 FFV1 和 24 位 PCM 母版，约 7.9 GB |
| `Bilibili/West-Light-Bilibili-4K.mp4` | 90 秒投稿文件，16∶9 与 4∶3 封面在相邻的 `Covers/` 中 |
| `Checks/` | 投稿版和 Git 版的码率、画面、音频、关键帧及文件校验记录 |
| `Covers/West-Light-landscape.png` 与 `West-Light-portrait.png` | 单独布置相机拍摄的横竖版海报，长边 3840 像素 |
| `Proofs/` | 观看版封面、带时间码的分镜和海报检查结果 |
| `Publication/` 与 `West-Light-Publication.zip` | 可交给发布者的两支 1080p、两张封面、中英文配文和导读字幕、来源与授权说明 |
| `Audio/` | 两套母带、分轨、波形、响度记录 |
| `Monitor/` | 使用原视频流和单条声音重新封装的审片缓存，删除后可用 `screening.py` 恢复 |
| `Listening/` 与 `West-Light-Audio.zip` | 另附的两首纯配乐 FLAC 和本次混音文件包 |
| `Reviews/West-Light-Rewind-AB.mp4` | 25 秒混音对照片，先原稿、后新版，审片包内放在 `Proofs/` |
| `West-Light-Multitrack.zip` | 两种画幅各 21 条立体声音轨和标记表，可直接导入音频工作站 |
| `Editing/` 与 `West-Light-Editing.zip` | 两套 Blender 混音时间线，包含画面、三条大分轨和展开到乐器的 21 轨，已包含上述多轨包的声音 |
| `West-Light-Production.zip` | 本次制作的独立工程副本，包含三支观看版、可编辑场景、音色和重建脚本。解压后从 `START-HERE.txt` 开始 |
| `release-check.json` 和 `workprint-check.json` | 正式版和低采样试映的逐帧、二维码、分轨及音频同步检查 |

影片为 H.264、BT.709、24 fps，AAC 48 kHz 双声道。4K、无损音频、检查记录和缓存保存在忽略的 `build/` 目录。核对后选取的两支 1080p 影片、四张 JPG、七个 Blender 工程和必要素材位于 [artwork/film](../../artwork/film/)。重建脚本不覆盖这些交接文件。保留 [原稿分镜](../../artwork/film/review.jpg) 及 [原稿音频](../../artwork/film/Audio/) 用于比较。

## 演出与剪辑

帧号从 0 开始，表中含首尾。以 [vision.py](../../artwork/film/vision.py) 的 `CUTS` 为新版横版的剪辑依据。[timeline.py](../../artwork/film/timeline.py) 中原镜头的起始帧继续对应 65 秒版，新版复用时按镜头内帧取图。每秒 24 帧，每拍 15 帧，每小节 60 帧。

| 横版帧 | 演出 | 主要入口 |
| --- | --- | --- |
| 0–119 | 书页上的港城运转，标出平台、创作插件和核心用途。相机飞入塔灯，89 → 90 衔接透镜特写 | `volume.py`、`port.py`、`opening` |
| 120–239 | 作者输入“让沈澄点亮塔灯。塔外的人在做什么？”点击开始推演 | `writer`、`island` |
| 240–449 | 沈澄点灯等父亲，缺角铜印先在人物卡上出现，切到信使手中的火漆 | `paper.py`、`profile`、`seal` |
| 450–659 | 陆七 18:00 带信离港。罗岚同时下令，码头 18:01 才收到封港令 | `boat`、`dispatch`、`press.py` |
| 660–779 | 三个地点并排运动，发令单写着 18:00。与前一镜头的 18:01 收令单分开拍摄 | `lanes`、`send` |
| 780–899 | 作者看见暗线，沈澄仍不知情。工作台从剧情演进切到关系与档案 | `review`、[截图与复拍记录](../../artwork/film/Stills/README.md) |
| 900–1049 | 18:00 发生、18:07 沈澄听说、第二章读者看见信的内容 | `three_times` |
| 1050–1289 | 让命令早到一分钟。A 出海，B 改藏灯塔。作者点击采纳 B | `motion.py`、`leave`、`stay` |
| 1290–1499 | 第二章找到信，铜印与火漆吻合。沈舟写道“灯亮时，我就回家。” | `match`、`proof`、`letter`、`future.py` |
| 1500–1589 | 铜印拆开再装合，对应原画、音效、CG 模型 | `relic.py` |
| 1590–1694 | 同一枚印出现在沈澄的《西灯塔》和陆七的《夜航人》上 | `editions`、`imprints.py` |
| 1695–1829 | 玩家变成陆七，航道封锁，只能走向灯塔。棋子沿路移动到藏信地点 | `game`、`voyage.py` |
| 1830–1949 | 把父亲的约定拍成归航，分镜、同期波形和画面一起进入海岸 | `cinema`、`screen`、`previz` |
| 1950–2069 | 镜头铺满海面，回到作者“你写下一句，整个世界随之而动。” | `dawn`、`home`、`coast.py` |
| 2070–2159 | 产品名、项目地址和二维码 | `titles.py`、`mark` |

[竖版](../../artwork/film/vertical.py)有独立的六段时间轴和八小节编曲。用透镜承接标题。60 帧转向作者提问与陆七、密信、沈澄的关系。120 帧竖排三条同时发生的行动。240 帧切到两条备选世界线，315 帧选中 B。330 帧从同一个世界进入小说、游戏和影像。420 帧进入项目页。

![20 秒版的八个关键帧](../../artwork/film/vertical-review.jpg)

## 换机重建

Windows 下先准备 Git、uv 与带 libx264、AAC、loudnorm 的 FFmpeg 和 ffprobe。将两个命令加入 PATH，也可放到虚拟环境的 `Scripts` 中。影片重建通过 bpy 使用 Blender 4.5.3，无需桌面版、DSH、模型密钥或联网合成器。另行制作可编辑的混音时间线时使用 Blender 桌面版。建议给依赖、两套缓存、试听文件和成片合计预留 30 GiB 以上，另做所有可选交接包时预留 40 GiB。使用本次制作包或本机工作副本时直接进入 `artwork/`，跳过克隆。远端仓库需包含本次制作文件才能执行新版命令。

```powershell
git clone https://github.com/czh869452912/dsh-world-engine.git
Set-Location dsh-world-engine/artwork
uv venv --python 3.11 .venv
uv pip install --python .venv/Scripts/python.exe -r film/requirements.txt
$py = ".\.venv\Scripts\python.exe"
$env:PYTHONUTF8 = "1"
& $py film/rebuild.py check
```

字体从 `C:/Windows/Fonts` 读取。自定义目录时先设 `$env:WE_FONTS`。按 [graphics.py](../../artwork/film/graphics.py) 准备 `NotoSansSC-VF.ttf`、`NotoSerifSC-VF.ttf`、`bahnschrift.ttf`、`consola.ttf`、`consolab.ttf`、`STXINGKA.TTF` 和 `arialbd.ttf`。另有预留楷体映射 `simkai.ttf`。字体未随工程分发。文本绘制会检查缺字。换字体后重点检查人物卡、标题、手写信和数字。

`check` 检查字体和编码器，在 `build/film/check/` 渲染每组场景的一帧并完成合成。依次检查 `optic.png`、`seal.png`、`dawn.png`、`match.png`、`relic.png`、`play.png`、`volume.png`。若显卡后端有问题可在重建命令后加 `--cpu`。

```powershell
# 低采样试映，单独使用 workprint/ 下的 960 × 540 底片
& $py film/rebuild.py preview
# 正式制作，重建两套音频、七组场景、两种画幅、封面、分镜和审片页
& $py film/rebuild.py vision
```

正式缓存为 `build/film/plates/` 下的 19 个镜头、2,205 张 4K PNG 和 1,995 份同名 JSON。`letter`、`mark` 无跟踪文件。海岸 36 采样，其他组 24 采样。中断后重跑复用同尺寸底片。调整镜头、材质、贴图或采样后用 `--force` 重绘相应镜头。仅改字幕、剪辑、混音或海报排版可跳过动画底片渲染。所有重建命令会更新 `build/` 内同名文件，手工修改的版本请先另存。

```powershell
# 例：先测试发令镜头，再重绘整条。索引均为镜头内帧
& $py film/render.py press --shots send --frames 46 --width 960 --samples 4 --folder test --force
& $py film/render.py press --shots send --samples 24 --save --force
# 已有对应缓存时，按需要选用
& $py film/edit.py --vision --draft --workprint
& $py film/edit.py --short --draft --workprint
& $py film/edit.py --vision
& $py film/edit.py --short
& $py film/check_film.py
& $py film/keyart.py
& $py film/proof.py
& $py film/screening.py
```

区间用 `--start` 和 `--stop`，不包含结束帧。加 `--web` 可只合成 1080p 横版。只改封面排版时 `keyart.py` 复用两张独立底片。改动相机或模型时加 `--render`。如只需要审片页，可先跑下面两条音乐命令，再运行 `screening.py`，缺少本机正式输出时会读取 `film/` 里的观看版。

### 发布版导出

Git 里的两支 1080p 观看版由无损母版单独编码，便于直接下载。横版 42.58 MB，竖版 7.37 MB。高码率的 `Release/` 和下列生成目录均留在本机。原有的 `film/West-Light-1080p.mp4` 是 65 秒旧稿。

先完成上面的 `rebuild.py vision`，已有正式底片、封面底图和混音时可直接运行下列命令。使用 Python 3.11，FFmpeg 需要支持 FFV1 和 libx264。为两套无损母版及发布版再预留 10 GiB。每个目标可单独导出。

```powershell
# 从正式底片和 WAV 合成无损 RGB 母版
& $py film/master.py --workers 3
& $py film/master.py --short --workers 1
# 横竖观看版、B 站投稿版与封面
& $py film/delivery.py wide tall bilibili
& $py film/promote.py
& $py film/check_delivery.py wide tall bilibili --vmaf
```

只做投稿时跳过竖版母版，在导出和检查命令中只指定 `bilibili`。没有 libvmaf 时省去 `--vmaf`，仍会检查时长、码率、逐帧解码、音画同步和片尾二维码。重新合成后检查 `Vision/Web/`，再手动选取同名影片更新 [film/](../../artwork/film/)。头图 `Web/west-light.jpg` 对应 [docs/overview/images/west-light-film.jpg](../overview/images/west-light-film.jpg)。

本次按 [B 站帮助中心 · 创作中心 · 关于视频上传](https://www.bilibili.com/blackboard/help.html#/?qid=312) 的建议，保留原生 3840 × 2160、24 fps、逐行、SDR BT.709、8 位 4∶2∶0。用 H.264 High 5.1 两遍编码，目标 19.8 Mbps，VBV 上限 44 Mbps，缓冲区 14 Mbit，关键帧最长间隔两秒。AAC-LC 采用 48 kHz 双声道，目标 308 kbps。实测平均视频 19.76 Mbps，按显示和解码顺序分别统计每一个连续 24 帧的窗口，最高 47.36 和 48.75 Mbps。音频实测 315.68 kbps。文件约 226 MB。

用 [B 站双比例封面说明](https://www.bilibili.com/opus/1106096748969852979)核对两种预览。网页上传时选择 MP4 和对应封面。画面已有中文，可以从[横版字幕](../../artwork/film/Publication/Landscape-90s/Subtitles/)另选导读。平台会自行转码，详见[极速发布说明](https://activity.hdslb.com/blackboard/static/20220725/73f7903303a636af3cd44d1bd5a985f8/Ibiwocsrpx.pdf)。

### 编辑模型

[Blender/](../../artwork/film/Blender/) 中的 `harbor`、`paper`、`coast`、`press`、`voyage`、`relic`、`volume` 都有相机和时间轴标记。纸张和 HDR 已打包。可用 Blender 4.5 LTS 打开，每个镜头两端各有两帧用于运动模糊。自动重建以 Python 为准。手改 .blend 后请另存，并将需要重复生成的修改同步回脚本。移动相机后要重算 JSON，保持灯光、路径和印章对位。

保留目录结构。`port.py` 读取 [harbor.blend](../../artwork/harbor.blend)。`brand.py` 读取 [标识 SVG](../overview/images/logo.svg)。人物卡和封面读取 [沈澄 PNG](../overview/images/west-light.png)，[原画 SVG](../../artwork/west-light.svg) 的导出方法见[美术说明](../../artwork/README.md)。`paper` 和 `press` 会重绘纸张贴图，`volume` 另绘书页图。`coast` 仅在缺少天空贴图时生成它，改动天空后先运行 `& $py film/sky.py`。

### 声音

```powershell
& $py film/music.py
& $py film/music.py --short
```

[《潮汐回路》](../../artwork/film/music.py) 以 96 BPM 贯穿整片。横版 36 小节，竖版 8 小节。合成器、立式钢琴、弦乐和机械打击共享和声与时钟。换镜时保留低音和声部尾音。回拨靠独立棘轮声和左右位移提示。铜印、火漆、纸张与点击使用不同起音和空间。乐器及纸张素材的作者、授权、来源和截取位置见[样本清单](../../artwork/film/Instruments/README.md)。

[混音](../../artwork/film/soundstage.py) 先独立处理配乐，再将 [拟音](../../artwork/film/foley.py) 和空间底声限制在剩余峰值余量内。音效不会触发音乐音量变化。横版前缀为 `West Light`，竖版为 `Vertical`。无后缀 WAV 是 24 位母带。`Score`、`Foley`、`Room` 都是零点对齐的 32 位浮点双声道文件，三个分轨保持 0 dB 相加可恢复 `Bus`。若使用 `Bus` 请关闭其余分轨。`.npy` 来自同一总线，用于画面波形。声音改动后要重新合成影片，随后更新审片页。

对比回拨所在小节和紧邻的前一小节。原稿在 35 秒处的配乐电平下降 12.66 dB，拟音高于当时的配乐 6.01 dB。新版在 43.75 秒进入回拨，其所在小节的配乐仅下降 0.14 dB，拟音低于配乐 17.29 dB。下面按各自版本的配乐分轨设置参考点，便于比较同一情节的变化。数字描述整小节的平均能量，不能替代对每次点击和纸声的听感检查。

![高亮回拨所在小节，青色为配乐，橙色为拟音。新编曲在回拨前后保持连续。](../../artwork/film/mix-comparison.png)

[声音对比脚本](../../artwork/film/compare_sound.py) 从原稿第 750 帧和新版第 960 帧开始各取 300 帧。两段的回拨动作都在各自的第 3.75 秒。影片声轨以原增益解码，仅在摘录的头尾分别淡入 15 毫秒、淡出 85 毫秒。图形读取独立 WAV 分轨，未将波形按段放大。横轴高亮的是包含回拨的整小节，原稿从 35 秒开始，新版从 42.5 秒开始。分镜、章节和比对画面按 BT.709 解码。

### 修改音乐与拟音

只要试听、换配乐或调纸声的强弱，解压 `West-Light-Editing.zip`，打开 `West-Light-Landscape.blend` 或 `West-Light-Portrait.blend`。本机可以打开 `Editing/` 下的同名文件。保留相对目录。右上角选择场景，鼠标停在时间线上按 Home 查看全部音轨，选中音轨按 N 调整音量。

- **01 成片混音** 提供配乐、动作、环境三轨。可先静音拟音，定位回拨，再恢复拟音试听。
- **02 配乐声部** 的 01–18 轨包含独立乐器与空间返回。16 轨随拍推进，20 轨跟随画面上的机械动作。19 轨只用来还原原配乐总线的饱和和峰值处理，修改配器时请先关闭。21 轨是海风与机房底声。两个场景的音量互相独立。
- 画面是已剪辑的 MP4，时间线上只使用它的视频流。横版 29 个、竖版 8 个时间标记分别与 `markers.csv` 中的帧号对应。音轨从第 0 帧开始，每帧 2,000 个采样。要改变故事剪辑请改相应的时间轴脚本和声画提示点。

本次另放了 [Blender 4.5 LTS 便携版](https://download.blender.org/release/Blender4.5/) 到本机的 `artwork/build/tools/blender-4.5.18-windows-x64/`。以其所在目录内的 `portable/` 存配置，未关联系统文件。换机可以指定其他 Blender 4.5 LTS 路径。只需制作成片时可以跳过以下命令。

```powershell
$blender = ".\build\tools\blender-4.5.18-windows-x64\blender.exe"
# 在两版 music.py 及合成完成后，按需运行
& $py film/compare_sound.py
& $py film/parts.py
& $py film/mixkit.py --blender $blender --pack
# 已在 Blender 中调整并保存横版 02 场景后，替换音轨并保留视频编码
& $py film/mixkit.py --blender $blender --remix Landscape --scene 02
```

首次运行 [mixkit.py](../../artwork/film/mixkit.py) 会新建 `Editing/`。已有工作目录时用 `--folder` 指定新位置。对已解压的混音包重新输出时也可用 `--folder` 指向包内目录。重混输出写入 `Output/`，自动编号。可选 `Portrait` 和场景 `01`。保留本机横版 4K 时可加 `--uhd`。输出前检查画面长度，裁去 Blender 回录最后补齐的数据块中多出的零值，验证 AAC 相对 WAV 的对齐和峰值。导出只替换音频，原视频流保持不变。手动使用 Blender 输出时请自行核对结尾补零。

## 原稿基线

保留 [65 秒原稿](../../artwork/film/West-Light-1080p.mp4) 和 [《Signal / Home》](../../artwork/film/score.py) 的横竖版声音。原横版 SHA-256 为 `36ab911114d22ad4821128b5e144da251443c5efd3891f6b67d6dab38ec499d6`。此值用于原文件传输检查。字体、显卡和编码器差异会改变重建结果。

```powershell
# 可选，重建旧声音到 build/film/Audio/
& $py film/score.py
& $py film/score.py --short
# 重建 65 秒基线，核对两种分辨率，并排比较 1080p 的原稿和重建稿
& $py film/rebuild.py full
& $py film/check_film.py --baseline
& $py film/proof.py --baseline
```

`full` 仅使用三套原始场景，12 个镜头、1,395 张 4K PNG、1,185 份跟踪文件，输出到 `build/film/Release/`。如果工作目录中没有成对的横版 WAV 和波形，会从 `film/Audio/` 复制。旧版剪辑由 `edit.py` 的 `EDIT` 决定，1,560 帧。0–299 为点灯、港口和列车，300–599 为信、船、人物卡，600–899 为图谱和回拨，900–1079 为分屏，1080–1169 为信纸，1170–1439 为分镜和海岸，1440–1559 为标识。

**海岸差异**　旧稿的 `dawn` 和 `previz` 在两次 Blender 进程中渲染，噪声产生了不同的岩石轮廓。`coast.py` 读取随附 `West Light - coast.blend` 内 579 块 `Column` 网格的顶点，两条镜头共同使用 `previz` 的地形。因此重建的 `dawn` 岩石和倒影与原稿会有区别。重新设计时可改用 `rocks(rand, use_saved_shapes=False)`，选定场景后恢复固定网格，两条镜头应一起重绘。

## 本机复核

- 制作环境为 Windows、Ryzen AI 9 HX 370、RTX 4070 Laptop GPU 8 GB、OptiX、Python 3.11.15、bpy 4.5.3 LTS、FFmpeg 7.0.1。独立虚拟环境和 FFmpeg 工具均留在本机，工程不分发可执行文件或字体。
- 以本地仓库 `a51ca8c` 新建干净克隆，覆盖本次制作源码和素材，使用另一虚拟环境离线安装依赖。七张 CPU 检查帧、新版两套声音共 14 个文件、原稿两套重建声音共 12 个文件均与主工作目录逐字节一致。与仓库原始录音对比时，旧 WAV 容器信息有差异，解码后的全部采样一致。
- 七个可编辑场景分别检查了相机、帧率、时间轴标记、贴图打包和路径。官方 DSH Web 实机样例的两条场外行动均关联到 T1，待审提案未写入正史。画面只依赖保存的三张图片。
- 审片页使用本机 Edge 和 Playwright 验证版本切换、定位、分轨、静音、逐帧、全屏和重播。窄屏检查在桌面模拟，未在实体手机上播放。
- 正式底片从首次启动到最后一张写入约 238 分钟。分组并行执行，原港口用时 134.5 分钟、信纸 54.4 分钟、海岸 47.3 分钟。将新增场景和补拍分成两批，批次分别用时 114.0 和 59.6 分钟，与上述渲染时间重叠。4K 和低采样底片分别占 17.08 GiB 和 1.28 GiB。2,205 张 4K PNG 的 CRC 全部通过，1,995 份跟踪文件与试映底片对应的坐标完全相同。
- 另用 Blender 4.5.18 LTS 桌面程序后台打开全部七个场景。该程序的 Windows 数字签名有效，签名者为 Blender Foundation。便携压缩包 SHA-256 与官方校验值一致。

### 愿景版验收

| 本机文件 | 时长与帧数 | 大小，十进制 | 综合响度 | 真峰值 |
| --- | --- | --- | --- | --- |
| 横版 4K | 90 秒，2,160 帧 | 308.05 MB | −14.28 LUFS | −1.77 dBTP |
| 横版 1080p | 90 秒，2,160 帧 | 77.27 MB | −14.30 LUFS | −1.72 dBTP |
| 竖版 1080 × 1920 | 20 秒，480 帧 | 14.08 MB | −14.29 LUFS | −1.73 dBTP |
| 回拨混音对照 | 25 秒，600 帧 | 8.96 MB | −14.01 LUFS | −1.75 dBTP |

横版双尺寸合成用时 48 分 30 秒，竖版合成用时 5 分 38 秒。横版与基线合成有重叠。三份成片的 4,800 帧均可解码，无黑帧，时间戳按每帧 1/24 秒递增。按秒从各版抽取音频窗口，与对应母带共比对 200 次，最大偏移 0 个采样。横竖版母带折成单声道后平均能量分别降低 0.29 和 0.28 dB。十个关键动作的拟音起点距离指定帧起点均小于 1 毫秒。九条审片分轨的声音与画面从同一时间点开始。

第 89 → 90 帧的透镜对位和第 1949 → 1950 帧的海岸衔接均已检查。海岸切点相邻帧的平均绝对差为 4.265 和 4.491，与前后帧变化连续。横版第 2120、2144、2159 帧和竖版第 440、464、479 帧的二维码均可识别。另将三份片尾和竖版海报分别缩放至 10 种屏幕宽度，测试无损图及质量 75 的 JPEG，80 次识别均指向项目主页。

三分轨按原电平相加与浮点总线逐采样一致。将两套正式混音时间线在 Blender 中回录，去掉末尾 256 个零采样后，场景 01 与浮点总线一致，场景 02 最大绝对误差小于 0.000000008。在试映副本中单独调整音量、静音并重新封装，视频流的 SHA-256 保持不变。

本机审片页用 Edge 159 与 Playwright 检查，覆盖 320、390、768、961、1024、1366、1440 像素宽度。比对主画幅、标题、镜头缩略图、分轨按钮和波形位置，窄屏把镜头索引移到播放控件下方。核对三个版本共 39 个定位点，浏览器显示帧全部对应指定帧。分镜及缩略图另外抽查 75 个位置，快速跳转与从头顺序解码一致。模拟触屏离线播放时可快速切换四种声音，横竖屏实际截取的片尾均能扫码。未测试实体手机或第三方平台的二次转码。

无头 Edge 连续播放时三个版本均完整到达片尾，浏览器偶有呈现掉帧。单独复测 90 秒版，审片页视频统计为 4 / 2,160 帧，单独播放视频元素为 8 / 2,160 帧。逐帧检查以解码结果为准。横版 23 条和竖版 7 条导读分中英文检查了时间、断行和画面位置。混音包移到含中文和空格的目录后，重新回录两种画幅的两个场景，精度与原路径一致。选择横版 02 场景重新输出 4K，视频流哈希与原片相同。

本机 `Vision/Start/` 有两个混音工程和七个场景的 Windows 快捷方式。仅供当前目录使用，未放入可移植包。各交付包与正片、纯配乐、海报的校验值见 `Vision/SHA256SUMS.txt`。制作包、发布素材包和无损音频包是本次交接副本，`rebuild.py` 不会更新这三个压缩包。

### 原稿对照结果

运行 `rebuild.py full` 用时 4 小时 37 分 28 秒，最后的双分辨率合成约 39.5 分钟。两份重建文件均完整解码 1,560 帧，无黑帧。4K 为 −14.07 LUFS、−1.50 dBTP，1080p 为 −14.09 LUFS、−1.52 dBTP。每份在前、中、后三处与母带对齐，偏差为 0 个采样。第 1289 → 1290 帧的相邻画面平均绝对差分别为 4.263 和 4.493，位于相邻帧变化范围内。

将原稿和重建的 1080p 按帧号配对，缩到 480 × 270 后逐帧求 8 位三通道像素的平均绝对差。0–1169 帧为 0.422，1170–1289 帧为 0.485，1290–1439 帧为 1.890，片尾为 0.097。最大差异出现在第 1290 帧，符合固定海岸网格后的预期。检查了人物、分屏、信纸、标题和切点的并排图，无需补帧。详见本机 `build/film/check/reference/` 中的 `comparison.json` 与对照 JPG，左边是原稿。
