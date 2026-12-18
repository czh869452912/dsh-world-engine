# 《西灯塔》宣传片换机交接

**当前基线为 65 秒横版草稿。** 先看 [1080p 原片](../../artwork/film/West-Light-1080p.mp4) 和下方分镜。画面、剪辑与音乐暂时锁定。下一轮做 20 秒竖版和横版润色，先保留横版作对照。全套工程随本仓库普通 Git 提交，换机无需原电脑、Git LFS、Release 附件或 DSH 运行环境。

![横版草稿的十六个画面，从点亮灯塔到片尾标识](../../artwork/film/review.jpg)

## 换机后先跑三帧

从空目录开始。已克隆插件的开发者直接进入 `artwork`。制作机使用 Windows、Python 3.11.15、bpy 4.5.3、FFmpeg 8.1 与 NVIDIA OptiX。准备 Git、uv 和带 libx264、AAC、loudnorm 的 FFmpeg，将 `ffmpeg`、`ffprobe` 加入 PATH。建议使用简短的英文工作路径，给虚拟环境、约 10.2 GiB 的帧缓存与成片预留至少 20 GiB 空间。Blender 4.5 LTS 桌面版可直接打开随附工程，脚本使用虚拟环境中的 bpy。

```powershell
git clone https://github.com/czh869452912/dsh-world-engine.git
Set-Location dsh-world-engine/artwork
uv venv --python 3.11 .venv
uv pip install --python .venv/Scripts/python.exe -r film/requirements.txt
$py = ".\.venv\Scripts\python.exe"
$env:PYTHONUTF8 = "1"
ffmpeg -version
& $py film/rebuild.py check
```

- 字体从 `C:/Windows/Fonts` 读取。自定义目录时先设 `$env:WE_FONTS`。按 [graphics.py](../../artwork/film/graphics.py) 准备 `NotoSansSC-VF.ttf`、`NotoSerifSC-VF.ttf`、`bahnschrift.ttf`、`consola.ttf`、`consolab.ttf`、`STXINGKA.TTF`、`arialbd.ttf`。另有预留的楷体映射 `simkai.ttf`。字体未随工程分发。缺字时用本机有权使用的字体调整映射，重点复核信纸、标题和等宽数字的排版。
- `check` 会检查字体和编码器，用每场一帧测试建模、Cycles、跟踪与合成。查看 `build/film/check/` 下的 `optic.png`、`seal.png`、`dawn.png`，应依次看到灯塔透镜、封蜡和海岸。低采样检查帧与正式序列分开。显卡不兼容时可在 `check` 或 `full` 后加 `--cpu`。
- 只看当前剪辑可直接播放仓库里的 MP4。只改音乐可直接导入 [Audio](../../artwork/film/Audio/) 中的分轨，无需先渲染。

## 重建当前横版

以下命令均在 `artwork/` 下运行。首次完整重建只需运行一次 `full`。它会把横版母带和波形复制到空的工作音频目录，保留已有的成对文件，重建三套场景、逐帧图片和跟踪数据，最后同时输出 4K 和 1080p。它会覆盖 `build/film/Blender/` 与 `build/film/Release/` 下的同名输出，手改版本请先另存。

```powershell
& $py film/rebuild.py full
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,r_frame_rate,sample_rate,channels,duration -of compact build/film/Release/West-Light-4K.mp4
```

| 检查项 | 草稿基线 |
| --- | --- |
| 视频 | 3840 × 2160 与 1920 × 1080，H.264，BT.709，24 fps，1,560 帧，65 秒 |
| 声音 | 48 kHz，双声道 AAC，音乐 96 BPM，每拍 15 帧 |
| 底片 | `plates/` 下 12 个镜头，1,395 张 4K PNG，1,185 份同名 JSON。`letter` 和 `mark` 无跟踪文件 |
| 耗时参考 | RTX 5070 Laptop GPU 上原始分批渲染合计约 115 分钟，双尺寸合成约 20 分钟。不同设备会有差异 |

4K 和 1080p 工作拷贝分别为 `build/film/Release/West-Light-4K.mp4` 和 `West-Light-1080p.mp4`。提交的 [1080p 观看版](../../artwork/film/West-Light-1080p.mp4) 独立保存，SHA-256 为 `36ab911114d22ad4821128b5e144da251443c5efd3891f6b67d6dab38ec499d6`。仅用此值核对原文件传输。显卡、字体和编码器差异可能改变重建结果。4K、逐帧缓存、压缩试验与日志均留在本地。

## 去哪里改

[film/](../../artwork/film/) 是制作源码目录。`timeline.py` 给出时间轴与镜头长度，`edit.py` 的 `EDIT` 决定剪辑顺序。表中为从 0 开始的全片帧号，含首尾。渲染命令使用镜头内部从 0 开始的帧号。

| 全片帧 | 画面与剪辑 | 主要入口 |
| --- | --- | --- |
| 0–299 | 点灯、港口和列车 | `port.py` 的 optic、island、rail，`finish.py` 的标题与光效 |
| 300–599 | 封蜡、信使离港、沈澄的人物卡 | `paper.py` 的 seal、profile，`port.py` 的 boat，`finish.py` |
| 600–899 | 关系图谱、三种时间、封港令回拨 | `motion.py` 的 topology、clocks、rewind，图谱还会读取前面镜头的局部图像 |
| 900–1079 | A、B 分屏，采纳 B | `port.py` 的 leave、stay 同时起播，`motion.py` 的 choices |
| 1080–1169 | 父亲的信 | `printshop.py`、`paper.py` 的 letter，`future.py` 的 note |
| 1170–1439 | 分镜、波形、镜头推入海岸 | `coast.py` 的 previz、dawn，`sky.py` 与 `future.py`。保留“多模态生成 · 概念演示”标注 |
| 1440–1559 | 标识、产品名和项目地址 | `paper.py` 的 mark，`future.py` 的 identity |

