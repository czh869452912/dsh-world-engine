import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'
const { name } = JSON.parse(await readFile('package.json', 'utf8'))
const { outputFiles } = await build({ entryPoints: ['src/atlas/view.ts'], bundle: true, write: false })
const html = await readFile('src/atlas/index.html', 'utf8')
await writeFile(
  'dist/atlas.html',
  html.replace('/*app*/', () => outputFiles[0].text)
)
await build({ entryPoints: ['src/studio/main.ts'], bundle: true, outfile: 'dist/studio.js' })
await writeFile('dist/studio.html', await readFile('src/studio/index.html'))
await build({
  entryPoints: ['src/client/main.jsx'],
  bundle: true,
  format: 'cjs',
  external: ['react'],
  outfile: 'dist/client.js',
  banner: {
    js: `window.__ModuleLoader__.load({id:${JSON.stringify(name)}, factory(require){const module={exports:{}};`
  },
  footer: { js: 'return module.exports;}});' }
})
