// A world is a difference mask against a known document. Bit zero records
// title replacement. Each remaining bit records one changed neighboring field.
const ObservationLab = (() => {
  'use strict'
  const goals = Object.freeze(['title','accent','all'])
  const methods = Object.freeze(['ack','fields','snapshot','record'])
  const cache = new Map()

  function validate(n, goal) {
    if (!Number.isInteger(n) || n < 1 || n > 8 || !goals.includes(goal))
      throw RangeError('Expected 1–8 neighboring fields and a valid objective')
  }
  function pass(world, goal) {
    if (!(world & 1)) return false
    if (goal === 'title') return true
    if (goal === 'accent') return !(world & 2)
    return world === 1
  }
  function changed(world) {
    let count = 0
    for (let remaining = world >>> 1; remaining; remaining >>>= 1) count += remaining & 1
    return count
  }

  // Filter by exactly what the agent has observed. The unobserved bits of
  // the selected world are never consulted to decide which action to take.
  function inspect(n, goal, world, record = false, reads = 0) {
    validate(n,goal)
    const count = 2 ** (n + 1)
    if (typeof record !== 'boolean' ||
        ![world,reads].every(v => Number.isInteger(v) && v >= 0 && v < count))
      throw RangeError('Invalid state or evidence')
    const observed = record ? reads | 1 : reads
    const k = record ? changed(world) : null
    const yes = [], no = []
    for (let w=0; w<count; w++) {
      if (((world ^ w) & observed) || (record && k !== changed(w))) continue
      ;(pass(w,goal) ? yes : no).push(w)
    }
    const verdict = !yes.length ? 'fail' : !no.length ? 'pass' : 'open'
    return {observed, k, yes, no, verdict}
  }

  // One row per hidden world. Field probes proceed in a public order,
  // stopping when every remaining state agrees on the verdict.
  function outcomes(n, goal, method) {
    validate(n,goal)
    if (!methods.includes(method)) throw RangeError('Unknown evidence method')
    const key = [n,goal,method].join('/')
    if (cache.has(key)) return cache.get(key)
    const count = 2 ** (n + 1)
    const rows = Array.from({length:count},(_,world) => {
      let reads = method === 'snapshot' ? count - 1 : 0
      let evidence = inspect(n,goal,world,method === 'record',reads)
      const path = []
      if (method === 'fields') {
        for (let i=0; i<=n && evidence.verdict === 'open'; i++) {
          reads |= 1 << i
          path.push([i,(world >> i) & 1])
          evidence = inspect(n,goal,world,false,reads)
        }
      }
      return {world, path, ...evidence}
    })
    cache.set(key,rows)
    return rows
  }

  function compare(n,goal,page,fee) {
    validate(n,goal)
    if (!Number.isSafeInteger(page) || page <= 0 || !Number.isInteger(fee) || fee < 0 || fee > 4)
      throw RangeError('Invalid page or logging cost')
    return methods.map(method => {
      const rows = outcomes(n,goal,method)
      const ambiguous = rows.filter(r => r.verdict === 'open').length
      const setup = method === 'record' ? fee : 0
      const write = 1
      const observation = method === 'snapshot' ? Math.ceil((n+1)/page) :
        method === 'record' ? 1 : Math.max(...rows.map(r => r.path.length))
      const bound = ambiguous ? null : write + setup + observation
      return {method,write,setup,observation,ambiguous,bound}
    })
  }

  function sweep() {
    const result = []
    for (let n=1; n<=8; n++) for (const goal of goals) {
      const pages = [1,2,4,8,16], fees = [0,1,2,3,4]
      const bounds = []
      for (const page of pages) for (const fee of fees)
        bounds.push(compare(n,goal,page,fee).map(r => r.bound))
      result.push({n,goal,worlds:2**(n+1),ambiguous:compare(n,goal,2,1).map(r => r.ambiguous),
        bounds})
    }
    return {methods,pages:[1,2,4,8,16],fees:[0,1,2,3,4],cases:result}
  }

  return Object.freeze({goals,methods,inspect,pass,changed,outcomes,compare,sweep})
})()

if (typeof module !== 'undefined' && module.exports) module.exports = ObservationLab
