// Each request copies one entry of the source into a new destination row.
// Only the source simulator sees the transition letters.
const MemoryLab = (() => {
  'use strict'
  const modes = ['fresh','cached','entry','document']
  const presets = {
    unique:'NNNNNNNNN', stable:'NRRRRRRRR', churn:'NMMMMMMMM',
    unrelated:'NUUUUUUUU', mixed:'NRMRUMRMR', early:'NMMMRRRRR', late:'NRRRRRMMM'
  }
  const grid = {pages:[1,2,4,8], edit:[1,2,4], probe:[0,1,2,4]}
  const value = (key,rev) => key + '·' + rev

  // The only operations a client can perform are reads, probes and guarded
  // commits. A commit charges for staging work even when it rejects a draft.
  function source() {
    let index = -1, revision = 0, stamp = 0
    const key = () => String.fromCharCode(65 + index)
    const read = () => ({key:key(),value:value(key(),revision),revision,stamp})
    const probe = scope => scope === 'entry' ? revision : stamp
    const commit = draft => draft.key === key() && draft.revision === revision
    function request(event) {
      if (event !== 'R') stamp++
      if (event === 'N') { index++; revision = 1 }
      if (event === 'M') revision++
      return key()
    }
    return {request,client:{read,probe,commit},audit:read}
  }

  function validate(word,pages,edit,probe,mode) {
    if (typeof word !== 'string' || !/^N[NRUM]{0,19}$/.test(word)) throw RangeError('Start with N and use 1–20 events')
    if (![pages,edit,probe].every(n => Number.isInteger(n) && n<=32 && n>=0) ||
      !pages || !edit || !modes.includes(mode)) throw RangeError('Invalid price or policy')
  }

  // This policy sees the request key and the results of its charged calls.
  // It never sees the workload, the oracle read or future transitions.
  function execute(server,key,cache,mode,pages,edit,probe) {
    const phases = []
    const spend = (reason,calls) => phases.push([reason,calls])
    const loadEntry = () => {
      spend('read',pages)
      const entry = server.read()
      if (mode !== 'fresh') {
        spend('store',1)
        cache = entry
      }
      return entry
    }
    const candidate = cache?.key === key ? cache : null
    let observed = null
    let draft = candidate
    if (candidate && mode !== 'cached') {
      spend('validate',probe)
      observed = server.probe(mode)
      const prior = mode === 'entry' ? candidate.revision : candidate.stamp
      if (observed !== prior) {
        spend('invalidate',1)
        draft = null
      }
    }
    if (!draft) draft = loadEntry()
    const proposal = draft.value
    if (!server.commit(draft)) {
      spend('reject',edit)
      spend('invalidate',1)
      draft = loadEntry()
      if (!server.commit(draft)) throw Error('Source changed during recovery')
    }
    spend('commit',edit)
    const cost = phases.reduce((t,[,n]) => t+n,0)
    return {cache,transaction:{candidate,observed,proposal,answer:draft.value,phases,cost}}
  }

  function run(word,pages,edit,probe,mode) {
    validate(word,pages,edit,probe,mode)
    const document = source()
    let cache = null, total = 0
    return Array.from(word,(event,i) => {
      const key = document.request(event)
      const {cache:next,transaction} = execute(document.client,key,cache,mode,pages,edit,probe)
      cache = next
      total += transaction.cost
      return {row:i+1,event,truth:document.audit(),...transaction,total}
    })
  }

  function compare(word,pages,edit,probe) {
    return modes.map(mode => run(word,pages,edit,probe,mode))
  }
  function completions(trace,budget) {
    if (!Number.isSafeInteger(budget) || budget<0) throw RangeError('Invalid call budget')
    const firstMiss=trace.findIndex(t=>t.total>budget || t.answer!==t.truth.value)
    return firstMiss<0 ? trace.length : firstMiss
  }

  // Compact the exhaustive sweep by sharing identical cumulative cost vectors.
  // Preserve an ordered reference for every prefix of every schedule.
  function sweep() {
    const prices = []
    for (const p of grid.pages) for (const k of grid.edit) for (const v of grid.probe)
      prices.push([p,k,v])
    const schedules = []
    const costs = []
    const index = new Map()
    const winners = {fresh:0,cached:0,entry:0,document:0,tie:0}
    function visit(word) {
      const matrix = Array.from(word,() => [])
      for (const price of prices) {
        const runs = compare(word,...price)
        matrix.forEach((row,i) => row.push(runs.map(trace => trace[i].total)))
        const last = matrix.at(-1).at(-1)
        const low = Math.min(...last)
        const winner = last.filter(n => n === low).length>1 ? 'tie' : modes[last.indexOf(low)]
        winners[winner]++
      }
      const prefixes = matrix.map(row => {
        const code = JSON.stringify(row)
        if (!index.has(code)) {
          index.set(code,costs.length)
          costs.push(row)
        }
        return index.get(code)
      })
      schedules.push({word,prefixes})
      if (word.length<5) for (const ch of 'NRUM') visit(word+ch)
    }
    visit('N')
    const examples = Object.entries(presets).map(([name,word]) => {
      const traces = compare(word,4,4,1)
      const totals = traces.map(trace => trace.map(x => x.total))
      return {name,word,totals,at40:traces.map(t => completions(t,40))}
    })
    return {modes,prices,schedules,costs,winners,examples}
  }
  return Object.freeze({modes,presets,run,compare,completions,sweep})
})()
if (typeof module !== 'undefined' && module.exports) module.exports = MemoryLab
