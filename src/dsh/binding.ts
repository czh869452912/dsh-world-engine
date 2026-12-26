import { profileGuide, relationGuide } from '../project/dossier.js'
import { scriptGuide } from './authoring.js'
import { join } from 'node:path'
import { homedir } from 'node:os'
import type { Library } from '../project/store.js'
export const database = () =>
  process.env.DSH_WORLD_DB ||
  join(process.env.DSH_HOME || join(homedir(), '.dsh'), 'world-engine', 'library.db')
export const newStory =
  '可以直接从当前对话开始新故事，无需作者先建世界。作者要求创作或构建设定时，用 world_edit({title,changes}) 保存首稿，title 取书名或简短暂名，未指定写正文时先整理人物、地点、线索等设定。' +
  profileGuide +
  ' 自然规律和禁忌用 lore，未解线索用 thread。明确关系用 relation.put 录入，设定保持 T0，勿虚构事件。首场 at 从 1 开始。' +
  relationGuide +
  scriptGuide +
  '影视剧本交付 screenplay，分镜交付 storyboard，首步设 work.delivery。同一 draft 一次 world_submit 送审。仅讨论时不建稿。续写已有作品时，请作者用「选择世界」打开原书。'
export function binding(db: Library, session?: string) {
  if (!session) throw Error('世界工具必须由绑定的会话调用')
  const book = db.bound(session)
  if (!book) throw Error(newStory)
  return book
}
