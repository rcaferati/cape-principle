// The frozen gallery scripts supply galleryData and choose. No network or build step.
globalThis.conditions = (() => {
  const { arms, families, budgets, orders, albums, p, r } = galleryData
  // predictions.json → calibration.cells[].delivery, in family/deadline/interface order.
  // The offline gallery omits calibration. conditions-check.mjs checks all 36 entries.
  const calibration = [
    153,156,147,147, 288,264,300,314, 354,342,368,382,
    78,78,144,78, 202,216,286,217, 301,330,357,368,
    18,6,162,42, 151,6,345,296, 285,120,381,384
  ]
  const bits = n => n.toString(2).replaceAll('0', '').length
  const sum = ns => ns.reduce((s, n) => s + n, 0)
  const empty = () => ({ actual:0, hi:0, sure:0, possibleSure:0, changed:0, lost:0 })
  const fees = [0,1,2].map(empty)
  const free = arms.map(empty)
  const cells = calibration.map(n => ({
    lo:0, hi:0, actual:0, forecast:0, sure:0, predSure:0, possibleSure:0, carry:2*n
  }))
  let i = 0
  for (const album of albums) {
    const counts = album.offers.map(o => o.masks.map(bits))
    for (const budget of budgets) for (const order of orders) for (const arm of arms.keys()) {
      const cell = cells[(families.indexOf(album.family)*budgets.length + budgets.indexOf(budget))*4 + arm]
      const positions = [...order].map(ch => 'ABC'.indexOf(ch))
      const original = positions[r.choices[i]]
      const routes = r.outcomes[i].map(bits) // indexed by route identity, never by display position
      const actual = routes[original]
      const forecast = routes[positions[p.choices[i]]]
      const best = Math.max(...routes)
      cell.actual += actual
      cell.forecast += forecast
      cell.lo += Math.min(...routes)
      cell.hi += best
      cell.sure += Number(actual === 4)
      cell.predSure += Number(forecast === 4)
      cell.possibleSure += Number(best === 4)

      // Supply summaries everywhere for the equal-information control. In the fee
      // sweep only Preview changes. Charge once, before both choice and execution.
      const restore = arm === 3 ? album.restore : null
      const offers = positions.map(j => ({
        ...album.offers[j], preview:counts[j], recommended:arm === 1 && j === 0
      }))
      function replay(out, fee) {
        const remaining = budget - fee
        const selected = positions[choose({ budget:remaining, offers, restore })]
        const values = counts.map((ns,j) => ns.filter(n =>
          album.offers[j].base + Math.min(n, restore ?? Infinity) <= remaining
        ).length)
        const top = Math.max(...values)
        out.actual += values[selected]
        out.hi += top
        out.sure += Number(values[selected] === 4)
        out.possibleSure += Number(top === 4)
        out.changed += Number(original !== selected)
        out.lost += sum(routes) - sum(values)
      }
      replay(free[arm], 0)
      if (arm === 2) fees.forEach(replay)
      i++
    }
  }
  for (const c of cells) c.clipped = Math.min(c.hi, Math.max(c.lo, c.carry))

  // A decision contributes 0…4 deliveries and 0 or 1 all-press successes.
  // A best route for delivery also maximizes all-press success on each decision.
  const byFamily = arms.map((_,arm) => families.map((_,family) => {
    const rows = budgets.map((_,j) => cells[family*12 + j*4 + arm])
    return Object.fromEntries(Object.keys(rows[0]).map(k => [k,sum(rows.map(c => c[k]))]))
  }))
  const totals = byFamily.map(rows =>
    Object.fromEntries(Object.keys(rows[0]).map(k => [k,sum(rows.map(c => c[k]))])))
  const blend = (a,b,f) => (1-f)*a + f*b
  function compare(reprints, retouchShare, weight, predicted = false) {
    return byFamily.map(([rp,rt,rc],arm) => {
      const rate = key => blend(blend(rc[key], rt[key], retouchShare), rp[key], reprints)/2304
      const delivery = rate(predicted ? 'forecast' : 'actual')
      const all = rate(predicted ? 'predSure' : 'sure') * 4
      const score = blend(delivery, all, weight)
      const ceiling = blend(rate('hi'), rate('possibleSure') * 4, weight)
      return { arm, delivery, all, gap:rate('hi') - delivery, score, ceiling, shortfall:ceiling-score }
    })
  }
  function margin(...args) {
    const rows = compare(...args)
    return rows[2].score - rows[3].score
  }
  // One axis varies at a time. Both endpoints tied means a tie everywhere.
  function crossing(a,b) {
    if (Math.abs(a-b) < 1e-12) return Math.abs(a) < 1e-12 ? 'all' : null
    const root = a/(a-b)
    return root >= -1e-12 && root <= 1+1e-12 ? Math.max(0,Math.min(1,root)) : null
  }
  function accuracy(key) {
    const errors = cells.map(c => Math.abs(c[key] - c.actual)/768)
    return {
      gain:(totals[2][key] - totals[0][key])/6912,
      margin:(totals[2][key] - totals[3][key])/6912,
      mae:sum(errors)/36,
      perArm:arms.map((_,i) => sum(errors.filter((_,j) => j%4===i))/9)
    }
  }
  return { arms, families, budgets, cells, fees, free, totals, compare, margin, crossing, accuracy }
})()
