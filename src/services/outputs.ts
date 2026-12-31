import type { z } from 'zod'
import type { blocks, style, SceneSpec } from '../project/model.js'
import type { unitSources } from '../project/script.js'

export type Blocks = z.infer<typeof blocks>
/** A copy of the approved writing material. No internal IDs, action, graph or project. */
export interface VisibleScene {
  at: number
  tellingAt?: number
  pov?: string
  view?: 'external' | 'narrator' | 'global'
  entry?: string
  visible: string[]
  // Zero-based position in visible, never a source, viewer or global step ID.
  perceptions?: {
    index: number
    at: number
    via?: string
    verbatim?: true
    spokenBy?: 'pov' | 'other'
    pace?: 'linger' | 'brief'
    transition?: 'continue' | 'cut' | 'return'
  }[]
  // Positions in visible supplied as author guidance, never evidence.
  prompts?: number[]
  reports: ReturnType<typeof unitSources>['reports']
  goal: string
  stop: string
  direction?: string
  spec?: SceneSpec
  style?: Omit<z.infer<typeof style>, 'voices'> & { voice?: string }
}

/** Trusted, synchronous adapters. Persist portable blocks so removing the adapter
 * never prevents replay, rendering the saved text or reviewing earlier versions. */
export interface WorkModule {
  id: string
  version: string
  /** Narrative text adapters can also write the primary manuscript. */
  prose?: boolean
  help: string
  prepare(scene: Readonly<VisibleScene>): string
  output: z.ZodType<Blocks, z.ZodTypeDef, unknown>
  review?(scene: Readonly<VisibleScene>, content: Readonly<Blocks>): string[]
  export(content: Readonly<Blocks>): string
}
