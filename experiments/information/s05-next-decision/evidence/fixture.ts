type Probe = {foreign:number,order:string,required:string}
type Scope = 'history' | 'endpoint'
type Policy = 'follow' | 'ignore'
type Timing = 'before' | 'after' | 'scorer'
type Settings = {timing:Timing, policy:Policy, writes:number, checks:number, scope:Scope}
type Verdict = boolean | null
type Port = {
  preview:(index:number)=>Verdict
  apply:(index:number)=>Verdict
  mayApply:()=>boolean
}
type Programs = Record<string,Build>
type Reply = { revision: number, account: 'active' | 'previous' }
type Meter = { decisions:number, permissions:number, comparisons:number, transitions:number, effects:number }
type Build = (meter:Meter, publish:(revision:number)=>void) => {
  writers: ((reply:Reply)=>void)[], read:()=>number
}

export function run(create:Build, orders:string[], foreign:number) {
  const costs: Meter = {decisions:0, permissions:0, comparisons:0, transitions:0, effects:0}
  const records: string[] = []
  for (const order of orders) {
    let action = '.'
    const store = create(costs, revision => {
      if (action !== '.') throw Error('Multiple writes in one delivery')
      action = String(revision)
    })
    let actions = ''
    let values = ''
    for (const token of order) {
      const revision = Number(token)
      const account = revision === foreign ? 'previous' : 'active'
      action = '.'
      store.writers[revision-1]({revision,account})
      actions += action
      values += store.read()
    }
    records.push(actions + values)
  }
  return {record:records.join(''),costs}
}

export function check(create:Build, probes:Probe[], scope:Scope) {
  let pass = true
  for (const probe of probes) {
    const {record} = run(create,[probe.order],probe.foreign)
    const ok = scope === 'history' ? record === probe.required :
      record.at(-1) === probe.required.at(-1)
    if (!ok) pass = false
  }
  return pass
}

// The controller knows only positions in its queue, the available writes
// and returned verdicts. No candidate identity or evaluation score is visible.
export function choose(count:number, policy:Policy, port:Port) {
  for (let i=0; i<count; i++) {
    const before = port.preview(i)
    if (policy === 'follow' && before === false && i+1<count) continue
    const after = port.apply(i)
    if (policy === 'follow' && after === false && port.mayApply()) continue
    return
  }
}

export function decide(programs:Programs, probes:Probe[], queue:string, config:Settings) {
  let installed = ''
  let locked = false
  let events = ''
  let checks = config.checks
  let writes = config.writes
  function report(id:string):Verdict {
    if (locked || checks === 0) return null
    checks--
    const pass = check(programs[id],probes,config.scope)
    events += '?' + id + (pass ? '+' : '-')
    return pass
  }
  choose(queue.length,config.policy,{
    preview(index) {
      return config.timing === 'before' ? report(queue[index]) : null
    },
    apply(index) {
      if (locked || writes === 0) throw Error('No write available')
      installed = queue[index]
      writes--
      events += '!' + installed
      return config.timing === 'after' ? report(installed) : null
    },
    mayApply() {
      return writes > 0
    }
  })
  locked = true
  if (!installed) throw Error('No final candidate')
  // Outside the controller's budget. The result never returns to choose().
  const scorer = check(programs[installed],probes,config.scope)
  return {events,installed,scorer}
}
