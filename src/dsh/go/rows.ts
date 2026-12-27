import type { Blocks } from '../../services/outputs.js'
import type { WriteEdit } from './write.js'

export function order(edit: WriteEdit, from: number, to?: number) {
  const [block] = edit.rows.splice(from, 1)
  const [key] = edit.origins.splice(from, 1)
  if (to !== undefined) {
    edit.rows.splice(to, 0, block)
    edit.origins.splice(to, 0, key)
  }
}
export function addRow(edit: WriteEdit, block: Blocks[number], position = edit.rows.length) {
  if (edit.rows.length >= 100) throw Error('每场最多 100 项，请另开一场。')
  edit.rows.splice(position, 0, block)
  edit.origins.splice(position, 0, 0)
}
