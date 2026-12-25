// Fixed local DSH responses verify the actual prompt, tool argument shape and round trip.
export function productionFixture(read, base, messages) {
  const character = (id, name, role) => ({
    op: 'entity.put',
    item: { kind: 'character', id, name, profile: { 性别: '待定', 身份: role } }
  })
  const changes = [
    character('lu', '陆七', '学徒'),
    character('lan', '罗岚', '签放员'),
    character('shen', '沈澄', '守塔人'),
    {
      op: 'entity.put',
      item: { kind: 'object', id: 'seal', name: '关印', profile: { 类别: '印章', 用途: '签放' } }
    },
    {
      op: 'entity.put',
      item: {
        kind: 'thread',
        id: 'permit',
        name: '拦船',
        profile: { 核心问题: '陆七能拦下妹妹吗？', 阶段: '签放前' }
      }
    },
    { op: 'domain.set', key: '持有/seal', values: ['lan', 'lu'] },
    { op: 'event.put', item: { id: 'store', at: 1, sets: { '持有/seal': 'lan' } } },
    {
      op: 'beat.put',
      id: 'take',
      title: '暗中取印',
      history: {
        format: 1, kind: 'scene', act: 'permit', heading: '内景 · 签放室 · 傍晚',
        present: ['lu'], start: '匣盖虚掩。', silent: true,
        steps: [
          {id:'open', kind:'action', actor:'lu', text:'陆七用袖子托住匣盖。'},
          {id:'lift', kind:'action', actor:'lu', text:'他抓起关印，塞进口袋。', links:[{ref:'object:seal',role:'取走'}],
            changes:[{key:'持有/seal',from:'lan',to:'lu'}]}
        ],
        end: '匣子空了，关印在陆七口袋里。'
      },
      threads: ['permit'],
      intent: '赶在妹妹作证前拦下她。',
      choice: '趁师父离开，陆七从匣中取走关印。',
      stakes: '师父会因此丢掉差事吗？',
      cast: [{ ref: 'object:seal', role: '争夺物' }],
      attempt: { id: 'lift', at: 2, actor: 'lu', needs: { '持有/seal': 'lan' }, sets: { '持有/seal': 'lu' } }
    },
    {
      op: 'beat.put',
      id: 'flag',
      title: '旗讯',
      threads: ['正文'],
      intent: '签放末班船。',
      choice: '罗岚开匣验印。',
      stakes: '沈澄会不会擅改灯号？',
      attempt: {
        id: 'check',
        at: 3,
        actor: 'lan',
        needs: { '持有/seal': 'lan' },
        onFailure: { messages: [{ to: 'shen', via: '雾隙', delay: 1, memory: { note: '红旗升起。' } }] }
      },
      scene: {
        at: 4,
        pov: 'shen',
        reports: [{ source: 'event:check', index: 0 }],
        show: ['她摸到腰间的塔钥匙。'],
        goal: '让读者察觉冒险。',
        stop: '第三次按下灯闸。'
      }
    },
    {
      op: 'work.profile',
      style: { guide: '白描，短句。', voices: [{ actor: 'shen', voice: '只数灯号。' }] }
    },
    { op: 'work.profile', work: 'ink', title: '渡口连环画', module: 'comic' },
    {
      op: 'work.plan',
      work: 'ink',
      unit: 'panel',
      beats: ['flag'],
      pov: 'shen',
      at: 4,
      show: ['雾开，塔上能看清红旗。'],
      goal: '明确空间。',
      stop: '雾合拢。'
    },
    { op: 'advance', to: 4 }
  ]
  const steps = [
    ['world_read', {}],
    ['world_edit', { base, objective: '雾中红旗', changes }],
    ['world_read', { scene: { unit: 'flag' }, draft: read(1).draft }],
    [
      'world_edit',
      {
        draft: read(1).draft,
        changes: [
          { op: 'work.write', unit: 'flag', paragraphs: ['雾开了一线。红旗。', '第三下，她按住了。'] },
          {
            op: 'work.write',
            work: 'ink',
            unit: 'panel',
            output: [{ image: '红旗从雾里露出来。' }, { image: '雾重新合拢。' }]
          }
        ]
      }
    ],
    ['world_submit', { draft: read(3).draft }]
  ]
  const visible = JSON.stringify(read(2))
  const ok =
    JSON.stringify(messages).includes('用 beat.put 写明暗线剧本') &&
    read(1).evolution?.changedThreads === 1 &&
    visible.includes('红旗升起') &&
    visible.includes('只数灯号') &&
    !/陆七|罗岚|关印|failed/.test(visible) &&
    read(3).writing?.scenes === 1 &&
    read(4).status === 'pending'
  return { steps, ok }
}
