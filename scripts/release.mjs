// Build from the committed tree so ignored drafts, databases and stale dist files cannot be packaged.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, renameSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const head = git('rev-parse', 'HEAD')
const scratch = mkdtempSync(join(tmpdir(), 'dsh-world-release-'))
const source = join(scratch, 'source')
const runtime = join(scratch, 'runtime')
const archive = join(scratch, 'source.tar')
console.log('Source', head, 'staging', scratch)
mkdirSync(source)
mkdirSync(runtime)
git('archive', '--format=tar', '--output', archive, head)
execFileSync('tar', ['-xf', archive, '-C', source])
const npm = (...args) =>
  execFileSync(process.execPath, [process.env.npm_execpath, ...args], {
    cwd: source,
    stdio: 'inherit',
    windowsHide: true
  })
npm('ci', '--no-fund')
npm('run', 'verify')

const manifest = join(source, 'package.json')
const pkg = JSON.parse(readFileSync(manifest, 'utf8'))
const { name, version } = pkg
const base = name.split('/').pop()
const output = resolve('.world/releases', version + '-' + head.slice(0, 8))
mkdirSync(output, { recursive: true })
const tarball = base + '-' + version + '.tgz'
const artwork = base + '-artwork-' + version + '.zip'
const atlas = base + '-atlas-' + version + '.html'
// Git installers must never need TypeScript or lifecycle hooks to load the bundle.
delete pkg.scripts
delete pkg.devDependencies
writeFileSync(manifest, JSON.stringify(pkg, null, 2) + '\n')
npm('pack', '--ignore-scripts', '--silent', '--pack-destination', output)
const packed = name.replace(/^@/, '').replace('/', '-') + '-' + version + '.tgz'
if (packed !== tarball) renameSync(join(output, packed), join(output, tarball))
execFileSync('tar', ['-xzf', join(output, tarball), '--strip-components=1', '-C', runtime])
for (const path of [
  pkg.main,
  pkg.exports['./client'],
  pkg.dsh.bundle.patch,
  pkg.icon,
  'go-atlas/index.html',
  'go-atlas/atlas.css',
  'go-atlas/atlas.js',
  'LICENSE',
  'locale/en.json',
  'locale/zh.json'
]) {
  if (!readFileSync(join(runtime, path)).length) throw Error('Missing package file ' + path)
}

git(
  'archive',
  '--format=zip',
  '--prefix=' + base + '-artwork/',
  '--output',
  join(output, artwork),
  head,
  '--',
  'artwork',
  'screenshots.json',
  'docs/overview/images',
  'LICENSE'
)
copyFileSync(join(runtime, 'dist/atlas.html'), join(output, atlas))
const sums = [tarball, artwork, atlas].map(
  (file) =>
    createHash('sha256')
      .update(readFileSync(join(output, file)))
      .digest('hex') +
    '  ' +
    file
)
writeFileSync(join(output, 'SHA256SUMS'), sums.join('\n') + '\n')

// Write a detached Git object from the exact tarball. Never change the checkout, refs or its index.
const gitDir = git('rev-parse', '--absolute-git-dir')
function staged(...args) {
  return execFileSync(
    'git',
    ['-c', 'core.autocrlf=false', '--git-dir', gitDir, '--work-tree', runtime, ...args],
    {
      cwd: runtime,
      env: { ...process.env, GIT_INDEX_FILE: join(scratch, 'runtime.index') },
      encoding: 'utf8'
    }
  ).trim()
}
staged('add', '--force', '--all', '--', '.')
const commit = git(
  'commit-tree',
  staged('write-tree'),
  '-m',
  'Package ' + name + '@' + version + ' from ' + head
)
console.log('Assets', output)
console.log('Runtime', commit)
console.log('After inspection and installation tests, run git tag ' + name + '@' + version + ' ' + commit)
