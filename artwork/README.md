# World Engine 美术工程

**《西灯塔》产品愿景片**　[横版 MP4 · 90 秒 · 42.6 MB](https://raw.githubusercontent.com/czh869452912/dsh-world-engine/main/artwork/film/West-Light-Vision-1080p.mp4) · [竖版 MP4 · 20 秒 · 7.4 MB](https://raw.githubusercontent.com/czh869452912/dsh-world-engine/main/artwork/film/West-Light-Vertical.mp4) · [分镜](film/vision-review.jpg) · [制作交接](../docs/progress/west-light-handoff.md)

[![一座港城从摊开的书中升起。世界引擎，DeepSeek Harness 小说创作插件。你写主角，AI 推演每条暗线。](film/vision-cover.jpg)](film/West-Light-Vision-1080p.mp4)

沈澄点亮塔灯。同一分钟，陆七带信离开码头，罗岚下令封港。把命令送达的时间提前一分钟，第二章会怎么写？

影片从一句写作指令出发，展示暗线、人物所知、读者何时得知和作者如何选择正史。审阅画面取自运行虚构样例的 DSH Web。后段将同一枚铜印带入另一本书、游戏和影像，标注为愿景或概念演示。当前插件能力见[项目首页](../README.md)。

[竖版海报](film/vertical-cover.jpg) · [竖版分镜](film/vertical-review.jpg) · [原始横版草稿（65 秒）](film/West-Light-1080p.mp4) · [Blender 场景](film/Blender/) · [配乐与拟音来源](film/Instruments/README.md)

对比同一场回拨的[配乐与拟音](film/mix-comparison.png)。需要试听分轨、调整乐器或给影片换音轨，见[混音时间线与导出](../docs/progress/west-light-handoff.md#修改音乐与拟音)。

[横版配文和外挂字幕](film/Publication/Landscape-90s/) · [竖版配文和外挂字幕](film/Publication/Portrait-20s/) · [声音与演出说明](film/Publication/Credits.txt)

克隆仓库后可以直接打开[横版](film/West-Light-Vision-1080p.mp4)和[竖版](film/West-Light-Vertical.mp4)。两个文件均为 1080p、24 帧、H.264 和 AAC，使用普通 Git 存储。制作 4K 投稿文件及两种比例的封面，见[发布版导出](../docs/progress/west-light-handoff.md#发布版导出)。

## 港口沙盘与标识

![港口沙盘](../docs/overview/images/harbor.jpg)

直接下载 [harbor.blend](harbor.blend) 或 [logo.blend](logo.blend)，用 Blender 4.5 LTS 打开。场景自带相机、灯光和材质，无需链接外部素材或启用 Python。按 F12 渲染，动画渲染和脚本输出目录为工程旁的 `build/`。

| 文件 | 可修改内容 |
| --- | --- |
| [harbor.blend](harbor.blend) | 港口模型，按相机与灯光、海面、地形、灯塔、房屋、森林、铁路、码头与船只、天线分成九个集合 |
| [logo.blend](logo.blend) | 方形相机、透明背景、橙色发光材质和两条可独立修改的轮廓曲线 |
| [logo.svg](../docs/overview/images/logo.svg) | 标识的两组顶点，同时用于封面、市场图标和 Blender 标识 |
| [west-light.svg](west-light.svg) | 港口样例的原创人物插画《西灯塔》，可修改海湾、人物、通信耳机和缺角铜印等矢量图层 |
| [harbor.py](harbor.py) · [brand.py](brand.py) | 重新生成上述工程，输出到 `build/`，保留原始工程 |
| [compose.py](compose.py) | 叠加标题、信号轨迹、刻度和标识，导出 2400 × 800 封面和 256 × 256 图标 |
| [screenshots.py](screenshots.py) | 读取官方 Web 回归测试生成的图片，为 README 导出五张无元数据的截图 |

## 修改与重建

人物卡插画可以单独编辑。用 Inkscape 等工具按 1500 × 1200 像素导出 PNG，或在本目录运行 `rsvg-convert --width 1500 -o ../docs/overview/images/west-light.png west-light.svg`。在[实体档案](../docs/overview/dossiers.md#附上设定图声音和视频)中导入 PNG 即可预览，原始 SVG 只用于编辑。

在 `artwork/` 内使用 Python 3.11。以下示例使用 uv。Blender 的 Python 包仅用于重建模型，运行插件不需要这些依赖。

```sh
uv venv --python 3.11
uv pip install -r requirements.txt
uv run --no-project python brand.py
uv run --no-project python harbor.py --render
uv run --no-project python compose.py
```

也可直接调用虚拟环境的 Python。Windows 使用 `.venv/Scripts/python.exe`，macOS 或 Linux 使用 `.venv/bin/python`。用 NVIDIA OptiX 渲染时在 `--render` 后加 `--gpu`。预览可以加 `--width 1800 --samples 8`。原版以 3600 × 1200、64 采样渲染。

- **编辑场景**时可以直接修改 `.blend` 并另存。渲染后保存为 `build/coast.png`，或运行 `compose.py --input 路径`。保持 3∶1 画幅，若移动灯塔，请同步调整合成脚本的光源与通信线坐标。文字和刻度是在渲染后合成的。
- **编辑标识**时修改 SVG 的两个 polygon，保留 23 × 16 画布，然后运行 `brand.py` 和 `compose.py --icon-only`。手动编辑 Blender 曲线不会自动回写 SVG。
- **字体**沿用本机的 Arial Bold、Consolas、Consolas Bold、微软雅黑。可用 `--fonts` 指定字体目录，支持用 DejaVuSans-Bold.ttf、DejaVuSansMono.ttf、DejaVuSansMono-Bold.ttf 和 NotoSansCJK-Regular.ttc 替代。字体不随仓库分发，替换后应检查字宽和间距。
- **更新截图**时在项目根目录完成 `npm run setup:dsh` 及 `npm run test:native`，再回到本目录运行 `screenshots.py`。请只使用测试样例，检查画面中没有私人书稿、凭据或会话记录。

预览 `build/preview.png` 和 `build/screenshots/` 后再选取成品替换 [docs/overview/images](../docs/overview/images/)。[screenshots.json](../screenshots.json) 决定社区市场的图集顺序，第一张用于展示关系沙盘。修改文件名时同步更新清单和 README，运行 `npm run verify` 检查路径。

新生成的 Blender 工程如需保留，核对后再替换本目录的同名文件。原创美术与源码遵循项目 [MIT 许可证](../LICENSE)。影片使用的第三方采样、许可和加工记录见[音色清单](film/Instruments/README.md)。
