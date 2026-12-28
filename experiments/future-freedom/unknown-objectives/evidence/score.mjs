// All extrema consider deterministic buy/skip choices, no prior.
export const controls = [
  {id:'start-tight',stages:[[1,'L']],finish:'L'},
  {id:'ignore',stages:[[1,'A']],finish:'A'},
  {id:'late',stages:[[1,'D']],finish:'I'},
  {id:'repeated',stages:[[1,'I'],[1,'D']],finish:'I'}
]

export function score(world, briefs, bounds, cases, probes, predictions) {
  const gain = (c,i)=>c.base[0]-c.runs[i][0]
  const count = (xs,p)=>xs.filter(p).length
  const families = [...new Set(briefs.map(b=>b.family))]
  const groups = [null,...families].map(family=>({
    family, members:cases.filter((_,j)=>!family || briefs[j].family===family)
  }))
  const profiles = bounds.map(({cache,mode,upper},i)=>({
    cache,mode,groups:groups.map(({family,members})=>{
      const values=members.map(c=>gain(c,i))
      const min=Math.min(...values), max=Math.max(...values)
      // Skip on a forecast tie. Both decisions count as optimal on observed ties.
      const excess=world.prices.map(s=>{
        const keep=Math.max(0,s-min), skip=Math.max(0,max-s)
        return (2*s < upper ? keep : skip) - Math.min(keep,skip)
      })
      return {family,min,max,helped:count(values,v=>v>0),full:count(values,v=>v===upper),excess}
    })
  }))
  const tests=[
    gain(probes[0],0)===8,
    probes[1].runs.every(([x])=>x===probes[1].base[0]),
    gain(probes[2],7)===9 && gain(probes[2],6)===0,
    gain(probes[3],8)===13 && gain(probes[3],7)===9
  ]
  const main=profiles[0].groups
  const measures={
    outside:bounds.reduce((n,b,i)=>n+count(cases,(c)=>{
      const visits=briefs[c.id-1].stages.reduce((v,stage)=>v+stage[0],1)
      return gain(c,i)<0 || gain(c,i)>b.byLeg[visits-1]
    }),0),
    openingViolations:[8,5,4].reduce((n,x,i)=>n+count(cases,c=>gain(c,3*i)>x),0),
    controlsPassed:count(tests,Boolean),
    helped:main[0].helped, full:main[0].full,
    familiesTight:count(main.slice(1),g=>g.min===0 && g.max===8),
    laterBreaches:count(cases,c=>gain(c,7)>4),
    repeatBreaches:count(cases,c=>[2,5,8].some(i=>gain(c,i)>bounds[i-1].upper)),
    priceErrors:main.slice(1).reduce((n,g)=>n+count(g.excess,x=>x>0),0),
    tightPairs:count(profiles, (p)=>p.groups[0].max===bounds.find(b=>b.cache===p.cache && b.mode===p.mode).upper)
  }
  const verdicts=predictions.map(({id,key,lo,hi})=>{
    const value=measures[key]
    return {id,value,pass:value>=lo && value<=hi}
  })
  return {cases,probes,profiles,verdicts}
}
