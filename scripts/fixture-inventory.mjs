// The continuation book already has a special rule for the first compass.
// The extra link should fall on page two, then disappear after offloading.
export function inventoryFixture(read, base) {
  const gear = Array.from({ length: 20 }, (_, i) => 'object:object' + i)
  const lookup = {
    related: ['character:p1'],
    kind: 'object',
    direction: 'out',
    labels: ['携带'],
    fields: ['用途', '使用限制', '内容'],
    followKinds: ['lore']
  }
  const pack = { op: 'relation.batch', id: 'bag', from: 'character:p1', to: gear, label: '携带' }
  const steps = [
    ['world_read', { unlinked: true, kind: 'object', fields: [] }],
    [
      'world_edit',
      {
        base,
        changes: [
          ...gear
            .slice(16)
            .map((ref, i) => ({
              op: 'entity.put',
              item: {
                kind: 'object',
                id: ref.slice(7),
                name: '工具' + (i + 17),
                profile: { 类别: '航具', 用途: '观测', 使用限制: '仅涨潮可用' }
              }
            })),
          pack,
          { ...pack, id: 'rule', from: 'lore:lore1', label: '约束' }
        ]
      }
    ],
    ['world_read', { draft: read(1).draft, ...lookup }],
    ['world_read', { draft: read(1).draft, ...lookup, offset: read(2).nextOffset }],
    [
      'world_simulate',
      {
        draft: read(1).draft,
        until: 6,
        ...lookup,
        assumptions: [
          { op: 'event.put', item: { id: 'offload', at: 6, actor: 'p1' } },
          { ...pack, id: 'discard', event: 'offload', to: [gear[0]], ended: true }
        ]
      }
    ],
    ['world_read', { draft: read(1).draft, removals: gear }],
    ['world_read', { ...lookup }],
    ['world_read', { draft: read(1).draft, refs: ['character:p1'] }]
  ]
  const ok =
    read(0).total === 15 &&
    read(1).draft &&
    read(2).directTotal === 20 &&
    read(2).entities?.some((e) => e.ref === gear[19] && e.profile?.使用限制 === '仅涨潮可用') &&
    read(2).nextOffset === 40 &&
    read(2).followTotal === 21 &&
    read(3).nextOffset === null &&
    read(3).relations?.length === 1 &&
    read(3).relations[0].via === gear[19] &&
    read(4).projection?.directTotal === 19 &&
    read(4).projection?.followTotal === 19 &&
    read(4).projection?.hypothetical &&
    read(5).relations === 42 &&
    read(5).nextOffset === 16 &&
    read(6).total === 0 &&
    read(7).connections?.[0]?.counts?.object === 20
  return { steps, ok }
}
