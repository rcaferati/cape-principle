// Counts, not rounded percentages. Python independently partitions all transcripts.
globalThis.observationWindow = (() => {
  const series = (last, fn) => Array.from({ length: last + 1 }, (_, i) => fn(i))
  function compare(n, fee, budget) {
    if (![n, fee, budget].every(Number.isInteger) ||
        n < 1 || n > 8 || fee < 0 || fee > 4 || budget < 1 || budget > 10)
      throw new RangeError('Use 1–8 neighbors, setup 0–4 and 1–10 calls.')
    const total = 2 ** (n + 1)
    function schedule(name, overhead, probes, both, delivered, promise) {
      const byObservation = series(n + 1, i => promise(Math.min(i, probes)))
      const byCall = series(budget, c => byObservation[Math.min(probes, Math.max(0, c - overhead))])
      return { name, overhead, probes, both, delivered, byObservation, byCall }
    }
    const r = Math.min(budget - 1, n + 1)
    const resolved = i => total - total / 2 ** i
    const both = r === n + 1 ? total : resolved(r)
    const reads = schedule('reads', 1, r, both, r < 2 ? 2 * both : total + both,
      i => both === total ? total : resolved(i))
    let receipt = null
    if (budget >= fee + 2) {
      const probes = Math.min(2, budget - fee - 1)
      const safe = probes === 2 ? total : total / 2 + 2
      receipt = schedule('receipt', fee + 1, probes, safe, total + safe,
        i => safe === total || i > 0 ? safe : 0)
    }
    return { total, reads, receipt }
  }
  return { compare }
})()
