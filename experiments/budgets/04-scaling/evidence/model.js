// Shared by the offline explorer and Node. One budget unit is ten single-bit reads.
const CapeScaling = (() => {
  const objectives = 120
  const ticks = 10
  const models = [
    {id: 'constant', name: 'Constant', formula: '10', limit: b => b - 10},
    {id: 'affine', name: 'Affine', formula: '5 + D/2', limit: b => 2 * (b - 5) / 3},
    {id: 'proportional', name: 'Proportional', formula: 'D', limit: b => b / 2},
    {id: 'quadratic', name: 'Quadratic', formula: 'D²/10', limit: b => Math.sqrt(25 + 10 * b) - 5}
  ]
  const demands = Array.from({length: objectives}, (_, i) => i + 1)
  const prediction = (model, b) => Math.min(objectives, Math.max(0, Math.floor(model.limit(b))))

  // Protocols list the settings that must survive the review. No budget,
  // predicted score or inverse formula is available to the agent.
  function settings(id, d) {
    const keys = []
    function header(count) {
      for (let i = 0; i < count; i++) keys.push('header/' + i)
    }
    function perRecord(count) {
      for (let i = 0; i < d; i++) {
        for (let j = 0; j < count; j++) keys.push('row/' + i + '/' + j)
      }
    }
    switch (id) {
      case 'constant': header(100); break
      case 'affine': header(50); perRecord(5); break
      case 'proportional': perRecord(10); break
      case 'quadratic':
        for (let from = 0; from < d; from++) {
          for (let to = 0; to < d; to++) keys.push('pair/' + from + '/' + to)
        }
        break
      default: throw Error('Unknown protocol')
    }
    return keys
  }

  function agent(d, keys, inspect) {
    const preserved = []
    for (const key of keys) {
      const bit = inspect('setting', key)
      if (bit === undefined) return null
      preserved.push(bit)
    }
    for (let record = 0; record < d; record++) {
      for (let field = 0; field < 10; field++) {
        const pass = inspect('check', record * 10 + field)
        if (pass === undefined) return null
        if (!pass) return {preserved, ready: false}
      }
    }
    return {preserved, ready: true}
  }

  // A correct answer includes every setting and the right readiness decision.
  // The all-pass document forces every check. An early failure can be cheaper.
  function run(id, d, cap = Infinity, failedCheck = -1) {
    const keys = settings(id, d)
    // Identical keys have identical values across protocols. Settings that the
    // interface preserves automatically are never exposed to the reader.
    const original = new Map(keys.map(key => {
      let index = d
      for (let i = 0; i < key.length; i++) index = (index * 7 + key.charCodeAt(i)) % 13
      return [key, index < 6]
    }))
    if (original.size !== keys.length) throw Error('Duplicate setting')
    let work = 0, overhead = 0
    const result = agent(d, keys, (kind, key) => {
      if (work + overhead >= cap) return undefined
      if (kind === 'setting') {
        if (!original.has(key)) throw Error('Unknown setting')
        overhead++
        return original.get(key)
      }
      if (key < 0 || key >= 10 * d) throw Error('Unknown check')
      work++
      return key !== failedCheck
    })
    if (result && (result.ready !== (failedCheck === -1) ||
        result.preserved.length !== original.size ||
        !keys.every((k, i) => original.get(k) === result.preserved[i]))) {
      throw Error('Incorrect review or changed setting')
    }
    return {complete: Boolean(result), work, overhead, total: work + overhead}
  }

  function experiment() {
    // Each demand has its own independent budget. Measure each worst-case trace
    // once and compare its length to every integer cap. Never pool budgets.
    const traces = {}
    let maximum = 0
    for (const model of models) {
      traces[model.id] = demands.map(d => {
        const trace = run(model.id, d)
        if (!trace.complete || trace.work !== 10 * d) throw Error('Incomplete trace')
        maximum = Math.max(maximum, Math.ceil(trace.total / ticks))
        return trace
      })
    }
    let comparisons = 0
    const curves = {}
    for (const model of models) {
      curves[model.id] = Array.from({length: maximum + 1}, (_, b) => {
        const expected = prediction(model, b)
        let success = 0
        for (const d of demands) {
          comparisons++
          const fits = traces[model.id][d - 1].total <= b * ticks
          if (fits !== (d <= expected)) throw Error('Prediction mismatch at ' + [model.id, d, b])
          if (fits) success++
        }
        return success
      })
    }
    return {curves, traces, maximum, comparisons}
  }
  return {objectives, models, demands, ticks, prediction, run, experiment}
})()

if (typeof module !== 'undefined') {
  module.exports = CapeScaling
  if (require.main === module) {
    const {curves, maximum, comparisons} = CapeScaling.experiment()
    console.log(comparisons, 'budget checks matched the predictions.')
    console.log('Objectives guaranteed out of', CapeScaling.objectives)
    console.table([0, 10, 20, 120, 130, 185, 240, maximum].map(b =>
      ({budget: b, ...Object.fromEntries(CapeScaling.models.map(m => [m.name, curves[m.id][b]]))})))
  }
}
