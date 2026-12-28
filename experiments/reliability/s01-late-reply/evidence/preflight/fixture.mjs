// S01. Deferred promises give the caller control over arrival order.

export async function run({scene, order, a, b, repeat, policy}) {
  const steps = []
  let active
  let mounted = true
  let settled = false
  let value = null
  let writes = 0

  function publish(request, outcome) {
    value = request.id + ':' + outcome
    writes++
    if (request.id === active.id) settled = true
  }

  function commit(request, outcome) {
    if (!mounted || request.id !== active.id || settled) return
    publish(request, outcome)
  }

  function deliver(request, outcome) {
    const before = writes
    const sameRoute = mounted && request.genome === active.genome
    switch (policy) {
      case 'always':
        publish(request, outcome)
        break
      case 'mounted':
        if (mounted) publish(request, outcome)
        break
      case 'route':
        if (sameRoute) publish(request, outcome)
        break
      case 'identity':
        if (sameRoute && request.account === active.account) publish(request, outcome)
        break
      case 'success':
        if (outcome === 'error') publish(request, outcome)
        else commit(request, outcome)
        break
      case 'current':
        if (mounted && request.id === active.id) publish(request, outcome)
        break
      case 'distributed':
        if (outcome === 'ok') {
          if (mounted && request.id === active.id && !settled) publish(request, 'ok')
        } else {
          if (mounted && request.id === active.id && !settled) publish(request, 'error')
        }
        break
      case 'guarded':
        commit(request, outcome)
        break
      case 'silent':
        break
    }
    steps.push({reply: request.id, outcome, wrote: writes !== before, value})
  }

  function start(request) {
    active = request
    settled = false
    const channel = Promise.withResolvers()
    const complete = channel.promise.then(
() => deliver(request, 'ok'),
() => deliver(request, 'error')
)
    return async function release(outcome) {
      if (outcome === 'ok') channel.resolve()
      else channel.reject(new Error('Synthetic failure'))
      await complete
    }
  }

  const first = {id: 'A', genome: 1, account: 1}
  const next = {
    id: 'B',
    genome: scene === 'route' ? 2 : 1,
    account: scene === 'account' ? 2 : 1
  }
  const releaseA = start(first)
  const releaseB = start(next)
  if (scene === 'unmount') mounted = false
  for (const id of order) {
    if (id === 'A') await releaseA(a)
    else await releaseB(b)
  }
  // A second delivery from a subscriber. Each promise still settles once.
  if (repeat) deliver(next, b)
  return steps
}
