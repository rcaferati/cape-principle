// CAPE 10B. Price each target with the unchanged 10A interfaces. Apply a
// separate budget to each attempt, with unused actions allowed.
const Cape10B = (solver => {
  'use strict'
  const cache = new Map()
  function checkBudget(b) {
    if (!Number.isSafeInteger(b) || b < 0) throw RangeError('Expected a nonnegative integer budget')
  }

  function group(row, b) {
    checkBudget(b)
    if (row.swap <= b) return row.move <= b ? 'either' : 'swapOnly'
    if (row.move <= b) return 'moveOnly'
    return row.both <= b ? 'mixed' : 'out'
  }

  function experiment(n) {
    if (cache.has(n)) return cache.get(n)
    const {start, rows} = solver.experiment(n)
    const budgets = []
    for (let b = 0; b < n; b++) {
      const reach = {swap:0, move:0, both:0}
      const added = {swap:0, move:0, both:0}
      const groups = {either:0, swapOnly:0, moveOnly:0, mixed:0, out:0}
      for (const row of rows) {
        groups[group(row, b)]++
        for (const mode of solver.modes) {
          if (row[mode] <= b) reach[mode]++
          if (row[mode] === b) added[mode]++
        }
      }
      budgets.push(Object.freeze({b, reach:Object.freeze(reach), added:Object.freeze(added), groups:Object.freeze(groups)}))
    }
    const data = Object.freeze({n, start, rows, budgets:Object.freeze(budgets)})
    cache.set(n, data)
    return data
  }

  function at(n, b) {
    checkBudget(b)
    return experiment(n).budgets[Math.min(b, n - 1)]
  }

  // How many calls does it take to reach every order? Where does mixing
  // uniquely unlock the most orders? Keep all ties, including all-zero cases.
  function summary(n) {
    const {rows, budgets} = experiment(n)
    const full = Object.fromEntries(solver.modes.map(m => [m, budgets.find(x => x.reach[m] === rows.length).b]))
    const peak = Math.max(...budgets.map(x => x.groups.mixed))
    const peakBudgets = budgets.filter(x => x.groups.mixed === peak).map(x => x.b)
    const mixedSum = budgets.reduce((s,x) => s + x.groups.mixed, 0)
    return {full, peak, peakBudgets, mixedSum}
  }

  return Object.freeze({experiment, at, group, summary})
})(typeof module !== 'undefined' && module.exports ? require('../10a-interfaces/model.js') : Cape10A)

if (typeof module !== 'undefined' && module.exports) module.exports = Cape10B
