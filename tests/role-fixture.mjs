import { blank } from '../dist/project/model.js'

export const via = '柜台传话'
export const letter = (to, delay = 1) => ({
  to,
  via,
  delay,
  believes: { 票: '有' },
  memory: { note: '请拦一下取信的人。' }
})
export const offer = (actor) => ({
  id: 'rule-' + actor,
  actor,
  needs: { 票: '有' },
  sets: { 窗口: '留件' },
  fragment: { track: 'hidden', title: '密令', detail: '不公开的动机' },
  offer: { via, label: '请柜台留件', aim: '核实取件人的身份' }
})
export function fixture(...people) {
  const p = blank('渡口')
  p.entities = [
    ...people.map((id, i) => ({ kind: 'character', id, name: '收信人' + i })),
    { kind: 'thread', id: 'hidden', name: '幕后交易' }
  ]
  p.domains = { 窗口: ['开', '留件', '转寄'], 票: ['有', '无'] }
  p.rules = people.map(offer)
  p.actions = [
    { id: 'initial', at: 0, sets: { 窗口: '开', 票: '有' } },
    {
      id: 'private-origin',
      at: 1,
      fragment: { title: '隐秘', detail: '私密事件原文', track: 'hidden' },
      messages: people.map((id) => letter(id))
    },
    {
      id: 'pick',
      at: 3,
      actor: 'lan',
      needs: { 窗口: '开' },
      fragment: { title: '取件', detail: '取件', track: '正文' }
    }
  ]
  return p
}
