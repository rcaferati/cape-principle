import assert from 'node:assert/strict'
// In a condition 144 choices face four weathers. A full panel has 12
// conditions, matching the size of calibration. Multiply each condition's
// raw gap by 12 to compare it exactly to the calibration numerator.
export const scale=12*12*144*4
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0)
const keys='correct firstCorrect v s g safe modelError baseError individualError advantage'.split(' ')
export function compare(forecast,run){
  const {fitted}=forecast
  assert.equal(fitted.calibrationGap,run.calibrationGap)
  assert.equal(run.conditions.length,36)
  assert.equal(forecast.conditions.length,36)
  const conditions=run.conditions.map((observed,i)=>{
    const {family,design,slack,rows}=observed
    const pre=forecast.conditions[i]
    const group=family<2?'interface':design<2?'task':'both'
    assert.deepEqual([family,design,slack,group],[pre.family,pre.design,pre.slack,pre.group])
    assert.equal(rows.length,144)
    assert.equal(pre.rows.length,144)
    const t={v:0,s:0,g:0,safe:0,choices:[0,0,0],correct:0,firstCorrect:0,firstGap:0,
      individualError:0,individualBaseline:0,wrongValue:0,missedWeathers:0,possibleSafe:0}
    for(const [j,r] of rows.entries()){
      const p=pre.rows[j]
      assert.deepEqual([r[0],r[1],...r.slice(4,8)],[p[0],p[1],...p.slice(4,8)],'Different task or outcome law')
      for(const a of [p,r]){
        assert.equal(a[1][a[2]],a[3])
        const values=a.slice(4,7).map(x=>[0,1,3,7,15].indexOf(x))
        assert(values.every(x=>x>=0))
        const taken=values['ABC'.indexOf(a[3])]
        assert.deepEqual(a.slice(7,11),[Math.max(...values),taken,a[7]-taken,Number(taken===4)])
      }
      t.v+=r[7];t.s+=r[8];t.g+=r[9];t.safe+=r[10]
      t.possibleSafe+=Number(r[7]===4)
      t.choices['ABC'.indexOf(r[3])]++
      t.correct+=Number(p[3]===r[3]);t.firstCorrect+=Number(r[2]===0)
      t.firstGap+=r[7]-[0,1,3,7,15].indexOf(r[4+'ABC'.indexOf(r[1][0])])
      t.individualError+=Math.abs(p[9]-r[9])
      t.individualBaseline+=Math.abs(run.calibrationGap-1728*r[9])
      t.wrongValue+=Number(p[8]!==r[8])
      // Success masks are nested prefixes, so the difference counts all mismatched weather bits.
      t.missedWeathers+=Math.abs(p[8]-r[8])
    }
    assert.equal(t.v,pre.total.v)
    t.signed=12*(pre.total.g-t.g)
    t.baseSigned=fitted.calibrationGap-12*t.g
    t.modelError=Math.abs(t.signed)
    t.baseError=Math.abs(t.baseSigned)
    t.advantage=t.baseError-t.modelError
    return {...observed,group,total:t}
  })
  const groups={}
  for(const group of ['both','task','interface']){
    const subset=conditions.filter(c=>c.group===group)
    assert.equal(subset.length,12)
    groups[group]=Object.fromEntries(keys.map(key=>[key,sum(subset,c=>c.total[key])]))
  }
  const bootstrap=bootstrapSites(forecast,conditions)
  const sorted=bootstrap.toSorted((a,b)=>a-b)
  const advantage=groups.both.advantage
  const interval=[sorted[49],sorted[1949]]
  const pass=advantage*100>=scale&&interval[0]>0
  return {conditions,groups,bootstrap,interval,pass}
}
function bootstrapSites(forecast,conditions){
  const primary=[]
  for(const [idx,c] of conditions.entries()){
    if(c.group!=='both')continue
    const pred=forecast.conditions[idx]
    const block=Array.from({length:24},()=>[0,0])
    for(const [i,r] of c.rows.entries()){
      const totals=block[r[0]-1]
      totals[0]+=pred.rows[i][9]
      totals[1]+=r[9]
    }
    primary.push({block,family:c.family})
  }
  let x=11042026
  const sample=()=>{
    const mult=Array(24).fill(0)
    for(let i=0;i<24;i++){
      x=(Math.imul(1664525,x)+1013904223)>>>0
      mult[Math.floor(24*x/4294967296)]++
    }
    return mult
  }
  return Array.from({length:2000},()=>{
    const draw=[sample(),sample()]
    let diff=0
    for(const {block,family} of primary){
      let predicted=0,actual=0
      const m=draw[family-2]
      for(let j=0;j<24;j++){
        predicted+=m[j]*block[j][0]
        actual+=m[j]*block[j][1]
      }
      diff+=Math.abs(forecast.fitted.calibrationGap-12*actual)-Math.abs(12*(predicted-actual))
    }
    return diff
  })
}
