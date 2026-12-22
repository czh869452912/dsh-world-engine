import { z } from 'zod'
import { block, covers, heading, shotPlan, speaker } from '../project/model.js'
import { filmMarkdown } from '../project/film.js'
import type { Blocks, WorkModule } from '../services/outputs.js'
import { storyboard } from './works.js'

const text = block.shape.text
const action = z.object({ action: text, covers: covers.optional() }).strict()
const dialogue = speaker.extend({ line: text, covers: covers.optional() })
const sound = z.object({ sound: text, covers: covers.optional() }).strict()
const script = heading.extend({
  place: text,
  lines: z
    .array(z.union([action, dialogue, sound]))
    .min(1)
    .max(98),
  end: text
})

export const screenplay: WorkModule = {
  id: 'screenplay',
  version: '1',
  help: 'output={scene:"S01",setting:"内景"|"外景"|"内外景",place,time,cast:[出场名],silent:boolean,lines:[{action}|{speaker,line,cue?}|{sound}],end}。按表演顺序混排，每条可加 covers:[对应 spec.cues 的下标，从 0 起]。end 是收尾画面或切点。',
  prepare: () =>
    '写成可排练的一场戏。场头交代时空、出场名。用可见的动作、停顿、目光和道具写出触发、选择和后果。台词逐句标说话人，必要时写表演提示。无对白写 silent:true，仍写动作和必要音效。写清末态供接戏。不要把心理概括当动作。',
  output: script.transform(
    ({ place, lines, end, ...meta }): Blocks => [
      { text: place, part: { type: 'heading', ...meta } },
      ...lines.map((row): Blocks[number] => {
        const { covers } = row
        if ('action' in row) return { text: row.action, part: { type: 'action' }, covers }
        if ('sound' in row) return { text: row.sound, part: { type: 'sound' }, covers }
        return { text: row.line, part: { type: 'dialogue', speaker: row.speaker, cue: row.cue }, covers }
      }),
      { text: end, part: { type: 'end' } }
    ]
  ),
  export: filmMarkdown
}
const shot = shotPlan.extend({
  shot: text,
  seconds: block.shape.seconds.unwrap(),
  sound: block.shape.caption.unwrap(),
  covers: covers.optional()
})
const shots = z
  .array(shot)
  .min(1)
  .max(100)
  .transform(
    (rows): Blocks =>
      rows.map(({ shot: text, seconds, sound: caption, covers, ...plan }) => ({
        text,
        seconds,
        caption,
        covers,
        shot: plan
      }))
  )
export const shootingBoard: WorkModule = {
  id: 'storyboard',
  version: '2',
  help: 'output=[{id:"S01-010",framing:景别,camera:机位与运动,blocking:构图与调度,shot:镜内可见动作,seconds:秒数,sound:声音或静音,cut:末态与切点,dialogue?:[{speaker,line,cue?}],poses?:[{frame:镜内帧号从0起,pose}],covers?:[spec.cues 下标从0起]}]，镜号全作唯一。',
  prepare: () =>
    '逐镜交代空间、视线、起止姿态和道具接续，标明对白与同步声。合计秒数，按 spec.fps 对齐整帧，镜内帧号不含结束帧。需关键姿势时给每镜起势和动作变化帧。检查与前后镜的轴线、动作和声音是否接得上。',
  // Preserve old, short-form requests as readable drafts. A delivery check
  // distinguishes them from structured shots before submission or export.
  output: z.union([shots, storyboard.output]),
  export: filmMarkdown
}
