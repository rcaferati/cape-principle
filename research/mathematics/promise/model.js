// Standalone so the same enumeration runs from a local file and in Node.
globalThis.promiseModel = (() => {
  const flips = {
    four: ['123458', '623458', '723458', '812345'],
    control: ['182345', '682345', '782345', '812345']
  }
  const codes = ['rank', 'parity', 'four', 'control']
  const logs = []
  function extend(h) {
    if (h.length < 6) {
      for (const digit of '12345678') if (!h.includes(digit)) extend(h + digit)
      return
    }
    const ids = [...h].sort()
    const m = +ids[5]
    // If the visible suffix omits m, the oldest ID must be m.
    let highest = m
    while (h.slice(1).includes(String(highest))) highest--
    logs.push({ h, m, second: ids[4], rank: Number(+h[0] !== highest) })
  }
  extend('')
  const n = logs.length
  function changed(code, h) {
    if (code === 'rank') return false
    return code === 'parity' ? +h[5] % 2 === 0 : flips[code].includes(h)
  }
  function evaluate(code) {
    const bits = logs.map(({ h, rank }) => rank ^ Number(changed(code, h)))
    const available = new Uint8Array(n)
    const rows = []
    // Work backwards. Mark each history that will permit both answers at t=5.
    // Earlier promises use those flags, never the answer in the hidden log.
    for (let t = 5; t >= 0; t--) {
      const cells = new Map()
      const keys = logs.map(({ h, m, second }, i) => {
        const key = String(m) + bits[i] + h.slice(6 - t)
        if (!cells.has(key)) cells.set(key, { size: 0, second, both: 0 })
        const cell = cells.get(key)
        cell.size++
        if (cell.second !== second) cell.second = null
        return key
      })
      keys.forEach((key, i) => {
        const cell = cells.get(key)
        if (t === 5) available[i] = Number(cell.size === 1)
        cell.both += available[i]
      })
      const row = { code, t, promise: 0, audit: 0, withdraw: 0, groups: [] }
      for (const [key, cell] of cells) {
        if (cell.size === cell.both) row.promise += cell.size
        if (cell.size === 1) row.audit++
        if (cell.second !== null) row.withdraw += cell.size
        if (t === 0) row.groups.push([+key[0], +key[1], cell.size, cell.both])
      }
      row.groups.sort(([m, b], [m2, b2]) => m - m2 || b - b2)
      rows.unshift(row)
    }
    const edits = (flips[code] || []).map(h => {
      const i = logs.findIndex(log => log.h === h)
      return { h, from: logs[i].rank, to: bits[i], both: Boolean(available[i]) }
    })
    return { rows, edits, changes: logs.filter((log, i) => log.rank !== bits[i]).length }
  }
  const models = Object.fromEntries(codes.map(code => [code, evaluate(code)]))
  function admitted(code, basisPoints) {
    return models[code].rows[0].groups.reduce((sum, [, , size, both]) =>
      sum + (both * 10000 >= size * basisPoints ? size : 0), 0)
  }
  // For each maximum, compare available singleton labels with labels safe
  // across every possible suffix. This varies the budget, unlike evaluate().
  const frontier = []
  for (let reads = 0; reads <= 6; reads++) {
    const groups = new Map()
    for (const { h, m } of logs) {
      if (!groups.has(m)) groups.set(m, new Map())
      const sizes = groups.get(m)
      const key = h.slice(6 - reads)
      sizes.set(key, (sizes.get(key) || 0) + 1)
    }
    for (let bits = 0; bits <= 14; bits++) {
      const k = 2 ** bits
      let both = 0, promised = 0
      for (const sizes of groups.values()) {
        const overloaded = [...sizes.values()].some(size => size > k)
        for (const size of sizes.values()) {
          both += size <= k ? size : k - 1
          promised += overloaded ? Math.min(size, k - 1) : size
        }
      }
      frontier.push({ reads, bits, both, promised })
    }
  }
  return { n, codes, models, admitted, frontier }
})()
