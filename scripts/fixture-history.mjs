// A shared, deliberately asymmetric example. Nothing private goes into the POV brief.
export const people = [
  { kind: 'character', id: 'zhou', name: '周叔' },
  { kind: 'character', id: 'lan', name: '林岚' },
  { kind: 'location', id: 'gate', name: '渡口寄存处' },
  { kind: 'object', id: 'letter', name: '替信' },
  { kind: 'thread', id: 'list', name: '名单' }
]
export const preparation = {
  op: 'beat.put',
  id: 'prepare',
  title: '铃声',
  threads: ['list'],
  place: 'location:gate',
  intent: '把名单藏到船开',
  choice: '换入白纸',
  stakes: '线尾留下破绽',
  attempt: { id: 'prep', at: 7, actor: 'zhou', sets: { '持有/letter': 'zhou', '持有/original': 'zhou' } },
  history: {
    format: 1,
    kind: 'scene',
    act: 'letter',
    order: 1,
    heading: '夜 · 渡口寄存处里间',
    present: ['zhou'],
    start: '周叔坐在柜内，剪刀放在手边。',
    silent: true,
    steps: [
      {
        id: 'paper',
        kind: 'action',
        actor: 'zhou',
        text: '周叔把名单原信放在抽屉右侧。将白纸三折，装入另一个信封。',
        facets: [{ id: 'inside', scope: 'narrator', text: '白纸三折，装进白信封。' }]
      },
      { id: 'bell', kind: 'sound', text: '叫号铃响。' },
      {
        id: 'scissors',
        kind: 'action',
        actor: 'zhou',
        text: '周叔放下剪刀。',
        facets: [
          { id: 'remember', viewer: 'zhou', via: 'sight', text: '剪刀刚碰到线尾，铃响了。我放下剪刀。' }
        ]
      }
    ],
    end: '替信搁在取件口下，蓝线长出两指。抽屉半开。'
  }
}
export const handover = {
  op: 'beat.put',
  id: 'hand',
  title: '取信',
  threads: ['正文', 'list'],
  place: 'location:gate',
  intent: '隐瞒名单',
  choice: '周叔松开原信，递出替信。',
  stakes: '林岚能否察觉线尾有异？',
  cast: [{ ref: 'character:lan', role: '取件人' }],
  attempt: {
    id: 'handover',
    at: 8,
    actor: 'zhou',
    needs: { '持有/letter': 'zhou' },
    sets: { '持有/letter': 'lan' },
    messages: [
      { to: 'lan', via: '回想', memory: { note: '我爹总把线头剪齐。' } },
      { to: 'lan', via: '猜测', memory: { note: '暂且相信是爹的信。' } },
      { to: 'zhou', via: '柜内', memory: { note: '名单还在抽屉里。' } }
    ]
  },
  history: {
    format: 1,
    kind: 'scene',
    act: 'letter',
    order: 2,
    heading: '夜 · 取件窗',
    present: ['lan', 'zhou'],
    start: '磨砂玻璃隔开两人。林岚右手攥着铜牌，周叔右膝抵着半开的抽屉。',
    silent: false,
    steps: [
      { id: 'tag', kind: 'action', actor: 'lan', text: '林岚把铜牌推进木槽，铜牌越过内沿落在柜台里侧。' },
      { id: 'ask', kind: 'dialogue', actor: 'lan', text: '十七号。我爹留下的。' },
      {
        id: 'drawer',
        kind: 'action',
        actor: 'zhou',
        text: '周叔右手松开原信，膝盖顶回抽屉。木头磕响。',
        facets: [
          { id: 'knock', viewer: 'lan', via: 'hearing', text: '窗里咚的一声。' },
          { id: 'knee', scope: 'narrator', text: '周叔用膝盖顶回抽屉。' }
        ]
      },
      {
        id: 'thread',
        kind: 'action',
        actor: 'zhou',
        text: '周叔左手推出替信，蓝线勾住木槽右沿缺口。',
        facets: [
          { id: 'blue', viewer: 'lan', via: 'sight', text: '白信封停在木槽中央，蓝线尾挂住了右沿的缺口。' }
        ]
      },
      { id: 'question', kind: 'dialogue', actor: 'lan', text: '没人拆过吧？' },
      {
        id: 'reply',
        kind: 'dialogue',
        actor: 'zhou',
        text: '送来就这样。',
        facets: [{ id: 'words', viewer: 'lan', via: 'hearing', text: '送来就这样。', verbatim: true }]
      },
      {
        id: 'receive',
        kind: 'action',
        actor: 'lan',
        text: '林岚左手压信，右手食指托起线尾。结还系着。周叔松手，她把信收进衣袋。',
        outcome: 'success',
        changes: [{ key: '持有/letter', from: 'zhou', to: 'lan' }],
        facts: [{ key: '持有/original', equals: 'zhou' }],
        facets: [
          {
            id: 'pocket',
            viewer: 'lan',
            via: 'touch',
            text: '我把线尾挑过缺口，结还系着。手一松，我把信收进衣袋。'
          }
        ]
      }
    ],
    end: '林岚带替信离开，原信仍在关上的抽屉里。'
  }
}
export const historyOps = [
  ...people.map((item) => ({ op: 'entity.put', item })),
  ...['letter', 'original'].map((id) => ({ op: 'domain.set', key: '持有/' + id, values: ['zhou', 'lan'] })),
  preparation,
  handover,
  { op: 'advance', to: 8 }
]
export const novelPlan = {
  op: 'work.plan',
  unit: 'window',
  beats: ['hand'],
  pov: 'lan',
  at: 8,
  picks: [
    { beat: 'hand', step: 'drawer', facet: 'knock' },
    { beat: 'hand', step: 'thread', facet: 'blue' },
    { beat: 'hand', step: 'reply', facet: 'words' },
    { beat: 'hand', step: 'receive', facet: 'pocket' }
  ],
  reports: [{ source: 'event:handover', index: 0 }],
  goal: '写出我一瞬间的迟疑。',
  stop: '收到信离开。'
}
export const inkPlan = {
  op: 'work.plan',
  unit: 'opening',
  work: 'ink',
  beats: ['prepare', 'hand'],
  view: 'narrator',
  at: 8,
  picks: [
    { beat: 'prepare', step: 'paper', facet: 'inside' },
    { beat: 'hand', step: 'drawer', facet: 'knee' }
  ],
  goal: '让读者先看到白纸。',
  stop: '木头碰响。'
}
export const planning = [
  novelPlan,
  { op: 'work.profile', work: 'ink', title: '渡口连环画', module: 'comic' },
  inkPlan
]
export const novelWrite = {
  op: 'work.write',
  unit: 'window',
  paragraphs: ['窗里咚的一声。蓝线挂在缺口上。', '“送来就这样。”', '我挑开线尾，把信收进衣袋。'],
  uses: [
    { pick: 0, row: 1, quote: '咚的一声' },
    { pick: 1, row: 1, quote: '蓝线' },
    { pick: 2, row: 2, quote: '送来就这样。' },
    { pick: 3, row: 3, quote: '把信收进衣袋' }
  ]
}
export const inkWrite = {
  op: 'work.write',
  work: 'ink',
  unit: 'opening',
  output: [{ image: '白纸折成三折，塞进信封。' }, { image: '周叔用膝盖关上抽屉。' }],
  uses: [
    { pick: 0, row: 1, quote: '白纸' },
    { pick: 1, row: 2, quote: '膝盖' }
  ]
}
export const historyWrites = [novelWrite, inkWrite]

