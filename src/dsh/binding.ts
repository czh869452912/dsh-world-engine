import { join } from 'node:path'
import { homedir } from 'node:os'
import type { Library } from '../project/store.js'
export const database = () =>
  process.env.DSH_WORLD_DB ||
  join(process.env.DSH_HOME || join(homedir(), '.dsh'), 'world-engine', 'library.db')
export const newStory =
  '可以直接从当前对话开始新故事，无需作者先建世界。作者要求创作或构建设定时，用 world_edit({title,changes}) 保存首稿，title 取书名或简短暂名，未指定写正文时先整理人物、地点、线索等设定，用 entity.put 的 item {kind:character/location/object/faction/thread/lore,id,name,summary}。自然规律和禁忌用 lore，未解线索用 thread。已明确的人物、势力关系用 relation.put 录入，设定保持 T0，勿虚构事件。首版设定优先少量关键条目，世界观无需定义程序化规则。首章用 chapter.append，at 从 1 开始。校验通过后按作者意愿 world_submit 送审。仅讨论时不建稿。续写已有作品时，请作者用「选择世界」打开原书。'
export function binding(db: Library, session?: string) {
  if (!session) throw Error('世界工具必须由绑定的会话调用')
  const book = db.bound(session)
  if (!book) throw Error(newStory)
  return book
}
