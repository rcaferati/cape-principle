// CAPE 10A. One engine for the offline page, the tests and the CLI.
const Cape10A = (() => {
  'use strict'
  const modes = Object.freeze(['swap', 'move', 'both'])
  const cache = new Map()

  function startFor(n) {
    if (!Number.isInteger(n) || n < 2 || n > 8) throw RangeError('Choose 2 to 8 cards')
    return 'ABCDEFGH'.slice(0, n)
  }

  // Both indices refer to positions. For a move, "to" is the final position.
  // Keeping the original order of the intervening cards distinguishes a move
  // from swapping two endpoints.
  function transform(s, kind, from, to) {
    if (kind === 'swap') {
      const i = Math.min(from, to), j = Math.max(from, to)
      return s.slice(0, i) + s[j] + s.slice(i + 1, j) + s[i] + s.slice(j + 1)
    }
    return from < to
      ? s.slice(0, from) + s.slice(from + 1, to + 1) + s[from] + s.slice(to + 1)
      : s.slice(0, to) + s[from] + s.slice(to, from) + s.slice(from + 1)
  }

  function apply(state, {kind, from, to}) {
    if (typeof state !== 'string' || [...state].sort().join('') !== startFor(state.length))
      throw RangeError('Invalid arrangement')
    if (!['swap', 'move'].includes(kind) || from === to ||
        ![from, to].every(i => Number.isInteger(i) && i >= 0 && i < state.length))
      throw RangeError('Invalid action')
    return transform(state, kind, from, to)
  }

  function actions(n, mode) {
    const ops = []
    for (const kind of mode === 'both' ? ['swap','move'] : [mode]) {
      for (let from = 0; from < n; from++) {
        for (let to = 0; to < n; to++) {
          // A neighboring move produces the same state as a neighboring swap.
          // Keep one representative per distinct successor in each interface.
          if (kind === 'swap' ? from >= to : from === to ||
              (Math.abs(to - from) === 1 && (mode === 'both' || from > to))) continue
          ops.push({kind, from, to})
        }
      }
    }
    return ops
  }

  // Each legal action costs one. FIFO discovery fixes an optimal predecessor.
  // Run the union search in its own right, since an optimal path may mix actions.
  function search(start, mode, count) {
    const ops = actions(start.length, mode)
    const queue = [start]
    const found = new Map([[start, {cost: 0}]])
    for (let head = 0; head < queue.length && found.size < count; head++) {
      const before = queue[head]
      const cost = found.get(before).cost + 1
      for (const op of ops) {
        const after = transform(before, op.kind, op.from, op.to)
        if (found.has(after)) continue
        found.set(after, {cost, before, op})
        queue.push(after)
      }
    }
    if (found.size !== count) throw Error('Incomplete search')
    return found
  }

  function solve(n) {
    if (cache.has(n)) return cache.get(n)
    const start = startFor(n)
    let count = 1
    for (let k = 2; k <= n; k++) count *= k
    const trees = Object.fromEntries(modes.map(mode => [mode, search(start, mode, count)]))
    const rows = [...trees.swap.keys()].sort().map(target => Object.freeze({
      target, swap: trees.swap.get(target).cost, move: trees.move.get(target).cost,
      both: trees.both.get(target).cost
    }))
    const stats = {}
    for (const mode of modes) {
      const histogram = Array(n).fill(0)
      let total = 0, worst = 0
      for (const row of rows) {
        histogram[row[mode]]++
        total += row[mode]
        worst = Math.max(worst, row[mode])
      }
      stats[mode] = Object.freeze({total, mean: total / count, worst, histogram: Object.freeze(histogram)})
    }
    const compare = {swap: 0, move: 0, tie: 0, mixed: 0, saved: 0}
    for (const r of rows) {
      compare[r.swap < r.move ? 'swap' : r.swap > r.move ? 'move' : 'tie']++
      const savings = Math.min(r.swap, r.move) - r.both
      if (savings > 0) compare.mixed++
      compare.saved += savings
    }
    const result = Object.freeze({n, start, rows: Object.freeze(rows), stats: Object.freeze(stats),
      compare: Object.freeze(compare)})
    cache.set(n, {trees, result})
    return cache.get(n)
  }

  function experiment(n) { return solve(n).result }
  function path(n, mode, target) {
    if (!modes.includes(mode)) throw RangeError('Unknown interface')
    const {trees, result} = solve(n)
    const tree = trees[mode]
    if (!tree.has(target)) throw RangeError('Invalid target')
    const trace = []
    for (let state = target; state !== result.start;) {
      const node = tree.get(state)
      trace.push({...node.op, state})
      state = node.before
    }
    return trace.reverse()
  }
  return Object.freeze({modes, apply, experiment, path})
})()

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Cape10A
  if (require.main === module) {
    const sizes = process.argv[2] ? [Number(process.argv[2])] : [2,3,4,5,6,7,8]
    const results = sizes.map(n => {
      const {start, rows, stats, compare} = Cape10A.experiment(n)
      return {n, start, targets: rows.length, stats, compare}
    })
    console.log(JSON.stringify(results, null, 2))
  }
}
