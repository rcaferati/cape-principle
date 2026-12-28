// Each target gets a fresh inspection allowance and execution allowance.
const ChoiceLab = (() => {
  'use strict'
  const catalogs = {
    base: ['A','B','C'],
    alias: ['A','B','C','A′'],
    shortcut: ['A','B','C','AB'],
    both: ['A','B','C','A′','AB']
  }
  const effects = { A:1, B:2, C:4, 'A′':1, AB:3 }
  const modes = ['lookup','index','scan','mandatory']
  const targets = [1,2,4,3,5,6,7]
  const letters = bits => ['A','B','C'].filter((_, i) => bits & (1 << i)).join('') || '∅'
  const orders = Object.fromEntries(Object.entries(catalogs).map(([name, menu]) => [name, permute(menu)]))

  function permute(menu) {
    if (!menu.length) return [[]]
    return menu.flatMap(id => permute(menu.filter(x => x !== id)).map(tail => [id,...tail]))
  }

  // Minimum execution calls with a given set of discovered entries.
  function plan(visible, target) {
    const queue = [{state:0, path:[]}]
    const visited = new Set([0])
    for (const {state, path} of queue) {
      if (state === target) return path
      for (const id of visible) {
        const after = state | effects[id]
        if (visited.has(after)) continue
        visited.add(after)
        queue.push({state:after, path:[...path,{id, after}]})
      }
    }
    return null
  }

  function trial(menu, target, mode, k, b) {
    if (!Array.isArray(menu) || !menu.length || new Set(menu).size !== menu.length ||
        menu.some(id => !Object.hasOwn(effects,id))) throw RangeError('Invalid catalog')
    if (!modes.includes(mode) || !targets.includes(target)) throw RangeError('Unknown policy or goal')
    if (!Number.isInteger(k) || k < 0 || k > 5 || !Number.isInteger(b) || b < 1 || b > 3)
      throw RangeError('Outside the study budget')
    // The index keeps all records whose effects are a subset of the brief.
    // Larger effects first, ties in menu order. Aliases are still distinct.
    const listing = mode === 'index' ? menu.filter(id => (target & effects[id]) === effects[id])
      .sort((a,b) => letters(effects[b]).length - letters(effects[a]).length) : [...menu]
    const visible = mode === 'lookup' ? listing : listing.slice(0,k)
    const inspected = mode === 'lookup' ? 0 : visible.length
    const path = plan(visible,target)
    const status = mode === 'mandatory' && inspected < menu.length ? 'blocked'
      : !path ? 'undiscovered' : path.length > b ? 'over' : 'success'
    return {listing, visible, inspected, path, status}
  }

  function tally(kind, mode, k, b) {
    const successes = targets.map(() => 0)
    const histogram = Array(8).fill(0)
    let reads = 0, calls = 0
    for (const menu of orders[kind]) {
      let covered = 0
      for (const [i, goal] of targets.entries()) {
        const t = trial(menu,goal,mode,k,b)
        reads += t.inspected
        if (t.status === 'success') {
          covered++
          successes[i]++
          calls += t.path.length
        }
      }
      histogram[covered]++
    }
    return {successes,histogram,reads,calls}
  }

  function sweep() {
    const rows = []
    for (const kind of Object.keys(catalogs)) for (let k = 0; k <= 5; k++)
      for (let b = 1; b <= 3; b++) for (const mode of modes)
        rows.push({kind,k,b,mode,...tally(kind,mode,k,b)})
    return {targets:targets.map(letters), menuCounts:Object.fromEntries(
      Object.entries(orders).map(([kind,lists]) => [kind,lists.length])), rows}
  }

  return {catalogs,orders,modes,targets,letters,trial,tally,sweep}
})()

if (typeof module !== 'undefined' && module.exports) module.exports = ChoiceLab
