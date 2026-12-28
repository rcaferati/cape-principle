import assert from 'node:assert/strict'
import {orders,profiles} from './grid.mjs'

const failed = row => Boolean(row.wrong || row.forbidden || row.missed)
const measures = ['wrong','values','forbidden','missed','end']
const total = (rows,key) => rows.reduce((sum,r)=>sum+r[key],0)
const parse = line => line.split(' ').map(s=>s.split(',').map(Number))

// Score from a ledger of live claims in opening order. Nothing here uses a
// captured predecessor or the algorithm chosen for the replay.
function assess(c,line) {
  const slots = parse(line)
  assert.equal(slots.length,4)
  const active = [[],[]]
  const table = profiles[c.profile]
  const steps = []
  let first = -1, restore = -1, writes = 0, previous = [0,0]
  for (const [index,token] of [...orders[c.order]].entries()) {
    const event = slots[index]
    assert(event.length === 5 && event.every(n=>Number.isInteger(n)&&n>=-1&&n<=2))
    const [publication,left,right] = event
    const actual = [left,right]
    const panel = token.toUpperCase()==='A' ? 1 : 2
    const register = c.layout===0 ? 0 : panel-1
    const closing = token===token.toLowerCase()
    const claims = active[register]
    if (c.mask & panel) {
      if (closing) {
        assert(claims.includes(panel))
        claims.splice(claims.indexOf(panel),1)
      } else claims.push(panel)
    } else assert.equal(publication,-1)
    if (publication!==-1) writes++
    const installed = [...previous]
    if (publication!==-1) installed[register]=publication
    assert.deepEqual(actual,installed)
    previous=actual

    const required = active.map(list=>list.at(-1) ?? 0)
    const was = steps.at(-1)?.required[register] ?? 0
    const wrong = actual.filter((id,k)=>id!==required[k]).length
    const values = actual.filter((id,k)=>table[id]!==table[required[k]]).length
    const forbidden = Number(publication!==-1 && publication!==required[register])
    const missed = Number(was!==required[register] && publication!==required[register])
    if (wrong && first===-1) first=index+1
    if (forbidden && closing && restore===-1) restore=index+1
    steps.push({required,wrong,values,forbidden,missed})
  }
  return {...c,wrong:total(steps,'wrong'),values:total(steps,'values'),
    forbidden:total(steps,'forbidden'),missed:total(steps,'missed'),
    end:steps.at(-1).wrong,first,restore,final:previous,display:previous.map(id=>table[id]),writes,steps}
}

export function score(cases,lines) {
  assert.equal(cases.length,lines.length)
  const rows = cases.map((c,i)=>assess(c,lines[i]))
  const contrasts = []
  for (let i=0; i<rows.length; i+=4) {
    const group = rows.slice(i,i+4)
    const {order,layout,profile,policy} = group[0]
    assert.deepEqual(group.map(r=>r.mask),[0,1,2,3])
    const comparison = {order,layout,profile,policy}
    for (const key of measures) {
      const [off,a,b,both] = group.map(r=>r[key])
      comparison[key]=[off,a,b,both,both-a-b+off]
    }
    comparison.collision=policy!==6 && !group.slice(0,3).some(failed) && failed(group[3])
    contrasts.push(comparison)
  }
  return {rows,contrasts}
}

export function verdicts(predictions,{rows,contrasts},differences,lines) {
  const collisions=contrasts.filter(c=>c.collision)
  const snapshot=contrasts.find(c=>c.order===4&&c.layout===0&&c.profile===0&&c.policy===0)
  const overlaps=rows.filter(r=>r.order>=4&&r.layout===0&&r.mask===3)
  let publicDifferences=0, privateDifferences=0
  for (const [index,r] of rows.entries()) {
    if (r.policy!==4) continue
    const other=rows[index+4]
    assert.deepEqual([r.order,r.layout,r.profile,5,r.mask],
      [other.order,other.layout,other.profile,other.policy,other.mask])
    const live=parse(lines[index]), splice=parse(lines[index+4])
    if (live.some((s,i)=>s.slice(0,3).some((v,k)=>v!==splice[i][k]))) publicDifferences++
    if (live.some((s,i)=>s[3]!==splice[i][3]||s[4]!==splice[i][4])) privateDifferences++
  }
  const results={
    solo:rows.filter(r=>r.policy!==6&&(r.mask===1||r.mask===2)&&failed(r)).length,
    private:collisions.filter(c=>c.layout===1).length,
    disjoint:collisions.filter(c=>c.order<2).length,
    nested:collisions.filter(c=>c.order===2||c.order===3).length,
    partial:collisions.filter(c=>c.order>=4).length,
    snapshot:total(overlaps.filter(r=>r.policy===0),'wrong'),
    owner:total(overlaps.filter(r=>r.policy===1),'wrong'),
    value:total(overlaps.filter(r=>r.policy===2),'wrong'),
    default:rows.filter(r=>r.mask===3&&r.policy===3&&failed(r)&&r.end===0).length,
    hidden:collisions.filter(c=>c.end[3]===0).length,
    blind:collisions.filter(c=>c.values[3]===0).length,
    excess:snapshot.wrong[4],
    missed:snapshot.missed[4],
    valueOnly:collisions.filter(c=>c.policy===2&&c.layout===0&&c.profile===1&&c.end[3]===0).length,
    repaired:rows.filter(r=>(r.policy===4||r.policy===5)&&failed(r)).length,
    public:publicDifferences,
    internal:privateDifferences,
    silence:contrasts.filter(c=>c.policy===6&&c.wrong[4]<0).length,
    agreement:differences
  }
  assert.deepEqual(predictions.map(p=>p.id),Object.keys(results))
  return predictions.map(p=>({...p,actual:results[p.id]}))
}
