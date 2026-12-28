import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

// A constructive check. Build the result as a set of letters. Exhaust all
// subsets, independent of the model's bit encoding and breadth-first search.
const commands = {A:'A', B:'B', C:'C', 'A′':'A', AB:'AB'}
const menuText = {base:'ABC',alias:'ABCX',shortcut:'ABCP',both:'ABCXP'}
const goals = ['A','B','C','AB','AC','BC','ABC']
const policies = ['lookup','index','scan','mandatory']
const codes = {A:1,B:2,C:4,AB:3,AC:5,BC:6,ABC:7}
const encode = s => Array.from(new Set(s)).sort().join('')
function listings(text) {
  let permutations = [[]]
  for (const ch of text) {
    const entry = ch === 'X' ? 'A′' : ch === 'P' ? 'AB' : ch
    const expanded = []
    for (const list of permutations) for (let i=0;i<=list.length;i++)
      expanded.push([...list.slice(0,i),entry,...list.slice(i)])
    permutations = expanded
  }
  return permutations
}

function shortest(available, goal) {
  let choices = [{effect:'',length:0}]
  for (const command of available) choices = [...choices, ...choices.map(c =>
    ({effect:encode(c.effect+commands[command]), length:c.length+1}))]
  return Math.min(...choices.filter(c => c.effect === goal).map(c => c.length))
}

function checkWitness(actual, menu, goal, mode, k, b) {
  let listing = menu
  if (mode === 'index') {
    const pairs = goal.includes('A') && goal.includes('B') && menu.includes('AB') ? ['AB'] : []
    listing = [...pairs,...menu.filter(id => !(id === 'AB') && goal.includes(commands[id]))]
  }
  const read = mode === 'lookup' ? 0 : Math.min(k,listing.length)
  const available = mode === 'lookup' ? listing : listing.filter((_,i) => i < k)
  const cost = shortest(available,goal)
  const expected = mode === 'mandatory' && k < menu.length ? 'blocked' : !Number.isFinite(cost) ?
    'undiscovered' : cost > b ? 'over' : 'success'
  assert.deepEqual(actual.listing,listing,'menu ranking')
  assert.deepEqual(actual.visible,available,'inspected entries')
  assert.equal(actual.inspected,read,'inspection price')
  assert.equal(actual.status,expected,'completion status')
  if (cost === Infinity) assert.equal(actual.path,null,'unavailable goal')
  else {
    assert.equal(actual.path.length,cost,'execution optimum')
    let state = ''
    for (const {id,after} of actual.path) {
      assert.ok(available.includes(id),'undiscovered command')
      state = encode(state+commands[id])
      assert.equal(after,codes[state],'intermediate state')
    }
    assert.equal(state,goal,'final state')
  }
  return {read, calls:expected === 'success' ? cost : 0}
}

export function verify(model, data = model.sweep()) {
  assert.deepEqual(data.targets,goals)
  const keys = new Map(data.rows.map(r=>[[r.kind,r.k,r.b,r.mode].join('/'),r]))
  assert.equal(keys.size,data.rows.length)
  let menus = 0, trials = 0, settings = 0
  for (const [kind,text] of Object.entries(menuText)) {
    const all = listings(text)
    menus += all.length
    assert.equal(data.menuCounts[kind],all.length)
    assert.deepEqual(model.orders[kind].map(x=>x.join('/')).sort(),all.map(x=>x.join('/')).sort())
    for (const mode of policies) for (let b=1;b<=3;b++) for (let k=0;k<=5;k++) {
      const key = [kind,k,b,mode].join('/')
      const sums = goals.map(()=>0), distribution = goals.concat('all').map(()=>0)
      let reads=0,calls=0
      for (const menu of all) {
        let covered = 0
        for (const [i,goal] of goals.entries()) {
          const t = model.trial([...menu],codes[goal],mode,k,b)
          const check = checkWitness(t,menu,goal,mode,k,b)
          reads += check.read
          calls += check.calls
          if (check.calls) { sums[i]++; covered++ }
          trials++
        }
        distribution[covered]++
      }
      assert.deepEqual(keys.get(key),{kind,k,b,mode,successes:sums,histogram:distribution,reads,calls},'summary '+key)
      keys.delete(key)
      settings++
    }
  }
  assert.equal(keys.size,0)
  return {menus,settings,trials}
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) console.log(verify((await import('./model.js')).default))
