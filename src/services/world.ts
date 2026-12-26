export * from './context.js'
import { Registry, type Domain } from './registry.js'
import { builtin } from '../plugins/index.js'
export * from './registry.js'
export type { WorkModule, VisibleScene, Blocks } from './outputs.js'
export { builtin }
export type { Project } from '../project/model.js'
export type { View } from '../knowledge/graph.js'
export function selectDomains(disabled: readonly string[] = []) {
  for (const id of disabled) if (!builtin.some((d) => d.id === id)) throw Error('Unknown world plugin ' + id)
  return builtin.filter((d) => !disabled.includes(d.id))
}
import { Context, Service } from '@deepseek-ai/cordis'
import { Library } from '../project/store.js'

declare module '@deepseek-ai/cordis' {
  interface Context {
    worldProject: WorldProject
  }
}

export class WorldProject extends Service {
  readonly db: Library
  constructor(ctx: Context, config: { file: string }) {
    super(ctx, 'worldProject')
    this.db = new Library(config.file, new Registry())
    ctx.effect(() => () => this.db.close(), 'world library')
  }
}

export function domainPlugin(domain: Domain) {
  return {
    name: 'world-' + domain.id,
    inject: ['worldProject'],
    apply(ctx: Context) {
      ctx.effect(() => ctx.worldProject.db.registry.register(domain), 'domain ' + domain.id)
    }
  }
}
export async function mountWorld(ctx: Context, file: string, domains: readonly Domain[] = builtin) {
  // Detect collisions before opening the database or mounting any Cordis effects.
  new Registry(domains)
  await ctx.plugin(WorldProject, { file })
  for (const d of domains) await ctx.plugin(domainPlugin(d))
}

export async function openWorld(file: string, domains: readonly Domain[] = builtin) {
  const ctx = new Context()
  try {
    await mountWorld(ctx, file, domains)
    return { ctx, db: ctx.worldProject.db, close: () => ctx.fiber.dispose() }
  } catch (error) {
    await ctx.fiber.dispose()
    throw error
  }
}
