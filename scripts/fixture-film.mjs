// Fixed authored scene for the local host fixture and delivery regressions.
export const screenplay = {
  scene: 'S01',
  setting: '内景',
  place: '灯塔值班室',
  time: '黄昏',
  cast: ['沈澄'],
  silent: true,
  lines: [
    {
      action: '风从窗缝里挤进来。沈澄站在窗前，右手食指悬在灯闸上。'
    },
    {
      action: '雾开了一线。一面红旗升起来。',
      covers: [0]
    },
    {
      action: '她的食指往回一缩。低头时，腰间的塔钥匙磕上金属扣。',
      covers: [0]
    },
    {
      sound: '金属一响。'
    },
    {
      action: '沈澄左手一把攥住钥匙。响声断了。她抬起下巴，盯住灯闸。',
      covers: [1]
    },
    {
      action: '右食指按下，松开。灯闪一下。再按，再松。又闪一下。',
      covers: [2]
    },
    {
      action: '灯闸弹回原位。她张开右手，掌根悬在闸上。',
      covers: [2]
    },
    {
      action: '沈澄望向窗外，一掌压下。白光照亮她的侧脸。',
      covers: [3]
    },
    {
      action: '她没松手。',
      covers: [3]
    }
  ],
  end: '切黑。电流声断。'
}
export const shots = [
  {
    id: 'S01-010',
    seconds: 3,
    framing: '中景',
    camera: '室内背侧，固定',
    blocking: '前景窗框不遮旗。沈澄在左，灯闸在画面右下，远处旗杆在右上。她朝画右看。',
    shot: '沈澄的右食指悬在灯闸上。雾隙里升起一面红旗。指尖往回一缩，她低头。',
    sound: '窗缝里一股风声，贯穿全场。旗出现时不加提示音。',
    cut: '顺低头的动作切向腰间。',
    poses: [
      {
        frame: 0,
        pose: '右指悬停'
      },
      {
        frame: 36,
        pose: '红旗露出'
      },
      {
        frame: 54,
        pose: '指尖后撤'
      },
      {
        frame: 66,
        pose: '低头'
      }
    ],
    covers: [0]
  },
  {
    id: 'S01-020',
    seconds: 2.5,
    framing: '近景',
    camera: '同侧，腰间至下颌',
    blocking: '左腰钥匙在画左下。右前臂仍伸向画右。保持窗光方向，机位留在人物与灯闸连线的室内侧。',
    shot: '她一缩身，塔钥匙碰上腰扣。左手一把攥住钥匙，金属声断了。她抬起下巴。',
    sound: 'F090 钥匙磕响一次。F100 左掌闷住余响，风声仍在。',
    cut: '左手留在腰间。抬头看回灯闸，接右手。',
    poses: [
      {
        frame: 0,
        pose: '承上，身体微缩'
      },
      {
        frame: 18,
        pose: '钥匙撞扣'
      },
      {
        frame: 28,
        pose: '左手攥住'
      },
      {
        frame: 48,
        pose: '抬下巴'
      }
    ],
    covers: [1]
  },
  {
    id: 'S01-030',
    seconds: 3.5,
    framing: '特写',
    camera: '同侧，固定在灯闸',
    blocking: '右手从画左伸向右侧的弹簧灯闸。明确闸帽原位、压到底、回弹三个位置。左手不入画。',
    shot: '右食指按下、松开。再按、再松。闸帽弹回原位。她张开手，掌根移到闸帽上方。',
    sound: 'F144、F168 各一声合闸，F156、F180 各一声回弹。两次短促的电流嗡声。',
    cut: '掌根尚未压下，接下一镜同手位。',
    poses: [
      {
        frame: 0,
        pose: '指尖对准'
      },
      {
        frame: 12,
        pose: '短按一'
      },
      {
        frame: 24,
        pose: '松开'
      },
      {
        frame: 36,
        pose: '短按二'
      },
      {
        frame: 48,
        pose: '松开'
      },
      {
        frame: 72,
        pose: '张掌移近'
      }
    ],
    covers: [2]
  },
  {
    id: 'S01-040',
    seconds: 3,
    framing: '中近景',
    camera: '同侧，固定侧脸与手',
    blocking: '沈澄侧脸在画左。右掌和灯闸在右下同框，灯光从右侧打回脸上。左手仍攥钥匙。',
    shot: '她抬眼望向窗外。右掌把灯闸压到底。白光落在脸上。她不眨眼，手没有松开。切黑。',
    sound: 'F228 合闸，嗡声持续到画断。F288 声画同断。听不到回弹。',
    cut: 'F288 切黑。黑场时长另计，不画松手。',
    poses: [
      {
        frame: 0,
        pose: '接掌根悬停'
      },
      {
        frame: 8,
        pose: '抬眼'
      },
      {
        frame: 12,
        pose: '长按开始'
      },
      {
        frame: 71,
        pose: '仍在按住'
      }
    ],
    covers: [3]
  }
]

