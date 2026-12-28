// CAPE 10C. The environment owns hidden events. The controller sees only
// responses, checkpoint state and the contract declared before execution.
const Cape10C = (planner => {
  'use strict'
  const modes = Object.freeze(['direct', 'isolated', 'verified'])
  const PAUSE = 1, TIMEOUT = 2, NOTE = 4, PARTIAL_OK = 8
  const masks = Object.freeze([0,1,2,3,4,5,6,7,9,11,13,15])
  const cache = new Map()
  const eventSets = new Map()
  const byMode = f => Object.fromEntries(modes.map(m => [m, f(m)]))
  const profiles = f => Object.freeze(Object.fromEntries(masks.map(m => [m, f(m)])))

  function checkMask(mask) {
    if (!masks.includes(mask)) throw RangeError('Invalid disturbance profile')
  }

  // An adversary can omit any event, place each enabled event once,
  // or combine the events in a single attempt. No probabilities.
  function schedules(d, mask) {
    if (!Number.isInteger(d) || d < 0 || d > 7) throw RangeError('Invalid path length')
    checkMask(mask)
    const key = d * 16 + mask
    if (eventSets.has(key)) return eventSets.get(key)
    const pauses = [0], timeouts = [0], result = []
    if (mask & PAUSE) for (let i = 1; i < d; i++) pauses.push(i)
    if (mask & TIMEOUT) for (let i = 1; i <= d; i++) timeouts.push(-i, i)
    for (const pause of pauses) for (const timeout of timeouts) {
      for (const note of d && (mask & NOTE) ? [false,true] : [false])
        result.push(Object.freeze({pause, timeout, note}))
    }
    eventSets.set(key, Object.freeze(result))
    return eventSets.get(key)
  }

  // Policy for one attempt. Apart from the two named negative controls,
  // no second edit is allowed until the first has been reconciled.
  function execute(api, orders, mode, mask, probe) {
    if (!orders.length) return
    const reserve = mode === 'isolated' && (mask & NOTE) && probe !== 'unreserved'
    if (reserve) api.call('reserve')
    if (mode !== 'direct') api.call('open')
    for (let i = 1; i <= orders.length; i++) {
      const reply = api.call('edit', i)
      if (reply === 'unknown') {
        if (mode === 'verified' || probe === 'blind' || api.call('inspect', i) !== orders[i-1].state)
          api.call('retry', i)
      }
      if (!api.checkpoint(i)) return
    }
    if (mode !== 'direct' && api.call('publish') === 'stale') {
      api.call('refresh')
      api.call('publish')
    }
    if (reserve) api.call('release')
    api.call('verify')
  }

  function simulate(start, target, orders, mode, mask, event, probe) {
    const trace = [], applied = new Set()
    const direct = mode === 'direct', keyed = mode === 'verified'
    let live = start, draft = null, note = 0, draftNote = null
    let reserved = false, queued = false, arrived = false, checked = false
    let fault = null
    const working = () => direct ? live : draft
    function call(op, step = 0) {
      let detail = '', response = 'ok'
      const publication = direct ? op === 'edit' && step === orders.length : op === 'publish'
      if (event.note && !arrived && publication) {
        arrived = true
        if (reserved) queued = true
        else note = 1
      }
      switch (op) {
        case 'reserve':
          reserved = true
          detail = 'Reserve the writer. A new note will wait.'
          break
        case 'open':
          draft = live
          draftNote = note
          detail = 'Copy the order and note into a private draft.'
          break
        case 'edit':
        case 'retry': {
          const action = orders[step-1]
          const timeout = op === 'edit' && Math.abs(event.timeout) === step
          const duplicate = applied.has(step)
          detail = (op === 'retry' ? 'Retry ' : '') + '#' + step + ' · ' +
            (action.kind === 'swap' ? 'Swap ' : 'Move ') + (action.from+1) +
            (action.kind === 'swap' ? ' & ' : ' → ') + (action.to+1)
          if (timeout && event.timeout < 0) detail += ' · dropped'
          else if (duplicate && keyed) detail += ' · receipt returned, no second edit'
          else {
            const next = planner.apply(working(), action)
            if (direct) live = next
            else draft = next
            if (duplicate) fault = 'duplicate'
            applied.add(step)
            if (timeout) detail += ' · applied, reply lost'
          }
          if (timeout) response = 'unknown'
          break
        }
        case 'inspect':
          response = working()
          detail = 'Read the working order · ' + (response === orders[step-1].state ? 'already applied' : 'retry needed')
          break
        case 'resume':
          response = working()
          detail = 'Reattach and read the durable working order.'
          break
        case 'publish':
          if (keyed && draftNote !== note) {
            response = 'stale'
            detail = 'Version changed. Keep the draft private.'
          } else {
            if (draftNote !== note) fault = 'overwrite'
            live = draft
            note = draftNote
            detail = keyed ? 'Publish on matching version.' : 'Replace the shared snapshot.'
          }
          break
        case 'refresh':
          draftNote = note
          detail = 'Read the new note and revision. Keep the draft order.'
          break
        case 'release':
          reserved = false
          detail = queued ? 'Release the writer and apply the queued note.' : 'Release the writer.'
          if (queued) note = 1
          queued = false
          break
        case 'verify':
          checked = live === target && note === Number(event.note) && !reserved && !queued
          detail = checked ? 'Read back the target and protected note.' : 'Readback mismatch.'
          break
        default: throw Error('Unknown operation')
      }
      trace.push({op, step, detail, live, draft, note, draftNote, queued, response})
      return response
    }
    function checkpoint(i) {
      if (i !== event.pause) return true
      trace.at(-1).pause = true
      if (!(mask & PARTIAL_OK) && live !== start && live !== target) {
        fault = 'partial'
        return false
      }
      if (call('resume', i) !== orders[i-1].state) {
        fault ||= 'resume mismatch'
        return false
      }
      return true
    }
    execute({call, checkpoint}, orders, mode, mask, probe)
    if (orders.length && !checked && !fault) fault = 'unverified'
    return {status:fault ? 'unsafe' : 'success', cost:trace.length, fault, trace}
  }

  // Diagnostic replays are deliberately uncapped. A failed trace illustrates
  // why admission must refuse a target. It never earns coverage.
  function run(target, mode, mask, event, probe = 'normal') {
    if (!modes.includes(mode) || !['normal','blind','unreserved'].includes(probe))
      throw RangeError('Invalid execution protocol')
    if (typeof target !== 'string') throw RangeError('Invalid order')
    const orders = planner.path(target.length, 'both', target)
    if (!event || !schedules(orders.length,mask).some(e =>
      e.pause === event.pause && e.timeout === event.timeout && e.note === event.note))
      throw RangeError('Schedule outside the selected disturbance profile')
    return simulate('ABCDEFGH'.slice(0,target.length), target, orders, mode, mask, event, probe)
  }

  // Each edit changes the order of distinct cards. Disturbances
  // address logical edit boundaries, so every shortest path of length d
  // has the same protocol tree. Enumerate it once per length and size.
  function measure(start, target, mode, mask) {
    const orders = planner.path(target.length, 'both', target)
    let limit = 0
    for (const event of schedules(orders.length,mask)) {
      const outcome = simulate(start, target, orders, mode, mask, event, 'normal')
      if (outcome.status !== 'success') limit = null
      else if (limit !== null) limit = Math.max(limit, outcome.cost)
    }
    return limit
  }

  function experiment(n) {
    if (cache.has(n)) return cache.get(n)
    const source = planner.experiment(n)
    const counts = source.stats.both.histogram.filter(Boolean)
    const classes = counts.map((count,d) => {
      const {target} = source.rows.find(row => row.both === d)
      const limits = profiles(mask => Object.freeze(byMode(mode => measure(source.start, target, mode, mask))))
      return Object.freeze({d, count, target, limits})
    })
    const rows = source.rows.map(({target,both:d}) => Object.freeze({target,d,limits:classes[d].limits}))
    const data = Object.freeze({n,start:source.start,classes:Object.freeze(classes),rows:Object.freeze(rows)})
    cache.set(n,data)
    return data
  }

  function at(n, mask, budget) {
    checkMask(mask)
    if (!Number.isSafeInteger(budget) || budget < 0) throw RangeError('Invalid budget')
    const {classes} = experiment(n)
    return byMode(mode => {
      const totals = {success:0, refused:0, over:0}
      for (const {count,limits} of classes) {
        const limit = limits[mask][mode]
        totals[admit(limit,budget)] += count
      }
      return totals
    })
  }
  // Admission depends on the contract, never on which hidden event will occur.
  // A refusal leaves the workspace untouched. An insufficient budget is a
  // separate outcome even if a particular lucky trace would have fitted.
  function admit(limit, budget) {
    if (!Number.isSafeInteger(budget) || budget < 0) throw RangeError('Invalid budget')
    if (limit === null) return 'refused'
    if (!Number.isSafeInteger(limit) || limit < 0) throw RangeError('Invalid call limit')
    return limit > budget ? 'over' : 'success'
  }

  return Object.freeze({modes,masks,schedules,run,experiment,at,admit})
})(typeof module !== 'undefined' && module.exports ? require('../10a-interfaces/model.js') : Cape10A)

if (typeof module !== 'undefined' && module.exports) module.exports = Cape10C
