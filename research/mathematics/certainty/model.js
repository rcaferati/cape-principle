// Local file and Node entry point. The browser constructs witnesses from the
// six score families. The independent verifier searches all raw cue programs.
globalThis.certainty = (() => {
  const opening = '000000'
  const rules = ['arrival', 'ensemble', 'ordered', 'paid']
  const properties = ['path', 'tracks', 'final']
  const labels = ['Kick', 'Snare', 'Hi-hat', 'Bass', 'Piano', 'Strings', 'Ensemble']
  const perms = [[], [[0]], [[0,1],[1,0]], [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]]
  const cost = (word, rule) => word.length + Number(rule === 'paid')

  // Each cue is a [track, phrase] pair. Track six broadcasts to all six parts.
  function witness(score) {
    if (!/^[0-3]{6}$/.test(score) || score === opening) return null
    for (const base of '0123') {
      const word = base === '0' ? [] : [[6, base]]
      for (let i = 0; i < 6; i++) if (score[i] !== base) word.push([i, score[i]])
      if (word.length <= 3) return word
    }
    return null
  }
  function project(path, property) {
    if (property === 'final') return path.at(-1)
    if (property === 'path') return path.join(' ')
    if (property !== 'tracks') throw Error('Unknown forecast property')
    return [...opening].map((initial, i) => path.reduce((s, state) =>
      s.at(-1) === state[i] ? s : s + state[i], initial)).join(' ')
  }
  function deliveries(word, rule) {
    if (!rules.includes(rule) || !perms[word.length]?.length) throw Error('Invalid program')
    if (cost(word, rule) > 3) return []
    return perms[word.length].map(arrival => {
      let applied = arrival
      if (rule === 'ensemble') {
        const all = i => word[i][0] === 6
        applied = [...arrival.filter(all), ...arrival.filter(i => !all(i))]
      } else if (rule !== 'arrival') applied = perms[word.length][0]
      let state = opening
      const path = applied.map(index => {
        const [part, value] = word[index]
        state = part === 6 ? value.repeat(6) : state.slice(0, part) + value + state.slice(part + 1)
        return state
      })
      return { arrival, applied, path }
    })
  }
  const scores = []
  const rows = Object.fromEntries(rules.map(rule => [rule, []]))
  const categories = {}
  for (let i = 1; i < 4096; i++) {
    const score = i.toString(4).padStart(6, '0')
    const word = witness(score)
    if (!word) continue
    scores.push(score)
    categories[score] = word[0][0] === 6 ? 'T' + (word.length - 1) : 'S' + word.length
    for (const rule of rules) {
      const records = deliveries(word, rule)
      if (!records.length || !records.every(r => r.path.at(-1) === score)) continue
      const counts = properties.map(p => new Set(records.map(r => project(r.path, p))).size)
      rows[rule].push([score, ...counts])
    }
  }
  function eligible(rule, cap, property = 'path') {
    const idx = properties.indexOf(property) + 1
    if (!idx || !Number.isInteger(cap) || cap < 1) throw Error('Invalid limit')
    return new Set(rows[rule].filter(row => row[idx] <= cap).map(row => row[0]))
  }
  return { opening, rules, labels, scores, categories, rows, witness, project, cost, deliveries, eligible }
})()