const brief = {
  op: 'work.plan',
  unit: 'signal',
  beats: ['flag'],
  pov: 'shen',
  at: 4,
  reports: [{ source: 'event:check', index: 0 }],
  show: ['黄昏，沈澄站在灯塔值班室的窗前。右手在灯闸上，左手能摸到塔钥匙。'],
  goal: '用可见的停顿和两短一长的灯号表现她做出的选择。',
  stop: '第三次按下灯闸，手不松开就切黑。'
}
const spec = {
  speech: 'silent',
  cues: ['红旗升起，沈澄缩手', '左手攥住塔钥匙', '右手两次短按并回弹', '第三下长按不松手']
}
export const filmPlan = [
  { op: 'work.profile', work: 'play', title: '旗讯', module: 'screenplay' },
  { ...brief, work: 'play', spec },
  { op: 'work.profile', work: 'board', title: '旗讯分镜', module: 'storyboard' },
  { ...brief, work: 'board', spec: { ...spec, seconds: 12, fps: 24, keyPoses: true } }
]
export const filmChecks = [
  { kind: 'work.delivery', work: 'play', module: 'screenplay', count: 1, speech: 'silent' },
  {
    kind: 'work.delivery',
    work: 'board',
    module: 'storyboard',
    count: 1,
    seconds: 12,
    fps: 24,
    keyPoses: true,
    speech: 'silent'
  }
]
export const filmWrites = [
  { op: 'work.write', work: 'play', unit: 'signal', output: screenplay, disclosed: [0] },
  { op: 'work.write', work: 'board', unit: 'signal', output: shots, disclosed: [0] }
]
export function filmFixture(read, base) {
  const steps = [
    ['world_read', {}],
    [
      'world_edit',
      {
        base,
        line: read(0).line,
        objective: '旗讯 · 无对白剧本与 12 秒分镜',
        checks: filmChecks,
        changes: filmPlan
      }
    ],
    ['world_read', { draft: read(1).draft, scene: { work: 'play', unit: 'signal' } }],
    ['world_read', { draft: read(1).draft, scene: { work: 'board', unit: 'signal' } }],
    ['world_edit', { draft: read(1).draft, changes: filmWrites }],
    ['world_submit', { draft: read(4).draft }]
  ]
  const visible = JSON.stringify([read(2), read(3)])
  const ok =
    read(1).status === 'blocked' &&
    read(2).scene?.pov === '沈澄' &&
    read(3).scene?.spec?.seconds === 12 &&
    !/陆七|罗岚|关印|failed/.test(visible) &&
    read(4).production?.remaining === 0 &&
    read(5).status === 'pending'
  return { steps, ok }
}

// Replay a real, sent native quote. No defaults for the scene or version:
// stale or missing quote metadata must fail this smoke flow.
export function shotFixture(read, ref) {
  if (!ref || ref.shot !== 'S01-030' || ref.scene?.work !== 'board') return { steps: [], ok: false }
  const { line, base, scene, shot } = ref
  const take = read(1).blocks?.[0]
  const steps = [
    ['world_read', { line, scene, base }],
    ['world_read', { line, scene, base, manuscript: true, shot }],
    [
      'world_edit',
      {
        base,
        line,
        objective: '只改第三镜的机位',
        checks: [{ ...filmChecks[1], units: [scene.unit] }],
        changes: [
          {
            op: 'work.write',
            ...scene,
            replaceShot: shot,
            output: [{ ...take, camera: '同侧低机位，贴着台面仰拍灯闸，固定不动。' }]
          }
        ]
      }
    ],
    ['world_submit', { draft: read(2).draft }]
  ]
  return {
    steps,
    ok:
      read(0).scene?.pov === '沈澄' &&
      take?.id === shot &&
      read(2).status === 'validated' &&
      read(2).production?.works?.[0]?.seconds === 12 &&
      read(3).status === 'pending'
  }
}