// End-to-end author chat on an isolated local DSH provider.
export function letterFixture(read, base, userText, resume) {
  const asks = (phrase) => userText.some((text) => text.includes(phrase))
  if (!asks('演练渡口取信')) return
  if (asks('只调整周叔动机')) {
    const { attempt, ...beat } = handover
    return {
      steps: [
        ['world_read', {}],
        [
          'world_edit',
          {
            base,
            objective: '复核取信动机',
            changes: [
              {
                ...beat,
                history: {
                  ...beat.history,
                  steps: beat.history.steps.map((s) =>
                    s.id === 'drawer' ? { ...s, text: '周叔用右膝合上抽屉。木头咚地一响。' } : s
                  )
                },
                sources: ['event:' + attempt.id],
                intent: '拖到末班船离岸。'
              }
            ]
          }
        ]
      ],
      ok: read(1).status === 'blocked',
      message: '请在任务中核对两场原稿。'
    }
  }
  if (asks('演绎取信两版')) {
    return {
      steps: [
        ['world_read', {}],
        ['world_edit', { base, objective: '取信 · 小说与漫画', changes: planning }],
        ['world_read', { draft: read(1).draft, scene: { unit: 'window' } }],
        ['world_edit', { draft: read(1).draft, changes: historyWrites }],
        ['world_submit', { draft: read(3).draft }]
      ],
      ok:
        read(4).status === 'pending' &&
        JSON.stringify(read(2)).includes('咚的一声') &&
        !/白纸|名单|膝盖|抽屉/.test(JSON.stringify(read(2))),
      message: '取信的小说与漫画已送审。'
    }
  }
  if (asks('修订取信的木响')) {
    return {
      steps: [
        ['world_read', { draft: resume?.draft }],
        ['world_read', { draft: resume?.draft, script: true, beat: 'hand', step: 'drawer' }],
        [
          'world_edit',
          {
            draft: resume?.draft,
            changes: [
              {
                op: 'beat.step',
                id: 'hand',
                step: 'drawer',
                version: read(1).version,
                replace: { ...read(1).step, text: '周叔用右膝合上抽屉。木头咚地一响。' }
              }
            ]
          }
        ],
        ['world_submit', { draft: read(2).draft }]
      ],
      ok: read(0).feedback === '写清木响' && read(3).status === 'pending',
      message: '取信的第二稿已送审。'
    }
  }
  return {
    steps: [
      ['world_read', {}],
      ['world_edit', { base, objective: '渡口取信', changes: historyOps }],
      ['world_submit', { draft: read(1).draft }]
    ],
    ok: read(1).requireScene === true && read(2).status === 'pending',
    message: '取信的初稿已送审。'
  }
}
