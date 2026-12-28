// Three independent reads. Each publish() replaces the visible row.
// Use the same routines from Node and the offline demo.
const methods = {
  async append(ids, load, publish) {
    const row = []
    await Promise.all(ids.map(async id => {
      const card = await load(id)
      row.push(card)
      publish(row)
    }))
  },

  async slots(ids, load, publish) {
    const row = []
    await Promise.all(ids.map(async (id, index) => {
      row[index] = await load(id)
      publish(row.filter(card => card !== undefined))
    }))
  },

  async fixed(ids, load, publish) {
    const cards = await Promise.all(ids.map(load))
    publish(cards.sort())
  },

  async ordered(ids, load, publish) {
    const cards = await Promise.all(ids.map(load))
    publish(cards)
  }
}

// The harness controls the order in which outstanding reads complete.
// No random delays. Each completion queues the corresponding promise reactions.
async function replay(method, request, completion) {
  const gates = new Map()
  const load = id => new Promise(resolve => gates.set(id, resolve))
  const writes = []
  const finished = methods[method]([...request], load, row => writes.push(row.join('')))
  if (gates.size !== request.length || [...completion].sort().join('') !== [...request].sort().join('')) {
    throw Error('All distinct requested IDs must be pending before the first completion')
  }
  for (const id of completion) {
    gates.get(id)(id)
    // Yield to the microtask queue before releasing the next read.
    await Promise.resolve()
  }
  await finished
  return writes
}

function permutations(s) {
  if (s.length === 0) return ['']
  return [...s].flatMap((x, i) =>
    permutations(s.slice(0, i) + s.slice(i + 1)).map(rest => x + rest))
}

async function experiment(ids = 'ABC') {
  const orders = permutations(ids)
  const rows = []
  for (const method of Object.keys(methods)) {
    for (const request of orders) {
      for (const completion of orders) {
        const writes = await replay(method, request, completion)
        rows.push({ method, request, completion, writes })
      }
    }
  }
  return rows
}

if (typeof module !== 'undefined' && require.main === module) {
  const ids = process.argv[2] || 'ABC'
  if (!/^(AB|ABC|ABCD)$/.test(ids)) throw Error('Use node demo.js [AB|ABC|ABCD]')
  experiment(ids).then(rows => {
    if (process.argv.includes('--json')) console.log(JSON.stringify(rows))
    else console.table(rows.map(row => ({ ...row, writes: row.writes.join(' -> ') })))
  })
}
