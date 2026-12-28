// Trusted dispatch for the inherited studies. Work on an isolated reconstruction
// of relative imports and sealed inputs. No network, checkout history or writes
// to an evidence folder are needed.
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { byId, extended, records, root, suite } from './collection.mjs'
import { checkF07Budget } from './f07-budget.mjs'

function run(cwd, cmd, ...args) {
  execFileSync(cmd, args, { cwd, stdio: 'inherit' })
}
function stage(from, to) {
  mkdirSync(to, { recursive: true })
  for (const f of readdirSync(from, { withFileTypes: true })) {
    if (!f.isFile()) continue
    const original = join(from, 'source', f.name + '.frozen')
    const adapted = join(from, 'source', f.name + '.adapted')
    const source = existsSync(original) ? original : existsSync(adapted) ? adapted : join(from, f.name)
    copyFileSync(source, join(to, f.name))
  }
}

const dependencies = {
  '06': ['05'], '07': ['06'], '08': ['06', '07'],
  '10B': ['10A'], '10C': ['10A'], '11C': ['A4']
}
function study(r, work) {
  const group = suite(r)
  const target = join(work, r.source)
  if (group) {
    const studies = join(work, 'experiments')
    copyFileSync(join(root, 'research/mathematics/study-notes.md'), join(work, 'AGENT_DESIGN_PRINCIPLE.md'))
    stage(join(root, 'docs/series', group), join(studies, group))
    for (const id of ['10A', '10B', '10C']) {
      const dep = byId.get(id)
      stage(join(root, dep.path, 'evidence'), join(studies, dep.source))
    }
    if (group === 'adversarial') {
      stage(join(root, 'docs/series/explorations'), join(studies, 'explorations'))
      stage(join(root, byId.get('X01').path, 'evidence'), join(studies, byId.get('X01').source))
    }
    for (const member of records.filter(m => suite(m) === group))
      stage(join(root, member.path, 'evidence'), join(studies, member.source))
    run(join(studies, group), process.execPath, 'check.mjs')
    return
  }
  for (const entry of [r, ...(dependencies[r.id] ?? []).map(id => byId.get(id))])
    stage(join(root, entry.path, 'evidence'), join(work, entry.source))
  const node = (...args) => run(target, process.execPath, ...args)
  if (r.id === '01') {
    for (const word of ['AB', 'ABC', 'ABCD']) run(target, 'python3', '-B', 'demo.py', word)
  } else if (r.id === '02') node('demo.js')
  else {
    const files = readdirSync(target)
    if (r.id.startsWith('11')) node('lock.mjs')
    if (r.id === '11C') node('predict.mjs', '--check')
    if (files.includes('experiment.mjs')) node('experiment.mjs', '--check')
    if (files.includes('verify.mjs')) node('verify.mjs')
    if (files.includes('statistics-audit.mjs')) node('statistics-audit.mjs')
    const tests = files.filter(name => name.endsWith('.test.mjs')).sort()
    if (!tests.length) throw Error('Missing tests for ' + r.id)
    node('--test', ...tests)
  }
}

const demoTests = {
  D01: ['desk', 'history'], D02: ['foundry'], D03: ['conductor', 'plans', 'audio'],
  D04: ['observatory', 'policies', 'observations'], D05: ['silk', 'positions', 'observations'],
  D06: ['press', 'accounting', 'observations'], D07: ['rail', 'certificates', 'observations'],
  D08: ['model', 'execution', 'shuffle', 'observations']
}
const extra = { D06: ['test_identity.py', 'test_forms.py'], D07: ['test_ledger.py'], D08: ['test_archive.py'] }
export function demoCommands(id) {
  const node = process.execPath
  const commands = [
    // The Observatory must reproduce the precise forecast miss.
    id === 'D04' ? [node, '--test', 'replay-check.test.mjs'] : [node, 'run.mjs', '--check'],
    [node, '--test', ...demoTests[id].map(t => t + '.test.mjs')],
    ['python3', '-B', '-m', 'unittest', 'test_verify.py', ...(extra[id] ?? [])],
    [node, 'pack.mjs', '--check']
  ]
  if (id === 'D01') commands.push([node, 'pack-atlas.mjs', '--check'])
  return commands
}

function demonstrate(r, work) {
  const dir = join(work, r.path)
  const src = join(root, r.path)
  stage(src, dir)
  copyFileSync(join(src, 'provenance/README.md.frozen'), join(dir, 'README.md'))
  // Only these three tests read a pre-review input. Identical files are
  // shared, and only the differing bytes needed by the tests travel.
  if (['D04', 'D05', 'D06'].includes(r.id)) {
    const inputs = join(work, 'archives', basename(r.path))
    stage(dir, inputs)
    const initial = join(src, 'provenance/initial')
    for (const f of readdirSync(initial))
      copyFileSync(join(initial, f), join(inputs, f.replace(/\.(?:frozen|adapted)$/, '')))
  }
  for (const command of demoCommands(r.id)) run(dir, ...command)
}

export function reproduce(r) {
  if (r.scope === 'Report') throw Error(r.id + ' is a report. Inspect its scope and observations. No replay is available.')
  if (extended(r)) return run(root, 'python3', '-B', 'scripts/extended.py', r.id)
  if (r.scope === 'Subset') {
    const evidence = join(root, r.path, 'evidence')
    run(evidence, 'python3', '-B', 'verify.py')
    if (r.id === 'F07') {
      const counts = checkF07Budget(JSON.parse(readFileSync(join(evidence, 'data.json'), 'utf8')))
      console.log('F07 · two calls, 36 o200k_base tokens, decision at tick 2, final outcomes', counts)
    }
    if (r.id.startsWith('10E.')) run(join(root, byId.get('10E.1').path, 'recognition'), process.execPath, 'verify.mjs')
    return
  }
  const work = mkdtempSync(join(tmpdir(), 'cape-check-'))
  try {
    if (r.scope === 'Demonstration') demonstrate(r, work)
    else study(r, work)
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
}
