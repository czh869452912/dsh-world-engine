# 发布与插件索引

项目使用 [DSH 格式 1 插件索引](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/plugin-market.zh.md)。用户只需添加一次 [market/index.json](https://raw.githubusercontent.com/czh869452912/dsh-world-engine/main/market/index.json)。索引及所有安装文件均可公开读取。此索引由项目维护。

## 同一版本的两个标签

| 标签 | 内容与用途 |
| --- | --- |
| `v<版本>` | GitHub Release 对应的源码、构建脚本、美术工程和索引 |
| `@czh869452912/dsh-world-engine@<版本>` | 从安装包展开的完整目录，含编译好的 Web 客户端和服务端。供 DSH 的 Git 安装器直接使用 |

[官方索引生成器](https://github.com/deepseek-ai/deepseek-harness/tree/master/apps/plugin-market-generator)会优先选用包名标签。运行包和源码使用同一个版本号。索引指向运行包的完整提交哈希，同一包名已发布的版本保留在列表中。Alpha 1 曾使用无作用域的包名，为避免与同名插件混淆，只在历史发行页保留。修正安装内容时增加版本号，避免已有用户拿到两个不同的版本。

## 生成附件

1. 更新 `package.json`、锁文件、`locale/`、README 中的版本和下载地址。若改了插件标题或简介，先同步 `market/index.json` 中的双语文案，保留原版本列表。新版本的安装地址在运行包验证后生成。以实际验证过的宿主版本更新 `engines.dsh` 和 DSH peer 范围。美术资源的重建步骤见[工程说明](../../artwork/README.md)。
2. 检查本次变更，先提交源码。执行下方命令。打包脚本从当前 `HEAD` 导出干净目录，运行 `npm ci` 和 `npm run verify`。本地书库、未提交的改动和已有的 `dist/` 不会进入导出目录。
3. 在脚本打印的 `Assets` 目录核对四项附件。插件 `.tgz` 应包含清单、补丁、语言文件、图标、许可证和编译入口。美术 `.zip` 应含两份可直接打开的 Blender 场景。用断网浏览器打开 `.html` 并选择一个分支。用 `SHA256SUMS` 核对前三项的摘要。
4. 脚本同时生成一个尚无标签的本地 Git 提交，输出为 `Runtime`。它只包含安装包里的文件，移除了开发依赖和构建命令。脚本不会创建标签或推送。可用 `git ls-tree -r --name-only <Runtime>` 检查，亦可用 `git show <Runtime>:package.json` 检查清单。

```sh
npm ci
npm run release:pack
```

## 验证并发布

1. 在安装了 Chrome 的开发机上运行 `npm run setup:dsh` 和 `npm run build`。将环境变量 `DSH_TEST_PLUGIN` 设置为 `file:` 加安装包绝对路径。运行下方的安装测试。测试创建临时 DSH 配置、独立书库和本地模拟模型，结束时尝试卸载插件。可用 `DSH_CLI` 指向其他官方版本的 `lib/bin.js`，依次核对各宿主。
2. 复核通过后执行打包脚本输出的 `git tag @czh869452912/dsh-world-engine@<版本> <Runtime>`，仅推送这个运行包标签。运行 `npm run release:index`。脚本从标签读取元数据并调用官方解析器校验。将 `DSH_TEST_PLUGIN` 改为输出的 `git+https` 安装地址，再测试一次。
3. 提交 `market/index.json`，运行 `npm run verify` 并推送。检查公开索引与图标能通过 HTTPS 直接返回 200。用独立 DSH 配置在「发现」页添加索引，核对安装对话框的版本和提交，安装后选「立即启用」，在新会话中打开「世界创作」并创建样例。
4. 在最终源码提交上再次运行 `npm run release:pack`，对比两次 `.tgz` 摘要和运行包文件树。源码标签 `v<版本>` 应指向通过 CI 的提交。在 GitHub Release 中上传这次生成的四个附件。Alpha 标为预发布，附上升级前备份提醒和已知限制。最后用公开下载链接再次测试安装。
5. 发布后检查第三方索引的版本来源。通过 [Awesome DSH Plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/contributing.md) 申请 DSH Market 收录时，附 PNG 图标和预构建包地址。[开放插件市场](https://github.com/polang233/dsh-plugin-index/blob/main/.github/CONTRIBUTING.md) 的 Git 来源需填写运行包提交和版本。两处均由社区审核。

```sh
node scripts/check-native.mjs --network
node scripts/check-native.mjs --first-story
node scripts/check-sync.mjs
```

在核对过的每个 Web 宿主上串行运行前两项，再用第三项检查独立书库之间的完整工程订阅和分支接续。另按[Go 验证步骤](../overview/dsh-go.md#开发验证)配置 `DSH_GO_ROOT`，保持同一 `DSH_TEST_PLUGIN`，运行 `node scripts/check-go.mjs`。检查取消预览、接续待审稿和未编辑时的重复推送。同步脚本使用临时裸仓库和测试书库。

测试后清除 `DSH_TEST_PLUGIN` 再运行本地源码回归。该变量会改变安装来源，请只设置为核对过的本项目制品。
