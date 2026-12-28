// S01. Deferred promises give the caller control over arrival order.
type Key = 'A' | 'B'
type Outcome = 'ok' | 'error'
type Policy = 'always' | 'mounted' | 'route' | 'identity' | 'success' | 'current' | 'distributed' | 'guarded' | 'silent'
type Trial = {
  scene: 'route' | 'account' | 'refresh' | 'unmount'
  order: 'AB' | 'BA'
  a: Outcome
  b: Outcome
  repeat: boolean
  policy: Policy
}
type Request = { id: Key, genome: number, account: number }
type Snapshot = { reply: Key, outcome: Outcome, wrote: boolean, value: string | null }

export async function run({scene, order, a, b, repeat, policy}: Trial) {
  const steps: Snapshot[] = []
  let active: Request
  let mounted = true
  let settled = false
  let value: string | null = null
  let writes = 0

  function publish(request: Request, outcome: Outcome) {
    value = request.id + ':' + outcome
    writes++
    if (request.id === active.id) settled = true
  }

  function commit(request: Request, outcome: Outcome) {
    if (!mounted || request.id !== active.id || settled) return
    publish(request, outcome)
  }

  function deliver(request: Request, outcome: Outcome) {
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

  function start(request: Request) {
    active = request
    settled = false
    const channel = Promise.withResolvers<void>()
    const complete = channel.promise.then(
      () => deliver(request, 'ok'),
      () => deliver(request, 'error')
    )
    return async function release(outcome: Outcome) {
      if (outcome === 'ok') channel.resolve()
      else channel.reject(new Error('Synthetic failure'))
      await complete
    }
  }

  const first: Request = {id: 'A', genome: 1, account: 1}
  const next: Request = {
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
