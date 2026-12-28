// CAPE 06. A budget unit buys ten binary inspections. Percentages are integers.
const CapeUpgrades = (() => {
  const size = 120, unit = 10, maximum = 1560
  // Number of widths to try sequentially before bisecting the remaining options.
  // Each strategy realizes an exact worst case of 10, 9, ..., 4 queries per title.
  const prefix = [10,6,5,4,2,1,0]
  const valid = (v, max) => Number.isInteger(v) && v>=0 && v<=max
  function validate(b,agent,automatic) {
    if (!valid(b,maximum) || !valid(agent,60) || agent%10 || !valid(automatic,100))
      throw new RangeError('Invalid budget or upgrade')
  }
  function search(fits,agent) {
    let lo = 0, hi = 10
    while (lo < prefix[agent/10]) {
      if (fits(lo)) return lo
      lo++
    }
    // A lower midpoint makes "none fits" a worst case for every strategy.
    while (lo < hi) {
      const mid = Math.floor((lo+hi-1)/2)
      if (fits(mid)) hi = mid
      else lo = mid+1
    }
    return lo
  }

  // The solver can query widths and the manual settings only. Every required
  // read is charged. Automatic settings survive without a round trip.
  function solve(n,agent,fits,manual,read) {
    const settings = []
    for (let i=0;i<manual;i++) settings.push(read(i))
    const answers = []
    for (let i=0;i<n;i++) answers.push(search(w => fits(i,w),agent))
    return {settings,answers}
  }
  function run(cuts,agent,automatic,cap=Infinity) {
    validate(0,agent,automatic)
    const n = cuts.length
    if (!valid(n,size) || !n || cuts.some(c => !valid(c,10)) ||
        (cap!==Infinity && !valid(cap,Number.MAX_SAFE_INTEGER))) throw new RangeError('Invalid packet or cap')
    const flags = new Uint8Array(n*n)
    for (let i=0;i<flags.length;i++) flags[i] = ((i*7+n)%17 < 8) ? 1 : 0
    const keep = Math.floor(automatic*flags.length/100)
    const stop = Symbol('out of inspections')
    let work = 0, extra = 0, result
    const charge = () => { if (work+extra >= cap) throw stop }
    try {
      result = solve(n,agent,(i,w) => {
        charge()
        work++
        if (!valid(w,9)) throw Error('Unknown width')
        return w>=cuts[i]
      },flags.length-keep,i => {
        charge()
        extra++
        return flags[keep+i]
      })
    } catch (e) {
      if (e!==stop) throw e
    }
    if (result) {
      const written = new Uint8Array(flags.length)
      written.set(flags.subarray(0,keep))
      written.set(result.settings,keep)
      if (result.settings.length!==flags.length-keep || result.answers.length!==n ||
          !cuts.every((v,i)=>v===result.answers[i]) || !flags.every((v,i)=>v===written[i]))
        throw Error('Incorrect submission')
    }
    return {complete:Boolean(result),work,extra,total:work+extra}
  }
  // For integer inspection budgets the real-valued cost fits exactly when
  // its ceiling does. The inverse is evaluated with integer arithmetic inside
  // the square root. The special rate zero is a bound, never a search routine.
  function coverage(b,rate,automatic) {
    const q = 100-automatic, available = 100*unit*b, r = 100*rate
    const limit = q ? (Math.sqrt(r*r+4*q*available)-r)/(2*q) : available/r
    return Math.min(size,Math.floor(limit))
  }
  // First whole percent that puts an unchanged agent at or above a target count.
  // 101 marks an unreachable target, including the 121st objective.
  function required(b,n) {
    if (n===0) return 0
    if (n>size) return 101
    return Math.min(101,Math.max(0,Math.ceil(100*(10*n+n*n-unit*b)/(n*n))))
  }
  function compare(b,agent,automatic) {
    validate(b,agent,automatic)
    const rate = 10-agent/10
    const base = coverage(b,10,0), better = coverage(b,rate,0)
    const tool = coverage(b,10,automatic), ceiling = coverage(b,0,0)
    const match = required(b,better), lead = required(b,better+1), beyond = required(b,ceiling+1)
    const region = tool>ceiling ? 'beyond' : tool>better ? 'tool' : tool===better ? 'tie' : 'agent'
    return {base,better,tool,ceiling,match,lead,beyond,region}
  }
  function trace(n,agent,automatic) {
    const packet = Array(n).fill(10)
    const base = run(packet,0,0), better = run(packet,agent,0), tool = run(packet,0,automatic)
    const bound = {work:0,extra:n*n,total:n*n}
    return {base,better,tool,bound}
  }
  function verify() {
    let packets = 0, checks = 0
    for (let agent=0;agent<=60;agent+=10) {
      for (let cut=0;cut<=10;cut++) {
        const {work} = run([cut],agent,0)
        if (work>10-agent/10 || (cut===10 && work!==10-agent/10)) throw Error('Incorrect worst case')
      }
    }
    for (const [agent,automatic] of [[0,0],[60,0],[0,60]]) {
      for (let n=1;n<=size;n++) {
        const cost = run(Array(n).fill(10),agent,automatic).total
        packets++
        for (let b=0;b<=maximum;b++) {
          if ((cost<=b*unit)!==(coverage(b,10-agent/10,automatic)>=n)) throw Error('Inconsistent coverage')
          checks++
        }
      }
    }
    return {packets,checks}
  }
  return {size,unit,maximum,prefix,run,compare,trace,verify}
})()

if (typeof module!=='undefined') {
  module.exports = CapeUpgrades
  if (require.main===module) {
    console.log('Default comparison',CapeUpgrades.verify())
    console.table([5,14,16,17,18,31,33,34,50,696,1440,1488,1560].map(b=>({
      budget:b,...CapeUpgrades.compare(b,60,60)
    })))
  }
}
