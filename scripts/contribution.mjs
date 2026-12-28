// Discovery and checkFolder read files. Only the explicit test path runs code.
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, lstatSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { inventory } from './inventory.mjs'
import { byPath, root } from './collection.mjs'
import { reproduce } from './reproduce.mjs'
export { root }

const allowed = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const caches = new Set(['node_modules', '__pycache__', '.venv', 'coverage'])
function folders(base, parent) {
  const dir = join(base, parent)
  if (!lstatSync(dir).isDirectory()) throw Error('Expected a directory without symlinks at ' + parent)
  return readdirSync(dir, {withFileTypes: true}).filter(e => {
    if (e.isSymbolicLink()) throw Error('Unexpected symlink in ' + parent)
    return e.isDirectory() && !caches.has(e.name)
  }).map(e => parent + '/' + e.name)
}
export function familyFolders(base = root) {
  const families = folders(base, 'experiments').filter(p => p !== 'experiments/_template')
  for (const path of families) {
    if (!allowed.test(path.split('/')[1])) throw Error('Unexpected family name ' + path)
  }
  return families
}
export function contributions(base = root) {
  return [...folders(base, 'demonstrations'), ...folders(base, 'experiments').flatMap(family =>
    family === 'experiments/_template' ? [family] : folders(base, family))].sort()
}

export function checkFolder(path, base = root) {
  path = path.replace(/\/$/, '')
  const parts = path.split('/')
  const experiment = parts[0] === 'experiments'
  const template = parts.length === 2 && parts[1] === '_template'
  if (parts.includes('coverage')) throw Error('coverage is reserved for local test output.')
  if ((!experiment && parts[0] !== 'demonstrations') ||
      (!template && (parts.length !== (experiment ? 3 : 2) || !parts.slice(1).every(x => allowed.test(x)))))
    throw Error('Expected demonstrations/<name> or experiments/<family>/<name> with lowercase words and hyphens.')
  let dir = base
  for (const part of parts) {
    dir = join(dir, part)
    if (!lstatSync(dir).isDirectory()) throw Error('Expected a directory without symlinks at ' + dir)
  }
  const { files, errors } = inventory(dir, false, { allowRootGit: false })
  if (errors.length) throw Error(path + ' — ' + errors.join(', '))
  const entry = byPath.get(path)
  const required = ['README.md']
  if (!entry) required.push(...(experiment ? ['PLAN.md', 'run.mjs', 'results.json', 'verify.mjs'] : ['index.html','verify.mjs']))
  else if (entry.views) required.push(...entry.views, 'evidence.sha256', 'freeze.sha256')
  else if (entry.scope === 'Full') required.push('evidence/README.md', 'evidence/index.html')
  else required.push('evidence/SCOPE.md')
  for (const file of required) {
    const item = join(dir, file)
    if (!files.has(item) || !readFileSync(item, 'utf8').trim()) throw Error('Missing or empty ' + item)
    if (file === 'results.json') JSON.parse(readFileSync(item, 'utf8'))
  }
  return { dir, experiment, entry }
}

export function testFolder(path, base = root) {
  const { dir, experiment, entry } = checkFolder(path, base)
  if (entry) {
    if (resolve(base) !== resolve(root)) throw Error('Use the checker in the target checkout.')
    return reproduce(entry)
  }
  const run = (...args) => execFileSync(process.execPath, args, { cwd: dir, stdio: 'inherit' })
  if (experiment) run('run.mjs', '--check')
  run('verify.mjs')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [mode, path, ...rest] = process.argv.slice(2)
  try {
    if (!['check','test'].includes(mode) || !path || rest.length)
      throw Error('Usage: node scripts/contribution.mjs check|test <relative-folder>')
    checkFolder(path)
    if (mode === 'test') {
      execFileSync(process.execPath, ['scripts/check.mjs'], { cwd: root, stdio: 'inherit' })
      testFolder(path)
    }
    console.log(mode === 'test' ? 'Verified' : 'Checked structure of', path)
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