[Blender/](../../artwork/film/Blender/) 保存 harbor、paper、coast 三个可编辑场景，时间轴标记指向各镜头第一帧。纸张贴图和 HDR 已打包。镜头两端各有两帧用于运动模糊。**自动重建以 Python 为准**，`render.py` 每次调用场景脚本，港口还会载入 [harbor.blend](../../artwork/harbor.blend)。手改随附的三个 .blend 后要另存，并将需要重复生成的修改同步回脚本。移动相机后要重算同名 JSON，否则光效和跟踪标注会错位。

**海岸重建有一处已知差异。** 草稿的 `dawn` 和 `previz` 在两次 Blender 进程中渲染，程序噪声生成了不同的岩石轮廓。随附的 `West Light - coast.blend` 保存了后一次的 `previz` 地形。为避免断点续渲和两个镜头交接时岩石跳动，`coast.py` 默认读取这个文件中 579 块 `Column` 网格的顶点。新渲的 `dawn` 中岩石和倒影会与观看版略有差异。要重新设计岩石，在 `build()` 中改用 `rocks(rand, use_saved_shapes=False)`，检查后保存选定的场景并恢复读取固定网格。两个镜头需一起重绘。

保留仓库目录结构。`brand.py` 读取 [标识 SVG](../overview/images/logo.svg)，人物卡和关系图读取 [沈澄 PNG](../overview/images/west-light.png)，[原画 SVG](../../artwork/west-light.svg) 的导出方法见 [美术说明](../../artwork/README.md)。`paper` 会重绘纸张贴图，`coast` 仅在缺少天空贴图时生成它。修改天空后先运行 `& $py film/sky.py`。

## 局部迭代

```powershell
# 先单独试一帧，避免低分辨率画面混入正式序列
& $py film/render.py harbor --shots boat --frames 44 --width 960 --samples 4 --folder preview --force
# 确认后重绘受影响镜头。harbor 和 paper 用 24 采样，coast 用 36
& $py film/render.py harbor --shots boat --samples 24 --force
# 已有完整底片和声音后，任选一种合成
& $py film/edit.py --draft
& $py film/edit.py --web
& $py film/edit.py
```

中断后重跑 `full` 会复用已存在的同尺寸底片。修改场景、材质或采样后用 `--force` 刷新受影响镜头。区间用 `--start` 和 `--stop`，不包含结束帧。仅改字幕、动效或音频可跳过 Blender。`--draft` 写入 `build/film/offline-proxy.mp4`，`--web` 仅合成 1080p，无参数从 4K 合成并同时缩出 1080p。切换工作版本时注意备份。

[score.py](../../artwork/film/score.py) 是《Signal / Home》的配乐与拟音工程。`Score`、`Foley`、`Room` 是从零点对齐的 32 位浮点音乐、拟音和空间效果分轨。`Bus` 是处理后的总线，避免再与分轨叠加。无后缀的 WAV 是 24 位母带，`.npy` 是画面中的波形。以下命令分别覆盖工作目录 `build/film/Audio/` 中的横版和竖版音频。保留 `film/Audio/` 的基线文件。

```powershell
& $py film/score.py
& $py film/score.py --short
```

## 换机后待验证

以下工作留给接手电脑执行。交接时保留现有成片，新的全片 4K 渲染和逐镜验收尚未完成。

- [ ] 在干净克隆中按上文安装依赖，运行 `rebuild.py check`。打开三个 Blender 场景，检查贴图、字体、相机标记与显卡后端，记录实际环境。
- [ ] 先运行 `score.py` 与 `score.py --short`，对照 `film/Audio/` 检查 65 秒和 20 秒的母带、分轨与波形。若只沿用基线混音，直接使用仓库音频。
- [ ] 运行 `rebuild.py full`，核对帧数、音视频规格和两版输出。将重建的 1080p 与随附观看版并排检查，重点查看第 1289 → 1290 帧的海岸衔接、字幕版式、音画同步。将偏差、渲染时间和需要补帧的范围记入本页。
- [ ] 如改动了插件代码，在插件根目录执行 `npm ci`、`npm run verify`。这些命令与视频渲染相互独立。

## 下一轮从这里开始

1. **竖版待剪。** 20 秒 `Vertical.wav`、分轨和波形已备好。`edit.py --short` 预留了 1080 × 1920、480 帧入口，尚缺 `film/vertical.py` 中的 `shortfilm(v, i)`。先做 9∶16 版式和独立节奏，优先检查关系图、双世界线和结尾项目地址的可读性。实现后先运行 `& $py film/score.py --short`，再用 `& $py film/edit.py --short --draft` 预览，去掉 `--draft` 导出。
2. **横版待润色。** 建议对着原片看 25–35 秒图谱与三种时间的阅读时长、37.5–45 秒分屏和采纳动作、48.75–60 秒概念画面到海岸的衔接。按镜头记录调整点，再决定哪些镜头要重渲。
3. **交付前核对。** 在手机和桌面各看一遍，检查中文缺字、声音同步、首尾黑帧、片尾网址与概念标注。保留原草稿以便比较。插件发布与影片制作分开进行。
