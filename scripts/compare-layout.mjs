// Offline, synthetic inputs only. Optionally pass a local path to
// elk.bundled.js. The application never imports the benchmark dependency.
import { pathToFileURL } from 'node:url'
import { arrange } from '../src/client/network.js'
import { wireRoutes } from '../src/client/freeRoutes.js'
import { measure, sampleGraph } from './diagram-metrics.mjs'

const path = process.argv[2]
const elk = path ? new (await import(pathToFileURL(path).href)).default() : null
const compare = async (graph, engine) => {
  const { nodes, edges } = graph
  if (engine === 'free') {
    const field = arrange(nodes, edges, '')
    return { field, routes: wireRoutes(field, edges) }
  }
  const output = await elk.layout({
    id: 'g',
    layoutOptions: {
      'elk.algorithm': 'layered',
      'elk.direction': engine,
      'elk.edgeRouting': 'ORTHOGONAL',
      'elk.randomSeed': '1',
      'elk.spacing.nodeNode': '23',
      'elk.layered.spacing.nodeNodeBetweenLayers': '36',
      'elk.spacing.edgeEdge': '7',
      'elk.layered.spacing.edgeEdgeBetweenLayers': '7'
    },
    children: nodes.map(({ ref: id }) => ({ id, width: 96, height: 32 })),
    edges: edges.map(({ from, to }, i) => ({ id: 'e' + i, sources: [from], targets: [to] }))
  })
  const field = {
    w: Math.ceil(output.width),
    h: Math.ceil(output.height),
    nodes: new Map(output.children.map((n) => [n.id, { ref: n.id, x: n.x + 48, y: n.y + 16 }]))
  }
  const routes = new Map(
    output.edges.map((e) => {
      if (e.sections?.length !== 1) throw Error('Expected a single ELK section per simple edge')
      const section = e.sections[0]
      const points = [section.startPoint, ...(section.bendPoints ?? []), section.endPoint]
      const path = points.map(({ x, y }, i) => (i ? 'L' : 'M') + x + ' ' + y).join('')
      return [edges[Number(e.id.slice(1))].key, { path }]
    })
  )
  return { field, routes }
}

const report = []
for (const kind of ['tree', 'loop', 'hubs', 'islands', 'mixed']) {
  const graph = sampleGraph(kind === 'mixed' ? 99 : 35, kind)
  for (const engine of elk ? ['free', 'RIGHT', 'DOWN'] : ['free']) {
    const times = []
    let result
    for (let i = 0; i < 4; i++) {
      const start = performance.now()
      result = await compare(graph, engine)
      if (i) times.push(performance.now() - start)
    }
    const { field, routes } = result
    const { crossings, pierced, overlap } = measure(field, graph.edges, routes)
    report.push({
      kind,
      engine,
      n: graph.nodes.length,
      m: graph.edges.length,
      crossings,
      pierced,
      overlap,
      size: field.w + '×' + field.h,
      widthAtFit: Math.round(96 * Math.min(1000 / field.w, 560 / field.h)),
      medianMs: Math.round(times.sort((a, b) => a - b)[1])
    })
  }
}
console.table(report)
