import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'
import { instrumentPalette } from '../src/client/instrument.js'
import { wirePalette, overviewStyle } from '../src/client/networkStyle.js'
import { dialStyle } from '../src/client/fieldStyle.js'
import { lineBackdrop, lineMotion, rulerStyle } from '../src/client/lineStyle.js'
const { name } = JSON.parse(await readFile('package.json', 'utf8'))
const { outputFiles } = await build({ entryPoints: ['src/atlas/view.ts'], bundle: true, write: false })
const html = await readFile('src/atlas/index.html', 'utf8')
await writeFile(
  'dist/atlas.html',
  html.replace('/*app*/', () => outputFiles[0].text)
)
await build({ entryPoints: ['src/studio/main.ts'], bundle: true, outfile: 'dist/studio.js' })
await writeFile('dist/studio.html', await readFile('src/studio/index.html'))
// Go's loopback WebView has neither an npm resolver nor a network. Ship
// exactly the three local resources per canvas served by the transport.
await build({
  entryPoints: ['go-desk/desk.js'],
  bundle: true,
  format: 'iife',
  target: 'es2022',
  outfile: 'dist/go-desk/desk.js'
})
await writeFile('dist/go-desk/desk.css', instrumentPalette + (await readFile('go-desk/desk.css', 'utf8')))
await build({
  entryPoints: ['go-atlas/atlas.js'],
  bundle: true,
  format: 'iife',
  target: 'es2022',
  outfile: 'dist/go-atlas/atlas.js'
})
const atlasPage = await readFile('go-atlas/index.html', 'utf8')
const atlasStyle =
  instrumentPalette +
  wirePalette +
  overviewStyle +
  dialStyle +
  lineMotion +
  rulerStyle +
  '#stage[data-view="lines"]{background:' +
  lineBackdrop +
  '}' +
  (await readFile('go-atlas/atlas.css', 'utf8'))
await writeFile('dist/go-atlas/index.html', atlasPage)
await writeFile('dist/go-atlas/atlas.css', atlasStyle)
// Go permits just one live WebView. Keep its exact atlas controls in the
// desk document so the user can return without creating a second lease.
const content = atlasPage.match(/<body[^>]*>([\s\S]+)<\/body>/)?.[1]
if (!content) throw Error('Missing Go atlas template')
const deskPage = (await readFile('go-desk/index.html', 'utf8'))
  .replace('<!-- atlas -->', () => content)
  .replace('/* atlas */', () => atlasStyle)
await writeFile('dist/go-desk/index.html', deskPage)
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
