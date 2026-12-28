

export function run(modules, k, policy, order) {
  let display = 0
  const cache = new Map()
  let actions = ''
  let snapshots = ''
  let action = '.'
  function write(token) {
    if (action !== '.') throw Error('Multiple publications')
    action = token
  }
  const port = {
    propose(id) {
      if (policy === 'newest' && id <= display) return
      if (policy === 'target' && id !== k) return
      display = id
      write(String(id))
    },
    save(id) {
      if (cache.has(id)) throw Error('Duplicate cache publication')
      cache.set(id,id)
      write(String.fromCharCode(96+id))
    }
  }
  for (const next of order) {
    action = '.'
    modules[Number(next)-1].deliver(port)
    actions += action
    snapshots += display
  }
  return actions + snapshots
}
