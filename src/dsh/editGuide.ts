import { affiliation, canAffiliate, isEntityKind } from '../project/dossier.js'
import { assetId, type Project } from '../project/model.js'
import type { Registry } from '../services/registry.js'
import { titleAliases } from './displayTitles.js'

// A graph row is a projection, never a complete replacement record. Only
// map an address when the operation actually takes that stable identifier.
const replacements = new Map([
  ['goal', 'goal.put'],
  ['rule', 'rule.put'],
  ['routine', 'routine.put'],
  ['profile', 'profile.put'],
  ['drive', 'drive.put'],
  ['deal', 'deal.put'],
  ['surety', 'surety.put'],
  ['practice', 'practice.put'],
  ['verification', 'verify.put'],
  ['journey', 'journey.put']
])
const derived = new Map([
  ['chapter', '章名来自段落的 chapter。先核对全章段落和引用。'],
  ['memory', '来自事件消息。核对来源行动的 messages。'],
  ['holding', '持有状态由初始登记和交接事件推演。'],
  ['fact', '来自模拟结果。核对来源行动和属性定义。'],
  ['occupation', '来自行动的时长和资源占用。'],
  ['opportunity', '机会来自事件和人物所知。'],
  ['attitude', '来自已收到的消息和记忆。'],
  ['gap', '来自人物认知与事实的差异。'],
  ['signal', '来自已送达消息及其回应。'],
  ['trust', '来自已收到的信任记录。'],
  ['dispatch', '转述是生成的行动。核对势力的转述规则。'],
  ['motive', '来自人物目标与故事线的关联。']
])

type Fields = Partial<Record<'title' | 'summary' | 'state' | 'at', string>>
const computed = (note: string) => ({ mode: 'derived', note })

// Called on the returned page only. It uses the selected version even when
// fields or pagination left the identity and version out of the displayed data.
export function editGuide(p: Project, registry: Registry, ref: string, state?: string) {
  const split = ref.indexOf(':')
  const type = ref.slice(0, split),
    id = ref.slice(split + 1)
  function hint(
    mode: 'patch' | 'replace',
    op: string,
    identity: Record<string, unknown>,
    fields: Fields,
    note?: string
  ) {
    if (!registry.domains.some((d) => Object.hasOwn(d.commands ?? {}, op)))
      return computed('本项目未启用对应操作。')
    return { mode, target: { op, ...identity }, fields, ...(note && { note }) }
  }
  if (isEntityKind(type)) {
    if (!p.entities?.some((e) => e.kind === type && e.id === id))
      return computed('尚无独立档案。先核对来源，确需建档时沿用原编号。')
    return hint(
      'patch',
      'entity.patch',
      { ref },
      { title: titleAliases('entity.patch')?.title, summary: 'summary' },
      p.stateBindings?.some((b) => b.ref === ref)
        ? '动态字段见 data.state。新变化写新事件，漏记才用 event.patch 的 sets 补当时行动。勿覆盖旧来源或 profile。'
        : undefined
    )
  }
  switch (type) {
    case 'relation': {
      const relation = p.relations?.find((r) => r.id === id)
      const note =
        relation && relation.membership === undefined && canAffiliate(relation)
          ? '未指定 membership。当前按关系名判断为' +
            (affiliation(relation) ? '隶属' : '一般联系') +
            '。改名可能改变判断，按依据核对 changes.membership。'
          : undefined
      return hint('patch', 'relation.patch', { id }, { title: titleAliases('relation.patch')?.title }, note)
    }
    case 'event':
    case 'action': {
      const action = p.actions.find((a) => a.id === id)
      if (!action) return computed('推演事件。核对来源规则或行动，不能用结果编号改写。')
      // A resolved time may differ from the scheduled start. Unsuccessful
      // outcomes suppress the fragment even if the action defines one.
      if (type === 'event') {
        if (state !== 'success') return computed('未成功事件的标题由系统生成。核对原定义 action:' + id)
        if (!action.fragment)
          return computed('显示编号。核对 action:' + id + '，新增片段须给完整 changes.fragment。')
        return hint('patch', 'event.patch', { event: id }, { title: 'title' })
      }
      return action.fragment
        ? hint('patch', 'event.patch', { event: id }, { title: 'title', at: 'at' })
        : hint(
            'patch',
            'event.patch',
            { event: id },
            { at: 'at' },
            '显示编号。新增片段须给完整 changes.fragment。'
          )
    }
    case 'beat': {
      const beat = p.beats?.find((b) => b.id === id)
      if (!beat) return computed('未找到该版本的剧本节点。')
      return hint(
        'patch',
        'beat.patch',
        { id, version: beat.version },
        { title: 'changes.title' },
        '修改步骤用 beat.step，同批沿用原 version。'
      )
    }
    case 'work':
      return hint('patch', 'work.profile', { work: id }, { title: 'title' })
    case 'claim':
      return hint(
        'patch',
        'claim.patch',
        { id },
        { state: 'changes.status', at: 'changes.at' },
        '标题是正文节选。核对全文后用 changes.text 改整条陈述。'
      )
    case 'domain':
      return hint('replace', 'domain.set', { key: id }, {}, '标题为属性键。给出全部 values。')
    case 'gate':
      return hint(
        'replace',
        'gate.put',
        { id },
        { title: 'title' },
        '保留完整 check。仅按作者明确要求改长期规则。'
      )
    case 'anchor':
      return hint('replace', 'anchor.put', { id }, { title: 'title' }, '保留原条件和强度，排除推演报告。')
    case 'promise':
      return hint('replace', 'promise.put', { id }, { title: 'question' }, '保留原句、证据、回收和期限。')
    case 'passage':
      return hint(
        'replace',
        'passage.write',
        { id },
        { title: 'chapter' },
        '标题为所在章名。需要完整 text，核对原文与引用。'
      )
    case 'asset': {
      const asset = p.assets.find((a, i) => assetId(a, i) === id)
      if (!asset?.mediaId) return computed('旧素材只有位置编号，须先核对素材版本。')
      return hint(
        'replace',
        'asset.put',
        { mediaId: asset.mediaId, revision: asset.revision ?? 1 },
        { title: titleAliases('asset.put')?.title },
        '仅用作者提供的素材，核对路径和关联。'
      )
    }
    default: {
      const op = replacements.get(type)
      if (op) return hint('replace', op, { id }, {}, '按完整定义替换。显示标题由编号或其他字段生成。')
      return computed(derived.get(type) ?? '没有登记可直接修改的来源。')
    }
  }
}
