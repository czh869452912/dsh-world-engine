import { z } from 'zod'
import type { Context } from '@deepseek-ai/cordis'
import { defineTool } from '@deepseek-ai/dsh-tools'
import type { Library } from '../project/store.js'
import { id } from '../project/model.js'
import { digest } from '../project/digest.js'
import { writingBrief } from '../project/works.js'
import { candidate, editTask } from '../application/tasks.js'

const binding = z
  .object({
    session: id,
    request: id,
    work: id.default('main'),
    unit: id,
    draft: z.object({ task: id, step: z.number().int().positive() }).strict().optional()
  })
  .strict()
export type WriterBinding = z.input<typeof binding>
const output = {
  schema: { type: 'string' as const },
  render: (_: unknown, value: string) => [{ type: 'text' as const, text: value }]
}
const unavailable = () => Error('写稿材料不可用，请作者核对绑定、版本与本场编排。')

/** Trusted fixed-book configuration for a clean, separate DSH context.
 * The host must not install author tools or pass earlier author messages to it. */
export function registerWriter(ctx: Context, db: Library, book: string, config: WriterBinding) {
  const pin = binding.parse(config)
  const task = pin.draft?.task ?? 'writer-' + digest([book, pin])
  function source(session?: string) {
    if (session !== pin.session || db.bound(pin.session)) throw unavailable()
    const head = db.head(book)
    if (!head || head.request !== pin.request) throw unavailable()
    const row = pin.draft && db.task(book, task)
    if (pin.draft && (!row || row.base !== head.base + 1 || row.proposal || row.step !== pin.draft.step))
      throw unavailable()
    const view = pin.draft ? candidate(db, book, task, pin.draft.step) : head
    return { base: head.base + 1, brief: writingBrief(view, db.registry, pin.work, pin.unit) }
  }
  ctx.tools.register(
    defineTool({
      name: 'world_read',
      description: '仅获取本场允许使用的材料、文风和输出格式。',
      parameters: {},
      output,
      async execute(args, exec) {
        if (Object.keys(args).length) throw unavailable()
        try {
          return JSON.stringify(source(exec.agent?.session.id).brief)
        } catch {
          throw unavailable()
        }
      }
    })
  )
  ctx.tools.register(
    defineTool({
      name: 'world_edit',
      description:
        '只保存本场作品草稿。小说给 paragraphs 段落数组，其他作品按简报给 output。保存后等作者审阅。',
      parameters: { paragraphs: { type: 'array', items: { type: 'string' } }, output: { type: 'json' } },
      output,
      async execute(args, exec) {
        if (Object.keys(args).some((k) => k !== 'paragraphs' && k !== 'output')) throw unavailable()
        try {
          const { base } = source(exec.agent?.session.id)
          editTask(
            db,
            book,
            {
              base,
              task,
              step: pin.draft?.step ?? 0,
              ...(!pin.draft && { objective: '作品草稿' }),
              operations: [
                {
                  op: 'work.write',
                  unit: pin.unit,
                  work: pin.work,
                  paragraphs: args.paragraphs,
                  output: args.output
                }
              ]
            },
            true
          )
          return JSON.stringify({ saved: true })
        } catch {
          throw Error('未保存。请核对本场格式或请作者重新确认任务。')
        }
      }
    })
  )
}
