// CAPE 07. Keep the CAPE 06 task, agents, flag reader and cost unit unchanged.
const CapeInteraction = (function (source) {
  'use strict'
  const {size,unit,maximum} = source
  const keys = ['original','agent','tool','joint']
  // Positive root of r*n + (1-p/100)*n² = 10b. With whole costs, rounding
  // the remaining setting reads up does not change which integer sizes fit.
  function capacity(b,r,p) {
    const c = 100-p, s = 100*r, t = 100*unit*b
    return c ? (Math.sqrt(s*s+4*c*t)-s)/(2*c) : t/s
  }

  function compare(b,a,p) {
    const {base:original,better:agent,tool} = source.compare(b,a,p)
    const joint = Math.min(size,Math.floor(capacity(b,10-a/10,p)))
    const additive = agent+tool-original
    const multiplicative = original ? agent*tool/original : null
    const overlap = Math.min(agent,tool)-original
    const together = joint-Math.max(agent,tool)
    const interaction = joint-additive
    // Compare integers, including when the displayed prediction is rounded.
    const cross = original ? joint*original-agent*tool : null
    let relation
    if (!original) relation = 'undefined'
    else if (interaction<0) relation = 'below'
    else if (interaction===0) relation = cross===0 ? 'both' : 'additive'
    else if (cross<0) relation = 'between'
    else if (cross===0) relation = 'multiplicative'
    else relation = 'above'
    return {original,agent,tool,joint,additive,multiplicative,overlap,together,interaction,cross,relation}
  }

  function continuous(b,a,p) {
    source.compare(b,a,p) // same allowed control settings as the discrete model
    const rate = 10-a/10
    const original = capacity(b,10,0), agent = capacity(b,rate,0)
    const tool = capacity(b,10,p), joint = capacity(b,rate,p)
    return {original,agent,tool,joint,additive:agent+tool-original,
      multiplicative:original ? agent*tool/original : null}
  }

  function traces(cuts,a,p,cap=Infinity) {
    return {
      original:source.run(cuts,0,0,cap),
      agent:source.run(cuts,a,0,cap),
      tool:source.run(cuts,0,p,cap),
      joint:source.run(cuts,a,p,cap)
    }
  }

  // These categories partition all 120 packet sizes, not just the gains.
  function category(result,n) {
    if (n<=result.original) return 'original'
    if (n<=Math.min(result.agent,result.tool)) return 'overlap'
    if (n<=result.agent) return 'agent'
    if (n<=result.tool) return 'tool'
    if (n<=result.joint) return 'together'
    return 'out'
  }

  // Independently execute all four strategies and compare the observed
  // successes for each packet size against the inverse predictions.
  function verify(a=60,p=99) {
    const records = Array.from({length:size},(_,i)=>traces(Array(i+1).fill(10),a,p))
    for (const {original,agent,tool,joint} of records) {
      if (original.total+joint.total!==agent.total+tool.total)
        throw Error('Nonadditive inspection savings')
    }
    let checks=0
    for (let b=0;b<=maximum;b++) {
      const result=compare(b,a,p)
      for (const key of keys) for (let i=0;i<size;i++) {
        const trace=records[i][key]
        if (!trace.complete || (trace.total<=b*unit)!==(i<result[key]))
          throw Error('Trace mismatch at budget '+b+' and size '+(i+1))
        checks++
      }
    }
    return {packets:size*keys.length,checks}
  }
  return {size,unit,maximum,keys,compare,continuous,category,traces,verify}
})(typeof module==='undefined' ? CapeUpgrades : require('../06-upgrades/model.js'))

if (typeof module!=='undefined') {
  module.exports = CapeInteraction
  if (require.main===module) {
    console.log('At 60% less search work and 99% preservation',CapeInteraction.verify())
    console.table([[50,99],[50,60],[29,10],[29,40],[29,50],[29,60],[696,60]].map(([b,p])=>{
      const {original,agent,tool,joint,additive,multiplicative,interaction,relation}=CapeInteraction.compare(b,60,p)
      return {budget:b,preserve:p,original,agent,tool,joint,additive,multiplicative,interaction,relation}
    }))
  }
}
