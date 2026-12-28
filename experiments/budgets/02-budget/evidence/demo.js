// CAPE 02. Run with Node or load from index.html. No network or Figma access.
const BudgetDemo = (() => {
  const tasks = 8
  const settings = 4
  const budgets = Array.from({ length: tasks + settings + 1 }, (_, i) => i)

  // Each task size k counts once. A guarantee must cover all inputs of that size.
  function prediction(budget, manual) {
    return Math.min(tasks, Math.max(0, budget - manual))
  }

  // One fixed decision procedure. It cannot see the budget or the simulator's
  // state. It can short-circuit on a failed check, but must preserve every setting.
  function agent(k, manual, inspect) {
    let ready = true
    for (let i = 0; i < k; i++) {
      const pass = inspect('check', i)
      if (pass === undefined) return null
      if (!pass) {
        ready = false
        break
      }
    }
    const fields = []
    for (let i = 0; i < manual; i++) {
      const value = inspect('setting', i)
      if (value === undefined) return null
      fields.push(value)
    }
    return { ready, fields }
  }

  function run(k, manual, budget, checks, initial) {
    const inspect = (kind, i) => {
      if (!budget) return undefined
      budget--
      const bits = kind === 'check' ? checks : initial
      return Boolean(bits & (1 << i))
    }
    const write = agent(k, manual, inspect)
    if (!write) return false
    if (write.fields.length !== manual) throw Error('Invalid submission')

    // Every interface produces the same document shape. The server preserves
    // settings it owns. The client must explicitly supply all other values.
    const final = Array.from({ length: settings }, (_, i) =>
      i < manual ? write.fields[i] : Boolean(initial & (1 << i)))

    // Check the actual document against the original inputs, not the prediction.
    const correct = write.ready === (checks === (1 << k) - 1)
      && final.every((value, i) => value === Boolean(initial & (1 << i)))
    if (!correct) throw Error('Unexpected change or incorrect readiness decision')
    return true
  }

  function verify() {
    let cases = 0
    const rows = []
    for (let manual = 0; manual <= settings; manual++) {
      for (const budget of budgets) {
        const predicted = prediction(budget, manual)
        const outcomes = []
        for (let k = 1; k <= tasks; k++) {
          let completed = 0
          for (let checks = 0; checks < 2 ** k; checks++) {
            for (let initial = 0; initial < 2 ** settings; initial++) {
              cases++
              if (run(k, manual, budget, checks, initial)) completed++
            }
          }
          const total = 2 ** k * 2 ** settings
          outcomes.push({ k, completed, total, guaranteed: completed === total })
        }
        const actual = outcomes.filter(o => o.guaranteed).length
        if (actual !== predicted || outcomes.some(o => o.guaranteed !== (o.k <= predicted))) {
          throw Error('Prediction failed at B=' + budget + ', h=' + manual)
        }
        rows.push({ manual, budget, predicted, actual, outcomes })
      }
    }
    return { cases, rows }
  }
  return { tasks, settings, budgets, prediction, verify }
})()

if (typeof module !== 'undefined' && require.main === module) {
  const { rows, cases } = BudgetDemo.verify()
  console.log(cases, 'executions across', rows.length, 'budget/interface pairs. All predictions matched.')
  console.log('Each cell counts guaranteed task sizes out of', BudgetDemo.tasks)
  console.table(BudgetDemo.budgets.map(B => {
    const counts = rows.filter(r => r.budget === B).map(r => ['h=' + r.manual, r.actual])
    return { B, ...Object.fromEntries(counts) }
  }))
}
