# M1 内核用法与约束

## 决策、事后查看与到期通知

- `plan(world, events, goal, t)` 用于 T 刻行动前决策，排除 T 刻新产生的结果。`goalProgress(world, events, goal, t)` 和 `driveProgress(world, events, action, t)` 用于提交后查看。查看包括 T 刻已经产生的见闻，评估下一步时也不能读到 T+1 才送达的信。过期后以截止时刻的证据核对。不筛掉原信数组的其他位置再给消息编号。
- 由插件编译的 `checkpoint:{unless:[行动ID]}` 只检查指定时刻之前已经成功的行动。必须有至少一个 `after` 前提，所有前提成功且 `unless` 中没有一项成功时才产生通知。它只执行一次，不能带行动者，不能写事实、占用或消费资源。失败、过期或没发生都不会冒充成功。见[担保](../../src/plugins/surety.ts)。
- 新增的 `policy.influences` 读取定向态度。已送达、没有同时冲突的匹配项才会加分。转述的 `cite` 和核对的 `distinctCitations` 只使用消息上实际公开的 `citation`。所有字段均可省略，旧输入沿用原有结果。

内核入口是 `@czh869452912/dsh-world-engine/engine`。构建后可在工程目录执行下面的 ESM 代码。官方 DSH 只读工具和离线图谱现在使用同一港口样例。M0 的 world.ts 与 baseline.ts 仅供对照脚本和早期测试使用。

```js
import { advance, snapshot, explain, compareRuns } from '@czh869452912/dsh-world-engine/engine'
import { harbor } from './dist/sample/harbor.js'

const original = advance(harbor(false), 8)
const alternate = harbor(false, { returned: true })
const paused = advance(alternate, 8, { budget: 2 })
const run = advance(alternate, 8, { from: paused })
console.log(snapshot(run, 3).get('快艇'))
console.log(snapshot(run, 5).get('快艇'))
console.log(explain(run, 'sail'))
console.log(compareRuns(original, run).changes)
```

## 输入与重放

- 一个 Scenario 绑定世界和分支。domains 声明单值属性与允许的标量值。没有记录代表未知。命令以唯一 ID 标识单次尝试，重试需新 ID。无 actor 的环境写入先仲裁，冲突直接报错。
- at 为最早尝试时刻，until 包含截止时刻，下一时刻记过期。after 只检查前置事件成功，不能替代 needs 对现状的检查。硬依赖环会报告路径。uses 在当轮锁定资源，跨时刻持有要用 sets 更新事实。失败可单独产生消息和代价。
- 一轮先读取上一轮的事实和已经送达的消息。expects 限定角色信念，needs 校验真实状态。条件未知则等待，明确不符则尝试失败。相同角色的 choice 组只尝试一个选项。依次按优先级、较早期限、稳定 ID 仲裁。不使用随机数。成败在整轮结束后生效。
- advance 按动作、期限、消息与后果唤醒。budget 以完整裁决轮为单位，耗尽后 paused 为真，下一次传入原输入和上次 Run。游标含完整场景，限内部使用。更改输入需另起分支重新推演。内存日志允许 JSON 往返。输入与游标只接受可信数据，尚未提供外部协议校验或数据库事务。
- history 返回半开有效区间。snapshot 的第三个参数是分支内已记录的事件数量，只接受完整时刻边界。版本查询回放事件效果，不重新做决策。回放历史和继续推进使用不同的输入。
- explain 追溯指定事件。impact 沿事实和消息来源查受影响事件。compareRuns 对齐同一时间、同一世界的候选 ID，比对两次独立运行。仅覆盖显式依赖。缺失记录、同轮竞争和未选候选的间接影响要通过重新模拟核实。

## 观察与作品

observe 返回指定人物已收到的片段、渠道和信念，按字段挑选。未发送的全知事件不会回落到角色视角。beliefs 处理较晚送达的更正，同时矛盾则暂时未知。消息内容由场景定义者预先授权。Run、received、解释路径和作品检查属于内部数据，不能直接交给人物。离线图谱包含全量样例，视角切换不承担安全隔离。

readWork 用发布顺序和当前阅读位置核验来源事件、段落版本、引文和兑现窗口。null 表示预留的证据尚未出现。改变正文版本或删除已关联的段落触发复核。锚点检查不能判定任意文本的语义。作品引用的事件 ID 必须在该分支内稳定。完整版本存储和语义复核留待后续。

## 验收

执行 `npm run verify` 后再运行 `npm run demo`。港口样例每天两个时刻，0 为初始条件。比较还船、消息延迟和离开灯塔。剧团样例对照替补误信停演的后果，独立的戏服争用保持原结果。两组使用相同内核，无需 DSH 连接或模型凭据。
