// This command runs reviewed code. Use scripts/check.mjs for a static review.
import { execFileSync } from 'node:child_process'
import { contributions, testFolder, root } from './contribution.mjs'
import { byPath, suite } from './collection.mjs'
function run(command, ...args) { execFileSync(command, args, { cwd: root, stdio: 'inherit' }) }
function node(...args) { run(process.execPath, ...args) }

node('scripts/check.mjs')
run('python3','-B','-c','import sys; assert sys.version_info >= (3,10), "CAPE requires Python 3.10+"')
node('--test', 'scripts/portability.test.mjs', 'scripts/edition.test.mjs', 'scripts/contribution.test.mjs', 'scripts/collection.test.mjs')
node('--test', 'scripts/recipes.test.mjs')
node('--test', 'scripts/skill.test.mjs')
// Exercise the comparisons on clean and altered inputs, independently of file seals.
run('python3', '-B', 'scripts/test_integrity.py')
node('--test', 'scripts/observation-integrity.test.mjs')
run('python3', '-B', 'scripts/formalism.py')
run('python3', '-B', 'scripts/guarantee_preservation.py')
node('scripts/promise-check.mjs')
node('scripts/observation-check.mjs')
node('scripts/certainty-check.mjs')
node('scripts/conditions-check.mjs')
run('python3', '-B', 'scripts/empirical_controls.py')
run('python3', '-B', 'scripts/bookbinding.py')
run('python3', '-B', 'scripts/job_schedules.py')
run('python3', '-B', 'scripts/workload_mix.py')
run('python3', '-B', 'scripts/album_forecasts.py')
node('scripts/decision-cost.mjs')
const completed = new Set()
const counts = {}
for (const path of contributions()) {
  const r = byPath.get(path)
  const scope = r?.scope ?? (path.endsWith('/_template') ? 'Starter' : 'Contribution')
  const group = r && suite(r)
  if (scope === 'Report') console.log('Inspection only, no replay', r.id)
  else if (group && completed.has(group)) console.log('Covered by', group, r.id)
  else {
    console.log('Testing', group ?? path)
    testFolder(path)
    if (group) completed.add(group)
  }
  counts[scope] = (counts[scope] ?? 0) + 1
}
node('scripts/check.mjs')
console.log('Verified collection by scope (reports inspected statically)', counts)
