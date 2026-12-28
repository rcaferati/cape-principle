// CAPE 05. The two readers differ only in how they search the same ten widths.
// Each call to fits or setting costs one inspection. Ten inspections = one unit.
const CapeCrossover = (() => {
  const size = 120
  const units = 10
  const widths = 10
  const agents = ['linear', 'binary']
  const protocols = ['constant', 'quadratic']
  const search = {
    linear(fits) {
      for (let w = 0; w < widths; w++) if (fits(w)) return w
      return widths
    },
    binary(fits) {
      // Candidate answers are 0..10 inclusive. 10 means no width fits.
      // The lower midpoint makes "no fit" a worst case for both readers.
      let lo = 0, hi = widths
      while (lo < hi) {
        const probe = Math.floor((lo + hi - 1) / 2)
        if (fits(probe)) hi = probe
        else lo = probe + 1
      }
      return lo
    }
  }

  function probes(agent, first) {
    const path = []
    const result = search[agent](w => { path.push(w); return w >= first })
    if (first !== result) throw Error('Incorrect width')
    return path
  }

  // Each document contains 100 header flags and a D-by-D matrix of flags.
  // The protocol copies one group automatically and requires the other back.
  function documentState(d) {
    const header = [], pairs = []
    for (let i = 0; i < 100; i++) header.push((i * 13 + d) % 19 < 8)
    for (let i = 0; i < d; i++) for (let j = 0; j < d; j++) {
      pairs.push((i * 17 + j * 5 + d) % 23 < 9)
    }
    return {header, pairs}
  }

  function reader(strategy, count, flagCount, setting, fits) {
    const flags = []
    for (let i = 0; i < flagCount; i++) flags.push(setting(i))
    const answers = []
    for (let i = 0; i < count; i++) answers.push(strategy(w => fits(i, w)))
    return {answers, flags}
  }

  // The reader never receives the answer key, hidden settings or budget.
  function run(agent, protocol, firstWidths, cap = Infinity) {
    const d = firstWidths.length
    if (!agents.includes(agent) || !protocols.includes(protocol) || !d || d > size ||
        (cap !== Infinity && (!Number.isSafeInteger(cap) || cap < 0)) ||
        firstWidths.some(v => !Number.isInteger(v) || v < 0 || v > widths)) throw Error('Invalid trial')
    const original = documentState(d)
    const required = protocol === 'constant' ? 'header' : 'pairs'
    const flags = original[required]
    let work = 0, extra = 0
    const exhausted = Symbol('out of inspections')
    function charge() { if (work + extra >= cap) throw exhausted }
    let result
    try {
      result = reader(search[agent], d, flags.length, i => {
        charge()
        extra++
        return flags[i]
      }, (i,w) => {
        charge()
        work++
        if (w < 0 || w >= widths || !Number.isInteger(w)) throw Error('Invalid probe')
        return w >= firstWidths[i]
      })
    } catch (error) {
      if (error !== exhausted) throw error
    }
    if (result) {
      const final = {...original, [required]:result.flags}
      const equal = (a,b) => a.length === b.length && a.every((v,i) => v === b[i])
      if (!equal(result.answers,firstWidths) || !equal(final.header,original.header) ||
          !equal(final.pairs,original.pairs)) throw Error('Incorrect answer or lost setting')
    }
    return {complete:Boolean(result), work, extra, total:work+extra}
  }

  // Analytical predictions in whole budget units. These are independent
  // of the operation traces built below.
  function predict(agent, protocol, budget) {
    const rate = agent === 'linear' ? 10 : 4
    const b = budget * units
    const limit = protocol === 'constant'
      ? (b - 100) / rate
      : Math.sqrt(b + (rate/2)**2) - rate/2
    return Math.min(size, Math.max(0, Math.floor(limit)))
  }

  function experiment() {
    const trials = {}, curves = {}
    const worst = {}
    let maximum = 0, checks = 0
    for (const agent of agents) {
      const paths = Array.from({length:widths+1}, (_,first) => probes(agent,first))
      worst[agent] = Math.max(...paths.map(p => p.length))
      if (paths[widths].length !== worst[agent]) throw Error('Invalid worst-case witness')
      trials[agent] = {}
      curves[agent] = {}
      for (const protocol of protocols) {
        trials[agent][protocol] = Array.from({length:size}, (_,i) => {
          const result = run(agent, protocol, Array(i+1).fill(widths))
          if (!result.complete || result.work !== worst[agent]*(i+1)) throw Error('Incomplete trace')
          maximum = Math.max(maximum, Math.ceil(result.total / units))
          return result
        })
      }
    }
    for (const agent of agents) for (const protocol of protocols) {
      curves[agent][protocol] = Array.from({length:maximum+1}, (_,budget) => {
        const predicted = predict(agent, protocol, budget)
        let count = 0
        for (const [index, trace] of trials[agent][protocol].entries()) {
          const fits = trace.total <= budget * units
          if (fits !== (index < predicted)) throw Error('Demand limit mismatch')
          if (fits) count++
          checks++
        }
        if (count !== predicted) throw Error('Coverage mismatch')
        return count
      })
    }
    return {worst, trials, curves, maximum, checks}
  }
  return {size, units, widths, agents, protocols, probes, run, predict, experiment}
})()

if (typeof module !== 'undefined') {
  module.exports = CapeCrossover
  if (require.main === module) {
    const {checks, worst, curves, maximum} = CapeCrossover.experiment()
    console.log('Worst-case probes per title', worst)
    console.log(checks, 'budget checks agree with the analytical limits.')
    console.table([0,10,20,23,24,50,130,1488,maximum].map(b => ({
      budget:b, 'A constant':curves.linear.constant[b], 'B constant':curves.binary.constant[b],
      'A quadratic':curves.linear.quadratic[b], 'B quadratic':curves.binary.quadratic[b]
    })))
  }
}
